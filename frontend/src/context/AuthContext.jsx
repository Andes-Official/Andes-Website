import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
    getAuth,
    createUserWithEmailAndPassword,
    signInWithEmailAndPassword,
    signOut,
    onAuthStateChanged,
    sendPasswordResetEmail,
    GoogleAuthProvider,
    OAuthProvider,
    signInWithPopup,
    signInWithCredential,
    RecaptchaVerifier,
    signInWithPhoneNumber,
    linkWithPhoneNumber,
    linkWithPopup
} from 'firebase/auth';
import {
    doc,
    setDoc,
    getDoc,
    onSnapshot,
    collection,
    query,
    where,
    limit,
    getDocs
} from 'firebase/firestore';
import { httpsCallable } from 'firebase/functions';
import { auth, db, functions, firebaseConfig } from '../firebase';
import { identifyUser, resetAnalytics, trackEvent } from '../utils/analytics';
import { invalidateLiveSubscriptionCache } from '../services/subscriptionService';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const isStaffEmail = (email) => {
    const normalized = (email || '').trim().toLowerCase();
    return (
        normalized.endsWith('@andes.co.in') ||
        normalized.endsWith('@riders.andes.co.in') ||
        normalized === 'andesnow1604@gmail.com'
    );
};

export const isSyntheticEmail = (email) => {
    return (email || '').trim().toLowerCase().endsWith('@laundry.app');
};

export const normalizeIndianPhone = (raw) => {
    const digits = String(raw || '').replace(/\D/g, '');
    const tenDigits = digits.length >= 10 ? digits.slice(-10) : digits;
    if (!/^[6-9]\d{9}$/.test(tenDigits)) {
        return null;
    }
    return `+91${tenDigits}`;
};

const clearRecaptcha = () => {
    if (window.__andesRecaptchaVerifier) {
        try {
            window.__andesRecaptchaVerifier.clear();
        } catch {
            // Ignore cleanup errors if DOM node already unmounted
        }
        window.__andesRecaptchaVerifier = null;
    }
};

const getOrCreateRecaptcha = (containerId = 'recaptcha-container') => {
    clearRecaptcha();
    const verifier = new RecaptchaVerifier(auth, containerId, {
        size: 'invisible',
    });
    window.__andesRecaptchaVerifier = verifier;
    return verifier;
};

const subExpiryMs = (val) => {
    if (!val) return NaN;
    if (typeof val.toMillis === 'function') return val.toMillis();
    if (typeof val.toDate === 'function') return val.toDate().getTime();
    if (typeof val === 'number') return val;
    if (typeof val === 'object' && typeof val._seconds === 'number') return val._seconds * 1000;
    if (typeof val === 'object' && typeof val.seconds === 'number') return val.seconds * 1000;
    return Date.parse(val);
};

const hasActiveNonExpiredSub = (d) => {
    if (!d || d.subscriptionActive !== true) return false;
    const exp = subExpiryMs(d.subscriptionExpiryDate || d.subscriptionExpiry || d.subscriptionExpiresAt);
    return !Number.isFinite(exp) || exp > Date.now();
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);
    const hydrateSeqRef = useRef(0);

    const hydrateUser = useCallback(async (user, directOverride = undefined) => {
        const seq = ++hydrateSeqRef.current;
        if (!user || user.isAnonymous) {
            setCurrentUser(null);
            return null;
        }

        const docRef = doc(db, 'users', user.uid);
        let directData = {};
        let directExists = false;
        if (directOverride !== undefined) {
            directExists = directOverride.exists;
            directData = directOverride.data || {};
        } else {
            try {
                const docSnap = await getDoc(docRef);
                if (docSnap.exists()) {
                    directExists = true;
                    directData = docSnap.data() || {};
                }
            } catch (err) {
                console.error('Failed to load direct user profile:', err);
            }
        }

        // Older mobile profiles use an auto-ID doc with `uid` and/or `mobile` == verified phone.
        // Always check rule-compliant exact-match queries if direct doc is missing, lacks name/email,
        // or lacks an active subscription (e.g. split web vs mobile account sharing the same phone).
        const directName = directData.name || directData.fullName || directData.userName || '';
        const directEmail =
            directData.email && !isSyntheticEmail(directData.email) ? directData.email : '';
        const directHasActiveSub = hasActiveNonExpiredSub(directData);
        let legacyData = {};
        let activeLegacySub = null;

        if (!directExists || !directName || !directEmail || !directHasActiveSub) {
            const legacyDocs = [];
            try {
                const byUidSnap = await getDocs(
                    query(collection(db, 'users'), where('uid', '==', user.uid), limit(5))
                );
                byUidSnap.forEach((d) => {
                    if (d.id !== user.uid) legacyDocs.push(d.data() || {});
                });
            } catch (err) {
                console.warn('Legacy uid lookup skipped:', err?.code || err);
            }

            if (user.phoneNumber) {
                try {
                    const byMobileSnap = await getDocs(
                        query(collection(db, 'users'), where('mobile', '==', user.phoneNumber), limit(5))
                    );
                    byMobileSnap.forEach((d) => {
                        if (d.id !== user.uid) legacyDocs.push(d.data() || {});
                    });
                } catch (err) {
                    console.warn('Legacy mobile lookup skipped:', err?.code || err);
                }
            }

            // Pick the richest legacy doc fields (non-empty name/email/createdAt) and any active subscription
            for (const candidate of legacyDocs) {
                if (!legacyData.name && (candidate.name || candidate.fullName || candidate.userName)) {
                    legacyData.name = candidate.name || candidate.fullName || candidate.userName;
                }
                if (!legacyData.email && candidate.email && !isSyntheticEmail(candidate.email)) {
                    legacyData.email = candidate.email;
                }
                if (!legacyData.mobile && (candidate.mobile || candidate.phone)) {
                    legacyData.mobile = candidate.mobile || candidate.phone;
                }
                if (!legacyData.createdAt && (candidate.createdAt || candidate.created_at)) {
                    legacyData.createdAt = candidate.createdAt || candidate.created_at;
                }
                if (!activeLegacySub && hasActiveNonExpiredSub(candidate)) {
                    activeLegacySub = candidate;
                }
                legacyData = { ...candidate, ...legacyData };
            }

            // Self-heal direct users/{uid} doc if legacy doc had missing name/email
            const backfill = {};
            if (!directName && legacyData.name) {
                backfill.name = legacyData.name;
                backfill.fullName = legacyData.name;
            }
            if (!directEmail && legacyData.email) {
                backfill.email = legacyData.email;
            }
            if (Object.keys(backfill).length > 0) {
                setDoc(docRef, { ...backfill, updatedAt: new Date() }, { merge: true }).catch(() => {});
            }
        }

        const docData = { ...legacyData, ...directData };
        if (!directHasActiveSub && activeLegacySub) {
            for (const k of Object.keys(activeLegacySub)) {
                if (k.toLowerCase().startsWith('subscription')) {
                    docData[k] = activeLegacySub[k];
                }
            }
        }
        const providers = (user.providerData || []).map((p) => p.providerId);
        const googleProvider = (user.providerData || []).find((p) => p.providerId === 'google.com');
        const appleProvider = (user.providerData || []).find((p) => p.providerId === 'apple.com');
        const googleLinked = Boolean(googleProvider);
        const appleLinked = Boolean(appleProvider);
        const googleEmail = googleProvider?.email && !isSyntheticEmail(googleProvider.email) ? googleProvider.email.trim().toLowerCase() : '';
        const appleEmail = appleProvider?.email && !isSyntheticEmail(appleProvider.email) ? appleProvider.email.trim().toLowerCase() : '';
        const authEmail = user.email && !isSyntheticEmail(user.email) ? user.email.trim().toLowerCase() : '';
        const linkedEmails = Array.from(new Set([googleEmail, appleEmail].filter(Boolean)));
        // Respect user's explicit primaryEmail choice if it matches one of their linked providers
        const savedPrimary = String(directData.primaryEmail || directEmail || '').trim().toLowerCase();
        const chosenPrimary = savedPrimary && linkedEmails.includes(savedPrimary) ? savedPrimary : '';
        const rawEmail = chosenPrimary || googleEmail || appleEmail || authEmail || directEmail || legacyData.email || '';
        const cleanEmail = isSyntheticEmail(rawEmail) ? '' : rawEmail;
        const staff = isStaffEmail(cleanEmail);
        const displayName =
            directName ||
            legacyData.name ||
            docData.displayName ||
            googleProvider?.displayName ||
            appleProvider?.displayName ||
            user.displayName ||
            '';
        const mobile = user.phoneNumber || directData.mobile || legacyData.mobile || docData.phone || '';
        const createdAt =
            legacyData.createdAt ||
            directData.createdAt ||
            docData.created_at ||
            user.metadata?.creationTime ||
            null;

        const hasEmailProvider = Boolean(googleLinked || appleLinked || authEmail);

        const googlePhotoURL = googleProvider?.photoURL || '';
        const applePhotoURL = appleProvider?.photoURL || '';
        const providerPhotos = [
            ...(googlePhotoURL ? [{ id: 'google', label: 'Google', url: googlePhotoURL }] : []),
            ...(applePhotoURL ? [{ id: 'apple', label: 'Apple', url: applePhotoURL }] : []),
        ];
        const explicitlyRemovedPhoto =
            directData.profilePhotoRemoved === true ||
            (Object.prototype.hasOwnProperty.call(directData, 'profilePhotoUrl') && !directData.profilePhotoUrl);
        const photoURL = explicitlyRemovedPhoto
            ? ''
            : directData.profilePhotoUrl ||
              directData.photoURL ||
              legacyData.profilePhotoUrl ||
              legacyData.photoURL ||
              googlePhotoURL ||
              applePhotoURL ||
              user.photoURL ||
              '';
        const profilePhotoSource = explicitlyRemovedPhoto
            ? 'none'
            : directData.profilePhotoSource ||
              (directData.profilePhotoPath
                  ? 'custom'
                  : photoURL && photoURL === googlePhotoURL
                  ? 'google'
                  : photoURL && photoURL === applePhotoURL
                  ? 'apple'
                  : photoURL
                  ? 'custom'
                  : 'none');

        // Sync Google/provider or legacy profile photo to users/{uid} once so Store/Manager/Admin views can render it
        if (
            directExists &&
            !explicitlyRemovedPhoto &&
            !directData.profilePhotoUrl &&
            !directData.photoURL &&
            photoURL &&
            /^https?:\/\//i.test(photoURL)
        ) {
            setDoc(
                docRef,
                {
                    photoURL,
                    profilePhotoUrl: photoURL,
                    profilePhotoSource,
                    updatedAt: new Date(),
                },
                { merge: true }
            ).catch(() => {});
        }

        const hydrated = {
            ...docData,
            uid: user.uid,
            email: cleanEmail,
            photoURL,
            profilePhotoUrl: photoURL,
            profilePhotoPath: explicitlyRemovedPhoto ? '' : directData.profilePhotoPath || '',
            profilePhotoIsGif: explicitlyRemovedPhoto ? false : Boolean(directData.profilePhotoIsGif),
            profilePhotoFocus: explicitlyRemovedPhoto ? null : directData.profilePhotoFocus || null,
            profilePhotoSource,
            googlePhotoURL,
            applePhotoURL,
            providerPhotos,
            googleLinked,
            googleEmail,
            appleLinked,
            appleEmail,
            linkedEmails,
            name: displayName,
            fullName: displayName,
            displayName,
            mobile,
            phoneNumber: user.phoneNumber || '',
            createdAt,
            providers,
            hasPhoneProvider: Boolean(user.phoneNumber),
            hasEmailProvider,
            isStaff: staff,
            needsPhoneLink: !user.phoneNumber && !staff,
            needsEmailLink: !hasEmailProvider && !staff,
        };

        // Guard against stale concurrent hydrateUser calls overwriting newer state
        if (seq !== hydrateSeqRef.current) {
            return hydrated;
        }
        setCurrentUser(hydrated);
        identifyUser(hydrated);

        // One-time auto-repair for accounts merged before google.com unlinking shipped (guarded so it runs at most once)
        const repairKey = `andes_google_repair_${user.uid}`;
        if (
            hydrated.hasPhoneProvider &&
            Array.isArray(hydrated.mergedFromUids) &&
            hydrated.mergedFromUids.length > 0 &&
            hydrated.googleProviderRepaired !== true &&
            !hydrated.providers.includes('google.com') &&
            !localStorage.getItem(repairKey)
        ) {
            localStorage.setItem(repairKey, '1');
            const repairFn = httpsCallable(functions, 'mergeWebAccountIntoMobile');
            repairFn({ repairMergedGoogle: true }).catch(() => {
                localStorage.removeItem(repairKey);
            });
        }

        return hydrated;
    }, []);

    useEffect(() => {
        let unsubUserDoc = null;
        const unsubscribe = onAuthStateChanged(auth, async (user) => {
            if (unsubUserDoc) {
                unsubUserDoc();
                unsubUserDoc = null;
            }
            invalidateLiveSubscriptionCache();
            await hydrateUser(user);
            setLoading(false);

            if (user && !user.isAnonymous) {
                let firstSnap = true;
                unsubUserDoc = onSnapshot(
                    doc(db, 'users', user.uid),
                    (snap) => {
                        if (firstSnap) {
                            firstSnap = false;
                            return;
                        }
                        invalidateLiveSubscriptionCache();
                        hydrateUser(user, { exists: snap.exists(), data: snap.exists() ? snap.data() || {} : {} });
                    },
                    () => {}
                );
            }
        });

        return () => {
            if (unsubUserDoc) unsubUserDoc();
            clearRecaptcha();
            unsubscribe();
        };
    }, [hydrateUser]);

    const refreshCurrentUser = useCallback(async () => {
        if (!auth.currentUser) return null;
        await auth.currentUser.reload();
        return hydrateUser(auth.currentUser);
    }, [hydrateUser]);

    // Save/update unified users/{uid} profile (compatible with both mobile & web)
    const upsertUserProfile = useCallback(async (user, extra = {}) => {
        const docRef = doc(db, 'users', user.uid);
        let existing = {};
        let docExists = false;
        try {
            const existingSnap = await getDoc(docRef);
            docExists = existingSnap.exists();
            if (docExists) existing = existingSnap.data() || {};
        } catch (err) {
            console.warn('Could not read existing user doc before upsert:', err?.code || err);
        }

        const resolvedName =
            extra.name ||
            extra.fullName ||
            existing.name ||
            existing.fullName ||
            user.displayName ||
            '';
        const resolvedEmail =
            extra.email ||
            (user.email && !isSyntheticEmail(user.email) ? user.email : '') ||
            (existing.email && !isSyntheticEmail(existing.email) ? existing.email : '');
        const resolvedMobile =
            extra.mobile || user.phoneNumber || existing.mobile || '';

        const googleProv = (user.providerData || []).find((p) => p.providerId === 'google.com');
        const appleProv = (user.providerData || []).find((p) => p.providerId === 'apple.com');
        const authPhoto = googleProv?.photoURL || appleProv?.photoURL || user.photoURL || '';
        const explicitlyRemoved =
            existing.profilePhotoRemoved === true ||
            (Object.prototype.hasOwnProperty.call(existing, 'profilePhotoUrl') && !existing.profilePhotoUrl);
        const shouldSyncAuthPhoto =
            !explicitlyRemoved &&
            !existing.profilePhotoUrl &&
            !existing.photoURL &&
            authPhoto &&
            /^https?:\/\//i.test(authPhoto);
        const authPhotoSource =
            authPhoto && authPhoto === googleProv?.photoURL
                ? 'google'
                : authPhoto && authPhoto === appleProv?.photoURL
                ? 'apple'
                : 'custom';

        const payload = {
            uid: user.uid,
            updatedAt: new Date(),
            ...(resolvedName ? { name: resolvedName, fullName: resolvedName } : {}),
            ...(resolvedEmail ? { email: resolvedEmail } : {}),
            ...(resolvedMobile ? { mobile: resolvedMobile } : {}),
            ...(shouldSyncAuthPhoto
                ? {
                    photoURL: authPhoto,
                    profilePhotoUrl: authPhoto,
                    profilePhotoSource: authPhotoSource,
                }
                : {}),
            ...(!docExists ? { createdAt: new Date() } : {}),
            ...(extra.authProvider ? { authProvider: extra.authProvider } : {}),
        };

        // Only write if creating a new doc or explicitly adding fields
        if (!docExists || Object.keys(extra).length > 0) {
            try {
                await setDoc(docRef, payload, { merge: true });
            } catch (err) {
                console.warn('Profile upsert skipped:', err?.code || err);
            }
        }
        return hydrateUser(user);
    }, [hydrateUser]);

    // 1. Primary Phone OTP Sign-In (unified with mobile app)
    const sendPhoneOtp = async (rawPhone, recaptchaContainerId = 'recaptcha-container') => {
        const e164Phone = normalizeIndianPhone(rawPhone);
        if (!e164Phone) {
            throw new Error('Please enter a valid 10-digit Indian mobile number.');
        }
        const verifier = getOrCreateRecaptcha(recaptchaContainerId);
        try {
            const confirmationResult = await signInWithPhoneNumber(auth, e164Phone, verifier);
            return { confirmationResult, phone: e164Phone };
        } catch (error) {
            clearRecaptcha();
            throw error;
        }
    };

    const verifyPhoneOtp = async (confirmationResult, otpCode, profileExtras = {}) => {
        const result = await confirmationResult.confirm(String(otpCode || '').trim());
        clearRecaptcha();
        const user = result.user;
        const hydrated = await upsertUserProfile(user, profileExtras);
        trackEvent('Login Completed', { method: 'phone_otp' });
        return { user, hydrated };
    };

    const saveCustomerName = async (rawName) => {
        const clean = String(rawName || '').trim();
        if (clean.length < 2) {
            throw new Error('Please enter your full name.');
        }
        if (!auth.currentUser) {
            throw new Error('You must be signed in to update your name.');
        }
        return upsertUserProfile(auth.currentUser, { name: clean, fullName: clean });
    };

    const savePrimaryEmail = async (chosenEmail) => {
        const clean = String(chosenEmail || '').trim().toLowerCase();
        if (!auth.currentUser) {
            throw new Error('You must be signed in to update your primary email.');
        }
        const allowed = (auth.currentUser.providerData || [])
            .filter((p) => p.providerId === 'google.com' || p.providerId === 'apple.com')
            .map((p) => String(p.email || '').trim().toLowerCase())
            .filter((e) => e && !isSyntheticEmail(e));
        if (!clean || !allowed.includes(clean)) {
            throw new Error('Primary email must match one of your connected Google or Apple accounts.');
        }
        return upsertUserProfile(auth.currentUser, { email: clean, primaryEmail: clean });
    };

    // 2. Link +91 Phone to an existing signed-in Email/Google web account
    const sendLinkPhoneOtp = async (rawPhone, recaptchaContainerId = 'recaptcha-link-container') => {
        if (!auth.currentUser) {
            throw new Error('You must be signed in to link a phone number.');
        }
        const e164Phone = normalizeIndianPhone(rawPhone);
        if (!e164Phone) {
            throw new Error('Please enter a valid 10-digit Indian mobile number.');
        }
        const verifier = getOrCreateRecaptcha(recaptchaContainerId);
        try {
            const confirmationResult = await linkWithPhoneNumber(auth.currentUser, e164Phone, verifier);
            return { confirmationResult, phone: e164Phone };
        } catch (error) {
            clearRecaptcha();
            throw error;
        }
    };

    const confirmLinkPhoneOtp = async (confirmationResult, otpCode) => {
        if (!auth.currentUser) {
            throw new Error('You must be signed in to complete linking.');
        }
        try {
            const result = await confirmationResult.confirm(String(otpCode || '').trim());
            clearRecaptcha();
            await upsertUserProfile(result.user);
            return { status: 'linked', user: result.user };
        } catch (error) {
            clearRecaptcha();
            if (error?.code === 'auth/credential-already-in-use') {
                // Capture a fresh ID token from the current web account before switching to mobile
                const webIdToken = await auth.currentUser.getIdToken(true);
                return { status: 'collision', webIdToken };
            }
            throw error;
        }
    };

    // 3. Complete collision merge: sign into uid_mobile with OTP, then call server-side merge
    const completeMergeIntoMobile = async (confirmationResult, otpCode, webIdToken) => {
        const result = await confirmationResult.confirm(String(otpCode || '').trim());
        clearRecaptcha();
        const mergeFn = httpsCallable(functions, 'mergeWebAccountIntoMobile');
        const mergeRes = await mergeFn({ webIdToken });
        await result.user.reload();
        await hydrateUser(result.user);
        return mergeRes.data;
    };

    // 4. Link Google Email to a signed-in Phone-only account (auto-merges if email already has a web account)
    const linkGoogleAccount = async () => {
        if (!auth.currentUser) {
            throw new Error('You must be signed in to link Google.');
        }
        const provider = new GoogleAuthProvider();
        try {
            const result = await linkWithPopup(auth.currentUser, provider);
            await result.user.reload();
            const googleProvider = (result.user.providerData || []).find((p) => p.providerId === 'google.com');
            const googleEmail = googleProvider?.email || result.user.email || '';
            const googleName = googleProvider?.displayName || result.user.displayName || '';
            await upsertUserProfile(result.user, {
                ...(googleName ? { name: googleName, fullName: googleName } : {}),
                ...(googleEmail ? { email: googleEmail } : {}),
            });
            return { merged: false, user: result.user };
        } catch (err) {
            if (err?.code !== 'auth/credential-already-in-use') {
                throw err;
            }
            // Collision: verify ownership of the existing web account in an isolated helper Auth
            // without signing out the user's primary mobile session, then merge server-side.
            const pendingCred = GoogleAuthProvider.credentialFromError(err);
            const helperApp = getApps().some((a) => a.name === 'andes-merge-helper')
                ? getApp('andes-merge-helper')
                : initializeApp(firebaseConfig, 'andes-merge-helper');
            const helperAuth = getAuth(helperApp);

            let helperRes;
            try {
                helperRes = pendingCred
                    ? await signInWithCredential(helperAuth, pendingCred)
                    : await signInWithPopup(helperAuth, provider);
                const webIdToken = await helperRes.user.getIdToken(true);
                await signOut(helperAuth);

                const mergeFn = httpsCallable(functions, 'mergeWebAccountIntoMobile');
                const mergeRes = await mergeFn({ webIdToken });
                if (auth.currentUser) {
                    await auth.currentUser.reload();
                    await hydrateUser(auth.currentUser);
                }
                return { merged: true, mergeResult: mergeRes.data, user: auth.currentUser };
            } finally {
                await signOut(helperAuth).catch(() => {});
            }
        }
    };

    // 5. Legacy Email/Password Sign Up
    const signup = async (name, email, password) => {
        const result = await createUserWithEmailAndPassword(auth, email, password);
        const user = result.user;
        await upsertUserProfile(user, { name, fullName: name, email });
        trackEvent('Sign Up Completed', { method: 'email_password' });
        return user;
    };

    const resolveStaffAliasEmail = async (rawEmail) => {
        const clean = String(rawEmail || '').trim().toLowerCase();
        if (!clean || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(clean) || isSyntheticEmail(clean)) {
            return { resolvedEmail: clean, isAlias: false };
        }
        try {
            const fn = httpsCallable(functions, 'resolveStaffLoginEmail', { timeout: 10000 });
            const res = await fn({ email: clean });
            const resolvedEmail = String(res?.data?.resolvedEmail || clean).trim().toLowerCase();
            const isAlias = Boolean(res?.data?.isAlias && resolvedEmail && resolvedEmail !== clean);
            return { resolvedEmail: resolvedEmail || clean, isAlias };
        } catch {
            return { resolvedEmail: clean, isAlias: false };
        }
    };

    // 6. Legacy Email/Password Login (supports staff secondary email aliases)
    const login = async (email, password) => {
        const cleanEmail = String(email || '').trim().toLowerCase();
        let result;
        try {
            result = await signInWithEmailAndPassword(auth, cleanEmail, password);
        } catch (err) {
            const code = String(err?.code || '');
            const retryable =
                code === 'auth/invalid-credential' ||
                code === 'auth/user-not-found' ||
                code === 'auth/wrong-password' ||
                code === 'auth/invalid-password-hash';
            if (!retryable) throw err;
            const { resolvedEmail } = await resolveStaffAliasEmail(cleanEmail);
            if (!resolvedEmail || resolvedEmail === cleanEmail) throw err;
            result = await signInWithEmailAndPassword(auth, resolvedEmail, password);
        }
        trackEvent('Login Completed', { method: 'email_password' });
        return result;
    };

    // 7. Logout
    const logout = () => {
        clearRecaptcha();
        trackEvent('Logout Completed');
        resetAnalytics();
        return signOut(auth);
    };

    // 8. Reset Password (verifies account exists + enforces rate limits + supports staff email aliases)
    const resetPassword = async (email) => {
        const cleanEmail = String(email || '').trim().toLowerCase();
        const { resolvedEmail } = await resolveStaffAliasEmail(cleanEmail);
        const targetEmail = resolvedEmail || cleanEmail;
        const checkFn = httpsCallable(functions, 'checkPasswordResetEligibility');
        const checkRes = await checkFn({ email: targetEmail });
        if (!checkRes?.data?.exists) {
            const notFoundErr = new Error(
                checkRes?.data?.message ||
                    'No account exists for this email. Please try again with the email linked to your account.'
            );
            notFoundErr.code = 'auth/user-not-found';
            throw notFoundErr;
        }
        await sendPasswordResetEmail(auth, targetEmail);
        return checkRes.data;
    };

    // 9. Google Sign In
    const googleSignIn = async () => {
        const provider = new GoogleAuthProvider();
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        await upsertUserProfile(user, {
            name: user.displayName || '',
            email: user.email || '',
            authProvider: 'google',
        });
        trackEvent('Login Completed', { method: 'google' });
        return user;
    };

    // 10. Apple Sign In
    const appleSignIn = async () => {
        const provider = new OAuthProvider('apple.com');
        provider.addScope('email');
        provider.addScope('name');
        const result = await signInWithPopup(auth, provider);
        const user = result.user;
        const appleProfile = (user.providerData || []).find((p) => p.providerId === 'apple.com');
        await upsertUserProfile(user, {
            name: user.displayName || appleProfile?.displayName || '',
            email: user.email || appleProfile?.email || '',
            authProvider: 'apple',
        });
        return user;
    };

    // 11. Link Apple ID to a signed-in Phone-only account (auto-merges on collision)
    const linkAppleAccount = async () => {
        if (!auth.currentUser) {
            throw new Error('You must be signed in to link Apple.');
        }
        const provider = new OAuthProvider('apple.com');
        provider.addScope('email');
        provider.addScope('name');
        try {
            const result = await linkWithPopup(auth.currentUser, provider);
            await result.user.reload();
            const appleProvider = (result.user.providerData || []).find((p) => p.providerId === 'apple.com');
            const appleEmail = appleProvider?.email || result.user.email || '';
            const appleName = appleProvider?.displayName || result.user.displayName || '';
            await upsertUserProfile(result.user, {
                ...(appleName ? { name: appleName, fullName: appleName } : {}),
                ...(appleEmail ? { email: appleEmail } : {}),
            });
            return { merged: false, user: result.user };
        } catch (err) {
            if (err?.code !== 'auth/credential-already-in-use') {
                throw err;
            }
            const pendingCred = OAuthProvider.credentialFromError(err);
            const helperApp = getApps().some((a) => a.name === 'andes-merge-helper')
                ? getApp('andes-merge-helper')
                : initializeApp(firebaseConfig, 'andes-merge-helper');
            const helperAuth = getAuth(helperApp);

            let helperRes;
            try {
                helperRes = pendingCred
                    ? await signInWithCredential(helperAuth, pendingCred)
                    : await signInWithPopup(helperAuth, provider);
                const webIdToken = await helperRes.user.getIdToken(true);
                await signOut(helperAuth);

                const mergeFn = httpsCallable(functions, 'mergeWebAccountIntoMobile');
                const mergeRes = await mergeFn({ webIdToken });
                if (auth.currentUser) {
                    await auth.currentUser.reload();
                    await hydrateUser(auth.currentUser);
                }
                return { merged: true, mergeResult: mergeRes.data, user: auth.currentUser };
            } finally {
                await signOut(helperAuth).catch(() => {});
            }
        }
    };

    const value = {
        currentUser,
        loading,
        refreshCurrentUser,
        saveCustomerName,
        savePrimaryEmail,
        sendPhoneOtp,
        verifyPhoneOtp,
        sendLinkPhoneOtp,
        confirmLinkPhoneOtp,
        completeMergeIntoMobile,
        linkGoogleAccount,
        linkAppleAccount,
        signup,
        login,
        logout,
        resetPassword,
        googleSignIn,
        appleSignIn,
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};

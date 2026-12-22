import React, { useState, useEffect, useMemo } from 'react';
import { Helmet } from 'react-helmet-async';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { db } from '../firebase';
import AddressList from '../components/AddressList';
import StudentVerificationModal from '../components/StudentVerificationModal';
import {
  fetchLiveSubscriptionStatus,
  fetchSubscriptionOffer,
  getActiveSubscriptionSummary,
} from '../services/subscriptionService';
import { FcGoogle } from 'react-icons/fc';
import { FaCheckCircle, FaEdit, FaSave, FaTimes, FaGraduationCap, FaApple } from 'react-icons/fa';
import { EmployeeBenefitBadge } from '../components/EmployeeBenefitCard';

const Profile = () => {
  const {
    currentUser,
    linkGoogleAccount,
    linkAppleAccount,
    savePrimaryEmail,
    refreshCurrentUser,
  } = useAuth();
  const [liveSubStatus, setLiveSubStatus] = useState(null);
  const [savingPrimaryEmail, setSavingPrimaryEmail] = useState(false);
  const activeSub = useMemo(
    () => getActiveSubscriptionSummary(currentUser, liveSubStatus),
    [currentUser, liveSubStatus]
  );

  useEffect(() => {
    if (!currentUser?.uid) {
      setLiveSubStatus(null);
      return;
    }
    let alive = true;
    fetchLiveSubscriptionStatus(currentUser.uid)
      .then((res) => {
        if (alive && res) setLiveSubStatus(res);
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, [currentUser?.uid, currentUser?.subscriptionActive, currentUser?.subscriptionUpdatedAt]);

  const displayName = currentUser?.name || currentUser?.fullName || '';
  const [editingName, setEditingName] = useState(false);
  const [nameInput, setNameInput] = useState(displayName);
  const [savingName, setSavingName] = useState(false);

  const [linkStatus, setLinkStatus] = useState('');
  const [linkError, setLinkError] = useState('');
  const [linking, setLinking] = useState(false);

  const [studentVerification, setStudentVerification] = useState(null);
  const [studentModalOpen, setStudentModalOpen] = useState(false);

  useEffect(() => {
    setNameInput(displayName);
  }, [displayName]);

  useEffect(() => {
    if (!currentUser?.uid) return;
    let alive = true;
    fetchSubscriptionOffer(currentUser.uid)
      .then((res) => {
        if (alive) setStudentVerification(res?.studentVerification || null);
      })
      .catch(() => {});
    const handleSelectPrimaryEmail = async (email) => {
    if (!email || email === currentUser?.email || savingPrimaryEmail) return;
    setSavingPrimaryEmail(true);
    try {
      await savePrimaryEmail(email);
      toast.success(`Primary email updated to ${email}`);
    } catch (err) {
      toast.error(err?.message || 'Could not update primary email.');
    } finally {
      setSavingPrimaryEmail(false);
    }
  };

  return () => {
      alive = false;
    };
  }, [currentUser?.uid]);

  const formatDate = (date) => {
    if (!date) return 'N/A';
    try {
      const d = date.toDate ? date.toDate() : new Date(date);
      if (Number.isNaN(d.getTime())) return 'N/A';
      return d.toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } catch {
      return 'N/A';
    }
  };

  const handleSaveName = async (e) => {
    e.preventDefault();
    const cleaned = nameInput.trim();
    if (!cleaned || cleaned.length < 2) {
      toast.error('Please enter your full name (at least 2 characters).');
      return;
    }
    if (!currentUser?.uid) return;

    setSavingName(true);
    try {
      // Strictly writes only non-protected profile fields (`name`, `fullName`, `updatedAt`)
      await setDoc(
        doc(db, 'users', currentUser.uid),
        {
          name: cleaned,
          fullName: cleaned,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      await refreshCurrentUser?.();
      setEditingName(false);
      toast.success('Profile updated!');
    } catch (err) {
      console.error('Failed to update profile name:', err);
      toast.error(err?.message || 'Could not update profile name.');
    } finally {
      setSavingName(false);
    }
  };

  const handleLinkGoogle = async () => {
    setLinkError('');
    setLinkStatus('');
    setLinking(true);
    try {
      const res = await linkGoogleAccount();
      const msg = res?.merged
        ? 'Existing web account merged and Google email linked.'
        : 'Google account linked successfully.';
      setLinkStatus(msg);
      toast.success(msg);
    } catch (err) {
      const msg = err?.message || 'Could not link Google account.';
      setLinkError(msg);
      toast.error(msg);
    } finally {
      setLinking(false);
    }
  };

  const handleLinkApple = async () => {
    setLinkError('');
    setLinkStatus('');
    setLinking(true);
    try {
      const res = await linkAppleAccount();
      const msg = res?.merged
        ? 'Existing web account merged and Apple ID linked.'
        : 'Apple ID linked successfully.';
      setLinkStatus(msg);
      toast.success(msg);
    } catch (err) {
      if (err?.code === 'auth/popup-closed-by-user') return;
      const msg =
        err?.code === 'auth/operation-not-allowed'
          ? 'Apple Sign-In is not enabled for web yet.'
          : err?.message || 'Could not link Apple ID.';
      setLinkError(msg);
      toast.error(msg);
    } finally {
      setLinking(false);
    }
  };

  const handleSelectPrimaryEmail = async (email) => {
    if (!email || email === currentUser?.email || savingPrimaryEmail) return;
    setSavingPrimaryEmail(true);
    try {
      await savePrimaryEmail(email);
      toast.success(`Primary email updated to ${email}`);
    } catch (err) {
      toast.error(err?.message || 'Could not update primary email.');
    } finally {
      setSavingPrimaryEmail(false);
    }
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <Helmet>
        <title>Profile & Addresses | Andes Laundry</title>
      </Helmet>

      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0F172A]">
          Profile & addresses
        </h1>
        <p className="text-sm text-[#475569] mt-0.5">
          Manage your account details, linked sign-in methods, and Pune pickup addresses.
        </p>
      </div>

      {/* Account Card */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft overflow-hidden">
        <div className="p-6 border-b border-[#E2E8F0] bg-[#F8FAFC] flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-brand text-white font-display font-bold text-xl flex items-center justify-center shrink-0">
              {(displayName || 'U').charAt(0).toUpperCase()}
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-[#0F172A]">
                {displayName || 'Andes Customer'}
              </h2>
              <p className="text-sm text-[#475569]">
                {currentUser?.mobile || currentUser?.email || 'Account active'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap gap-2">
            {activeSub.active && activeSub.unlimited ? (
              <EmployeeBenefitBadge label={activeSub.label || 'Employee Benefit'} />
            ) : activeSub.active && (
              <span className="text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200 px-3 py-1 rounded-full">
                {activeSub.label || 'Active Plan'}
                {activeSub.expiryDate
                  ? ` • till ${activeSub.expiryDate.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })}`
                  : ''}
              </span>
            )}
            {currentUser?.isMitwpu && (
              <span className="text-xs font-semibold bg-indigo-50 text-indigo-700 border border-indigo-200 px-3 py-1 rounded-full">
                Hostel Resident
              </span>
            )}
          </div>
        </div>

        <div className="p-6 space-y-5">
          {/* Editable Full Name */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#475569]">Full name</label>
              {!editingName && (
                <button
                  type="button"
                  onClick={() => {
                    setNameInput(displayName);
                    setEditingName(true);
                  }}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand hover:underline"
                >
                  <FaEdit size={11} />
                  <span>Edit name</span>
                </button>
              )}
            </div>

            {editingName ? (
              <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  required
                  minLength={2}
                  maxLength={80}
                  value={nameInput}
                  onChange={(e) => setNameInput(e.target.value)}
                  placeholder="Enter your full name"
                  className="input-field flex-1"
                  autoFocus
                />
                <div className="flex gap-2">
                  <button
                    type="submit"
                    disabled={savingName}
                    className="btn-primary px-4 py-2.5 text-xs"
                  >
                    <FaSave size={11} />
                    <span>{savingName ? 'Saving...' : 'Save'}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setEditingName(false);
                      setNameInput(displayName);
                    }}
                    className="btn-secondary px-3.5 py-2.5 text-xs"
                  >
                    <FaTimes size={11} />
                  </button>
                </div>
              </form>
            ) : (
              <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-medium text-[#0F172A]">
                {displayName || 'Not set'}
              </div>
            )}
          </div>

          {/* Mobile Number */}
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Mobile number
            </label>
            <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-medium text-[#0F172A] flex items-center justify-between gap-2">
              <span>{currentUser?.mobile || 'Not linked'}</span>
              {currentUser?.hasPhoneProvider && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full">
                  <FaCheckCircle size={10} /> Verified
                </span>
              )}
            </div>
          </div>

          {/* Primary Email (with selector when Google & Apple have different emails) */}
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Primary email address
            </label>
            <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-medium text-[#0F172A] flex items-center justify-between gap-2">
              <span className="truncate">{currentUser?.email || 'Not linked'}</span>
              {currentUser?.hasEmailProvider && (
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                  <FaCheckCircle size={10} /> Primary
                </span>
              )}
            </div>
            {Array.isArray(currentUser?.linkedEmails) && currentUser.linkedEmails.length > 1 && (
              <div className="mt-2.5 p-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-2">
                <p className="text-[11px] font-semibold text-[#475569]">
                  Choose which connected email to use as your primary email:
                </p>
                <div className="flex flex-wrap gap-2">
                  {currentUser.linkedEmails.map((em) => {
                    const isPrimary = em === currentUser.email;
                    const tag =
                      em === currentUser.googleEmail && em === currentUser.appleEmail
                        ? 'Google & Apple'
                        : em === currentUser.googleEmail
                        ? 'Google'
                        : 'Apple';
                    return (
                      <button
                        key={em}
                        type="button"
                        disabled={savingPrimaryEmail || isPrimary}
                        onClick={() => handleSelectPrimaryEmail(em)}
                        className={`px-3 py-1.5 rounded-lg border text-xs font-semibold transition-colors ${
                          isPrimary
                            ? 'bg-brand text-white border-brand'
                            : 'bg-white text-[#0F172A] border-[#E2E8F0] hover:border-brand'
                        }`}
                      >
                        {em} <span className="opacity-75">({tag})</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Connected Accounts (Google & Apple — always visible) */}
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Connected sign-in accounts
            </label>
            {linkStatus && <p className="text-xs font-semibold text-emerald-700 mb-2">{linkStatus}</p>}
            {linkError && <p className="text-xs font-semibold text-red-600 mb-2">{linkError}</p>}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Google */}
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-white border border-[#E2E8F0] flex items-center justify-center shrink-0">
                    <FcGoogle className="text-lg" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A]">Google</p>
                    <p className="text-[11px] text-[#475569] truncate">
                      {currentUser?.googleLinked
                        ? currentUser.googleEmail || 'Connected'
                        : 'Not connected'}
                    </p>
                  </div>
                </div>
                {currentUser?.googleLinked ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                    <FaCheckCircle size={9} /> Connected
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleLinkGoogle}
                    disabled={linking}
                    className="px-3 py-1.5 rounded-lg bg-white border border-[#E2E8F0] hover:border-brand text-xs font-semibold text-[#0F172A] hover:text-brand transition-colors shrink-0 disabled:opacity-50"
                  >
                    {linking ? '...' : 'Connect'}
                  </button>
                )}
              </div>

              {/* Apple */}
              <div className="p-3.5 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] flex items-center justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="w-8 h-8 rounded-lg bg-[#081B33] text-white flex items-center justify-center shrink-0">
                    <FaApple className="text-base" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A]">Apple</p>
                    <p className="text-[11px] text-[#475569] truncate">
                      {currentUser?.appleLinked
                        ? currentUser.appleEmail || 'Connected'
                        : 'Not connected'}
                    </p>
                  </div>
                </div>
                {currentUser?.appleLinked ? (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                    <FaCheckCircle size={9} /> Connected
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleLinkApple}
                    disabled={linking}
                    className="px-3 py-1.5 rounded-lg bg-[#081B33] hover:bg-black text-white text-xs font-semibold transition-colors shrink-0 disabled:opacity-50"
                  >
                    {linking ? '...' : 'Connect'}
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Student Verification Email (separate entity, 15-day re-verify) */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="text-xs font-semibold text-[#475569] inline-flex items-center gap-1.5">
                <FaGraduationCap className="text-[#0A6FD8]" size={12} />
                <span>Verified student email</span>
              </label>
              <button
                type="button"
                onClick={() => setStudentModalOpen(true)}
                className="text-xs font-semibold text-brand hover:underline"
              >
                {studentVerification ? 'Re-verify (15-day)' : 'Verify college email'}
              </button>
            </div>
            {studentVerification ? (
              <div className="px-4 py-3 rounded-xl bg-emerald-50/60 border border-emerald-200/80 text-sm font-medium text-[#0F172A] flex flex-wrap items-center justify-between gap-2">
                <div className="min-w-0">
                  <p className="truncate font-semibold text-[#081B33]">
                    {studentVerification.email}
                  </p>
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    Valid until{' '}
                    {studentVerification.expiresAt.toLocaleDateString('en-IN', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}{' '}
                    · Renews every 15 days
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-white border border-emerald-200 px-2.5 py-0.5 rounded-full shrink-0">
                  <FaCheckCircle size={10} /> Verified
                </span>
              </div>
            ) : (
              <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-xs text-[#475569] flex items-center justify-between gap-3">
                <span>Not verified yet. Verify your college email (.edu.in / .ac.in) to unlock Student Plans.</span>
                <button
                  type="button"
                  onClick={() => setStudentModalOpen(true)}
                  className="px-3 py-1.5 rounded-lg bg-[#081B33] hover:bg-[#0A6FD8] text-white text-xs font-semibold transition-colors shrink-0"
                >
                  Verify
                </button>
              </div>
            )}
          </div>

          {/* Member Since */}
          <div>
            <label className="block text-xs font-semibold text-[#475569] mb-1.5">
              Member since
            </label>
            <div className="px-4 py-3 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] text-sm font-medium text-[#0F172A]">
              {formatDate(currentUser?.createdAt)}
            </div>
          </div>
        </div>
      </section>

      {/* Saved Addresses Section */}
      <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-6">
        <div className="mb-5">
          <h2 className="font-display text-lg font-bold text-[#0F172A]">Saved Pune addresses</h2>
          <p className="text-xs text-[#475569] mt-0.5">
            Synced directly with your Andes mobile app address book.
          </p>
        </div>
        <AddressList selectable={false} />
      </section>

      <StudentVerificationModal
        open={studentModalOpen}
        onClose={() => setStudentModalOpen(false)}
        onVerified={(verification) => {
          setStudentVerification(verification);
          toast.success('Student email verified! You can now access Student Plans.');
        }}
      />
    </div>
  );
};

export default Profile;

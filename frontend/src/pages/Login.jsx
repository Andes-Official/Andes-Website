import React, { useState, useEffect } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import { Helmet } from 'react-helmet-async';
import { FcGoogle } from 'react-icons/fc';
import { FaApple } from 'react-icons/fa';
import { toast } from 'react-toastify';
import { applyFriendReferralCode } from '../services/referralService';
import { trackEvent, trackError } from '../utils/analytics';
import SnowCap from '../components/holiday/SnowCap';

const Login = () => {
    const [mode, setMode] = useState('phone'); // 'phone' | 'email'
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [formattedPhone, setFormattedPhone] = useState('');
    const [confirmationResult, setConfirmationResult] = useState(null);
    const [needsName, setNeedsName] = useState(false);
    const [fullNameInput, setFullNameInput] = useState('');
    const [referralCodeInput, setReferralCodeInput] = useState(() => {
        try {
            const params = new URLSearchParams(window.location.search);
            return String(params.get('ref') || params.get('referral') || '').trim().toUpperCase();
        } catch {
            return '';
        }
    });

    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [showReset, setShowReset] = useState(false);
    const [resetCooldown, setResetCooldown] = useState(() => {
        try {
            const lastAt = Number(localStorage.getItem('andes_reset_last_at') || 0);
            const remaining = Math.ceil((60000 - (Date.now() - lastAt)) / 1000);
            return remaining > 0 ? remaining : 0;
        } catch {
            return 0;
        }
    });

    const {
        sendPhoneOtp,
        verifyPhoneOtp,
        saveCustomerName,
        login,
        resetPassword,
        googleSignIn,
        appleSignIn,
        currentUser
    } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from = location.state?.from?.pathname || (typeof location.state?.from === 'string' ? location.state.from : '/dashboard');

    useEffect(() => {
        if (currentUser && !needsName) {
            const existingName = String(currentUser.name || currentUser.fullName || currentUser.displayName || '').trim();
            if (!existingName) {
                setNeedsName(true);
                return;
            }
            navigate(from, { replace: true });
        }
    }, [currentUser, needsName, navigate, from]);

    useEffect(() => {
        if (resetCooldown <= 0) return;
        const timer = setInterval(() => {
            setResetCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
        }, 1000);
        return () => clearInterval(timer);
    }, [resetCooldown]);

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        setLoading(true);
        try {
            const res = await sendPhoneOtp(phone, 'recaptcha-login-container');
            setConfirmationResult(res.confirmationResult);
            setFormattedPhone(res.phone);
            setOtpSent(true);
            trackEvent('OTP Requested', { source: 'login' });
            setMessage(`OTP sent to ${res.phone}`);
        } catch (err) {
            trackError('otp_send_failed', { code: err?.code, message: err?.message, context: 'login' });
            setError(err?.message || 'Failed to send OTP. Please check your mobile number.');
        }
        setLoading(false);
    };

    const handleVerifyOtp = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');
        if (!otp || otp.trim().length < 6) {
            return setError('Please enter the 6-digit OTP.');
        }
        setLoading(true);
        try {
            const { hydrated } = await verifyPhoneOtp(confirmationResult, otp);
            const existingName = String(hydrated?.name || hydrated?.fullName || hydrated?.displayName || '').trim();
            if (!existingName) {
                setNeedsName(true);
            } else {
                navigate(from, { replace: true });
            }
        } catch (err) {
            trackError('otp_verify_failed', { code: err?.code, message: err?.message, context: 'login' });
            setError(err?.message || 'Invalid or expired OTP. Please try again.');
        }
        setLoading(false);
    };

    const handleSaveMissingName = async (e) => {
        e.preventDefault();
        setError('');
        const clean = fullNameInput.trim();
        if (clean.length < 2) {
            return setError('Please enter your full name.');
        }
        setLoading(true);
        try {
            await saveCustomerName(clean);
            const cleanRef = referralCodeInput.trim().toUpperCase();
            if (cleanRef && currentUser?.uid && !currentUser?.referredBy) {
                try {
                    await applyFriendReferralCode(currentUser.uid, cleanRef);
                    trackEvent('Referral Code Applied', { source: 'first_login_otp', code: cleanRef });
                    toast.success('Referral code applied! Rewards unlock on your first order.');
                } catch (refErr) {
                    toast.info(refErr?.message || 'Could not apply that referral code. You can try again in Offers & Referrals.');
                }
            }
            setNeedsName(false);
            navigate(from, { replace: true });
        } catch (err) {
            setError(err?.message || 'Could not save your name. Please try again.');
        }
        setLoading(false);
    };

    const handleGoogleSignIn = async () => {
        if (loading) return;
        setError('');
        setMessage('');
        setLoading(true);
        try {
            await googleSignIn();
            navigate(from, { replace: true });
        } catch (err) {
            if (err?.code !== 'auth/popup-closed-by-user') {
                trackError('auth_failed', { code: err?.code, context: 'login_google' });
                if (err?.code === 'auth/user-disabled') {
                    setError('This legacy account was merged. Sign in with Mobile OTP once to finish syncing Google sign-in.');
                } else {
                    setError(err?.message || 'Failed to sign in with Google.');
                }
            }
        } finally {
            setLoading(false);
        }
    };

    const handleAppleSignIn = async () => {
        if (loading) return;
        setError('');
        setMessage('');
        setLoading(true);
        try {
            await appleSignIn();
            navigate(from, { replace: true });
        } catch (err) {
            if (err?.code !== 'auth/popup-closed-by-user') {
                trackError('auth_failed', { code: err?.code, context: 'login_apple' });
                if (err?.code === 'auth/operation-not-allowed') {
                    setError('Apple Sign-In is not enabled for web yet. Please use Mobile OTP or Google.');
                } else if (err?.code === 'auth/user-disabled') {
                    setError('This legacy account was merged. Sign in with Mobile OTP once to finish syncing.');
                } else {
                    setError(err?.message || 'Failed to sign in with Apple.');
                }
            }
        } finally {
            setLoading(false);
        }
    };

    const handleEmailSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (!email) {
            return setError('Please enter your email address');
        }
        if (!showReset && !password) {
            return setError('Please enter your password');
        }

        setLoading(true);
        try {
            if (showReset) {
                const cleanEmail = email.trim().toLowerCase();
                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
                    setError('Please enter a valid email address.');
                    setLoading(false);
                    return;
                }
                if (resetCooldown > 0) {
                    setError(`Please wait ${resetCooldown}s before sending another reset link.`);
                    setLoading(false);
                    return;
                }
                // Client-side hourly cap before invoking Cloud Function
                try {
                    const raw = JSON.parse(localStorage.getItem('andes_reset_history') || '[]');
                    const recent = raw.filter((ts) => Date.now() - ts < 3600000);
                    if (recent.length >= 3) {
                        setError('Too many password reset requests. Please try again in an hour.');
                        setLoading(false);
                        return;
                    }
                } catch {}

                const resetInfo = await resetPassword(cleanEmail);
                trackEvent('Password Reset Requested', { has_google: Boolean(resetInfo?.hasGoogle) });
                try {
                    localStorage.setItem('andes_reset_last_at', String(Date.now()));
                    const raw = JSON.parse(localStorage.getItem('andes_reset_history') || '[]');
                    const recent = raw.filter((ts) => Date.now() - ts < 3600000);
                    recent.push(Date.now());
                    localStorage.setItem('andes_reset_history', JSON.stringify(recent));
                } catch {}
                setResetCooldown(60);
                if (resetInfo?.hasGoogle && !resetInfo?.hasPassword) {
                    setMessage('Password reset link sent. Note: this account uses Google sign-in, so you can also tap Continue with Google.');
                } else {
                    setMessage('Check your email for a password reset link.');
                }
            } else {
                await login(email, password);
            }
        } catch (err) {
            trackError(showReset ? 'password_reset_failed' : 'auth_failed', {
                code: err?.code,
                context: showReset ? 'login_reset' : 'login_email',
            });
            if (showReset) {
                setError(err?.message || 'Failed to reset password. Check if the email is correct.');
            } else {
                setError('Invalid email or password. If you linked Google or Mobile, use Continue with Google or Mobile OTP.');
            }
        }
        setLoading(false);
    };

    return (
        <div className="holiday-winter-section pt-[120px] min-h-screen flex items-center justify-center bg-slate-50 pb-12 px-4 sm:px-6 lg:px-8">
            <Helmet>
                <title>{showReset ? 'Reset Password' : 'Log In'} - Andes Laundry</title>
                <meta name="description" content="Log in to your Andes Laundry account to schedule pickups, track orders, and manage your profile." />
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>
            <div data-snow-pile className="relative max-w-md w-full space-y-6 bg-white p-8 rounded-2xl shadow-soft border border-slate-100">
                <SnowCap variant="ledge" />
                <div className="text-center">
                    <h1 className="text-3xl font-extrabold text-slate-900">
                        {needsName ? 'One quick thing' : showReset ? 'Reset Password' : 'Welcome Back'}
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        {needsName
                            ? 'Add your full name so riders can address your pickup accurately'
                            : showReset
                            ? 'Enter your email to receive instructions'
                            : 'Sign in with your mobile number to stay synced with the Andes app'}
                    </p>
                </div>

                {!showReset && !needsName && (
                    <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                        <button
                            type="button"
                            onClick={() => {
                                setMode('phone');
                                setError('');
                                setMessage('');
                            }}
                            className={`py-2 text-sm font-semibold rounded-lg transition-colors ${
                                mode === 'phone' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            Mobile OTP
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setMode('email');
                                setError('');
                                setMessage('');
                            }}
                            className={`py-2 text-sm font-semibold rounded-lg transition-colors ${
                                mode === 'email' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-500 hover:text-slate-700'
                            }`}
                        >
                            Email / Social
                        </button>
                    </div>
                )}

                {error && (
                    <div className="bg-red-50 text-red-600 p-3 rounded-lg text-sm text-center">
                        {error}
                    </div>
                )}
                {message && (
                    <div className="bg-green-50 text-green-600 p-3 rounded-lg text-sm text-center">
                        {message}
                    </div>
                )}

                {needsName ? (
                    <form className="space-y-5" onSubmit={handleSaveMissingName}>
                        <Input
                            label="Full Name"
                            type="text"
                            placeholder="Your full name"
                            value={fullNameInput}
                            onChange={(e) => setFullNameInput(e.target.value)}
                            autoFocus
                        />
                        {!currentUser?.referredBy && (
                            <Input
                                label="Referral Code (Optional)"
                                type="text"
                                placeholder="Enter friend's referral code"
                                value={referralCodeInput}
                                onChange={(e) => setReferralCodeInput(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24))}
                            />
                        )}
                        <Button type="submit" className="w-full" isLoading={loading} variant="primary">
                            Save &amp; Continue
                        </Button>
                    </form>
                ) : mode === 'phone' && !showReset ? (
                    !otpSent ? (
                        <form className="space-y-5" onSubmit={handleSendOtp}>
                            <Input
                                label="Mobile Number (+91)"
                                type="tel"
                                placeholder="10-digit mobile number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            />
                            <Button type="submit" className="w-full" isLoading={loading} variant="primary">
                                Send OTP
                            </Button>
                        </form>
                    ) : (
                        <form className="space-y-5" onSubmit={handleVerifyOtp}>
                            <Input
                                label={`Enter 6-digit OTP sent to ${formattedPhone}`}
                                type="text"
                                inputMode="numeric"
                                placeholder="123456"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                            />
                            <Button type="submit" className="w-full" isLoading={loading} variant="primary">
                                Verify &amp; Sign In
                            </Button>
                            <button
                                type="button"
                                onClick={() => {
                                    setOtpSent(false);
                                    setOtp('');
                                    setError('');
                                    setMessage('');
                                }}
                                className="w-full text-sm text-slate-500 hover:text-slate-700"
                            >
                                Change mobile number
                            </button>
                        </form>
                    )
                ) : (
                    <>
                        {!showReset && (
                            <div className="space-y-2.5">
                                <Button
                                    variant="secondary"
                                    className="w-full flex items-center justify-center gap-3 py-3"
                                    onClick={handleGoogleSignIn}
                                    disabled={loading}
                                    type="button"
                                >
                                    <FcGoogle className="text-xl" />
                                    Continue with Google
                                </Button>

                                <button
                                    type="button"
                                    onClick={handleAppleSignIn}
                                    disabled={loading}
                                    className="w-full flex items-center justify-center gap-2.5 py-3 px-4 rounded-xl bg-[#081B33] hover:bg-black text-white font-semibold text-sm transition-colors disabled:opacity-50"
                                >
                                    <FaApple className="text-lg" />
                                    <span>Continue with Apple</span>
                                </button>

                                <div className="relative flex items-center justify-center text-sm mt-5 mb-5">
                                    <div className="absolute inset-0 flex items-center">
                                        <div className="w-full border-t border-slate-200"></div>
                                    </div>
                                    <span className="relative bg-white px-4 text-slate-500">Or continue with email</span>
                                </div>
                            </div>
                        )}

                        <form className="space-y-5" onSubmit={handleEmailSubmit}>
                            <div className="space-y-4">
                                <Input
                                    label="Email address"
                                    type="email"
                                    placeholder="you@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                                {!showReset && (
                                    <Input
                                        label="Password"
                                        type="password"
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                    />
                                )}
                            </div>

                            <div className="flex items-center justify-between">
                                {!showReset ? (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowReset(true);
                                            setError('');
                                            setMessage('');
                                        }}
                                        className="text-sm font-medium text-brand hover:text-brand-dark"
                                    >
                                        Forgot your password?
                                    </button>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setShowReset(false);
                                            setError('');
                                            setMessage('');
                                        }}
                                        className="text-sm font-medium text-slate-600 hover:text-slate-500"
                                    >
                                        Back to Login
                                    </button>
                                )}
                            </div>

                            <Button type="submit" className="w-full" isLoading={loading} disabled={showReset && resetCooldown > 0} variant="primary">
                                {showReset
                                    ? resetCooldown > 0
                                        ? `Wait ${resetCooldown}s`
                                        : 'Send Reset Link'
                                    : 'Sign In'}
                            </Button>
                        </form>
                    </>
                )}

                {!showReset && (
                    <div className="text-center">
                        <p className="text-sm text-slate-600">
                            New to Andes?{' '}
                            <Link to="/signup" className="font-medium text-brand hover:text-brand-dark transition-colors">
                                Sign up
                            </Link>
                        </p>
                    </div>
                )}

                <div id="recaptcha-login-container" />
            </div>
        </div>
    );
};

export default Login;

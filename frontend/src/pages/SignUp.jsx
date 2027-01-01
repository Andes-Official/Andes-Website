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

const SignUp = () => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [referralCode, setReferralCode] = useState(() => {
        try {
            const params = new URLSearchParams(window.location.search);
            return String(params.get('ref') || params.get('referral') || '').trim().toUpperCase();
        } catch {
            return '';
        }
    });
    const [otp, setOtp] = useState('');
    const [otpSent, setOtpSent] = useState(false);
    const [formattedPhone, setFormattedPhone] = useState('');
    const [confirmationResult, setConfirmationResult] = useState(null);
    const [error, setError] = useState('');
    const [message, setMessage] = useState('');
    const [loading, setLoading] = useState(false);

    const { sendPhoneOtp, verifyPhoneOtp, googleSignIn, appleSignIn, currentUser } = useAuth();
    const navigate = useNavigate();
    const location = useLocation();
    const from =
        location.state?.from?.pathname ||
        (typeof location.state?.from === 'string' ? location.state.from : '/dashboard');

    useEffect(() => {
        if (currentUser && !loading) {
            navigate(from, { replace: true });
        }
    }, [currentUser, loading, navigate, from]);

    const handleSendOtp = async (e) => {
        e.preventDefault();
        setError('');
        setMessage('');

        if (!name.trim()) {
            return setError('Please enter your full name.');
        }

        setLoading(true);
        try {
            const res = await sendPhoneOtp(phone, 'recaptcha-signup-container');
            setConfirmationResult(res.confirmationResult);
            setFormattedPhone(res.phone);
            setOtpSent(true);
            trackEvent('OTP Requested', { source: 'signup' });
            setMessage(`OTP sent to ${res.phone}`);
        } catch (err) {
            trackError('otp_send_failed', { code: err?.code, message: err?.message, context: 'signup' });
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
            const { user } = await verifyPhoneOtp(confirmationResult, otp, {
                name: name.trim(),
                fullName: name.trim(),
                email: email.trim(),
            });
            const cleanRef = referralCode.trim().toUpperCase();
            if (cleanRef && user?.uid) {
                try {
                    await applyFriendReferralCode(user.uid, cleanRef);
                    trackEvent('Referral Code Applied', { source: 'signup', code: cleanRef });
                    toast.success('Referral code applied! Rewards unlock on your first order.');
                } catch (refErr) {
                    toast.info(refErr?.message || 'Could not apply that referral code. You can try again in Offers & Referrals.');
                }
            }
            if (window.fbq) window.fbq('track', 'CompleteRegistration');
            navigate(from, { replace: true });
        } catch (err) {
            trackError('otp_verify_failed', { code: err?.code, message: err?.message, context: 'signup' });
            setError(err?.message || 'Invalid or expired OTP. Please try again.');
        }
        setLoading(false);
    };

    const handleGoogleSignIn = async () => {
        if (loading) return;
        setError('');
        setLoading(true);
        try {
            const user = await googleSignIn();
            const cleanRef = referralCode.trim().toUpperCase();
            if (cleanRef && user?.uid) {
                try {
                    await applyFriendReferralCode(user.uid, cleanRef);
                    trackEvent('Referral Code Applied', { source: 'signup_google', code: cleanRef });
                    toast.success('Referral code applied! Rewards unlock on your first order.');
                } catch (refErr) {
                    toast.info(refErr?.message || 'Could not apply that referral code.');
                }
            }
            navigate(from, { replace: true });
        } catch (err) {
            if (err?.code !== 'auth/popup-closed-by-user') {
                trackError('auth_failed', { code: err?.code, context: 'signup_google' });
                setError(err?.message || 'Failed to sign in with Google');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleAppleSignIn = async () => {
        if (loading) return;
        setError('');
        setLoading(true);
        try {
            await appleSignIn();
            navigate(from, { replace: true });
        } catch (err) {
            if (err?.code !== 'auth/popup-closed-by-user') {
                if (err?.code === 'auth/operation-not-allowed') {
                    setError('Apple Sign-In is not enabled for web yet. Please use Mobile OTP or Google.');
                } else {
                    setError(err?.message || 'Failed to sign in with Apple');
                }
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="holiday-winter-section mt-[80px] min-h-[calc(100vh-80px)] flex items-center justify-center bg-slate-50 pb-12 px-4 sm:px-6 lg:px-8">
            <Helmet>
                <title>Sign Up - Andes Laundry</title>
                <meta name="description" content="Create an account with Andes Laundry to schedule pickups and manage your laundry service orders." />
                <meta name="robots" content="noindex, nofollow" />
            </Helmet>
            <div data-snow-pile className="relative max-w-md w-full space-y-6 bg-white p-8 rounded-2xl shadow-soft border border-slate-100">
                <SnowCap variant="ledge" />
                <div className="text-center">
                    <h1 className="text-3xl font-extrabold text-slate-900">
                        Create your account
                    </h1>
                    <p className="mt-2 text-sm text-slate-600">
                        One Andes account across web and mobile
                    </p>
                </div>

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

                {!otpSent ? (
                    <form className="space-y-5" onSubmit={handleSendOtp}>
                        <div className="space-y-4">
                            <Input
                                label="Full Name"
                                type="text"
                                placeholder="Your full name"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                            />
                            <Input
                                label="Mobile Number (+91)"
                                type="tel"
                                placeholder="10-digit mobile number"
                                value={phone}
                                onChange={(e) => setPhone(e.target.value.replace(/\D/g, '').slice(0, 10))}
                            />
                            <Input
                                label="Email Address (Optional)"
                                type="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                            <Input
                                label="Referral Code (Optional)"
                                type="text"
                                placeholder="Enter friend's referral code"
                                value={referralCode}
                                onChange={(e) => setReferralCode(e.target.value.toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 24))}
                            />
                        </div>

                        <Button type="submit" className="w-full" isLoading={loading} variant="primary">
                            Send OTP &amp; Continue
                        </Button>
                        <p className="text-center text-xs text-slate-500">
                            By continuing, you agree to our{' '}
                            <Link to="/other" className="underline hover:text-slate-700">Terms &amp; Conditions</Link>{' '}
                            and{' '}
                            <Link to="/privacypolicy" className="underline hover:text-slate-700">Privacy Policy</Link>.
                        </p>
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
                            Verify &amp; Create Account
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
                            Edit details
                        </button>
                    </form>
                )}

                <div className="relative flex items-center justify-center text-sm">
                    <div className="absolute inset-0 flex items-center">
                        <div className="w-full border-t border-slate-200"></div>
                    </div>
                    <span className="relative bg-white px-4 text-slate-500">Or</span>
                </div>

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
                </div>

                <div className="text-center">
                    <p className="text-sm text-slate-600">
                        Already have an account?{' '}
                        <Link to="/login" className="font-medium text-brand hover:text-brand-dark transition-colors">
                            Sign in
                        </Link>
                    </p>
                </div>

                <div id="recaptcha-signup-container" />
            </div>
        </div>
    );
};

export default SignUp;

import React, { useEffect, useState, useCallback, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getAuth,
  signInWithCustomToken,
  sendEmailVerification,
  signOut,
} from 'firebase/auth';
import {
  FaGraduationCap,
  FaEnvelope,
  FaCheckCircle,
  FaTimes,
  FaRedo,
  FaArrowLeft,
} from 'react-icons/fa';
import { auth, firebaseConfig } from '../firebase';
import {
  looksLikeCollegeEmail,
  startStudentVerification,
  confirmStudentEmail,
} from '../services/subscriptionService';

/**
 * Editorial Student Email Verification modal — mirrors
 * `andes_now_user/lib/widgets/student_verification_sheet.dart`.
 *
 * Flow:
 * 1. User enters college email (.edu.in / .ac.in, or server-allowlisted domain).
 * 2. Calls `startStudentVerification` Cloud Function (attaches unverified email to Auth user).
 * 3. Refreshes Auth token & reloads user, then triggers Firebase `sendEmailVerification`.
 * 4. Quietly re-checks `confirmStudentEmail` when the browser tab regains focus,
 *    or when the user taps "I've verified".
 */
const StudentVerificationModal = ({ open, initialEmail = '', onClose, onVerified }) => {
  const [email, setEmail] = useState(initialEmail);
  const [linkSent, setLinkSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [info, setInfo] = useState('');
  const [resendIn, setResendIn] = useState(0);
  const busyRef = useRef(false);

  useEffect(() => {
    busyRef.current = busy;
  }, [busy]);

  useEffect(() => {
    if (open) {
      setEmail(initialEmail || '');
      setLinkSent(false);
      setError('');
      setInfo('');
      setResendIn(0);
    }
  }, [open, initialEmail]);

  useEffect(() => {
    if (resendIn <= 0) return undefined;
    const t = window.setInterval(() => {
      setResendIn((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(t);
  }, [resendIn]);

  const formatError = (err) => {
    if (err?.code === 'auth/too-many-requests') {
      return 'Too many attempts. Please wait a few minutes and try again.';
    }
    const msg = String(err?.message || '').replace(/^Firebase:\s*/i, '').trim();
    return msg || 'Something went wrong. Please check your internet and try again.';
  };

  const handleConfirm = useCallback(
    async ({ quiet = false } = {}) => {
      if (busyRef.current) return;
      setBusy(true);
      if (!quiet) setError('');
      try {
        const res = await confirmStudentEmail();
        if (res.verified && res.verification) {
          onVerified?.(res.verification);
          onClose?.();
          return;
        }
        if (!quiet) {
          setError(res.message);
        }
      } catch (err) {
        if (!quiet) setError(formatError(err));
      } finally {
        setBusy(false);
      }
    },
    [onVerified, onClose]
  );

  // When returning from their email tab/app, quietly verify if they tapped the link
  useEffect(() => {
    if (!open || !linkSent) return undefined;
    const checkOnReturn = () => {
      if (document.visibilityState === 'visible' && !busyRef.current) {
        handleConfirm({ quiet: true });
      }
    };
    window.addEventListener('focus', checkOnReturn);
    document.addEventListener('visibilitychange', checkOnReturn);
    return () => {
      window.removeEventListener('focus', checkOnReturn);
      document.removeEventListener('visibilitychange', checkOnReturn);
    };
  }, [open, linkSent, handleConfirm]);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape' && !busy) onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, busy, onClose]);

  if (!open) return null;

  const handleSend = async (e) => {
    e?.preventDefault();
    const cleaned = String(email || '').trim().toLowerCase();
    if (!looksLikeCollegeEmail(cleaned)) {
      setError('Use your college email (ending in .edu.in or .ac.in).');
      return;
    }

    setBusy(true);
    setError('');
    setInfo('');
    try {
      const startRes = await startStudentVerification(cleaned);
      if (startRes?.helperToken) {
        // Send verification link via an isolated secondary Firebase Auth instance
        // so the customer's primary session & Google/Email login are NEVER touched.
        const helperApp = getApps().some((a) => a.name === 'andes-student-verify-helper')
          ? getApp('andes-student-verify-helper')
          : initializeApp(firebaseConfig, 'andes-student-verify-helper');
        const helperAuth = getAuth(helperApp);
        try {
          const cred = await signInWithCustomToken(helperAuth, startRes.helperToken);
          await sendEmailVerification(cred.user);
        } finally {
          await signOut(helperAuth).catch(() => {});
        }
      } else {
        const user = auth.currentUser;
        if (!user) {
          throw new Error('Please sign in again to verify your student email.');
        }
        await user.reload();
        await sendEmailVerification(auth.currentUser);
      }
      setLinkSent(true);
      setInfo('Verification link sent! Check your inbox (and Spam folder).');
      setResendIn(30);
    } catch (err) {
      setError(formatError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[130] bg-[#07172C]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={() => !busy && onClose?.()}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Student email verification"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md bg-white rounded-t-[1.75rem] sm:rounded-[1.75rem] border border-[#E5E1D8] shadow-[0_28px_70px_-14px_rgba(8,27,51,0.34)] overflow-hidden"
      >
        {/* Deep Ink Editorial Header */}
        <div className="relative bg-[#07172C] text-white px-6 py-5 flex items-center justify-between gap-3 overflow-hidden">
          <div
            className="pointer-events-none absolute -top-12 -right-12 w-36 h-36 rounded-full opacity-35 blur-2xl"
            style={{ background: 'radial-gradient(circle, #0A6FD8 0%, transparent 70%)' }}
          />
          <div className="relative z-10 flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/10 border border-white/15 text-[#7CC4FF] flex items-center justify-center shrink-0">
              <FaGraduationCap size={18} />
            </div>
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#7CC4FF]">
                Student Verification
              </p>
              <h3 className="font-display text-lg font-bold tracking-[-0.02em] leading-tight">
                {linkSent ? 'Check your college inbox' : 'Verify you are a student'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            disabled={busy}
            onClick={onClose}
            aria-label="Close modal"
            className="relative z-10 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/90 flex items-center justify-center transition-colors shrink-0 disabled:opacity-40"
          >
            <FaTimes size={12} />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 bg-[#FAF9F6]">
          <p className="text-sm text-[#475569] leading-relaxed">
            {linkSent ? (
              <>
                We sent a verification link to{' '}
                <span className="font-semibold text-[#081B33] break-all">
                  {email.trim().toLowerCase()}
                </span>
                . Open the email (check Spam too), tap the link, then come back here.
              </>
            ) : (
              <>
                Student plans are exclusively for college students. Enter your college email and
                we&apos;ll send a link to confirm it. One verification lasts{' '}
                <span className="font-semibold text-[#081B33]">15 days</span>.
              </>
            )}
          </p>

          {!linkSent && (
            <form onSubmit={handleSend} className="space-y-4">
              <div>
                <label
                  htmlFor="student-college-email"
                  className="block text-xs font-semibold text-[#475569] mb-1.5"
                >
                  College email address
                </label>
                <div className="relative">
                  <FaEnvelope
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                    size={13}
                  />
                  <input
                    id="student-college-email"
                    type="email"
                    autoComplete="email"
                    autoFocus
                    disabled={busy}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (error) setError('');
                    }}
                    placeholder="name@college.edu.in"
                    className="input-field pl-10 bg-white"
                  />
                </div>
                <p className="text-[11px] text-[#64748B] mt-1.5">
                  Accepts official college domains ending in <span className="font-mono">.edu.in</span> or{' '}
                  <span className="font-mono">.ac.in</span>.
                </p>
              </div>

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700 leading-relaxed">
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={busy || !email.trim()}
                className="btn-primary w-full py-3 text-sm disabled:opacity-50"
              >
                {busy ? 'Sending verification link...' : 'Send verification link'}
              </button>
            </form>
          )}

          {linkSent && (
            <div className="space-y-4">
              {info && !error && (
                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-medium text-emerald-800 flex items-start gap-2">
                  <FaCheckCircle className="mt-0.5 shrink-0 text-emerald-600" size={13} />
                  <span>{info}</span>
                </div>
              )}

              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3.5 py-2.5 text-xs font-medium text-red-700 leading-relaxed">
                  {error}
                </div>
              )}

              <button
                type="button"
                disabled={busy}
                onClick={() => handleConfirm({ quiet: false })}
                className="btn-primary w-full py-3 text-sm disabled:opacity-50"
              >
                {busy ? 'Checking verification...' : "I've verified"}
              </button>

              <div className="flex items-center justify-between pt-1 text-xs">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setLinkSent(false);
                    setError('');
                    setInfo('');
                  }}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#475569] hover:text-[#081B33] disabled:opacity-50"
                >
                  <FaArrowLeft size={10} />
                  <span>Change email</span>
                </button>
                <button
                  type="button"
                  disabled={busy || resendIn > 0}
                  onClick={handleSend}
                  className="inline-flex items-center gap-1.5 font-semibold text-[#0A6FD8] hover:text-[#0859B0] disabled:text-slate-400"
                >
                  <FaRedo size={10} />
                  <span>{resendIn > 0 ? `Resend in ${resendIn}s` : 'Resend link'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentVerificationModal;

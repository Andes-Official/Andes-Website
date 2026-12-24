import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  FaTimes,
  FaChevronRight,
  FaArrowLeft,
  FaComments,
  FaMapMarkerAlt,
  FaClock,
  FaTimesCircle,
  FaReceipt,
  FaUserSlash,
  FaQuestionCircle,
  FaBoxOpen,
  FaExclamationTriangle,
  FaTshirt,
  FaExchangeAlt,
  FaRupeeSign,
} from 'react-icons/fa';

const SORRY_NOTE =
  "We're really sorry about this. Chat with Shreya, our 24/7 assistant: she can see this order and will raise a ticket for our team if it needs one.";

export function shortOrderId(id) {
  const t = String(id || '').trim();
  return `#${(t.length > 8 ? t.slice(-8) : t).toUpperCase()}`;
}

export function getOrderHelpIssues(status) {
  const s = String(status || '').toLowerCase();
  const other = {
    title: 'Something else',
    icon: FaQuestionCircle,
    note: 'Tell Shreya what you need help with and she will sort it out or pass it to our team.',
  };
  const payment = {
    title: 'Billing or payment issue',
    icon: FaReceipt,
    note: 'Charged twice, a wrong amount, or a payment that failed? Shreya can check this order and raise a ticket.',
  };
  const rider = {
    title: 'Report rider behaviour',
    icon: FaUserSlash,
    note: SORRY_NOTE,
  };

  if (s.includes('cancel')) {
    return [
      {
        title: 'Refund for this order',
        icon: FaRupeeSign,
        note: 'Paid for this order? Shreya can check the refund and raise a ticket if it is missing.',
      },
      {
        title: 'Why was my order cancelled?',
        icon: FaTimesCircle,
        note: 'Shreya can tell you what happened with this order.',
      },
      other,
    ];
  }

  if (s.includes('deliver') || s.includes('complet')) {
    return [
      { title: 'Items missing', icon: FaBoxOpen, note: SORRY_NOTE },
      { title: 'Item damaged or stained', icon: FaExclamationTriangle, note: SORRY_NOTE },
      { title: 'Not cleaned or ironed properly', icon: FaTshirt, note: SORRY_NOTE },
      { title: 'Wrong items returned', icon: FaExchangeAlt, note: SORRY_NOTE },
      payment,
      rider,
      other,
    ];
  }

  return [
    {
      title: 'Where is my order?',
      icon: FaMapMarkerAlt,
      note: 'Shreya can see where this order is right now and when it will reach you.',
    },
    {
      title: 'Change pickup or delivery time',
      icon: FaClock,
      note: 'Shreya can move your pickup or delivery to another slot.',
    },
    {
      title: 'Cancel my order',
      icon: FaTimesCircle,
      note: 'Shreya can cancel this order for you if it has not been picked up yet.',
    },
    payment,
    rider,
    other,
  ];
}

/**
 * Zepto-style order help modal mirroring `andes_now_user/lib/screen/help/order_help.dart`:
 * pick issue -> read short note -> launch Shreya chat pre-filled with order ID + issue
 * (falls back to Complaints page when AI chat is off).
 */
const OrderHelpModal = ({ order, aiChatEnabled = true, onClose }) => {
  const navigate = useNavigate();
  const [selectedIssue, setSelectedIssue] = useState(null);

  useEffect(() => {
    setSelectedIssue(null);
  }, [order?.id]);

  useEffect(() => {
    if (!order) return undefined;
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [order, onClose]);

  if (!order) return null;

  const shortId = shortOrderId(order.id);
  const issues = getOrderHelpIssues(order.status);

  const handleChatWithShreya = () => {
    if (!selectedIssue) return;
    if (!aiChatEnabled) {
      onClose?.();
      navigate('/dashboard/complaints', {
        state: { orderId: order.id, issue: selectedIssue.title },
      });
      return;
    }
    window.dispatchEvent(
      new CustomEvent('andes:open-shreya', {
        detail: {
          topic: `Order ${shortId} · ${selectedIssue.title}`,
          startMessage: `I need help with my order ${shortId} (order ID: ${order.id}). Issue: ${selectedIssue.title}.`,
        },
      })
    );
    onClose?.();
  };

  return (
    <div
      className="fixed inset-0 z-[125] bg-[#07172C]/55 backdrop-blur-[2px] flex items-end sm:items-center justify-center p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Order help"
        onClick={(e) => e.stopPropagation()}
        className="w-full sm:max-w-md max-h-[88vh] bg-white rounded-t-[1.75rem] sm:rounded-[1.75rem] border border-[#E5E1D8] shadow-[0_28px_70px_-14px_rgba(8,27,51,0.34)] flex flex-col overflow-hidden"
      >
        {/* Header */}
        <div className="bg-[#07172C] text-white px-5 py-4 flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            {selectedIssue && (
              <button
                type="button"
                onClick={() => setSelectedIssue(null)}
                aria-label="Back to issues"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors shrink-0"
              >
                <FaArrowLeft size={11} />
              </button>
            )}
            <div className="min-w-0">
              <p className="font-mono text-[10px] uppercase tracking-wider text-[#7CC4FF]">
                Order {shortId}
              </p>
              <h3 className="font-display text-base font-bold leading-tight truncate">
                {selectedIssue ? 'Get help' : 'Need help with this order?'}
              </h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close help"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-white/90 flex items-center justify-center transition-colors shrink-0"
          >
            <FaTimes size={12} />
          </button>
        </div>

        {/* Body */}
        <div className="p-5 overflow-y-auto bg-[#FAF9F6] space-y-4">
          {!selectedIssue ? (
            <div className="bg-white rounded-2xl border border-[#E5E1D8] divide-y divide-slate-100 overflow-hidden">
              {issues.map((issue) => {
                const Icon = issue.icon;
                return (
                  <button
                    key={issue.title}
                    type="button"
                    onClick={() => setSelectedIssue(issue)}
                    className="w-full px-4 py-3.5 text-left flex items-center justify-between gap-3 hover:bg-[#F4F9FF] transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#EDF5FD] text-[#0A6FD8] flex items-center justify-center shrink-0">
                        <Icon size={13} />
                      </div>
                      <span className="text-sm font-semibold text-[#081B33] truncate">
                        {issue.title}
                      </span>
                    </div>
                    <FaChevronRight size={11} className="text-slate-400 shrink-0" />
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="bg-white rounded-2xl border border-[#E5E1D8] p-4 space-y-2">
                <p className="font-display text-base font-bold text-[#081B33]">
                  {selectedIssue.title}
                </p>
                <p className="text-xs font-mono text-[#64748B]">Order {shortId}</p>
                <p className="text-sm text-[#334155] leading-relaxed pt-1">
                  {selectedIssue.note}
                </p>
              </div>

              <div className="space-y-2.5">
                <p className="text-xs font-bold text-[#081B33]">Still need support?</p>
                <button
                  type="button"
                  onClick={handleChatWithShreya}
                  className="btn-primary w-full py-3 text-sm inline-flex items-center justify-center gap-2"
                >
                  <FaComments size={14} />
                  <span>{aiChatEnabled ? 'Chat with Shreya' : 'Raise a complaint'}</span>
                </button>
                <p className="text-[11px] text-center text-[#64748B]">
                  Available 24/7 · usually replies in a few seconds
                </p>
                {aiChatEnabled && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose?.();
                      navigate('/dashboard/complaints', {
                        state: { orderId: order.id, issue: selectedIssue.title },
                      });
                    }}
                    className="w-full text-center text-xs font-semibold text-[#475569] hover:text-[#0A6FD8] py-1"
                  >
                    Or raise a complaint form instead
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderHelpModal;

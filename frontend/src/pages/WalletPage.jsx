import React, { useEffect, useMemo, useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';
import { trackEvent, trackRevenue } from '../utils/analytics';
import { getActiveSubscriptionSummary } from '../services/subscriptionService';
import { getTierTheme } from '../utils/tierTheme';
import {
  subscribeToWallet,
  subscribeToWalletTransactions,
  creditWalletTopUp,
  creditWalletTopUpZoho,
} from '../services/walletService';
import { payWithZoho, refundZohoPayment } from '../services/zohoPaymentService';
import {
  FaWallet,
  FaArrowDown,
  FaArrowUp,
  FaPlus,
  FaInfoCircle,
  FaShoppingBag,
} from 'react-icons/fa';

const PRESET_AMOUNTS = [100, 250, 500, 1000];

const formatTxDate = (ts) => {
  if (!ts) return '';
  const d = ts.toDate ? ts.toDate() : new Date(ts);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

const WalletPage = () => {
  const { currentUser } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [wallet, setWallet] = useState({ balance: 0, held: 0, spendable: 0, loading: true });
  const [transactions, setTransactions] = useState([]);
  const [txLoading, setTxLoading] = useState(true);
  const [topUpAmount, setTopUpAmount] = useState('500');
  const [toppingUp, setToppingUp] = useState(false);
  const activeSub = useMemo(() => getActiveSubscriptionSummary(currentUser), [currentUser]);
  const tierTheme = activeSub.active ? getTierTheme(activeSub) : null;

  useEffect(() => {
    if (!currentUser?.uid) return;
    const unsubWallet = subscribeToWallet(currentUser.uid, setWallet);
    const unsubTx = subscribeToWalletTransactions(
      currentUser.uid,
      (list) => {
        setTransactions(list);
        setTxLoading(false);
      },
      () => setTxLoading(false)
    );
    return () => {
      unsubWallet();
      unsubTx();
    };
  }, [currentUser?.uid]);

  // Verify returning PhonePe top-up callback if `merchantTransactionId` is present in URL
  useEffect(() => {
    const txnId = searchParams.get('merchantTransactionId');
    if (!txnId || !currentUser?.uid) return;

    let active = true;
    creditWalletTopUp(txnId)
      .then((res) => {
        if (!active) return;
        if (res?.status === 'COMPLETED') {
          toast.success('Wallet top-up credited!');
          const creditedAmount = Number(res?.amount || 0);
          trackEvent('Wallet Top Up Completed', {
            transaction_id: txnId,
            amount: creditedAmount,
          });
          if (creditedAmount > 0) {
            trackRevenue({
              productId: 'andes_wallet_topup',
              price: creditedAmount,
              quantity: 1,
              revenueType: 'wallet_topup',
              properties: { transaction_id: txnId },
            });
          }
        } else {
          toast.info('Payment is still processing. Your wallet will update once confirmed.');
        }
      })
      .catch(() => {
        if (active) toast.warn('Could not confirm top-up yet. Please check back in a moment.');
      })
      .finally(() => {
        if (active) {
          const next = new URLSearchParams(searchParams);
          next.delete('merchantTransactionId');
          setSearchParams(next, { replace: true });
        }
      });

    return () => {
      active = false;
    };
  }, [searchParams, setSearchParams, currentUser?.uid]);

  const handleTopUp = async (e) => {
    e.preventDefault();
    const numeric = Number(topUpAmount);
    if (!Number.isFinite(numeric) || numeric < 50 || numeric > 10000) {
      toast.error('Please enter an amount between ₹50 and ₹10,000.');
      return;
    }

    setToppingUp(true);
    trackEvent('Wallet Top Up Initiated', { amount: numeric });
    let zohoPayment = null;
    try {
      zohoPayment = await payWithZoho({
        amount: numeric,
        description: 'Andes Wallet top-up',
        name: currentUser?.name || currentUser?.fullName || '',
        email: currentUser?.email || '',
        phone: currentUser?.mobile || currentUser?.phoneNumber || '',
      });
      const res = await creditWalletTopUpZoho({
        paymentId: zohoPayment.payment_id,
        sessionId: zohoPayment.payments_session_id,
        signature: zohoPayment.signature,
      });
      if (res?.status === 'COMPLETED') {
        toast.success(`₹${numeric} added to your Andes Wallet!`);
      } else {
        toast.info('Payment received. Your wallet will update shortly.');
      }
    } catch (err) {
      if (zohoPayment?.payment_id) {
        const refunded = await refundZohoPayment({
          paymentId: zohoPayment.payment_id,
          sessionId: zohoPayment.payments_session_id,
          signature: zohoPayment.signature,
        }).catch(() => null);
        toast.error(
          refunded
            ? `${err?.message || 'Could not credit wallet.'} Your Zoho payment was refunded.`
            : err?.message || 'Could not credit wallet top-up. Please contact support.'
        );
      } else {
        toast.error(err?.message || 'Could not complete wallet top-up.');
      }
    } finally {
      setToppingUp(false);
    }
  };

  return (
    <div className="space-y-6">
      <Helmet>
        <title>Andes Wallet | Andes Laundry</title>
      </Helmet>

      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#081B33]">
          Andes Wallet
        </h1>
        <p className="text-sm text-[#526071] mt-0.5">
          Your live balance synced with the Andes mobile app, spendable directly at checkout.
        </p>
      </div>

      {/* Balance + Top-up Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Balance Summary Card (Rank-styled when member holds a tier) */}
        <section
          className={`relative overflow-hidden lg:col-span-5 rounded-2xl border p-6 flex flex-col justify-between space-y-6 ${
            tierTheme ? tierTheme.softSurface : 'bg-[#FDFCFA] border-[#E5E1D8] text-[#081B33]'
          }`}
        >
          {tierTheme && (
            <span aria-hidden="true" className={`absolute left-0 top-0 bottom-0 w-1 ${tierTheme.softAccentSpine}`} />
          )}
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className={`font-mono text-[10px] font-semibold uppercase tracking-[0.18em] ${tierTheme ? tierTheme.softEyebrow : 'text-[#64748B]'}`}>
                {tierTheme ? tierTheme.code : 'Available Balance'}
              </span>
              <FaWallet size={14} className={tierTheme ? tierTheme.softEyebrow : 'text-[#64748B]'} />
            </div>

            {wallet.loading ? (
              <div className="h-10 w-32 bg-current/10 rounded-lg mt-3 animate-pulse" />
            ) : (
              <p className="font-display text-4xl font-bold tabular-nums mt-2.5 tracking-tight">
                ₹{wallet.spendable.toFixed(0)}
              </p>
            )}

            {tierTheme && (
              <p className={`text-xs mt-2 ${tierTheme.softMuted}`}>
                {activeSub.unlimited
                  ? 'Team All-Access active · every order is ₹0'
                  : activeSub.walletCashbackPercent > 0
                  ? `${activeSub.label || tierTheme.shortName} · earning ${activeSub.walletCashbackPercent}% cashback`
                  : `${activeSub.label || tierTheme.shortName} active`}
              </p>
            )}

            {wallet.held > 0 && (
              <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-xl px-3 py-2 mt-3">
                ₹{wallet.held.toFixed(0)} of total ₹{wallet.balance.toFixed(0)} is held for an active campaign bundle.
              </p>
            )}
          </div>

          <div className={`space-y-3 pt-4 border-t ${tierTheme ? tierTheme.softRule : 'border-[#E5E1D8]'}`}>
            <p className={`text-xs leading-relaxed ${tierTheme ? tierTheme.softMuted : 'text-[#526071]'}`}>
              Wallet credits come from refunds, referral rewards, cashback, and top-ups. All balance updates are server-verified.
            </p>
            <Link
              to="/services"
              className={`inline-flex items-center justify-center gap-2 w-full py-2.5 px-4 rounded-xl border text-xs font-semibold transition-colors ${
                tierTheme ? tierTheme.softCtaSecondary : 'bg-white hover:bg-[#F7F5F0] text-[#081B33] border-[#E5E1D8]'
              }`}
            >
              <FaShoppingBag size={11} />
              <span>{activeSub.unlimited ? 'Place ₹0 order' : 'Use balance on a new order'}</span>
            </Link>
          </div>
        </section>

        {/* Top-up Card */}
        <section className="lg:col-span-7 bg-[#FDFCFA] rounded-2xl border border-[#E5E1D8] p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#081B33]">Add money to wallet</h2>
            <p className="text-xs text-[#526071] mt-0.5">
              Quickly top up your Andes Wallet for faster one-tap checkout.
            </p>
          </div>

          <form onSubmit={handleTopUp} className="space-y-4">
            <div className="flex flex-wrap gap-2">
              {PRESET_AMOUNTS.map((amt) => {
                const active = Number(topUpAmount) === amt;
                return (
                  <button
                    key={amt}
                    type="button"
                    onClick={() => setTopUpAmount(String(amt))}
                    className={`px-4 py-2 rounded-xl border text-sm font-semibold transition-colors ${
                      active
                        ? 'bg-[#081B33] text-[#FDFCFA] border-[#081B33]'
                        : 'bg-[#F7F5F0] text-[#081B33] border-[#E5E1D8] hover:border-[#081B33]/35'
                    }`}
                  >
                    +₹{amt}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <div className="relative flex-1">
                <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-[#526071]">
                  ₹
                </span>
                <input
                  type="number"
                  min={50}
                  max={10000}
                  value={topUpAmount}
                  onChange={(e) => setTopUpAmount(e.target.value)}
                  className="input-field pl-8"
                  placeholder="Enter amount"
                />
              </div>
              <button
                type="submit"
                disabled={toppingUp}
                className="btn-primary px-6 py-3 shrink-0"
              >
                <FaPlus size={11} />
                <span>{toppingUp ? 'Starting...' : `Add ₹${topUpAmount || 0}`}</span>
              </button>
            </div>

            <div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-[#F7F5F0] border border-[#E5E1D8] text-xs text-[#526071]">
              <FaInfoCircle className="text-[#081B33] mt-0.5 shrink-0" />
              <span>
                Secured via Zoho Payments (UPI, cards, net banking, and wallets). Wallet balance syncs instantly with the Andes mobile app.
              </span>
            </div>
          </form>
        </section>
      </div>

      {/* Transaction Ledger */}
      <section className="bg-[#FDFCFA] rounded-2xl border border-[#E5E1D8] overflow-hidden">
        <div className="px-6 py-4 border-b border-[#E5E1D8] flex items-center justify-between">
          <h2 className="font-display text-base font-bold text-[#081B33]">Transaction history</h2>
          <span className="font-mono text-[11px] text-[#64748B]">{transactions.length} entries</span>
        </div>

        {txLoading ? (
          <div className="p-6 space-y-3 animate-pulse">
            {[1, 2, 3].map((n) => (
              <div key={n} className="h-12 bg-slate-100 rounded-xl" />
            ))}
          </div>
        ) : transactions.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-semibold text-[#0F172A]">No wallet transactions yet</p>
            <p className="text-xs text-[#475569] mt-1">
              Referral rewards, order refunds, and wallet spends will appear here in real time.
            </p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {transactions.map((tx) => {
              const rawType = String(tx.type || '').toLowerCase();
              const isCredit =
                rawType.includes('credit') ||
                rawType.includes('refund') ||
                rawType.includes('topup') ||
                rawType.includes('reward') ||
                rawType.includes('cashback') ||
                Number(tx.amount || 0) > 0 && !rawType.includes('debit') && !rawType.includes('spend');
              const displayAmount = Math.abs(Number(tx.amount || 0));

              return (
                <div
                  key={tx.id}
                  className="px-6 py-4 flex items-center justify-between gap-4 hover:bg-slate-50/70 transition-colors"
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isCredit
                          ? 'bg-emerald-50 text-emerald-600'
                          : 'bg-slate-100 text-[#475569]'
                      }`}
                    >
                      {isCredit ? <FaArrowDown size={12} /> : <FaArrowUp size={12} />}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-[#0F172A] truncate">
                        {tx.description || tx.reason || (isCredit ? 'Wallet credit' : 'Order payment')}
                      </p>
                      <p className="text-xs text-[#475569]">
                        {formatTxDate(tx.timestamp || tx.createdAt)}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`font-display font-bold text-sm shrink-0 ${
                      isCredit ? 'text-emerald-600' : 'text-[#0F172A]'
                    }`}
                  >
                    {isCredit ? '+' : '-'}₹{displayAmount.toFixed(0)}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};

export default WalletPage;

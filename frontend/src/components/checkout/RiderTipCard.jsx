import React, { useState } from 'react';
import { FaMotorcycle } from 'react-icons/fa';

const DEFAULT_PRESETS = [10, 20, 30];
const DEFAULT_MAX_TIP = 200;

const formatRupees = (val) => {
  const n = Number(val || 0);
  return Number.isInteger(n) ? `₹${n}` : `₹${n.toFixed(2)}`;
};

/**
 * Optional "Give a tip to rider" card at checkout.
 * Mirrors `andes_now_user/lib/widgets/rider_tip_card.dart` in the Andes web design system.
 */
const RiderTipCard = ({
  selected = 0,
  presets = DEFAULT_PRESETS,
  maxTip = DEFAULT_MAX_TIP,
  onChange,
}) => {
  const [showCustom, setShowCustom] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const [customError, setCustomError] = useState('');

  const safePresets = Array.isArray(presets) && presets.length > 0 ? presets : DEFAULT_PRESETS;
  const isCustomSelected = selected > 0 && !safePresets.includes(selected);

  const handleOpenCustom = () => {
    setCustomError('');
    setCustomInput(isCustomSelected ? String(Math.round(selected)) : '');
    setShowCustom((prev) => !prev);
  };

  const handleApplyCustom = (e) => {
    e.preventDefault();
    const numeric = Number(String(customInput || '').trim());
    if (!Number.isFinite(numeric) || numeric <= 0) {
      setCustomError('Enter a valid amount');
      return;
    }
    if (numeric > maxTip) {
      setCustomError(`Maximum tip is ${formatRupees(maxTip)}`);
      return;
    }
    setCustomError('');
    setShowCustom(false);
    onChange?.(Math.round(numeric));
  };

  return (
    <section className="bg-white rounded-2xl border border-[#E2E8F0] shadow-soft p-5 space-y-3.5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-brand-light text-brand flex items-center justify-center shrink-0">
            <FaMotorcycle size={16} />
          </div>
          <div className="min-w-0">
            <h3 className="font-display font-bold text-sm sm:text-base text-[#0F172A]">
              Give a tip to rider
            </h3>
            <p className="text-xs text-[#475569]">
              Optional · Thank your rider for their effort
            </p>
          </div>
        </div>

        {selected > 0 && (
          <button
            type="button"
            onClick={() => {
              setShowCustom(false);
              setCustomError('');
              onChange?.(0);
            }}
            className="text-xs font-semibold text-red-500 hover:text-red-600 px-2.5 py-1.5 rounded-lg hover:bg-red-50 transition-colors shrink-0"
          >
            Remove
          </button>
        )}
      </div>

      <div className="grid grid-cols-4 gap-2">
        {safePresets.map((amount) => {
          const active = selected === amount;
          return (
            <button
              key={amount}
              type="button"
              onClick={() => {
                setShowCustom(false);
                setCustomError('');
                onChange?.(active ? 0 : amount);
              }}
              className={`h-10 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
                active
                  ? 'border-brand bg-brand-light/60 text-brand shadow-xs'
                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-slate-300 hover:bg-white'
              }`}
            >
              {formatRupees(amount)}
            </button>
          );
        })}

        <button
          type="button"
          onClick={handleOpenCustom}
          className={`h-10 rounded-xl border text-xs sm:text-sm font-semibold transition-all ${
            isCustomSelected || showCustom
              ? 'border-brand bg-brand-light/60 text-brand shadow-xs'
              : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#0F172A] hover:border-slate-300 hover:bg-white'
          }`}
        >
          {isCustomSelected ? formatRupees(selected) : 'Other'}
        </button>
      </div>

      {showCustom && (
        <form onSubmit={handleApplyCustom} className="pt-1 space-y-2">
          <div className="flex gap-2">
            <div className="relative flex-1">
              <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-semibold text-[#475569]">
                ₹
              </span>
              <input
                type="text"
                inputMode="numeric"
                value={customInput}
                onChange={(e) => {
                  setCustomInput(e.target.value.replace(/\D/g, '').slice(0, 4));
                  setCustomError('');
                }}
                placeholder={`Up to ${formatRupees(maxTip)}`}
                className="input-field pl-8"
                autoFocus
              />
            </div>
            <button
              type="submit"
              className="btn-primary px-4 shrink-0 text-xs sm:text-sm"
            >
              Add tip
            </button>
          </div>
          {customError && (
            <p className="text-xs font-medium text-red-600">{customError}</p>
          )}
        </form>
      )}
    </section>
  );
};

export default RiderTipCard;

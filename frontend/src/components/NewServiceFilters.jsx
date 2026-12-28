import React from 'react';
import { FaSnowflake, FaStar } from 'react-icons/fa';

const ServiceFilters = ({
  mainCategories = [],
  selectedMain,
  onMainChange,
  counts = {},
}) => {
  return (
    <div className="flex items-center gap-2 overflow-x-auto pb-0.5 scrollbar-hide">
      {mainCategories.map((cat) => {
        const active = selectedMain === cat.key;
        const count = counts[cat.key];
        const isNewYear = cat.seasonal === 'new_year';
        const isSeasonal = Boolean(cat.seasonal) && !isNewYear;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onMainChange(cat.key)}
            className={`shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full text-xs sm:text-sm font-semibold transition-all ${
              isNewYear
                ? active
                  ? 'bg-[#081B33] text-[#FDE68A] shadow-xs ring-1 ring-[#D4AF37]/60'
                  : 'bg-[#FDF8EC] text-[#8A6612] border border-[#E8D59E] hover:bg-[#FAF0D7] hover:border-[#D4AF37]'
                : isSeasonal
                ? active
                  ? 'bg-[#0A6FD8] text-white shadow-xs'
                  : 'bg-sky-50 text-[#0A6FD8] border border-sky-200 hover:bg-sky-100 hover:border-sky-300'
                : active
                ? 'bg-[#081B33] text-white shadow-xs'
                : 'bg-[#F6F4EF] text-[#526071] border border-[#E5E1D8] hover:border-[#081B33]/30 hover:text-[#081B33]'
            }`}
          >
            {isNewYear && (
              <FaStar size={11} className={active ? 'text-[#FDE68A]' : 'text-[#D4AF37]'} />
            )}
            {isSeasonal && (
              <FaSnowflake size={11} className={active ? 'text-sky-200' : 'text-[#0A6FD8]'} />
            )}
            <span>{cat.name}</span>
            {typeof count === 'number' && count > 0 && (
              <span
                className={`text-[11px] font-bold px-1.5 py-0.5 rounded-full leading-none ${
                  isNewYear
                    ? active
                      ? 'bg-[#FDE68A]/20 text-[#FDE68A]'
                      : 'bg-[#F6E8BE] text-[#8A6612]'
                    : active
                    ? 'bg-white/20 text-white'
                    : isSeasonal
                    ? 'bg-sky-100 text-[#0A6FD8]'
                    : 'bg-slate-100 text-slate-500'
                }`}
              >
                {count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
};

export default ServiceFilters;

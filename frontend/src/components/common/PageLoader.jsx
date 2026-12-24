import React from 'react';
import AndesLogo from '../AndesLogo';

const PageLoader = () => (
  <div className="flex flex-col justify-center items-center min-h-screen bg-[#F6F4EF] gap-3">
    <AndesLogo
      variant="loader"
      withWhiteBg
      className="h-16 w-16 rounded-2xl p-2.5 shadow-lg border border-slate-200/80"
      alt="Loading Andes Laundry"
    />
    <span className="text-xs font-semibold tracking-wide text-slate-500">
      Loading Andes…
    </span>
  </div>
);

export default PageLoader;

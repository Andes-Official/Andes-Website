import React from 'react';
import AndesLogo from '../AndesLogo';

const PageLoader = () => (
  <div className="flex flex-col items-center justify-center min-h-screen bg-[#F7F5F0] gap-4">
    <AndesLogo
      variant="loader"
      withWhiteBg
      className="h-20 w-20 rounded-2xl p-2.5 shadow-lg border border-slate-200/80"
      alt="Loading Andes"
    />
    <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#526071] animate-pulse">
      Freshly spinning up…
    </p>
  </div>
);

export default PageLoader;

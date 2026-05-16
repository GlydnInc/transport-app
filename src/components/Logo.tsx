import React from 'react';

export const Logo = ({ className = "" }: { className?: string }) => (
  <div className={`flex items-center gap-2 ${className}`}>
    {/* If you have an SVG file, swap this text for an <img> tag */}
    <span className="font-black italic text-2xl tracking-tighter text-white">
      GLYDN<span className="text-sky-500">.</span>
    </span>
  </div>
);

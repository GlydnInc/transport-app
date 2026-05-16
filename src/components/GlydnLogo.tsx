"use client";

import React from "react";

interface GlydnLogoProps {
  isDarkMode?: boolean;
}

export default function GlydnLogo({ isDarkMode = true }: GlydnLogoProps) {
  // Directly force the exact matte-silver color used for the word "PRECISELY" in night mode
  const textStyle = {
    color: isDarkMode ? "#94a3b8" : "#0f172a"
  };

  return (
    <div className="flex items-center select-none">
      <span 
        style={textStyle}
        className="text-2xl font-black tracking-[0.25em] uppercase font-sans transition-colors duration-200"
      >
        GLYDN
      </span>
    </div>
  );
}

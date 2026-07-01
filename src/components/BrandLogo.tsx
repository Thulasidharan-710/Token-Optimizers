import React from "react";

interface BrandLogoProps {
  className?: string;
  iconOnly?: boolean;
}

export default function BrandLogo({ className = "", iconOnly = false }: BrandLogoProps) {
  return (
    <div className={`flex items-center gap-3 ${className}`} id="app-brand-logo">
      {/* Brand typography layout */}
      {!iconOnly && (
        <div className="flex flex-col select-none">
          <div className="flex items-center gap-1.5">
            <span className="font-sans font-black tracking-wider text-base text-white uppercase sm:text-lg">
              Token<span className="text-brand">Optimizer</span>
            </span>
            <span className="hidden sm:inline-block text-[8px] font-mono px-1.5 py-0.5 rounded-full bg-brand/10 border border-brand/20 text-brand font-bold uppercase tracking-widest">
              v1.6
            </span>
          </div>
          <span className="text-[9px] font-sans font-bold tracking-widest text-[#94A3B8] uppercase -mt-0.5 whitespace-nowrap">
            Reduce the Cost
          </span>
        </div>
      )}
    </div>
  );
}

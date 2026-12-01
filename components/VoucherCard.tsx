"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

interface VoucherCardProps {
  storeName: string;
  discountText: string;
  conditionText: string;
  promoCode: string;
  gradient?: string;
  gradientColors?: [string, string];
  onSelectStore?: () => void;
}

export default function VoucherCard({
  storeName,
  discountText,
  conditionText,
  promoCode,
  gradient = "from-[#880000] to-[#DC0101]",
  gradientColors,
  onSelectStore,
}: VoucherCardProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = (e: React.MouseEvent) => {
    e.stopPropagation();
    navigator.clipboard.writeText(promoCode);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const bgStyle = gradientColors
    ? { background: `linear-gradient(135deg, ${gradientColors[0]}, ${gradientColors[1]})` }
    : undefined;

  return (
    <div
      onClick={handleCopy}
      style={bgStyle}
      className={`relative w-full max-w-[340px] sm:max-w-none rounded-2xl p-0 text-white shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer select-none overflow-hidden active:scale-[0.99] group shrink-0 ${
        !gradientColors ? `bg-gradient-to-br ${gradient}` : ""
      }`}
    >
      {/* ── Top & Bottom Circular Ticket Cutouts matching Flutter _VoucherCard ── */}
      <div className="absolute -top-2 right-[90px] sm:right-[96px] w-4 h-4 rounded-full bg-[#F7F7F7] dark:bg-[#18181B] z-20 pointer-events-none shadow-inner" />
      <div className="absolute -bottom-2 right-[90px] sm:right-[96px] w-4 h-4 rounded-full bg-[#F7F7F7] dark:bg-[#18181B] z-20 pointer-events-none shadow-inner" />

      <div className="flex items-center h-[115px] sm:h-[120px] px-3.5 sm:px-4 py-2.5">
        {/* ── Left Column: Store + Discount + Details ── */}
        <div className="flex-1 min-w-0 pr-2 flex flex-col justify-center space-y-1">
          {/* Store Name Badge */}
          <div className="inline-block self-start">
            <span className="bg-white/20 text-white text-[9.5px] font-bold px-2 py-0.5 rounded-sm line-clamp-1 backdrop-blur-xs">
              {storeName}
            </span>
          </div>

          {/* Discount Headline */}
          <h4 className="text-white text-base sm:text-lg font-black tracking-tight leading-tight line-clamp-1 drop-shadow-xs">
            {discountText}
          </h4>

          {/* Condition Text */}
          <p className="text-white/85 text-[9px] sm:text-[10px] font-medium line-clamp-1 leading-snug">
            {conditionText}
          </p>
        </div>

        {/* ── Vertical Dotted Divider at the Ticket Perforation ── */}
        <div className="h-14 border-r border-dashed border-white/35 mr-3 sm:mr-3.5 shrink-0" />

        {/* ── Right Column: Promo Code & Copy button ── */}
        <div className="w-[74px] sm:w-[80px] shrink-0 flex flex-col items-center justify-center space-y-1.5">
          {/* White Promo Code Pill */}
          <div className="w-full bg-white text-zinc-950 font-black text-[10.5px] tracking-wider py-1 px-1.5 rounded-md text-center shadow-xs truncate">
            {promoCode}
          </div>

          {/* Interactive COPY Pill Button */}
          <button
            onClick={handleCopy}
            className={`w-full py-0.5 px-2 rounded-full border text-[8.5px] font-black uppercase tracking-wider flex items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer ${
              copied
                ? "bg-emerald-500 border-emerald-400 text-white"
                : "bg-white/25 hover:bg-white/35 border-white/50 text-white"
            }`}
          >
            {copied ? (
              <>
                <Check className="w-2.5 h-2.5 stroke-[3]" />
                <span>COPIED</span>
              </>
            ) : (
              <>
                <Copy className="w-2.5 h-2.5" />
                <span>COPY</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

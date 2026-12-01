"use client";

import React from "react";
import { resolveSubcategoryImageUrl, SubCategoryItem } from "../lib/db";
import { Sparkles, Layers } from "lucide-react";

interface SubCategoryTwoRowGridProps {
  categoryTitle: string;
  subcategories: string[];
  subcategoriesData?: SubCategoryItem[];
  activeSubCategory: string;
  onSelectSubCategory: (subcategory: string) => void;
}

// Reliable emoji mapping matching native Flutter app screenshots
const getSubEmoji = (sub: string): string => {
  const lower = sub.toLowerCase().trim();
  if (lower === "all") return "🌟";
  if (lower.includes("cafe") || lower.includes("coffee") || lower.includes("tea")) return "☕";
  if (lower.includes("restaurant") || lower.includes("dine")) return "🍽️";
  if (lower.includes("fast food") || lower.includes("burger") || lower.includes("pizza")) return "🍔";
  if (lower.includes("sweet") || lower.includes("dessert") || lower.includes("cake") || lower.includes("bakery")) return "🍰";
  if (lower.includes("ice cream")) return "🍦";
  if (lower.includes("snack") || lower.includes("fries")) return "🍟";
  if (lower.includes("biryani") || lower.includes("rice")) return "🍚";
  if (lower.includes("vegetarian") || lower === "veg") return "🥗";
  if (lower.includes("non-veg") || lower.includes("non veg") || lower.includes("chicken") || lower.includes("meat")) return "🍗";
  if (lower.includes("street")) return "🌮";
  if (lower.includes("mandi")) return "🍛";
  // Accommodation
  if (lower.includes("hotel")) return "🏨";
  if (lower.includes("resort")) return "🏖️";
  if (lower.includes("villa") || lower.includes("homestay") || lower.includes("lodge") || lower.includes("guesthouse")) return "🏡";
  // Rentals
  if (lower.includes("scooter") || lower.includes("electric")) return "🛵";
  if (lower.includes("bike") || lower.includes("gear")) return "🏍️";
  if (lower.includes("car")) return "🚗";
  // Spa & Salon
  if (lower.includes("hair")) return "💈";
  if (lower.includes("facial") || lower.includes("spa") || lower.includes("massage") || lower.includes("ayurved")) return "💆";
  if (lower.includes("makeup") || lower.includes("bridal")) return "💄";
  // Night Life
  if (lower.includes("pub") || lower.includes("bar") || lower.includes("club") || lower.includes("lounge")) return "🍸";
  if (lower.includes("dj") || lower.includes("music")) return "🎧";
  // Boating
  if (lower.includes("boat") || lower.includes("kayak") || lower.includes("cruise")) return "⛵";
  // Entertainment
  if (lower.includes("game") || lower.includes("gaming") || lower.includes("arcade")) return "🎮";
  if (lower.includes("theatre") || lower.includes("movie")) return "🎬";
  if (lower.includes("bowling")) return "🎳";
  // Mobile Repair
  if (lower.includes("screen") || lower.includes("mobile") || lower.includes("repair")) return "📱";
  return "✨";
};

export default function SubCategoryTwoRowGrid({
  categoryTitle,
  subcategories,
  subcategoriesData,
  activeSubCategory,
  onSelectSubCategory,
}: SubCategoryTwoRowGridProps) {
  if (!subcategories || subcategories.length === 0) return null;

  // Filter out any redundant 'All' from internal slice since we show 'All' first
  const cleanSubs = subcategories.filter((s) => s.toLowerCase().trim() !== "all");
  const allList = ["All", ...cleanSubs];

  // Split into 2 rows for desktop
  const total = allList.length;
  const row1Count = total <= 4 ? total : (total <= 8 ? 4 : Math.ceil(total / 2));
  const row1 = allList.slice(0, row1Count);
  const row2 = allList.slice(row1Count);

  const getSubIconUrl = (sub: string): string | null => {
    if (sub.toLowerCase() === "all") return null;
    if (subcategoriesData && subcategoriesData.length > 0) {
      const subNorm = sub.toLowerCase().replace(/[^a-z0-9]/g, "");
      const matched = subcategoriesData.find((item) => {
        const itemNorm = (item.title || item.id || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        return itemNorm === subNorm || itemNorm.includes(subNorm) || subNorm.includes(itemNorm);
      });
      if (matched && matched.imageUrl) {
        return matched.imageUrl;
      }
    }
    return resolveSubcategoryImageUrl(categoryTitle, sub);
  };

  return (
    <div className="w-full space-y-2">
      {/* ── MOBILE: Single-Row Horizontal Scrollable Pill Strip (Matching App Screenshots 4 & 5) ── */}
      <div className="md:hidden w-full overflow-x-auto no-scrollbar py-1">
        <div className="flex items-center gap-2 px-1">
          {allList.map((sub) => {
            const isSelected = activeSubCategory.toLowerCase() === sub.toLowerCase();
            const emoji = getSubEmoji(sub);

            return (
              <button
                key={sub}
                onClick={() => onSelectSubCategory(sub)}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 select-none shadow-xs ${
                  isSelected
                    ? "bg-[#DC0101] text-white shadow-red-500/30 scale-102 font-extrabold"
                    : "bg-white dark:bg-[#1E1E1E] text-zinc-700 dark:text-zinc-200 border border-zinc-200/90 dark:border-zinc-700 hover:border-red-400"
                }`}
              >
                <span className="text-sm leading-none">{emoji}</span>
                <span>{sub}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── DESKTOP: 2-Row Rich Subcategory Grid with Badges ── */}
      <div className="hidden md:block bg-white/70 dark:bg-[#15171C]/70 backdrop-blur-md border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl p-4 sm:p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between px-1">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-[#DC0101] animate-pulse" />
            <h4 className="text-xs sm:text-sm font-black uppercase tracking-wider text-zinc-900 dark:text-white">
              Explore by Subcategory
            </h4>
          </div>
          <span className="text-[11px] font-bold text-zinc-400">
            {cleanSubs.length} Sub-topics
          </span>
        </div>

        <div className="overflow-x-auto no-scrollbar py-1 space-y-2.5">
          {/* Row 1 */}
          <div className="flex items-center gap-2.5">
            {row1.map((sub) => {
              const isSelected = activeSubCategory.toLowerCase() === sub.toLowerCase();
              const isAll = sub.toLowerCase() === "all";
              const emoji = getSubEmoji(sub);
              const iconUrl = getSubIconUrl(sub);

              return (
                <button
                  key={sub}
                  onClick={() => onSelectSubCategory(sub)}
                  className={`group flex items-center gap-2.5 px-3.5 py-2 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap shrink-0 border select-none ${
                    isSelected
                      ? "bg-gradient-to-r from-[#DC0101] to-[#970202] text-white border-[#DC0101] shadow-md shadow-red-500/20 scale-102"
                      : "bg-white dark:bg-[#1E1E1E] text-zinc-800 dark:text-zinc-200 border-zinc-200/90 dark:border-[#2E2E32] hover:border-red-400 dark:hover:border-red-500/50 hover:bg-red-50/40 dark:hover:bg-red-950/20"
                  }`}
                >
                  <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${
                    isSelected ? "bg-white/20" : "bg-zinc-100 dark:bg-zinc-800"
                  }`}>
                    {isAll ? (
                      <Sparkles className={`w-3.5 h-3.5 ${isSelected ? "text-white" : "text-[#DC0101]"}`} />
                    ) : iconUrl ? (
                      <img 
                        src={iconUrl} 
                        alt={sub} 
                        className="w-4 h-4 object-contain filter drop-shadow-xs" 
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="text-xs">{emoji}</span>
                    )}
                  </div>
                  <span className="leading-tight">{sub}</span>
                </button>
              );
            })}
          </div>

          {/* Row 2 (if more than 4 items) */}
          {row2.length > 0 && (
            <div className="flex items-center gap-2.5">
              {row2.map((sub) => {
                const isSelected = activeSubCategory.toLowerCase() === sub.toLowerCase();
                const isAll = sub.toLowerCase() === "all";
                const emoji = getSubEmoji(sub);
                const iconUrl = getSubIconUrl(sub);

                return (
                  <button
                    key={sub}
                    onClick={() => onSelectSubCategory(sub)}
                    className={`group flex items-center gap-2.5 px-3.5 py-2 rounded-2xl text-xs font-black transition-all cursor-pointer whitespace-nowrap shrink-0 border select-none ${
                      isSelected
                        ? "bg-gradient-to-r from-[#DC0101] to-[#970202] text-white border-[#DC0101] shadow-md shadow-red-500/20 scale-102"
                        : "bg-white dark:bg-[#1E1E1E] text-zinc-800 dark:text-zinc-200 border-zinc-200/90 dark:border-[#2E2E32] hover:border-red-400 dark:hover:border-red-500/50 hover:bg-red-50/40 dark:hover:bg-red-950/20"
                    }`}
                  >
                    <div className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 transition-transform group-hover:scale-110 ${
                      isSelected ? "bg-white/20" : "bg-zinc-100 dark:bg-zinc-800"
                    }`}>
                      {isAll ? (
                        <Sparkles className={`w-3.5 h-3.5 ${isSelected ? "text-white" : "text-[#DC0101]"}`} />
                      ) : iconUrl ? (
                        <img 
                          src={iconUrl} 
                          alt={sub} 
                          className="w-4 h-4 object-contain filter drop-shadow-xs" 
                          onError={(e) => {
                            (e.target as HTMLElement).style.display = "none";
                          }}
                        />
                      ) : (
                        <span className="text-xs">{emoji}</span>
                      )}
                    </div>
                    <span className="leading-tight">{sub}</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

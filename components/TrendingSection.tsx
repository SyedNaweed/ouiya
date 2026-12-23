"use client";

import React from "react";
import { Offer } from "../lib/db";
import { Flame, Star, ChevronRight, Tag, ArrowRight } from "lucide-react";

interface TrendingSectionProps {
  offers: Offer[];
  onViewOffer: (offer: Offer) => void;
  onSeeAll?: () => void;
}

export default function TrendingSection({
  offers,
  onViewOffer,
  onSeeAll,
}: TrendingSectionProps) {
  // Filter top trending or highest discount offers
  const trendingOffers = offers
    .filter((o) => Boolean(o.isTopOffer || o.isNewArrival) || (o.rating && o.rating >= 4.5))
    .slice(0, 8);

  if (trendingOffers.length === 0) return null;

  return (
    <section className="space-y-4 pt-2">
      <div className="flex justify-between items-center border-b border-zinc-200/80 dark:border-zinc-800/80 pb-2.5">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-orange-500/10 text-orange-500 flex items-center justify-center">
            <Flame className="w-5 h-5 fill-orange-500 text-orange-500" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
              <span>Trending Now</span>
              <span className="text-[10px] font-black uppercase tracking-wider bg-orange-500/10 text-orange-600 dark:text-orange-400 px-2 py-0.5 rounded-full border border-orange-500/20">
                Hot Deals
              </span>
            </h3>
            <p className="text-xs text-zinc-500 font-medium">
              Most claimed discounts & verified offers in Pondicherry today
            </p>
          </div>
        </div>

        {onSeeAll && (
          <button
            onClick={onSeeAll}
            className="text-xs font-black text-[#DC0101] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>See All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Horizontal Trending Cards Scroll */}
      <div className="flex gap-4 overflow-x-auto no-scrollbar py-2 -mx-2 px-2 scroll-smooth">
        {trendingOffers.map((offer) => {
          const originalPrice = offer.originalPrice || 999;
          const ouiyaPrice = offer.ouiyaPrice || 499;

          return (
            <div
              key={offer.id}
              onClick={() => onViewOffer(offer)}
              className="w-[260px] sm:w-[280px] shrink-0 bg-white dark:bg-[#1E1E1E] border border-zinc-200 dark:border-[#27272A] rounded-3xl p-3.5 shadow-sm hover:shadow-md transition-all hover:border-red-400 dark:hover:border-red-500/50 cursor-pointer flex flex-col justify-between group"
            >
              <div className="space-y-3">
                {/* Image & Discount Badge */}
                <div className="relative w-full aspect-4/3 rounded-2xl overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                  <img
                    src={offer.businessLogo || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500"}
                    alt={offer.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-2.5 left-2.5 bg-gradient-to-r from-[#DC0101] to-[#970202] text-white text-[10px] font-black px-2.5 py-1 rounded-full shadow-md">
                    {offer.discount || "SPECIAL OFFER"}
                  </div>
                  <div className="absolute top-2.5 right-2.5 bg-black/60 backdrop-blur-xs text-white text-[10.5px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{offer.rating && offer.rating > 0 ? offer.rating.toFixed(1) : "New"}</span>
                  </div>
                </div>

                {/* Info */}
                <div className="space-y-1">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wide">
                    {offer.businessName || "Verified Shop"}
                  </span>
                  <h4 className="text-sm font-black text-zinc-900 dark:text-white line-clamp-1 group-hover:text-[#DC0101] transition-colors">
                    {offer.title}
                  </h4>
                  <p className="text-xs text-zinc-500 line-clamp-2 leading-relaxed">
                    {offer.subTitle || offer.description}
                  </p>
                </div>
              </div>

              {/* Price & Action */}
              <div className="pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-2 mt-2">
                <div>
                  <span className="text-[10px] text-zinc-400 line-through mr-1.5 font-semibold">
                    ₹{originalPrice}
                  </span>
                  <span className="text-sm font-black text-[#DC0101]">
                    ₹{ouiyaPrice}
                  </span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onViewOffer(offer);
                  }}
                  className="bg-zinc-100 dark:bg-zinc-800 group-hover:bg-[#DC0101] text-zinc-700 dark:text-zinc-200 group-hover:text-white text-[11px] font-black px-3 py-1.5 rounded-xl transition-all flex items-center gap-1 cursor-pointer"
                >
                  <span>Claim</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}

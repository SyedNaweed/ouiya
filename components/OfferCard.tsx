"use client";

import React, { useState } from "react";
import { Star, MapPin, Heart, Plus, Check, Store } from "lucide-react";
import { Offer, getStoreDistanceLabel } from "../lib/db";
import { useApp } from "../lib/AppContext";

interface OfferCardProps {
  offer: Offer;
  onViewOffer: (offer: Offer) => void;
}

const DEFAULT_OFFER_IMG = "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80";

export default function OfferCard({ offer, onViewOffer }: OfferCardProps) {
  const { likedOffers, toggleOfferLike, addToCart, userCoords } = useApp();
  const [imgSrc, setImgSrc] = useState(offer.businessLogo || DEFAULT_OFFER_IMG);
  const [justAdded, setJustAdded] = useState(false);
  
  const isLiked = Boolean(likedOffers[offer.id]);
  const isSoldOut = (offer as any).isSoldOut || (offer as any).availableCount === 0;

  const originalPrice = offer.originalPrice || Math.round((offer.ouiyaPrice ?? 499) * 1.35);
  const discountedPrice = offer.ouiyaPrice ?? 499;
  const savings = Math.max(0, originalPrice - discountedPrice);

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (isSoldOut) return;
    addToCart(offer);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  // Compute live distance from user's GPS coords when store/offer coords exist
  const distanceLabel = getStoreDistanceLabel(userCoords, offer.lat, offer.lng);

  // Extract clean short location (e.g. "42, Heritage Town" or "Heritage Town")
  const shortLocation = (offer.location || "Heritage Town").split(",")[0].trim();

  // Extract short reviews number from real data (no mock fallback)
  const reviewNum = (offer.reviewsCount || "").replace(/\D/g, "") || "0";
  const hasRating = typeof offer.rating === "number" && offer.rating > 0;

  return (
    <div 
      onClick={() => onViewOffer(offer)}
      className="group bg-white dark:bg-[#1E1E1E] border border-zinc-200/90 dark:border-[#27272A] rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col h-full relative cursor-pointer select-none active:scale-[0.99]"
    >
      {/* Product Image Container with Native App Badges */}
      <div className="relative aspect-4/3 w-full bg-zinc-100 dark:bg-[#18181B] overflow-hidden flex items-center justify-center">
        <img
          src={imgSrc}
          alt={offer.title}
          onError={() => setImgSrc(DEFAULT_OFFER_IMG)}
          className={`w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 ease-out ${
            isSoldOut ? "grayscale opacity-60" : ""
          }`}
        />

        {/* Top-Left Discount Badge matching Flutter App: ⚡ 40% OFF */}
        <div className="absolute top-2 left-2 z-10">
          <span className="bg-[#DC0101] text-white text-[10px] sm:text-[11px] font-black uppercase px-2 py-0.5 rounded-lg shadow-sm tracking-tight flex items-center gap-0.5">
            <span className="text-amber-300">⚡</span>
            <span>{offer.discount || "25% OFF"}</span>
          </span>
        </div>

        {/* Top-Right Circular Wishlist Heart */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            toggleOfferLike(offer.id);
          }}
          className={`absolute top-2 right-2 z-10 w-7 h-7 sm:w-8 sm:h-8 rounded-full flex items-center justify-center backdrop-blur-md transition-transform active:scale-90 shadow-sm cursor-pointer ${
            isLiked
              ? "bg-[#DC0101] text-white"
              : "bg-white/90 dark:bg-black/60 text-zinc-700 dark:text-zinc-200 hover:text-[#DC0101]"
          }`}
          title={isLiked ? "Remove from favourites" : "Save to favourites"}
        >
          <Heart className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${isLiked ? "fill-current" : ""}`} />
        </button>

        {/* Bottom-Left Save Amount Badge matching Flutter App: SAVE ₹140 */}
        {savings > 0 && (
          <div className="absolute bottom-2 left-2 z-10">
            <span className="bg-[#052e16]/90 border border-emerald-500/30 text-emerald-300 text-[9px] sm:text-[10px] font-black uppercase px-2 py-0.5 rounded-md shadow-xs backdrop-blur-xs tracking-tight">
              SAVE ₹{savings}
            </span>
          </div>
        )}

        {/* Sold out overlay tag */}
        {isSoldOut && (
          <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center z-10">
            <span className="bg-[#DC0101] text-white text-[11px] font-black uppercase tracking-widest px-3 py-1 rounded-xl shadow-lg border border-red-400">
              CLAIMED OUT
            </span>
          </div>
        )}
      </div>

      {/* Content Body matching Mobile App Screenshots */}
      <div className="p-3 flex-1 flex flex-col justify-between space-y-2.5">
        <div className="space-y-1">
          {/* Deal Title */}
          <h3 className="text-[13.5px] sm:text-sm font-extrabold text-zinc-900 line-clamp-2 group-hover:text-[#DC0101] transition-colors leading-snug">
            {offer.title}
          </h3>

          {/* Store Name with Storefront icon */}
          <div className="flex items-center gap-1.5 text-[11.5px] sm:text-xs text-zinc-600 font-medium truncate">
            <Store className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span className="truncate">{offer.businessName}</span>
          </div>
        </div>

        <div className="space-y-2 pt-2 border-t border-zinc-100">
          {/* Pricing Row with + ADD Button */}
          <div className="flex items-center justify-between gap-1.5">
            <div className="flex items-baseline gap-1.5 shrink-0">
              <span className="text-[15px] sm:text-base font-black text-[#DC0101] tracking-tight">
                ₹{discountedPrice}
              </span>
              {originalPrice > discountedPrice && (
                <span className="text-xs text-zinc-400 line-through font-medium">
                  ₹{originalPrice}
                </span>
              )}
            </div>

            {/* Native App + ADD Button */}
            <button
              onClick={handleAdd}
              disabled={isSoldOut}
              className={`font-black text-xs px-3 py-1.5 rounded-lg transition-all active:scale-95 cursor-pointer shadow-xs flex items-center gap-1 shrink-0 ${
                justAdded 
                  ? "bg-emerald-600 text-white" 
                  : "bg-[#DC0101] hover:bg-red-700 text-white"
              } disabled:opacity-50`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>ADDED</span>
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" />
                  <span>ADD</span>
                </>
              )}
            </button>
          </div>

          {/* Rating & Distance / Address Row */}
          <div className="flex items-center justify-between text-[11px] sm:text-xs font-semibold pt-0.5">
            <div className="inline-flex items-center gap-1 bg-amber-50 text-amber-800 px-1.5 py-0.5 rounded-md font-bold shrink-0">
              <Star className="w-3 h-3 fill-current text-amber-500" />
              <span>{hasRating ? offer.rating.toFixed(1) : "New"}</span>
              <span className="text-amber-700/80 font-medium">({reviewNum})</span>
            </div>

            <div className="flex items-center gap-1 text-zinc-600 truncate max-w-[125px] sm:max-w-[140px] font-semibold">
              <MapPin className="w-3 h-3 text-[#DC0101] shrink-0" />
              <span className="truncate">{distanceLabel || shortLocation}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

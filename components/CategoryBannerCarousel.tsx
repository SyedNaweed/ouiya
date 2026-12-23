"use client";

import React, { useState, useEffect } from "react";
import { AppBanner, getCategoryBannersFromFirebase, getBannersFromFirebase, getOffers, Offer, normalizeCategory } from "../lib/db";
import { useApp } from "../lib/AppContext";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";

interface CategoryBannerCarouselProps {
  categoryId?: string;
  categoryName?: string;
  onSelectBannerOffer?: (offerId: string) => void;
}

const DEFAULT_HOME_BANNERS: AppBanner[] = [
  {
    id: "banner-hero-1",
    title: "Exclusive Pondicherry Deals",
    subtitle: "Up to 50% OFF at Heritage Bistros, Resorts & Rentals",
    imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80",
    isActive: true
  },
  {
    id: "banner-hero-2",
    title: "Pondicherry Food Festival",
    subtitle: "French Bakeries, Woodfired Pizza & Artisan Cafes",
    imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop&q=80",
    isActive: true
  },
  {
    id: "banner-hero-3",
    title: "Coastal Escapes & Heritage Stays",
    subtitle: "Beachside Villas & Luxury Boutique Hotels in White Town",
    imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&auto=format&fit=crop&q=80",
    isActive: true
  }
];

export default function CategoryBannerCarousel({
  categoryId,
  categoryName,
  onSelectBannerOffer,
}: CategoryBannerCarouselProps) {
  const { openOfferDetails, openShopDetails, setSelectedCategory, setTab, selectedCategory } = useApp();
  const [banners, setBanners] = useState<AppBanner[]>(DEFAULT_HOME_BANNERS);
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    let isMounted = true;
    setCurrentIndex(0);

    const isAll = !categoryId || ["all", "all deals", "all categories"].includes((categoryId || "").toLowerCase().trim());

    if (isAll) {
      getBannersFromFirebase().then((data) => {
        if (isMounted) {
          if (data && data.length > 0) {
            setBanners(data);
          } else {
            setBanners(DEFAULT_HOME_BANNERS);
          }
        }
      });
    } else {
      getCategoryBannersFromFirebase(categoryId, categoryName).then((data) => {
        if (isMounted) {
          if (data && data.length > 0) {
            setBanners(data);
          } else {
            setBanners(DEFAULT_HOME_BANNERS);
          }
        }
      });
    }

    return () => {
      isMounted = false;
    };
  }, [categoryId, categoryName]);

  // Auto-slide every 5 seconds if there are multiple banners
  useEffect(() => {
    if (banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(interval);
  }, [banners.length]);

  if (banners.length === 0) {
    return null;
  }

  const currentBanner = (banners && banners.length > 0) ? (banners[currentIndex] || banners[0]) : null;

  if (!currentBanner) {
    return null;
  }

  const handlePrev = () => {
    if (!banners || banners.length === 0) return;
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleNext = () => {
    if (!banners || banners.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const handleBannerClick = async (e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    if (!currentBanner) return;

    if (currentBanner.targetOfferId && onSelectBannerOffer) {
      onSelectBannerOffer(currentBanner.targetOfferId);
    }

    // 1. If targetOfferId is provided on banner, open offer modal
    if (currentBanner.targetOfferId) {
      const allOffers = await getOffers();
      const targetOffer = allOffers.find((o) => o.id === currentBanner.targetOfferId);
      if (targetOffer) {
        openOfferDetails(targetOffer);
        return;
      }
    }

    // 2. If targetShopId is provided on banner, open shop modal
    if (currentBanner.targetShopId) {
      openShopDetails(currentBanner.targetShopId);
      return;
    }

    // 3. Fallback: Find matching offer or filter by banner category
    const activeCategory =
      currentBanner.categoryName ||
      currentBanner.categoryId ||
      categoryName ||
      categoryId ||
      selectedCategory;

    if (activeCategory && activeCategory !== "All") {
      setSelectedCategory(activeCategory);
    }

    const allOffers = await getOffers({
      category: activeCategory && activeCategory !== "All" ? activeCategory : undefined,
    });

    if (allOffers.length > 0) {
      const match =
        allOffers.find(
          (o) =>
            (currentBanner.title && o.title.toLowerCase().includes(currentBanner.title.toLowerCase())) ||
            (currentBanner.subtitle && o.title.toLowerCase().includes(currentBanner.subtitle.toLowerCase()))
        ) || allOffers[0];

      if (match) {
        openOfferDetails(match);
        return;
      }
    }

    // 4. Navigate tab to categories view
    setTab("categories");
    const offersSection = document.getElementById("offers-section") || document.getElementById("offers-grid");
    if (offersSection) {
      offersSection.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <div className="relative w-full rounded-3xl overflow-hidden shadow-xl border border-border-main group bg-zinc-900">
      {/* Active Slide Image (full-bleed on mobile; ambient backdrop + uncropped contain on laptop/desktop) */}
      <div 
        className="relative h-44 sm:h-60 md:h-72 lg:h-[360px] xl:h-[400px] w-full overflow-hidden cursor-pointer flex items-center justify-center"
        onClick={handleBannerClick}
      >
        {/* Blurred Ambient Fill for wide laptop/desktop screens */}
        <img
          src={currentBanner.imageUrl || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80"}
          alt=""
          aria-hidden="true"
          className="hidden md:block absolute inset-0 w-full h-full object-cover scale-110 blur-2xl opacity-60 pointer-events-none"
        />
        <img
          src={currentBanner.imageUrl || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80"}
          alt={currentBanner.title || "Category Banner"}
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80";
          }}
          className="relative z-[1] w-full h-full object-cover md:object-contain transition-all duration-700 ease-out"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/80 via-black/25 to-transparent flex flex-col justify-end p-5 sm:p-7">
          <div className="max-w-xl space-y-2 z-10">
            {currentBanner.subtitle && (
              <span className="bg-primary text-white text-[9px] sm:text-[10px] font-black uppercase px-2.5 py-1 rounded-full tracking-wider shadow-sm inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>{currentBanner.subtitle}</span>
              </span>
            )}
            {currentBanner.title && (
              <h3 className="text-xl sm:text-2xl md:text-3xl font-black text-white leading-tight drop-shadow-md">
                {currentBanner.title}
              </h3>
            )}

            {/* Shop Now CTA Button matching Mobile App */}
            <div className="pt-1">
              <button
                onClick={handleBannerClick}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white text-[#DC0101] hover:bg-zinc-100 rounded-full text-xs font-black shadow-lg transition-all hover:scale-105 active:scale-95 cursor-pointer"
              >
                <span>Shop Now</span>
                <span className="w-4 h-4 rounded-full bg-[#DC0101] text-white flex items-center justify-center">
                  <ChevronRight className="w-3 h-3 stroke-[3]" />
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Navigation Arrows (visible if > 1 banner) */}
      {banners.length > 1 && (
        <>
          <button
            onClick={(e) => {
              e.stopPropagation();
              handlePrev();
            }}
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-xs transition-all opacity-0 group-hover:opacity-100 cursor-pointer z-20"
            title="Previous Banner"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            onClick={(e) => {
              e.stopPropagation();
              handleNext();
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 rounded-full bg-black/40 hover:bg-black/70 text-white backdrop-blur-xs transition-all opacity-0 group-hover:opacity-100 cursor-pointer z-20"
            title="Next Banner"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </>
      )}

      {/* Pagination Dots (Matching screenshot: Red & White dots at bottom) */}
      {banners.length > 1 && (
        <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-2 z-20">
          {banners.map((_, idx) => (
            <button
              key={idx}
              onClick={(e) => {
                e.stopPropagation();
                setCurrentIndex(idx);
              }}
              className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                idx === currentIndex
                  ? "w-6 bg-primary"
                  : "w-2 bg-white/60 hover:bg-white"
              }`}
              title={`Go to banner ${idx + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

"use client";

import React, { useState, useEffect, useMemo } from "react";
import { ChevronRight, Award, Store, MapPin, Star, X } from "lucide-react";
import {
  Brand,
  Business,
  getBrandsFromFirebase,
  getBusinessesFromFirebase,
  getOffers,
  normalizeCategory,
} from "../lib/db";
import { searchOffers, searchBusinesses } from "../lib/searchMatcher";
import { useApp } from "../lib/AppContext";

interface BrandsSectionProps {
  category?: string;
  onSelectBrand?: (brand: Brand) => void;
}

const BRAND_COLORS = [
  "#DC0101",
  "#034EA2",
  "#0284C7",
  "#D97706",
  "#00704A",
  "#7C3AED",
];

function getBrandAccent(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  return BRAND_COLORS[Math.abs(hash) % BRAND_COLORS.length];
}

export default function BrandsSection({
  category,
  onSelectBrand,
}: BrandsSectionProps) {
  const { setSelectedCategory, setSearchQuery, setTab, openShopDetails } =
    useApp();
  const [liveBrands, setLiveBrands] = useState<Brand[]>([]);
  const [loading, setLoading] = useState(true);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Outlet chooser modal state when a brand has multiple businessIds (matching mobile BrandShopsScreen)
  const [selectedBrandForShops, setSelectedBrandForShops] =
    useState<Brand | null>(null);
  const [brandShops, setBrandShops] = useState<Business[]>([]);
  const [loadingShops, setLoadingShops] = useState(false);

  useEffect(() => {
    let mounted = true;
    getBrandsFromFirebase()
      .then((data) => {
        if (mounted) {
          setLiveBrands(data || []);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const visibleBrands = useMemo(() => {
    const activeCat = (category || "").trim();
    const isAll =
      !activeCat ||
      ["all", "all deals", "all categories"].includes(activeCat.toLowerCase());

    if (isAll) return liveBrands;

    const targetNorm = normalizeCategory(activeCat)
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    const rawNorm = activeCat.toLowerCase().replace(/[^a-z0-9]/g, "");

    return liveBrands.filter((brand) => {
      if (!brand.categoryId) return false;
      const bNorm = normalizeCategory(brand.categoryId)
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "");
      const bRawNorm = brand.categoryId.toLowerCase().replace(/[^a-z0-9]/g, "");
      return (
        bNorm === targetNorm ||
        bRawNorm === targetNorm ||
        bRawNorm === rawNorm ||
        (targetNorm.length > 0 && bNorm.includes(targetNorm))
      );
    });
  }, [liveBrands, category]);

  const handleBrandClick = async (brand: Brand) => {
    if (onSelectBrand) {
      onSelectBrand(brand);
      return;
    }

    const bizIds = Array.isArray(brand.businessIds) ? brand.businessIds : [];

    setLoadingShops(true);
    try {
      const allBusinesses = await getBusinessesFromFirebase();
      let matched = bizIds.length > 0
        ? allBusinesses.filter((b) => bizIds.includes(b.id))
        : [];

      if (matched.length === 0 && brand.name) {
        matched = searchBusinesses(allBusinesses, brand.name);
      }

      if (matched.length === 1) {
        setLoadingShops(false);
        openShopDetails(matched[0].id);
        return;
      }

      if (matched.length > 1) {
        setBrandShops(matched);
        setSelectedBrandForShops(brand);
        setLoadingShops(false);
        return;
      }

      const allOffers = await getOffers();
      const matchedOffers = brand.name ? searchOffers(allOffers, brand.name) : [];

      if (brand.categoryId) {
        const normalized = normalizeCategory(brand.categoryId);
        if (normalized) setSelectedCategory(normalized);
      }

      setSearchQuery(matchedOffers.length > 0 ? brand.name : "");
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    } catch {
      if (brand.categoryId) {
        const normalized = normalizeCategory(brand.categoryId);
        if (normalized) setSelectedCategory(normalized);
      }
      setSearchQuery("");
      window.scrollTo({ top: 0, behavior: "smooth" });
    } finally {
      setLoadingShops(false);
    }
  };

  if (loading && liveBrands.length === 0) {
    return (
      <section className="space-y-4 pt-2">
        <div className="flex justify-between items-center border-b border-zinc-200/80 dark:border-zinc-800/80 pb-2.5">
          <div className="h-6 w-48 bg-zinc-200 dark:bg-zinc-800 rounded-lg animate-pulse" />
        </div>
        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar py-2 px-1">
          {[1, 2, 3, 4, 5].map((n) => (
            <div key={n} className="flex flex-col items-center gap-2 shrink-0">
              <div className="w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-zinc-200 dark:bg-zinc-800 animate-pulse" />
              <div className="w-14 h-3 bg-zinc-200 dark:bg-zinc-800 rounded animate-pulse" />
            </div>
          ))}
        </div>
      </section>
    );
  }

  if (visibleBrands.length === 0) {
    return null;
  }

  return (
    <>
      <section className="space-y-4 pt-2">
        {/* Section Header */}
        <div className="flex justify-between items-center border-b border-zinc-200/80 dark:border-zinc-800/80 pb-2.5">
          <div>
            <h2 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white flex items-center gap-2 tracking-tight">
              <Award className="w-5 h-5 text-[#DC0101]" />
              <span>Top Brands & Outlets</span>
            </h2>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
              Exclusive verified offers from national & local brands in Pondicherry
            </p>
          </div>

          <button
            onClick={() => setTab("categories")}
            className="text-xs font-black text-[#DC0101] hover:underline flex items-center gap-1 cursor-pointer shrink-0"
          >
            <span>See All</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Horizontal Scroll of Live Firestore Brand Logos (Matching App _TopBrandsSection) */}
        <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar py-2 px-1">
          {visibleBrands.map((brand) => {
            const hasImage = Boolean(brand.imageUrl) && !failedImages[brand.id];
            const accent = getBrandAccent(brand.name);
            const categoryLabel = brand.categoryId
              ? normalizeCategory(brand.categoryId)
              : "";
            const outletCount = brand.businessIds?.length || 0;
            const subLabel =
              brand.discount ||
              (outletCount > 1
                ? `${outletCount} Outlets`
                : categoryLabel || "Verified Brand");

            return (
              <button
                type="button"
                key={brand.id}
                onClick={() => handleBrandClick(brand)}
                className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group select-none active:scale-95 transition-transform focus:outline-none"
              >
                {/* Brand Logo Container */}
                <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-white dark:bg-[#1E1E1E] border border-zinc-200/90 dark:border-zinc-700 p-2 flex items-center justify-center shadow-xs group-hover:shadow-md group-hover:border-[#DC0101] transition-all overflow-hidden">
                  {hasImage ? (
                    <img
                      src={brand.imageUrl}
                      alt={brand.name}
                      className="w-full h-full object-contain filter drop-shadow-xs group-hover:scale-105 transition-transform rounded-xl"
                      onError={() =>
                        setFailedImages((prev) => ({
                          ...prev,
                          [brand.id]: true,
                        }))
                      }
                    />
                  ) : (
                    <span
                      style={{ color: accent }}
                      className="font-black text-base tracking-tight"
                    >
                      {brand.name.slice(0, 3).toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Brand Name & Category/Discount Tag */}
                <div className="text-center max-w-[84px]">
                  <span className="text-xs font-black text-zinc-900 dark:text-white block group-hover:text-[#DC0101] transition-colors leading-tight truncate">
                    {brand.name}
                  </span>
                  <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 block mt-0.5 truncate">
                    {subLabel}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Multi-Outlet Brand Chooser Modal (Matching Mobile BrandShopsScreen) */}
      {selectedBrandForShops && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fade-in"
          onClick={() => setSelectedBrandForShops(null)}
        >
          <div
            className="bg-white dark:bg-[#1E1E1E] border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-zinc-200 dark:border-zinc-800">
              <div className="flex items-center gap-3">
                {selectedBrandForShops.imageUrl &&
                  !failedImages[selectedBrandForShops.id] && (
                    <img
                      src={selectedBrandForShops.imageUrl}
                      alt={selectedBrandForShops.name}
                      className="w-10 h-10 rounded-xl object-contain bg-zinc-50 dark:bg-zinc-800 p-1 border border-zinc-200 dark:border-zinc-700"
                    />
                  )}
                <div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white">
                    {selectedBrandForShops.name} Outlets
                  </h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Select an outlet to view live deals
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedBrandForShops(null)}
                className="p-2 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-2.5 max-h-[60vh] overflow-y-auto">
              {loadingShops ? (
                <p className="text-xs text-center text-zinc-500 py-6">
                  Loading outlets...
                </p>
              ) : (
                brandShops.map((shop) => (
                  <button
                    key={shop.id}
                    onClick={() => {
                      setSelectedBrandForShops(null);
                      openShopDetails(shop.id);
                    }}
                    className="w-full flex items-center gap-3 p-3 rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-zinc-900/50 hover:border-[#DC0101] text-left transition-all cursor-pointer group"
                  >
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-white dark:bg-zinc-800 shrink-0 border border-zinc-200 dark:border-zinc-700 flex items-center justify-center">
                      {shop.logoUrl ? (
                        <img
                          src={shop.logoUrl}
                          alt={shop.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Store className="w-5 h-5 text-zinc-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-black text-zinc-900 dark:text-white truncate group-hover:text-[#DC0101]">
                        {shop.name}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 flex items-center gap-1 truncate mt-0.5">
                        <MapPin className="w-3 h-3 text-[#DC0101] shrink-0" />
                        <span className="truncate">{shop.address}</span>
                      </p>
                    </div>
                    <div className="flex items-center gap-1 text-xs font-bold text-amber-600 dark:text-amber-400 shrink-0">
                      <Star className="w-3.5 h-3.5 fill-current" />
                      <span>{shop.rating}</span>
                    </div>
                  </button>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}

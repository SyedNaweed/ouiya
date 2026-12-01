"use client";

import React, { useState, useEffect } from "react";
import { ChevronRight, Award, Sparkles } from "lucide-react";
import { Brand, getBrandsFromFirebase } from "../lib/db";
import { useApp } from "../lib/AppContext";

// Official & Curated Brands matching Flutter Mobile App
const CURATED_TOP_BRANDS: Array<{
  id: string;
  name: string;
  discount: string;
  logo: string;
  category: string;
  color: string;
}> = [
  {
    id: "kfc",
    name: "KFC",
    discount: "Flat 25% OFF",
    logo: "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/brands%2F1789199080574_Beauty%20and%20Salon%20Icon.png?alt=media&token=ad77153e-531a-42a2-b33b-69664bd21cb4",
    category: "Food",
    color: "#E4002B",
  },
  {
    id: "dominos",
    name: "Domino's",
    discount: "Flat 40% OFF",
    logo: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=150&auto=format&fit=crop&q=80",
    category: "Food",
    color: "#006491",
  },
  {
    id: "boat",
    name: "boAt",
    discount: "Up to 50% OFF",
    logo: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=150&auto=format&fit=crop&q=80",
    category: "Shopping",
    color: "#000000",
  },
  {
    id: "samsung",
    name: "SAMSUNG",
    discount: "Up to 35% OFF",
    logo: "https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?w=150&auto=format&fit=crop&q=80",
    category: "Mobile Repair",
    color: "#034EA2",
  },
  {
    id: "nike",
    name: "Nike",
    discount: "Flat 30% OFF",
    logo: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=150&auto=format&fit=crop&q=80",
    category: "Entertainment",
    color: "#111111",
  },
  {
    id: "adidas",
    name: "Adidas",
    discount: "Up to 45% OFF",
    logo: "https://images.unsplash.com/photo-1518002171953-a080ee817e1f?w=150&auto=format&fit=crop&q=80",
    category: "Entertainment",
    color: "#000000",
  },
  {
    id: "apple",
    name: "Apple",
    discount: "Special Deals",
    logo: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=150&auto=format&fit=crop&q=80",
    category: "Mobile Repair",
    color: "#555555",
  },
  {
    id: "starbucks",
    name: "Starbucks",
    discount: "Flat 20% OFF",
    logo: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=150&auto=format&fit=crop&q=80",
    category: "Food",
    color: "#00704A",
  },
  {
    id: "adn",
    name: "ADN Boating",
    discount: "Flat 25% OFF",
    logo: "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/brands%2F1786793977673_Untitled%20design%20(4).png?alt=media&token=0e2586d3-2642-4074-9443-d2b8cd2dbd2a",
    category: "Boating Service",
    color: "#0284C7",
  },
  {
    id: "karthik",
    name: "Karthik Tech",
    discount: "Flat 30% OFF",
    logo: "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/brands%2F1789623558544_Screenshot%202026-07-08%20112437.png?alt=media&token=61dd96a2-edf0-46ba-9819-bbc251d50abf",
    category: "Mobile Repair",
    color: "#D97706",
  },
];

interface BrandsSectionProps {
  onSelectBrand?: (brandName: string) => void;
}

export default function BrandsSection({ onSelectBrand }: BrandsSectionProps) {
  const { setSelectedCategory, setSearchQuery, setTab } = useApp();
  const [liveBrands, setLiveBrands] = useState<Brand[]>([]);

  useEffect(() => {
    getBrandsFromFirebase().then((data) => {
      if (data && data.length > 0) {
        setLiveBrands(data);
      }
    });
  }, []);

  const handleBrandClick = (brandName: string, categoryName?: string) => {
    if (onSelectBrand) {
      onSelectBrand(brandName);
      return;
    }
    if (categoryName) {
      setSelectedCategory(categoryName);
    }
    setSearchQuery(brandName);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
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

      {/* Horizontal Scroll of Circular / Rounded Brand Logos (Matching App _TopBrandsSection) */}
      <div className="flex items-center gap-4 sm:gap-6 overflow-x-auto no-scrollbar py-2 px-1">
        {CURATED_TOP_BRANDS.map((brand) => (
          <div
            key={brand.id}
            onClick={() => handleBrandClick(brand.name, brand.category)}
            className="flex flex-col items-center gap-2 shrink-0 cursor-pointer group select-none active:scale-95 transition-transform"
          >
            {/* Brand Logo Container */}
            <div className="relative w-16 h-16 sm:w-18 sm:h-18 rounded-2xl bg-white dark:bg-[#1E1E1E] border border-zinc-200/90 dark:border-zinc-750 p-2.5 flex items-center justify-center shadow-xs group-hover:shadow-md group-hover:border-[#DC0101] transition-all">
              <img
                src={brand.logo}
                alt={brand.name}
                className="w-full h-full object-contain filter drop-shadow-xs group-hover:scale-105 transition-transform"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = "none";
                }}
              />
              <span
                style={{ color: brand.color }}
                className="font-black text-xs hidden group-has-[img:not([style*='display: none'])]:hidden"
              >
                {brand.name}
              </span>
            </div>

            {/* Brand Name & Tag */}
            <div className="text-center">
              <span className="text-xs font-black text-zinc-900 dark:text-white block group-hover:text-[#DC0101] transition-colors leading-tight">
                {brand.name}
              </span>
              <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400 block mt-0.5">
                {brand.discount}
              </span>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

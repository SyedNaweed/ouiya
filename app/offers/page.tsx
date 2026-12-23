"use client";

import React, { useState, useEffect, useMemo } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useApp } from "../../lib/AppContext";
import { 
  getOffers, 
  getBusinessesFromFirebase, 
  getCategoriesFromFirebase, 
  OFFICIAL_CATEGORIES,
  Offer, 
  Business, 
  Category, 
  matchesSubCategory,
  normalizeCategory,
  CATEGORY_PROFILES
} from "../../lib/db";
import CategoryBannerCarousel from "../../components/CategoryBannerCarousel";
import OfferCard from "../../components/OfferCard";
import SubCategoryTwoRowGrid from "../../components/SubCategoryTwoRowGrid";
import BrandsSection from "../../components/BrandsSection";
import Navbar from "../../components/Navbar";
import SideDrawer from "../../components/SideDrawer";
import Footer from "../../components/Footer";
import BottomNav from "../../components/BottomNav";
import OfferDetailModal from "../../components/OfferDetailModal";
import ShopDetailModal from "../../components/ShopDetailModal";
import CartModal from "../../components/CartModal";
import AuthModal from "../../components/AuthModal";
import LocationModal from "../../components/LocationModal";
import CouponSuccessModal from "../../components/CouponSuccessModal";
import { 
  ArrowLeft, Search, Star, Heart, MapPin, 
  Sparkles, Flame, Percent, ChevronRight, Filter, Tag, ArrowUpRight, Zap, ShoppingBag
} from "lucide-react";

// Helper to resolve real PNG category icons matching the Mobile App
const resolveCategoryIcon = (categoryName: string) => {
  const lower = (categoryName || "").toLowerCase().trim();
  if (lower.includes("accommodat") || lower.includes("hotel") || lower.includes("resort") || lower.includes("villa") || lower.includes("stay")) {
    return "/assets/category_icons/cat_accommodation.png";
  }
  if (lower.includes("food") || lower.includes("dine") || lower.includes("dining") || lower.includes("restaurant") || lower.includes("cafe")) {
    return "/assets/category_icons/cat_food.png";
  }
  if (lower.includes("beauty") || lower.includes("parlour") || lower.includes("saloon") || lower.includes("salon") || lower.includes("hair")) {
    return "/assets/category_icons/cat_beauty_parlour_saloon.png";
  }
  if (lower.includes("boat") || lower.includes("water") || lower.includes("cruise") || lower.includes("kayak")) {
    return "/assets/category_icons/cat_boating_service.png";
  }
  if (lower.includes("car") || lower.includes("wash") || lower.includes("detail")) {
    return "/assets/category_icons/cat_car_wash.png";
  }
  if (lower.includes("two wheeler") || lower.includes("bike") || lower.includes("scooter") || lower.includes("rental")) {
    return "/assets/category_icons/cat_two_wheeler_rental.png";
  }
  if (lower.includes("spa") || lower.includes("massage") || lower.includes("wellness")) {
    return "/assets/category_icons/cat_spa_massage_center.png";
  }
  if (lower.includes("night") || lower.includes("pub") || lower.includes("bar") || lower.includes("club")) {
    return "/assets/category_icons/cat_night_life.png";
  }
  if (lower.includes("real estate") || lower.includes("property") || lower.includes("estate")) {
    return "/assets/category_icons/cat_real_estate.png";
  }
  if (lower.includes("entertainment") || lower.includes("game") || lower.includes("movie") || lower.includes("play")) {
    return "/assets/category_icons/cat_entertainment.png";
  }
  if (lower.includes("mobile") || lower.includes("phone") || lower.includes("repair") || lower.includes("electronics") || lower.includes("tech")) {
    return "/assets/category_icons/cat_mobile_repair.png";
  }
  return null;
};

// Sub-categories mapping matching the 11 Mobile App Categories (kDefaultMockCategories)
const SUB_CATEGORIES: Record<string, string[]> = {
  "Accommodation": ["All", "Hotels", "Resorts", "Homestays", "Lodges", "Guest Houses", "Villas"],
  "Food": ["All", "Restaurant", "Cafe", "Fast Food", "Sweets & Desserts", "Ice Cream", "Snacks", "Biryani", "Vegetarian", "Non-Vegetarian", "Street food"],
  "Two Wheeler Rental": ["All", "Scooters", "Bikes", "Electric Scooters", "Premium Bikes", "Gear Bikes"],
  "Car Wash": ["All", "Car Wash", "Bike Wash", "Interior Cleaning", "Exterior Cleaning", "Detailing", "Polishing"],
  "Mobile Repair": ["All", "Mobile Repair", "Screen Replacement", "Battery Replacement", "Software Service", "Accessories", "Unlocking"],
  "Real Estate": ["All", "Buy Property", "Rent Property", "Sell Property", "Residential", "Commercial", "Plots", "Apartments", "Villas"],
  "Beauty Parlour & Saloon": ["All", "Haircut", "Hair Styling", "Hair Colour", "Facial", "Makeup", "Bridal Makeup", "Manicure & Pedicure", "Waxing", "Threading"],
  "Spa Massage Center": ["All", "Full Body Massage", "Head Massage", "Foot Massage", "Couple Massage", "Ayurvedic Massage", "Spa Treatments", "Body Scrub"],
  "Night Life": ["All", "Pubs", "Bars", "Restro Bars", "Lounges", "Clubs", "Live Music", "DJ", "Karaoke"],
  "Entertainment": ["All", "Theme Park", "Theatre", "Gaming", "Bowling", "Arcade", "Kids Play", "Events", "Amusement", "Sports & Activities"],
  "Boating Service": ["All", "Boat Ride", "Speed Boat", "Pedal Boat", "Kayaking", "Canoeing", "Fishing Boat", "Cruise", "Sunset Boat Ride"]
};

// Category Banners mapping for the 11 Official Mobile App Categories
const CATEGORY_BANNERS: Record<string, { title: string; subtitle: string; discount: string; bg: string }> = {
  "Accommodation": { 
    title: "Luxury Stays & Heritage Resorts", 
    subtitle: "Beachfront villas, French quarter boutiques & seaside hotels", 
    discount: "Up to 45% OFF", 
    bg: "from-sky-800 via-blue-900 to-indigo-950" 
  },
  "Food": { 
    title: "Pondicherry Foodie Special", 
    subtitle: "French cafes, authentic wood-fired pizzas & fresh seafood", 
    discount: "Flat 30% OFF", 
    bg: "from-orange-700 via-red-800 to-amber-900" 
  },
  "Two Wheeler Rental": { 
    title: "Explore Pondy on Wheels", 
    subtitle: "Scooters, Royal Enfields & electric bikes at daily discounts", 
    discount: "From ₹299/day", 
    bg: "from-amber-700 via-orange-800 to-zinc-950" 
  },
  "Car Wash": { 
    title: "Premium Vehicle Care", 
    subtitle: "Foam wash, deep interior detailing & ceramic coating deals", 
    discount: "Up to 40% OFF", 
    bg: "from-cyan-800 via-blue-900 to-zinc-950" 
  },
  "Mobile Repair": { 
    title: "Expert Tech & Phone Fixes", 
    subtitle: "Same-day screen replacements, battery repairs & accessories", 
    discount: "Up to 50% OFF", 
    bg: "from-violet-800 via-purple-900 to-zinc-950" 
  },
  "Real Estate": { 
    title: "Prime Properties & Beachfront Lands", 
    subtitle: "Top residential plots, commercial spaces & heritage villas", 
    discount: "Verified Listings", 
    bg: "from-emerald-800 via-teal-900 to-zinc-950" 
  },
  "Beauty Parlour & Saloon": { 
    title: "Glow Up & Styling", 
    subtitle: "Bridal makeup, hair styling, facials & grooming packages", 
    discount: "Up to 50% OFF", 
    bg: "from-pink-700 via-rose-800 to-purple-900" 
  },
  "Spa Massage Center": { 
    title: "Ultimate Relaxation & Wellness", 
    subtitle: "Ayurvedic therapy, Swedish massage & luxury couple spas", 
    discount: "Up to 55% OFF", 
    bg: "from-rose-800 via-red-900 to-zinc-950" 
  },
  "Night Life": { 
    title: "Vibrant Pondicherry Evenings", 
    subtitle: "Restro-bars, craft beer lounges & weekend beach parties", 
    discount: "Happy Hours Deals", 
    bg: "from-purple-900 via-indigo-950 to-zinc-950" 
  },
  "Entertainment": { 
    title: "Fun, Gaming & Activities", 
    subtitle: "Bowling alleys, VR gaming zones, theme parks & cinema", 
    discount: "Up to 35% OFF", 
    bg: "from-fuchsia-800 via-pink-900 to-zinc-950" 
  },
  "Boating Service": { 
    title: "Chunnambar & Mangrove Cruises", 
    subtitle: "Speed boats, sunset rides & serene backwater kayaking", 
    discount: "Flat 25% OFF", 
    bg: "from-teal-700 via-cyan-800 to-blue-950" 
  }
};

// Reliable subcategory emoji helper matching App Screenshot 6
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
  if (lower.includes("hotel")) return "🏨";
  if (lower.includes("resort")) return "🏖️";
  if (lower.includes("villa") || lower.includes("homestay") || lower.includes("lodge") || lower.includes("guesthouse")) return "🏡";
  if (lower.includes("scooter") || lower.includes("electric")) return "🛵";
  if (lower.includes("bike") || lower.includes("gear")) return "🏍️";
  if (lower.includes("car")) return "🚗";
  if (lower.includes("hair")) return "💈";
  if (lower.includes("facial") || lower.includes("spa") || lower.includes("massage") || lower.includes("ayurved")) return "💆";
  if (lower.includes("makeup") || lower.includes("bridal")) return "💄";
  if (lower.includes("pub") || lower.includes("bar") || lower.includes("club") || lower.includes("lounge")) return "🍸";
  if (lower.includes("dj") || lower.includes("music")) return "🎧";
  if (lower.includes("boat") || lower.includes("kayak") || lower.includes("cruise")) return "⛵";
  if (lower.includes("game") || lower.includes("gaming") || lower.includes("arcade")) return "🎮";
  if (lower.includes("theatre") || lower.includes("movie")) return "🎬";
  if (lower.includes("bowling")) return "🎳";
  if (lower.includes("screen") || lower.includes("mobile") || lower.includes("repair")) return "📱";
  return "✨";
};

export default function CategoryBrowseView() {
  const { 
    selectedCategory, 
    setSelectedCategory, 
    selectedSubCategory,
    setSelectedSubCategory,
    setTab, 
    searchQuery, 
    setSearchQuery,
    openOfferDetails,
    cart,
    isLocationModalOpen,
    closeLocationModal,
    location,
    isLocationPrompt,
    isLocationMandatory,
    setLocation
  } = useApp();

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const pathname = usePathname();
  const router = useRouter();
  const isStandalone = pathname === "/offers";

  const [offers, setOffers] = useState<Offer[]>([]);
  const [categoriesList, setCategoriesList] = useState<Category[]>([]);
  const [activeSubCategory, setActiveSubCategory] = useState<string>("All");
  const [mobileSelectedCatId, setMobileSelectedCatId] = useState<string>("food");

  useEffect(() => {
    getCategoriesFromFirebase().then((cats) => {
      if (cats && cats.length > 0) {
        setCategoriesList(cats);
      }
    });
  }, []);

  useEffect(() => {
    setActiveSubCategory("All");
  }, [selectedCategory]);

  useEffect(() => {
    const fetchData = async () => {
      const activeOffers = await getOffers({
        category: selectedCategory,
        query: searchQuery
      });
      setOffers(activeOffers);
    };
    fetchData();
  }, [selectedCategory, searchQuery]);

  const isAll = !selectedCategory || ["all", "all deals", "all categories"].includes(selectedCategory.toLowerCase().trim());

  const handleBack = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    setTab("home");
    if (pathname && pathname !== "/") {
      router.push("/");
    }
  };

  const activeCatDoc = useMemo(() => {
    if (isAll) return null;
    const norm = normalizeCategory(selectedCategory).toLowerCase().trim();
    return categoriesList.find(c => {
      const name = (c.name || "").toLowerCase().trim();
      const id = (c.id || "").toLowerCase().trim();
      return name === norm || id === norm || norm.includes(name) || name.includes(norm);
    });
  }, [selectedCategory, isAll, categoriesList]);

  const subCategoriesList = useMemo(() => {
    if (isAll) return ["All", "Top Rated", "New Arrivals", "Best Discount"];
    if (activeCatDoc && activeCatDoc.subcategories && activeCatDoc.subcategories.length > 0) {
      return ["All", ...activeCatDoc.subcategories];
    }
    const norm = normalizeCategory(selectedCategory);
    return SUB_CATEGORIES[norm] || SUB_CATEGORIES[selectedCategory] || ["All", "Top Rated", "New Arrivals", "Best Discount"];
  }, [selectedCategory, isAll, activeCatDoc]);

  // Filtered offers by sub-category tab
  const filteredOffers = useMemo(() => {
    if (activeSubCategory === "All") return offers;
    return offers.filter((o) => matchesSubCategory(o, activeSubCategory));
  }, [offers, activeSubCategory]);

  const normCategory = normalizeCategory(selectedCategory).toLowerCase().replace(/[\s_]+/g, "_");
  const profile = CATEGORY_PROFILES[normCategory] || {
    title: isAll ? "All Verified Categories" : selectedCategory,
    subtitle: isAll ? "Discover verified discount coupons, resort stays, two wheeler rentals & lifestyle deals in Pondicherry" : `Explore verified offers and discounts in ${selectedCategory}`,
    tagline: "Verified Deals in Pondicherry",
    iconName: resolveCategoryIcon(selectedCategory) || "/assets/category_icons/cat_accommodation.png",
    popularFilters: subCategoriesList
  };

  // Recommended & Popular subsets for category dashboard
  const recommendedCategoryOffers = useMemo(() => {
    return filteredOffers.filter(o => Boolean(o.isTopOffer) || (o.rating && o.rating >= 4.6)).slice(0, 6);
  }, [filteredOffers]);

  const popularCategoryOffers = useMemo(() => {
    return filteredOffers.filter(o => (o.discount && o.discount.includes("%")) || Boolean(o.isNewArrival)).slice(0, 6);
  }, [filteredOffers]);

  const allCategories = categoriesList.length > 0 ? categoriesList : OFFICIAL_CATEGORIES;
  const activeMobileCat = allCategories.find(c => 
    c.id.toLowerCase() === mobileSelectedCatId.toLowerCase() || 
    c.name.toLowerCase() === mobileSelectedCatId.toLowerCase()
  ) || allCategories.find(c => c.id.toLowerCase() === "food") || allCategories[0] || OFFICIAL_CATEGORIES[1];

  const activeMobileSubs = useMemo(() => {
    if (activeMobileCat.subcategoriesData && activeMobileCat.subcategoriesData.length > 0) {
      return activeMobileCat.subcategoriesData.filter(s => s.title.toLowerCase() !== "all");
    }
    if (activeMobileCat.subcategories && activeMobileCat.subcategories.length > 0) {
      return activeMobileCat.subcategories
        .filter(s => s.toLowerCase() !== "all")
        .map(s => ({ id: s.toLowerCase().replace(/[^a-z0-9]/g, ""), title: s }));
    }
    const fallbackList = SUB_CATEGORIES[activeMobileCat.name] || ["Restaurant", "Cafe", "Fast Food"];
    return fallbackList.filter(s => s.toLowerCase() !== "all").map(s => ({ id: s.toLowerCase().replace(/[^a-z0-9]/g, ""), title: s }));
  }, [activeMobileCat]);

  const content = (
    <div className="w-full pb-24 animate-fade-in select-none bg-[#F7F7F7] dark:bg-[#18181B]">
      
      {/* ── MOBILE SPLIT-SCREEN CATEGORIES VIEW (Matching App Screenshot 6) ── */}
      <div className="md:hidden flex flex-col h-[calc(100vh-125px)] bg-white dark:bg-[#121620]">
        {/* Red Header Bar matching Flutter CategoriesScreen */}
        <div className="bg-[#DC0101] text-white px-4 py-3 flex items-center justify-between shrink-0 shadow-md">
          <h1 className="text-lg font-black tracking-tight">All Categories</h1>
          <div className="flex items-center gap-2">
            <button 
              onClick={() => { setTab("home"); }}
              className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white cursor-pointer active:scale-95"
              title="Search"
            >
              <Search className="w-4 h-4" />
            </button>
            <button 
              onClick={() => { setTab("cart"); }}
              className="relative w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white cursor-pointer active:scale-95"
              title="View Cart"
            >
              <ShoppingBag className="w-4 h-4" />
              {totalCartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-amber-300 text-zinc-950 text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center border-2 border-[#DC0101]">
                  {totalCartCount}
                </span>
              )}
            </button>
          </div>
        </div>

        {/* Split Screen Container */}
        <div className="flex-1 flex overflow-hidden">
          {/* Left Vertical Categories Rail */}
          <div className="w-[88px] shrink-0 overflow-y-auto no-scrollbar bg-zinc-50 dark:bg-[#161616] border-r border-zinc-200/80 dark:border-zinc-800 py-1">
            {allCategories.map((cat) => {
              const isSelected = activeMobileCat.id.toLowerCase() === cat.id.toLowerCase();
              const iconPath = cat.iconName || resolveCategoryIcon(cat.name);

              return (
                <button
                  key={cat.id}
                  onClick={() => setMobileSelectedCatId(cat.id)}
                  className={`w-full py-3 px-1 flex flex-col items-center justify-center text-center transition-all relative cursor-pointer ${
                    isSelected 
                      ? "bg-white dark:bg-[#1E1E1E] text-[#DC0101] font-black" 
                      : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 font-medium"
                  }`}
                >
                  {isSelected && (
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-[#DC0101] rounded-r-md" />
                  )}
                  <div className={`w-11 h-11 rounded-2xl flex items-center justify-center p-1.5 mb-1 transition-transform ${
                    isSelected ? "bg-red-50 dark:bg-red-950/40 scale-105 ring-1 ring-[#DC0101]/30" : "bg-white dark:bg-zinc-800/80 shadow-2xs"
                  }`}>
                    {iconPath ? (
                      <img src={iconPath} alt="" className="w-7 h-7 object-contain" />
                    ) : (
                      <span className="text-xl">🛍️</span>
                    )}
                  </div>
                  <span className="text-[10px] leading-tight line-clamp-2 px-1">
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Right Subcategories 3-Column Grid */}
          <div className="flex-1 overflow-y-auto p-3.5 bg-white dark:bg-[#18181B] space-y-3">
            <h2 className="text-sm font-black text-zinc-900 dark:text-white tracking-tight flex items-center gap-1.5">
              <span>Explore {activeMobileCat.name}</span>
            </h2>

            <div className="grid grid-cols-3 gap-2">
              {activeMobileSubs.map((sub: any) => {
                const title = typeof sub === "string" ? sub : sub.title;
                const emoji = getSubEmoji(title);
                const imgUrl = typeof sub === "object" ? sub.imageUrl : null;

                return (
                  <div
                    key={title}
                    onClick={() => {
                      setSelectedCategory(activeMobileCat.name);
                      setSelectedSubCategory(title);
                      setTab("home");
                    }}
                    className="group bg-zinc-50/70 dark:bg-[#1E1E1E] border border-zinc-200/80 dark:border-zinc-800 rounded-2xl p-2 flex flex-col items-center justify-between text-center shadow-2xs hover:shadow-xs active:scale-95 transition-all cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-xl bg-white dark:bg-zinc-800/60 flex items-center justify-center mb-1">
                      {imgUrl ? (
                        <img 
                          src={imgUrl} 
                          alt={title} 
                          className="w-8 h-8 object-contain" 
                          onError={(e) => { 
                            (e.target as HTMLElement).style.display = "none"; 
                          }} 
                        />
                      ) : (
                        <span className="text-2xl">{emoji}</span>
                      )}
                    </div>
                    <span className="bg-teal-700 hover:bg-teal-800 text-white font-black text-[8.5px] uppercase tracking-wider px-2 py-0.5 rounded-full shadow-2xs">
                      BUY NOW
                    </span>
                    <span className="text-[10px] font-bold text-zinc-800 dark:text-zinc-200 line-clamp-1 mt-1 leading-snug">
                      {title}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* ── DESKTOP & TABLET: Rich Category Browse View ── */}
      <div className="hidden md:block">
      {/* 1. Header Navigation */}
      <div className="sticky top-16 z-30 bg-white dark:bg-[#121620] border-b border-zinc-200/80 dark:border-zinc-800 px-3 sm:px-8 py-3.5 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 sm:gap-3">
            <button 
              onClick={handleBack} 
              className="hover:bg-zinc-100 dark:hover:bg-zinc-800 border border-zinc-200 dark:border-zinc-750 p-2 rounded-xl transition-colors cursor-pointer"
              title="Back to Home"
            >
              <ArrowLeft className="w-4 h-4 text-zinc-700 dark:text-zinc-300" />
            </button>
            <div>
              <h2 className="text-sm sm:text-base font-black tracking-tight text-zinc-900 dark:text-white leading-tight">
                {searchQuery ? `Search: "${searchQuery}"` : (isAll ? "All Categories" : selectedCategory)}
              </h2>
              <span className="text-[10.5px] text-zinc-500 font-semibold">
                {filteredOffers.length} Verified Deals in Pondicherry
              </span>
            </div>
          </div>

          <button
            onClick={() => { setSelectedCategory("All"); setSearchQuery(""); }}
            className={`text-xs font-bold px-3 py-1.5 rounded-full transition-colors cursor-pointer ${
              isAll
                ? "bg-[#DC0101] text-white shadow-sm"
                : "text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white"
            }`}
          >
            Reset All
          </button>
        </div>

        {/* 11 Official Category Quick Selector Chips (Horizontal Scroll) */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar py-0.5">
          <button
            onClick={() => setSelectedCategory("All")}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              isAll 
                ? "bg-[#DC0101] text-white shadow-sm scale-102" 
                : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>All Deals</span>
          </button>
          {categoriesList.map((cat) => {
            const isSelected = !isAll && (
              selectedCategory.toLowerCase() === cat.name.toLowerCase() ||
              selectedCategory.toLowerCase() === cat.id.toLowerCase()
            );
            const iconPath = resolveCategoryIcon(cat.name);

            return (
              <button
                key={cat.id}
                onClick={() => setSelectedCategory(cat.name)}
                className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-pointer whitespace-nowrap flex items-center gap-1.5 shrink-0 ${
                  isSelected 
                    ? "bg-[#DC0101] text-white shadow-sm scale-102" 
                    : "bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-zinc-700"
                }`}
              >
                {iconPath && (
                  <img src={iconPath} alt="" className="w-3.5 h-3.5 object-contain" />
                )}
                <span>{cat.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8 mt-5 space-y-6">

        {/* 2. Category Profile Banner (Matching Flutter App CategoryDashboardScreen Header) */}
        <div className="bg-white dark:bg-[#121620] border border-zinc-200/80 dark:border-zinc-800 rounded-3xl p-5 sm:p-6 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 sm:gap-4">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-2xl bg-red-50 dark:bg-red-950/40 border border-red-100 dark:border-red-900/40 p-2.5 flex items-center justify-center shrink-0">
              <img
                src={profile.iconName || resolveCategoryIcon(selectedCategory) || "/assets/category_icons/cat_accommodation.png"}
                alt=""
                className="w-full h-full object-contain filter drop-shadow-xs"
              />
            </div>
            <div className="space-y-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg sm:text-xl font-black text-zinc-900 dark:text-white tracking-tight">
                  {isAll ? "All Pondicherry Deals" : profile.title}
                </h2>
                <span className="text-[10px] font-black uppercase tracking-wider bg-red-50 dark:bg-red-950/60 text-[#DC0101] px-2.5 py-0.5 rounded-full border border-red-200 dark:border-red-900/60">
                  {filteredOffers.length} Verified Deals
                </span>
              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium max-w-xl leading-relaxed">
                {profile.subtitle}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <div className="bg-zinc-50 dark:bg-zinc-800/80 border border-zinc-200/60 dark:border-zinc-700/60 px-4 py-2 rounded-2xl text-left sm:text-right">
              <span className="text-[10px] font-bold text-zinc-400 block uppercase tracking-wider">Curated Benefit</span>
              <span className="text-xs font-black text-[#DC0101]">{profile.tagline}</span>
            </div>
          </div>
        </div>

        {/* 3. Category Promotional Hero Banner Carousel (Banners First) */}
        <CategoryBannerCarousel
          categoryId={selectedCategory}
          categoryName={selectedCategory}
        />

        {/* 4. SubCategory 2-Row Grid with 3D Animated Icons (Matching Flutter SubCategoryTwoRowGrid) */}
        <SubCategoryTwoRowGrid
          categoryTitle={selectedCategory}
          subcategories={subCategoriesList}
          subcategoriesData={activeCatDoc?.subcategoriesData}
          activeSubCategory={activeSubCategory}
          onSelectSubCategory={(sub) => setActiveSubCategory(sub)}
        />

        {/* 4b. Top Brands in Category */}
        <BrandsSection category={selectedCategory} />

        {/* 5. Recommended For You Horizontal Section (When browsing general/All) */}
        {recommendedCategoryOffers.length > 0 && activeSubCategory === "All" && (
          <section className="space-y-3.5 pt-1">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Zap className="w-5 h-5 text-[#DC0101]" />
                <h3 className="text-base font-black tracking-tight text-zinc-900 dark:text-white">
                  Recommended for You
                </h3>
              </div>
              <span className="text-[11px] font-bold text-[#DC0101] bg-red-50 dark:bg-red-950/40 px-2.5 py-0.5 rounded-full border border-red-100 dark:border-red-900/30">
                Top Picks
              </span>
            </div>

            <div className="flex gap-4 overflow-x-auto no-scrollbar py-1 -mx-1 px-1 scroll-smooth">
              {recommendedCategoryOffers.map((offer) => (
                <div key={offer.id} className="w-[260px] shrink-0">
                  <OfferCard
                    offer={offer}
                    onViewOffer={(o) => openOfferDetails(o)}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 6. Popular Offers Section (When browsing general/All) */}
        {popularCategoryOffers.length > 0 && activeSubCategory === "All" && (
          <section className="space-y-3.5 pt-1">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-orange-500 fill-orange-500" />
                <h3 className="text-base font-black tracking-tight text-zinc-900 dark:text-white">
                  Popular Offers
                </h3>
              </div>
              <span className="text-xs font-bold text-zinc-400">
                Up to 50% OFF
              </span>
            </div>

            <div className="flex gap-4 overflow-x-auto no-scrollbar py-1 -mx-1 px-1 scroll-smooth">
              {popularCategoryOffers.map((offer) => (
                <div key={offer.id} className="w-[260px] shrink-0">
                  <OfferCard
                    offer={offer}
                    onViewOffer={(o) => openOfferDetails(o)}
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {/* 7. Filtered Deal Offers Grid */}
        <section className="space-y-4 pt-1">
          <div className="flex justify-between items-center border-b border-zinc-200/80 dark:border-zinc-800/80 pb-2.5">
            <h3 className="text-base font-black tracking-tight text-zinc-900 dark:text-white flex items-center gap-2">
              <Tag className="w-4 h-4 text-[#DC0101]" />
              <span>
                {activeSubCategory === "All" 
                  ? (isAll ? "All Verified Deals" : `All ${selectedCategory} Deals`)
                  : `${activeSubCategory} Deals`}
              </span>
            </h3>
            <span className="text-xs font-bold text-zinc-500">
              {filteredOffers.length} Deals Found
            </span>
          </div>

          {filteredOffers.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-5">
              {filteredOffers.map((offer) => (
                <OfferCard
                  key={offer.id}
                  offer={offer}
                  onViewOffer={(o) => openOfferDetails(o)}
                />
              ))}
            </div>
          ) : (
            <div className="bg-white dark:bg-[#121620] border border-zinc-200 dark:border-zinc-800 rounded-3xl p-12 text-center space-y-3">
              <div className="w-12 h-12 rounded-2xl bg-red-50 dark:bg-red-950/40 text-[#DC0101] flex items-center justify-center mx-auto">
                <Tag className="w-6 h-6" />
              </div>
              <h4 className="text-base font-black text-zinc-900 dark:text-white">
                No offers found in this subcategory
              </h4>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                Try selecting "All" or browse other categories to discover verified discounts in Pondicherry.
              </p>
              <button
                onClick={() => setActiveSubCategory("All")}
                className="bg-[#DC0101] text-white text-xs font-bold px-4 py-2.5 rounded-xl shadow-sm hover:bg-[#B91C1C] transition-all cursor-pointer"
              >
                Show All {isAll ? "" : `${selectedCategory} `}Deals
              </button>
            </div>
          )}
        </section>

      </div>
      </div>
    </div>
  );

  if (isStandalone) {
    return (
      <div className="flex flex-col min-h-screen bg-[#F7F7F7] dark:bg-[#18181B] text-zinc-900 dark:text-zinc-100 transition-colors duration-300 font-sans">
        <Navbar />
        <main className="flex-grow">{content}</main>
        <Footer />
        <BottomNav />
        <SideDrawer />
        <OfferDetailModal />
        <ShopDetailModal />
        <CartModal />
        <AuthModal />
        <LocationModal 
          isOpen={isLocationModalOpen}
          onClose={closeLocationModal}
          selectedLocation={location}
          isPromptMode={isLocationPrompt}
          isMandatory={isLocationMandatory}
          onSelectLocation={(loc, coords) => {
            setLocation(loc, coords);
          }}
        />
        <CouponSuccessModal />
      </div>
    );
  }

  return content;
}

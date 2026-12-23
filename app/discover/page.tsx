"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "../../lib/AppContext";
import {
  PONDICHERRY_DESTINATIONS,
  getDestinationsFromFirebase,
  TouristDestination,
} from "../../lib/discoverData";
import {
  Search,
  ArrowLeft,
  Compass,
  Star,
  MapPin,
  Clock,
  ArrowRight,
  X,
  Map,
} from "lucide-react";
import PondicherryMapModal from "../../components/PondicherryMapModal";

const DISCOVER_MAP_CATEGORIES = [
  { label: "Beaches & Waterfront", emoji: "🏖️", keywords: ["beach", "waterfront", "promenade", "rock", "serenity", "paradise", "auroville beach"] },
  { label: "Museums", emoji: "🖼️", keywords: ["museum", "gallery", "art", "statue", "memorial"] },
  { label: "Spiritual & Cultural Places", emoji: "🛕", keywords: ["spiritual", "cultural", "temple", "church", "ashram", "matrimandir", "auroville", "basilica"] },
  { label: "Heritage & City Attractions", emoji: "🏛️", keywords: ["heritage", "white town", "french", "colonial", "city", "lighthouse", "bharathi", "park"] },
  { label: "Markets & Handicrafts", emoji: "🛍️", keywords: ["market", "handicraft", "shopping", "bazaar", "mission street", "boutique", "pottery"] },
  { label: "Boating, Nature & Day Trips", emoji: "🚣", keywords: ["boat", "nature", "mangrove", "pichavaram", "chunnambar", "garden", "lake", "day trip", "oustery"] },
];

export default function DiscoverPondicherryView() {
  const router = useRouter();
  const { openDestinationDetails, setTab } = useApp();
  const [destinations, setDestinations] = useState<TouristDestination[]>(PONDICHERRY_DESTINATIONS);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isMapModalOpen, setIsMapModalOpen] = useState(false);
  const resultsRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    getDestinationsFromFirebase()
      .then((list) => {
        if (list && list.length > 0) setDestinations(list);
      })
      .catch(() => {});
  }, []);

  const handleBack = () => {
    setTab("home");
    router.push("/");
  };

  const handleSelectCategory = (label: string) => {
    const next = selectedCategory === label ? "All" : label;
    setSelectedCategory(next);
    if (next !== "All") {
      setTimeout(() => {
        resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
      }, 60);
    }
  };

  // Filter destinations based on selected 3x2 category & search text
  const activeCatObj = DISCOVER_MAP_CATEGORIES.find((c) => c.label === selectedCategory);
  const filteredDestinations = destinations.filter((dest) => {
    const haystack = `${dest.name} ${dest.category} ${dest.tagline} ${dest.history}`.toLowerCase();
    const matchesCategory =
      !activeCatObj ||
      activeCatObj.keywords.some((kw) => haystack.includes(kw));
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch = !q || haystack.includes(q);
    return matchesCategory && matchesSearch;
  });

  const showActiveSheet = selectedCategory !== "All" || searchQuery.trim().length > 0;

  return (
    <div className="w-full min-h-screen bg-zinc-100 pb-24 md:pb-12 select-none">
      {/* 1. Red Discover Pondicherry Top Header (Matches Mobile App Discover Screen) */}
      <div className="bg-[#DC0101] text-white rounded-b-[24px] shadow-md px-4 pt-3.5 pb-4 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto space-y-3">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                onClick={handleBack}
                className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center transition-colors cursor-pointer shrink-0"
                aria-label="Back to Home"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>
              <h1 className="text-lg sm:text-xl font-black tracking-tight truncate">
                Discover Pondicherry
              </h1>
            </div>

            <button
              onClick={() => setIsMapModalOpen(true)}
              className="inline-flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/25 text-white px-3 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer shrink-0"
            >
              <Map className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Live Pins</span>
            </button>
          </div>

          {/* White Search Pill: "Where do you want to go?" */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              resultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className="flex items-center bg-white rounded-2xl px-3.5 h-12 shadow-sm gap-2.5 focus-within:ring-2 focus-within:ring-amber-300"
          >
            <Search className="w-5 h-5 text-zinc-500 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Where do you want to go?"
              className="flex-1 min-w-0 bg-transparent text-sm sm:text-[15px] text-zinc-900 placeholder:text-zinc-400 font-medium focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="p-1 text-zinc-400 hover:text-zinc-700 cursor-pointer shrink-0"
                aria-label="Clear search"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </form>
        </div>
      </div>

      {/* 2. Live Pondicherry Map Hero with Floating 3×2 Category Grid Overlay */}
      <div className="relative w-full h-[calc(100vh-205px)] min-h-[540px] sm:h-[580px] lg:h-[640px] -mt-3 overflow-hidden bg-[#d8e7ef]">
        {/* Full-bleed Google Maps Embed centered on Puducherry / White Town */}
        <iframe
          title="Pondicherry Live Map"
          src="https://maps.google.com/maps?q=White+Town,+Puducherry&z=13&output=embed"
          width="100%"
          height="100%"
          style={{ width: "100%", height: "100%", border: 0, display: "block" }}
          className="absolute inset-0 w-full h-full border-0"
          loading="lazy"
          allowFullScreen
          referrerPolicy="no-referrer-when-downgrade"
        />

        {/* Subtle bottom gradient so floating cards pop cleanly over the map */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-64 bg-gradient-to-t from-black/20 via-transparent to-transparent" />

        {/* Floating 3×2 Category Card Grid (positioned above mobile BottomNav) */}
        <div className="absolute inset-x-0 bottom-[88px] md:bottom-6 z-20 px-3 sm:px-6">
          <div className="max-w-xl mx-auto grid grid-cols-3 gap-2.5 sm:gap-3">
            {DISCOVER_MAP_CATEGORIES.map((cat) => {
              const isSelected = selectedCategory === cat.label;
              return (
                <button
                  key={cat.label}
                  onClick={() => handleSelectCategory(cat.label)}
                  className={`rounded-2xl p-2.5 sm:p-3.5 min-h-[86px] sm:min-h-[96px] flex flex-col items-center justify-center text-center gap-1.5 shadow-lg transition-all cursor-pointer active:scale-95 border ${
                    isSelected
                      ? "bg-[#DC0101] text-white border-[#DC0101] ring-2 ring-white scale-[1.03]"
                      : "bg-white/95 hover:bg-white text-zinc-800 border-zinc-200/80 backdrop-blur-sm"
                  }`}
                >
                  <span className="text-2xl sm:text-3xl leading-none" aria-hidden="true">
                    {cat.emoji}
                  </span>
                  <span
                    className={`text-[10.5px] sm:text-xs font-extrabold leading-tight line-clamp-2 ${
                      isSelected ? "text-white" : "text-zinc-700"
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 3. Matching Destinations Section (Scroll target for category tap / search) */}
      <div
        ref={resultsRef}
        className="max-w-[1400px] mx-auto px-4 sm:px-8 pt-8 space-y-5 scroll-mt-32"
      >
        <div className="flex items-center justify-between gap-3">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 tracking-tight">
              {selectedCategory === "All" ? "Explore All Spots" : selectedCategory}
            </h2>
            <p className="text-xs text-zinc-500 font-medium mt-0.5">
              {filteredDestinations.length}{" "}
              {filteredDestinations.length === 1 ? "destination" : "destinations"} in Pondicherry
            </p>
          </div>
          {showActiveSheet && (
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="text-xs font-extrabold text-[#DC0101] hover:underline cursor-pointer shrink-0"
            >
              Show All
            </button>
          )}
        </div>

        {filteredDestinations.length === 0 ? (
          <div className="text-center py-14 bg-white rounded-3xl border border-zinc-200">
            <Compass className="w-10 h-10 text-zinc-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-zinc-800">No places matched</h3>
            <p className="text-xs text-zinc-500 mt-1">Try another category or clear your search.</p>
            <button
              onClick={() => {
                setSelectedCategory("All");
                setSearchQuery("");
              }}
              className="mt-4 bg-[#DC0101] text-white text-xs font-black px-4 py-2 rounded-xl cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-3.5 pb-2 -mx-4 px-4 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-5">
            {filteredDestinations.map((dest) => (
              <div
                key={dest.id}
                onClick={() => openDestinationDetails(dest)}
                className="w-[74vw] max-w-[290px] sm:w-auto sm:max-w-none shrink-0 snap-start group bg-white border border-zinc-200/90 rounded-3xl overflow-hidden hover:border-[#DC0101]/50 transition-all duration-300 shadow-xs hover:shadow-lg flex flex-col justify-between cursor-pointer"
              >
                <div className="relative aspect-4/3 w-full overflow-hidden bg-zinc-100">
                  <img
                    src={dest.coverImage}
                    alt={dest.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/15 to-transparent" />

                  <div className="absolute top-3 left-3 bg-black/55 backdrop-blur-md text-white text-[10px] font-black px-2.5 py-1 rounded-full border border-white/20 uppercase tracking-wider">
                    {dest.category}
                  </div>

                  {dest.rating > 0 && (
                    <div className="absolute top-3 right-3 bg-white/95 text-zinc-900 text-xs font-black px-2 py-0.5 rounded-full flex items-center gap-1 shadow-sm">
                      <Star className="w-3 h-3 fill-amber-500 text-amber-500" />
                      <span>{dest.rating}</span>
                    </div>
                  )}

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <div className="flex items-center gap-1 text-[11px] text-zinc-200 font-semibold mb-0.5">
                      <MapPin className="w-3 h-3 text-[#FA0303] shrink-0" />
                      <span className="truncate">{dest.distance}</span>
                    </div>
                    <h3 className="text-lg font-black leading-tight group-hover:text-amber-300 transition-colors">
                      {dest.name}
                    </h3>
                  </div>
                </div>

                <div className="p-4 flex-grow flex flex-col justify-between space-y-3">
                  <p className="text-xs text-zinc-600 line-clamp-2 leading-relaxed font-medium">
                    {dest.tagline}
                  </p>
                  <div className="flex items-center justify-between text-[11px] font-bold text-zinc-600 bg-zinc-50 px-3 py-2 rounded-xl border border-zinc-100">
                    <div className="flex items-center gap-1.5 truncate">
                      <Clock className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                      <span className="truncate">{dest.estimatedDuration}</span>
                    </div>
                    <div className="flex items-center gap-1 text-[#DC0101] font-extrabold shrink-0">
                      <span>Explore</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 4. Full Interactive Pin-by-Pin Map Modal */}
      <PondicherryMapModal
        isOpen={isMapModalOpen}
        onClose={() => setIsMapModalOpen(false)}
      />
    </div>
  );
}

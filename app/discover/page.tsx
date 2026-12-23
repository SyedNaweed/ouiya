"use client";

import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../../lib/AppContext";
import {
  PONDICHERRY_DESTINATIONS,
  getDestinationsFromFirebase,
  REGISTERED_PARTNER_SHOPS,
  TouristDestination,
} from "../../lib/discoverData";
import {
  Search,
  Compass,
  Star,
  MapPin,
  Clock,
  ArrowRight,
  Navigation,
  Map,
  Calendar,
  User,
  Umbrella,
  Landmark,
  Footprints,
  Building2,
  Trees,
  Camera,
  Ship,
  Sparkles,
} from "lucide-react";
import PondicherryMapModal from "../../components/PondicherryMapModal";

const DISCOVER_TOP_CATEGORIES = [
  { label: "Beaches", filter: "Beaches", icon: Umbrella, bg: "bg-blue-50", iconColor: "text-blue-500", activeBg: "bg-blue-500" },
  { label: "Heritage", filter: "Heritage", icon: Landmark, bg: "bg-orange-50", iconColor: "text-orange-500", activeBg: "bg-orange-500" },
  { label: "Adventure", filter: "Adventure", icon: Footprints, bg: "bg-sky-50", iconColor: "text-sky-500", activeBg: "bg-sky-500" },
  { label: "Museums", filter: "Museums", icon: Building2, bg: "bg-red-50", iconColor: "text-[#DC0101]", activeBg: "bg-[#DC0101]" },
  { label: "Temples", filter: "Temples", icon: Sparkles, bg: "bg-amber-50", iconColor: "text-amber-600", activeBg: "bg-amber-600" },
  { label: "Gardens", filter: "Gardens", icon: Trees, bg: "bg-emerald-50", iconColor: "text-emerald-600", activeBg: "bg-emerald-600" },
  { label: "Photo Spots", filter: "Photo Spots", icon: Camera, bg: "bg-purple-50", iconColor: "text-purple-600", activeBg: "bg-purple-600" },
  { label: "Boat Rides", filter: "Boat Rides", icon: Ship, bg: "bg-teal-50", iconColor: "text-teal-600", activeBg: "bg-teal-600" },
];

export default function DiscoverPondicherryView() {
  const { openDestinationDetails, setTab, toggleDrawer } = useApp();
  const [destinations, setDestinations] = useState<TouristDestination[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isMapOpen, setIsMapOpen] = useState(false);
  const destinationsSectionRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    getDestinationsFromFirebase().then(setDestinations);
  }, []);

  const scrollToDestinations = () => {
    destinationsSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  // Filter destinations by category & search query (matching loosely so app categories map cleanly)
  const filteredDestinations = destinations.filter((dest) => {
    const catNorm = selectedCategory.toLowerCase();
    const destCat = (dest.category || "").toLowerCase();
    const destText = `${dest.name} ${dest.tagline} ${dest.history}`.toLowerCase();
    const matchesCategory =
      selectedCategory === "All" ||
      destCat === catNorm ||
      destCat.includes(catNorm.replace(/s$/, "")) ||
      destText.includes(catNorm.replace(/s$/, ""));
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      dest.name.toLowerCase().includes(q) ||
      dest.tagline.toLowerCase().includes(q) ||
      dest.history.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full pb-28 animate-fade-in select-none bg-white">
      {/* 1. Hero Image Banner with Bottom Rounded White Curve (Matches Mobile App DiscoverHomeScreen) */}
      <div className="relative w-full h-52 sm:h-64 md:h-72 lg:h-80 overflow-hidden bg-zinc-200">
        <img
          src="/assets/images/discover_pondicherry_bg.png"
          alt="Discover Pondicherry"
          onError={(e) => {
            (e.currentTarget as HTMLImageElement).src =
              "https://images.unsplash.com/photo-1582510003544-4d00b7f74220?auto=format&fit=crop&w=1920&q=80";
          }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-black/35 via-transparent to-black/15 pointer-events-none" />
        {/* Bottom white curve rising cleanly into the body */}
        <div className="absolute -bottom-px left-0 right-0 h-8 bg-white rounded-t-[32px]" />
      </div>

      {/* 2. Main Sheet Content (Exact Mobile App Flow, Responsive for Desktop) */}
      <div className="max-w-5xl mx-auto px-5 sm:px-8 space-y-7 pt-1">
        {/* Greeting + Search + Primary Red CTA */}
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-zinc-900 tracking-tight">
                Hello, Traveller! 👋
              </h1>
              <p className="text-xs sm:text-sm text-zinc-500 font-medium mt-1">
                Explore Pondicherry&apos;s beaches, heritage streets, temples &amp; local experiences
              </p>
            </div>
            <button
              onClick={() => setIsMapOpen(true)}
              className="hidden sm:inline-flex items-center gap-2 bg-zinc-100 hover:bg-red-50 hover:text-[#DC0101] text-zinc-800 border border-zinc-200 px-4 py-2.5 rounded-2xl text-xs font-extrabold transition-colors cursor-pointer shrink-0"
            >
              <Map className="w-4 h-4 text-[#DC0101]" />
              <span>Open Live Map</span>
            </button>
          </div>

          {/* Search Bar matching app */}
          <div className="relative flex items-center bg-zinc-100 border border-zinc-200/80 rounded-2xl px-4 py-3 focus-within:bg-white focus-within:border-[#DC0101] focus-within:ring-2 focus-within:ring-[#DC0101]/15 transition-all">
            <Search className="w-5 h-5 text-zinc-500 shrink-0 mr-3" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search places, activities.."
              className="w-full min-w-0 bg-transparent text-sm sm:text-base text-zinc-900 placeholder:text-zinc-500 font-medium focus:outline-none"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery("")}
                className="text-xs font-bold text-[#DC0101] hover:underline ml-2 shrink-0 cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>

          {/* Primary Red CTA Button matching app */}
          <button
            onClick={scrollToDestinations}
            className="w-full h-14 bg-[#DC0101] hover:bg-[#B91C1C] active:scale-[0.99] text-white font-extrabold text-sm sm:text-base rounded-2xl shadow-md shadow-red-600/20 transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <span>Discover Pondicherry</span>
          </button>
        </div>

        {/* 4 Quick Actions Row (Exact match to mobile app) */}
        <div className="grid grid-cols-4 gap-3 sm:gap-6 py-1">
          <button
            onClick={() => setTab("categories")}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-red-50 border border-red-100 flex items-center justify-center text-[#DC0101] group-hover:scale-105 transition-transform shadow-2xs">
              <Star className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-zinc-800 group-hover:text-[#DC0101] transition-colors">
              Offers
            </span>
          </button>

          <button
            onClick={() => setIsMapOpen(true)}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-center text-zinc-800 group-hover:scale-105 group-hover:border-red-200 transition-all shadow-2xs">
              <MapPin className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-zinc-800 group-hover:text-[#DC0101] transition-colors">
              Nearby
            </span>
          </button>

          <button
            onClick={toggleDrawer}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-center text-zinc-800 group-hover:scale-105 group-hover:border-red-200 transition-all shadow-2xs">
              <Calendar className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-zinc-800 group-hover:text-[#DC0101] transition-colors">
              Bookings
            </span>
          </button>

          <button
            onClick={toggleDrawer}
            className="flex flex-col items-center gap-2 group cursor-pointer"
          >
            <div className="w-13 h-13 sm:w-14 sm:h-14 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-center text-zinc-800 group-hover:scale-105 group-hover:border-red-200 transition-all shadow-2xs">
              <User className="w-6 h-6" />
            </div>
            <span className="text-xs font-bold text-zinc-800 group-hover:text-[#DC0101] transition-colors">
              Profile
            </span>
          </button>
        </div>

        {/* Top Categories 4×2 Grid (Exact 8 categories from mobile app) */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg sm:text-xl font-black text-zinc-900 tracking-tight">
              Top Categories
            </h2>
            <button
              onClick={() => {
                setSelectedCategory("All");
                scrollToDestinations();
              }}
              className="text-sm font-extrabold text-[#DC0101] hover:underline cursor-pointer"
            >
              See All
            </button>
          </div>

          <div className="grid grid-cols-4 gap-x-2.5 gap-y-5 sm:gap-5">
            {DISCOVER_TOP_CATEGORIES.map((cat) => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.filter;
              return (
                <button
                  key={cat.label}
                  onClick={() => {
                    setSelectedCategory(isSelected ? "All" : cat.filter);
                    scrollToDestinations();
                  }}
                  className="flex flex-col items-center gap-2 group cursor-pointer"
                >
                  <div
                    className={`w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center transition-all group-hover:scale-105 shadow-2xs ${
                      isSelected
                        ? `${cat.activeBg} text-white ring-2 ring-offset-2 ring-zinc-300 shadow-md`
                        : `${cat.bg} ${cat.iconColor}`
                    }`}
                  >
                    <Icon className="w-6 h-6 sm:w-7 sm:h-7" />
                  </div>
                  <span
                    className={`text-[11px] sm:text-xs text-center leading-tight transition-colors ${
                      isSelected
                        ? "font-black text-[#DC0101]"
                        : "font-bold text-zinc-700 group-hover:text-zinc-900"
                    }`}
                  >
                    {cat.label}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Clean Light Interactive Map Explorer Card */}
        <div
          onClick={() => setIsMapOpen(true)}
          className="bg-red-50/60 border border-red-200/80 hover:border-[#DC0101] rounded-3xl p-5 shadow-xs transition-all cursor-pointer flex flex-col sm:flex-row items-center justify-between gap-4 group"
        >
          <div className="flex items-center gap-4 text-center sm:text-left">
            <div className="w-12 h-12 rounded-2xl bg-[#DC0101] flex items-center justify-center text-white shadow-md shadow-red-600/20 group-hover:scale-105 transition-transform shrink-0">
              <Map className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center justify-center sm:justify-start gap-1.5 text-[10px] font-black text-[#DC0101] uppercase tracking-widest">
                <Navigation className="w-3 h-3" />
                <span>Interactive Map</span>
              </div>
              <h3 className="text-base sm:text-lg font-black text-zinc-900 mt-0.5">
                Explore Pondicherry Live Map
              </h3>
              <p className="text-xs text-zinc-600 font-medium mt-0.5">
                View {PONDICHERRY_DESTINATIONS.length} tourist spots &amp; {REGISTERED_PARTNER_SHOPS.length} partner shops on the map.
              </p>
            </div>
          </div>

          <button className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#DC0101] hover:bg-[#B91C1C] text-white px-5 py-2.5 rounded-2xl text-xs font-extrabold transition-all shadow-sm cursor-pointer shrink-0">
            <span>Open Map</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 3. Destination Cards Section */}
      <div
        ref={destinationsSectionRef}
        className="max-w-[1400px] mx-auto px-5 sm:px-8 pt-10 scroll-mt-24"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-zinc-900 tracking-tight">
              {selectedCategory === "All" ? "Popular Destinations" : selectedCategory}
            </h2>
            <p className="text-xs text-zinc-500 font-medium mt-0.5">
              Showing {filteredDestinations.length} curated spots in Puducherry
            </p>
          </div>
          {selectedCategory !== "All" && (
            <button
              onClick={() => setSelectedCategory("All")}
              className="text-xs font-extrabold text-[#DC0101] hover:underline cursor-pointer"
            >
              Show All
            </button>
          )}
        </div>

        {filteredDestinations.length === 0 ? (
          <div className="text-center py-14 bg-zinc-50 rounded-3xl border border-zinc-200">
            <Compass className="w-10 h-10 text-zinc-400 mx-auto mb-3" />
            <h3 className="text-base font-bold text-zinc-800">No destinations found</h3>
            <p className="text-xs text-zinc-500 mt-1">Try adjusting your search query or category filter.</p>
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
          <div className="flex overflow-x-auto no-scrollbar snap-x snap-mandatory gap-4 pb-2 -mx-5 px-5 sm:mx-0 sm:px-0 sm:pb-0 sm:overflow-visible sm:grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 sm:gap-5">
            {filteredDestinations.map((dest) => (
              <div
                key={dest.id}
                onClick={() => openDestinationDetails(dest)}
                className="w-[74vw] max-w-[300px] sm:w-auto sm:max-w-none shrink-0 snap-start group bg-white border border-zinc-200/90 rounded-3xl overflow-hidden hover:border-[#DC0101]/50 transition-all duration-300 shadow-xs hover:shadow-lg flex flex-col justify-between cursor-pointer"
              >
                {/* Image Container */}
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

                {/* Card Content Body */}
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

      {/* 4. Pondicherry Interactive Map Modal */}
      <PondicherryMapModal
        isOpen={isMapOpen}
        onClose={() => setIsMapOpen(false)}
      />
    </div>
  );
}

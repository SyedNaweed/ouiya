"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { 
  MapPin, 
  ChevronDown, 
  Search, 
  Mic, 
  ShoppingBag, 
  Bell, 
  User as UserIcon, 
  LogOut, 
  LogIn, 
  Menu, 
  X,
  Compass,
  Grid,
  Home,
  ArrowLeft,
  Heart
} from "lucide-react";
import { useApp } from "../lib/AppContext";
import ThemeToggle from "./ThemeToggle";

export default function Navbar() {
  const { 
    cart, 
    activeTab, 
    setTab, 
    toggleDrawer, 
    isDrawerOpen,
    user,
    logout,
    openAuthModal,
    location,
    openLocationModal,
    searchQuery,
    setSearchQuery,
    selectedCategory,
    selectedSubCategory,
    setSelectedCategory,
    setSelectedSubCategory
  } = useApp();

  const [isScrolled, setIsScrolled] = useState(false);
  const [voiceActive, setVoiceActive] = useState(false);
  const pathname = usePathname();
  const router = useRouter();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 8);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim() !== "") {
      setTab("home");
      if (pathname !== "/") {
        router.push("/");
      }
    }
  };

  const handleVoiceSearch = () => {
    if (typeof window !== "undefined" && ("webkitSpeechRecognition" in window || "SpeechRecognition" in window)) {
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      const recognition = new SpeechRecognition();
      recognition.lang = "en-IN";
      recognition.start();
      setVoiceActive(true);

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setSearchQuery(transcript);
        setTab("categories");
        setVoiceActive(false);
        if (pathname !== "/") router.push("/");
      };

      recognition.onerror = () => {
        setVoiceActive(false);
      };

      recognition.onend = () => {
        setVoiceActive(false);
      };
    } else {
      alert("Voice search is not supported in this browser. Please type your search.");
    }
  };

  return (
    <header className="sticky top-0 z-50 select-none shadow-md">
      {/* ── Main Brand Red Header (Flipkart-style / Mobile App Style) ── */}
      <div className="bg-gradient-to-r from-[#FA0303] via-[#DC0101] to-[#970202] text-white">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 lg:px-8">
          
          {/* DESKTOP HEADER ROW */}
          <div className="hidden lg:flex h-20 items-center justify-between gap-2 xl:gap-4 min-w-0">
            
            {/* Left: Brand Logo & Location */}
            <div className="flex items-center gap-2 xl:gap-4 shrink-0">
              <Link 
                href="/" 
                onClick={() => setTab("home")} 
                className="flex items-center gap-2 bg-white rounded-2xl pl-1.5 pr-3 xl:pr-4 py-1.5 shadow-md shadow-black/15 hover:shadow-lg hover:scale-[1.02] transition-all group"
              >
                <div className="w-10 h-10 min-w-[40px] max-w-[40px] shrink-0 rounded-xl overflow-hidden shadow-xs">
                  <img 
                    src="/assets/icons/Logo.png" 
                    alt="Ouiya Logo" 
                    width={40}
                    height={40}
                    className="w-full h-full object-cover scale-110"
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = "/assets/images/logo.png";
                    }}
                  />
                </div>
                <div className="leading-none">
                  <div className="flex items-baseline">
                    <span className="text-[22px] font-black tracking-tight text-[#DC0101] font-sans">
                      ouiya
                    </span>
                    <span className="text-zinc-900 text-[22px] font-black">.</span>
                  </div>
                  <span className="text-[9px] uppercase font-extrabold tracking-[0.14em] text-zinc-500 block mt-0.5">
                    Offers & Deals
                  </span>
                </div>
              </Link>

              {/* Location Selector Pill */}
              <button
                onClick={() => openLocationModal(false)}
                className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/30 text-white px-2.5 xl:px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer backdrop-blur-sm shadow-xs"
                title="Change Location"
              >
                <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <div className="text-left leading-tight">
                  <span className="block font-black text-xs truncate max-w-[105px] xl:max-w-[180px]">
                    {location}
                  </span>
                </div>
                <ChevronDown className="w-3.5 h-3.5 opacity-80 shrink-0" />
              </button>
            </div>

            {/* Center: Clean Modern Search Bar */}
            <div className="flex-1 min-w-[160px] max-w-xl mx-1 xl:mx-3">
              <form onSubmit={handleSearchSubmit} className="relative">
                <div className="flex items-center h-10 bg-white rounded-xl shadow-sm ring-1 ring-black/5 px-3 gap-2 transition-all focus-within:ring-2 focus-within:ring-amber-300/90 focus-within:shadow-md">
                  <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search deals, stores..."
                    className="flex-1 min-w-0 bg-transparent text-zinc-900 placeholder:text-zinc-400 text-[13px] font-medium focus:outline-none text-ellipsis"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      onClick={() => setSearchQuery("")}
                      className="text-zinc-400 hover:text-zinc-700 p-0.5 shrink-0 cursor-pointer"
                      aria-label="Clear search"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <div className="h-5 w-px bg-zinc-200 shrink-0" />
                  <button
                    type="button"
                    onClick={handleVoiceSearch}
                    className={`w-7 h-7 rounded-lg flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
                      voiceActive
                        ? "bg-[#DC0101] text-white animate-pulse"
                        : "text-[#DC0101] hover:bg-red-50"
                    }`}
                    title="Voice Search"
                    aria-label="Voice Search"
                  >
                    <Mic className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </div>

            {/* Right: Quick Nav, Notification, Cart, Profile & Theme */}
            <div className="flex items-center gap-1.5 xl:gap-3 shrink-0">
              
              {/* Quick Navigation Links */}
              <nav className="flex items-center gap-0.5 xl:gap-1">
                <button
                  onClick={() => { setTab("home"); if (pathname !== "/") router.push("/"); }}
                  className={`px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    activeTab === "home" && pathname === "/"
                      ? "bg-white text-[#DC0101] shadow-sm font-black"
                      : "text-white/90 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Home
                </button>
                <button
                  onClick={() => { setTab("categories"); if (pathname !== "/") router.push("/"); }}
                  className={`px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    activeTab === "categories"
                      ? "bg-white text-[#DC0101] shadow-sm font-black"
                      : "text-white/90 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Offers
                </button>
                <button
                  onClick={() => { setTab("discover"); if (pathname !== "/") router.push("/"); }}
                  className={`px-2.5 xl:px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                    activeTab === "discover"
                      ? "bg-white text-[#DC0101] shadow-sm font-black"
                      : "text-white/90 hover:text-white hover:bg-white/10"
                  }`}
                >
                  Discover
                </button>
              </nav>

              <div className="hidden xl:block h-6 w-px bg-white/20 mx-1" />

              {/* Cart Button */}
              <button
                onClick={() => { setTab("cart"); if (pathname !== "/") router.push("/"); }}
                className="relative p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-all cursor-pointer"
                title="View Cart"
              >
                <ShoppingBag className="w-4 h-4 lg:w-4.5 lg:h-4.5" />
                {totalCartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-amber-300 text-zinc-950 text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center border-2 border-[#DC0101] animate-pulse">
                    {totalCartCount}
                  </span>
                )}
              </button>

              {/* Notification Bell */}
              <button
                onClick={toggleDrawer}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-all cursor-pointer"
                title="Notifications & Menu"
              >
                <Bell className="w-4 h-4 lg:w-4.5 lg:h-4.5" />
              </button>

              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Authentication */}
              {user ? (
                <div className="flex items-center gap-2 bg-white/15 border border-white/30 rounded-full p-1 pl-2 shadow-sm">
                  {user.photoURL ? (
                    <img 
                      src={user.photoURL} 
                      alt="User avatar" 
                      className="w-6 h-6 rounded-full object-cover border border-white/40" 
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-amber-400 text-zinc-950 flex items-center justify-center text-xs font-black uppercase">
                      {user.displayName 
                        ? user.displayName.charAt(0).toUpperCase() 
                        : (user.phoneNumber ? user.phoneNumber.slice(-2) : (user.email ? user.email.charAt(0).toUpperCase() : "U"))}
                    </div>
                  )}
                  <span className="text-xs font-bold text-white max-w-[90px] truncate hidden xl:inline">
                    {user.displayName || user.phoneNumber || user.email?.split("@")[0] || "User"}
                  </span>
                  <button
                    onClick={logout}
                    className="p-1 rounded-full hover:bg-white/20 text-white/80 hover:text-white transition-colors cursor-pointer"
                    title="Sign Out"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <button
                  onClick={openAuthModal}
                  className="bg-white text-[#DC0101] hover:bg-white/95 font-black text-xs px-4 py-2 rounded-full shadow-md transition-all active:scale-95 cursor-pointer flex items-center gap-1.5"
                >
                  <LogIn className="w-3.5 h-3.5" />
                  <span>Login</span>
                </button>
              )}

              {/* Side Drawer Menu Trigger */}
              <button
                onClick={toggleDrawer}
                className="p-2 rounded-full bg-white/10 hover:bg-white/20 border border-white/20 text-white transition-all cursor-pointer"
                title="Open Side Menu"
              >
                <Menu className="w-4.5 h-4.5" />
              </button>
            </div>
          </div>

          {/* MOBILE & TABLET HEADER (Prevents horizontal overflow below 1024px) */}
          <div className="lg:hidden py-2 space-y-2">
            
            {selectedCategory && selectedCategory !== "All" ? (
              /* Category Mode: Matches Mobile App Screenshots 4 & 5 (Food • Cafe with Back Arrow & Actions) */
              <div className="flex items-center justify-between gap-2 h-9">
                <div className="flex items-center gap-2.5 truncate">
                  <button
                    onClick={() => {
                      if (selectedSubCategory && selectedSubCategory !== "All") {
                        setSelectedSubCategory("All");
                      } else {
                        setSelectedCategory("All");
                      }
                    }}
                    className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center shrink-0 transition-transform active:scale-95 cursor-pointer"
                    title="Back to All Deals"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <h1 className="text-base font-extrabold text-white tracking-tight truncate">
                    {selectedSubCategory && selectedSubCategory !== "All"
                      ? `${selectedCategory} • ${selectedSubCategory}`
                      : selectedCategory}
                  </h1>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {/* Wishlist Heart matching Flutter App */}
                  <button
                    onClick={() => {
                      // Scroll to saved/liked section
                      const el = document.getElementById("offers-feed-section");
                      el?.scrollIntoView({ behavior: "smooth" });
                    }}
                    className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-transform active:scale-95"
                    title="Wishlist"
                  >
                    <Heart className="w-4 h-4" />
                  </button>

                  {/* Cart with count badge */}
                  <button
                    onClick={() => { setTab("cart"); if (pathname !== "/") router.push("/"); }}
                    className="relative w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center transition-transform active:scale-95"
                    title="View Cart"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {totalCartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-amber-300 text-zinc-950 text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center border-2 border-[#DC0101] animate-pulse">
                        {totalCartCount}
                      </span>
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* Home Mode: Brand Logo + Location + Actions */
              <div className="flex items-center justify-between gap-2 h-9">
                {/* Left: Brand Logo */}
                <Link 
                  href="/" 
                  onClick={() => setTab("home")} 
                  className="flex items-center gap-1.5 bg-white rounded-xl pl-1 pr-2.5 py-1 shadow-md shadow-black/15 shrink-0 group"
                >
                  <div className="w-7 h-7 rounded-lg overflow-hidden shrink-0">
                    <img
                      src="/assets/icons/Logo.png"
                      alt="Ouiya"
                      className="w-full h-full object-cover scale-110"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = "/assets/images/logo.png";
                      }}
                    />
                  </div>
                  <div className="leading-none">
                    <span className="text-base font-black tracking-tight text-[#DC0101] block">
                      ouiya<span className="text-zinc-900">.</span>
                    </span>
                  </div>
                </Link>

                {/* Center: Location badge */}
                <button
                  onClick={() => openLocationModal(false)}
                  className="flex items-center gap-1 bg-black/20 hover:bg-black/30 border border-white/20 rounded-full px-2.5 py-1 text-white cursor-pointer max-w-[140px] truncate"
                >
                  <MapPin className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="text-[11px] font-extrabold tracking-tight truncate">
                    {location.split(",")[0] || "Pondicherry"}
                  </span>
                  <ChevronDown className="w-3 h-3 opacity-80 shrink-0" />
                </button>

                {/* Right: Theme, Cart & Menu */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <ThemeToggle />

                  {/* Cart with count badge */}
                  <button
                    onClick={() => { setTab("cart"); if (pathname !== "/") router.push("/"); }}
                    className="relative w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 text-white flex items-center justify-center transition-transform active:scale-95"
                    title="View Cart"
                  >
                    <ShoppingBag className="w-4 h-4" />
                    {totalCartCount > 0 && (
                      <span className="absolute -top-1 -right-1 bg-amber-300 text-zinc-950 text-[9px] font-black rounded-full h-4 w-4 flex items-center justify-center border-2 border-[#DC0101] animate-pulse">
                        {totalCartCount}
                      </span>
                    )}
                  </button>

                  {/* Profile / Menu button */}
                  <button
                    onClick={toggleDrawer}
                    className="w-8 h-8 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white overflow-hidden transition-transform active:scale-95"
                    title="Menu"
                  >
                    {user?.photoURL ? (
                      <img src={user.photoURL} alt="User" className="w-full h-full object-cover" />
                    ) : (
                      <Menu className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            )}

            {/* Mobile & Tablet Row 2: Clean Modern Search Bar */}
            <form onSubmit={handleSearchSubmit} className="relative">
              <div className="flex items-center h-10 bg-white rounded-xl shadow-sm ring-1 ring-black/5 px-3 gap-2 focus-within:ring-2 focus-within:ring-amber-300/90">
                <Search className="w-4 h-4 text-zinc-400 shrink-0" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={
                    selectedCategory && selectedCategory !== "All"
                      ? `Search in ${selectedCategory}...`
                      : "Search deals, stores..."
                  }
                  className="flex-1 min-w-0 bg-transparent text-zinc-900 placeholder:text-zinc-400 text-[13px] font-medium focus:outline-none text-ellipsis"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="text-zinc-400 hover:text-zinc-700 p-0.5 shrink-0 cursor-pointer"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
                <div className="h-5 w-px bg-zinc-200 shrink-0" />
                <button
                  type="button"
                  onClick={handleVoiceSearch}
                  className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
                    voiceActive
                      ? "bg-[#DC0101] text-white animate-pulse"
                      : "text-[#DC0101] hover:bg-red-50"
                  }`}
                  title="Voice Search"
                  aria-label="Voice Search"
                >
                  <Mic className="w-4 h-4" />
                </button>
              </div>
            </form>

          </div>

        </div>
      </div>
    </header>
  );
}

"use client";

import React from "react";
import { useApp } from "../lib/AppContext";
import { Home, LayoutGrid, ShoppingBag, User } from "lucide-react";

export default function BottomNav() {
  const { 
    activeTab, 
    setTab, 
    cart, 
    user, 
    openAuthModal, 
    toggleDrawer 
  } = useApp();

  const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handleProfileClick = () => {
    if (!user) {
      openAuthModal();
    } else {
      toggleDrawer();
    }
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#1E1E1E]/95 backdrop-blur-lg border-t border-zinc-200/80 dark:border-[#27272A] shadow-[0_-4px_20px_rgba(0,0,0,0.08)] md:hidden select-none pb-[max(env(safe-area-inset-bottom),8px)] pt-1.5">
      <div className="max-w-md mx-auto h-14 flex items-center justify-between px-4">
        {/* 1. HOME */}
        <button
          onClick={() => setTab("home")}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === "home" 
              ? "text-[#DC0101] dark:text-[#FA0303]" 
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900"
          }`}
        >
          <div className="relative">
            <Home className={`w-5 h-5 ${activeTab === "home" ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
          </div>
          <span className={`text-[10px] mt-1 tracking-tight ${activeTab === "home" ? "font-extrabold" : "font-bold"}`}>
            HOME
          </span>
        </button>

        {/* 2. CATEGORIES */}
        <button
          onClick={() => setTab("categories")}
          className={`flex-1 flex flex-col items-center justify-center py-1 transition-all ${
            activeTab === "categories" 
              ? "text-[#DC0101] dark:text-[#FA0303]" 
              : "text-zinc-500 dark:text-zinc-400 hover:text-zinc-900"
          }`}
        >
          <div className="relative">
            <LayoutGrid className={`w-5 h-5 ${activeTab === "categories" ? "stroke-[2.5]" : "stroke-[1.8]"}`} />
          </div>
          <span className={`text-[10px] mt-1 tracking-tight ${activeTab === "categories" ? "font-extrabold" : "font-bold"}`}>
            CATEGORIES
          </span>
        </button>

        {/* 3. PROFILE */}
        <button
          onClick={handleProfileClick}
          className="flex-1 flex flex-col items-center justify-center py-1 transition-all text-zinc-500 dark:text-zinc-400 hover:text-zinc-900"
        >
          <div className="relative">
            {user?.photoURL ? (
              <img 
                src={user.photoURL} 
                alt="Profile" 
                className="w-5 h-5 rounded-full object-cover border border-[#DC0101]" 
              />
            ) : (
              <User className="w-5 h-5 stroke-[1.8]" />
            )}
          </div>
          <span className="text-[10px] mt-1 tracking-tight font-bold">
            PROFILE
          </span>
        </button>

        {/* 4. DISCOVER PONDICHERRY (Special Rounded Red Pill Button matching Mobile App Screenshot) */}
        <div className="shrink-0 pl-2">
          <button
            onClick={() => setTab("discover")}
            className={`px-3.5 h-11 rounded-2xl flex items-center justify-center text-center shadow-md transition-all active:scale-95 cursor-pointer bg-gradient-to-b from-[#DC0101] to-[#970202] text-white shadow-red-500/25 ${
              activeTab === "discover"
                ? "ring-2 ring-white scale-102"
                : ""
            }`}
          >
            <span className="text-[11px] font-black leading-tight tracking-tight">
              Discover<br />Pondicherry
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}

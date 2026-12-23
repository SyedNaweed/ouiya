"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Offer, Business, getBusinesses } from "./db";
import { TouristDestination, DestinationActivity } from "./discoverData";
import type { User } from "@firebase/auth";
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut
} from "@firebase/auth";
import { auth, googleProvider } from "./firebase";
import { getNearestPondicherryArea } from "../components/LocationModal";

export interface CartItem {
  offer: Offer;
  quantity: number;
}

interface AppContextProps {
  cart: CartItem[];
  activeTab: "home" | "categories" | "cart" | "discover";
  selectedCategory: string;
  selectedSubCategory: string;
  selectedShop: Business | null;
  selectedOffer: Offer | null;
  selectedDestination: TouristDestination | null;
  couponCode: string | null;
  couponExpiry: string | null;
  searchQuery: string;
  themeMode: "light" | "dark" | "system";
  theme: "light" | "dark";
  location: string;
  userCoords: { lat: number; lng: number } | null;
  isLocationModalOpen: boolean;
  isLocationPrompt: boolean;
  isLocationMandatory: boolean;
  cartConflictOffer: Offer | null;
  
  // Auth state & actions
  user: User | null;
  authLoading: boolean;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  completeAuthSuccess: () => void;
  loginWithGoogle: () => Promise<void>;
  loginWithEmail: (email: string, pass: string) => Promise<void>;
  signUpWithEmail: (email: string, pass: string) => Promise<void>;
  logout: () => Promise<void>;

  // Discover Pondicherry actions
  openDestinationDetails: (dest: TouristDestination) => void;
  closeDestinationDetails: () => void;
  bookActivityRedirect: (activity: DestinationActivity) => void;

  // Setters & Actions
  setTab: (tab: "home" | "categories" | "cart" | "discover") => void;
  setSelectedCategory: (category: string) => void;
  setSelectedSubCategory: (subcategory: string) => void;
  setSearchQuery: (query: string) => void;
  setLocation: (loc: string, coords?: { lat: number; lng: number }) => void;
  openLocationModal: (asPrompt?: boolean | unknown) => void;
  closeLocationModal: () => void;
  openShopDetails: (shopId: string, clickedOffer?: Offer) => void;
  closeShopDetails: () => void;
  openOfferDetails: (offer: Offer) => void;
  closeOfferDetails: () => void;
  addToCart: (offer: Offer) => void;
  removeFromCart: (offerId: string) => void;
  updateCartQuantity: (offerId: string, delta: number) => void;
  clearCart: () => void;
  resolveCartConflict: (clearAndAdd: boolean) => void;
  processPayment: () => void;
  closeCouponSuccess: () => void;
  setThemeMode: (mode: "light" | "dark" | "system") => void;
  toggleTheme: () => void;
  isDrawerOpen: boolean;
  toggleDrawer: () => void;
  likedShops: Record<string, boolean>;
  toggleShopLike: (shopId: string) => void;
  likedOffers: Record<string, boolean>;
  toggleOfferLike: (offerId: string) => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [activeTab, setActiveTab] = useState<"home" | "categories" | "cart" | "discover">("home");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [selectedSubCategory, setSelectedSubCategory] = useState<string>("All");
  const [selectedShop, setSelectedShop] = useState<Business | null>(null);
  const [selectedOffer, setSelectedOffer] = useState<Offer | null>(null);
  const [selectedDestination, setSelectedDestination] = useState<TouristDestination | null>(null);
  const [couponCode, setCouponCode] = useState<string | null>(null);
  const [couponExpiry, setCouponExpiry] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [location, setLocationState] = useState<string>("White Town, Pondicherry");
  const [userCoords, setUserCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [isLocationModalOpen, setIsLocationModalOpen] = useState<boolean>(false);
  const [isLocationPrompt, setIsLocationPrompt] = useState<boolean>(false);
  const [isLocationMandatory, setIsLocationMandatory] = useState<boolean>(false);
  const [cartConflictOffer, setCartConflictOffer] = useState<Offer | null>(null);

  // Restore saved location & coordinates; location check runs silently when granted or after login modal closes
  const checkLiveLocation = () => {
    if (typeof window === "undefined") return;
    if (!navigator.geolocation) {
      setIsLocationMandatory(true);
      setIsLocationPrompt(true);
      setIsLocationModalOpen(true);
      return;
    }

    const requestLiveGps = () => {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          const result = getNearestPondicherryArea(latitude, longitude);
          setLocation(result.name, { lat: latitude, lng: longitude });
          setIsLocationMandatory(false);
          setIsLocationPrompt(false);
          setIsLocationModalOpen(false);
        },
        () => {
          setIsLocationMandatory(true);
          setIsLocationPrompt(true);
          setIsLocationModalOpen(true);
        },
        {
          enableHighAccuracy: true,
          timeout: 8000,
          maximumAge: 0,
        }
      );
    };

    if (navigator.permissions && navigator.permissions.query) {
      navigator.permissions
        .query({ name: "geolocation" as PermissionName })
        .then((status) => {
          if (status.state === "granted") {
            requestLiveGps();
          } else {
            setIsLocationMandatory(true);
            setIsLocationPrompt(true);
            setIsLocationModalOpen(true);
          }
        })
        .catch(() => {
          requestLiveGps();
        });
    } else {
      requestLiveGps();
    }
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const savedLoc = localStorage.getItem("ouiya_user_location");
    if (savedLoc) setLocationState(savedLoc);
    const savedCoords = localStorage.getItem("ouiya_user_coords");
    if (savedCoords) {
      try {
        setUserCoords(JSON.parse(savedCoords));
      } catch (_) {}
    }
  }, []);

  const setLocation = (loc: string, coords?: { lat: number; lng: number }) => {
    setLocationState(loc);
    if (typeof window !== "undefined") {
      localStorage.setItem("ouiya_user_location", loc);
      if (coords) {
        setUserCoords(coords);
        localStorage.setItem("ouiya_user_coords", JSON.stringify(coords));
      }
    }
  };

  const openLocationModal = (asPrompt: boolean | unknown = false) => {
    setIsLocationPrompt(asPrompt === true);
    setIsLocationModalOpen(true);
  };
  const closeLocationModal = () => {
    setIsLocationModalOpen(false);
    setIsLocationPrompt(false);
    setIsLocationMandatory(false);
  };

  // Discover Pondicherry actions
  const openDestinationDetails = (dest: TouristDestination) => {
    setSelectedDestination(dest);
  };

  const closeDestinationDetails = () => {
    setSelectedDestination(null);
  };

  const bookActivityRedirect = (activity: DestinationActivity) => {
    setSelectedDestination(null);
    setSelectedCategory(activity.categoryFilter);
    setActiveTab("categories");
  };
  
  // Auth state
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState<boolean>(false);
  const [pendingActionOffer, setPendingActionOffer] = useState<Offer | null>(null);

  const hasCheckedEntryFlow = React.useRef(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser: any) => {
      setUser(currentUser);
      setAuthLoading(false);

      if (typeof window !== "undefined" && !hasCheckedEntryFlow.current) {
        hasCheckedEntryFlow.current = true;
        if (!currentUser) {
          setIsAuthModalOpen(true);
        } else {
          checkLiveLocation();
        }
      }
    });
    return () => unsubscribe();
  }, []);

  const hasCheckedLocationAfterAuth = React.useRef(false);
  const openAuthModal = () => setIsAuthModalOpen(true);
  const closeAuthModal = () => {
    setIsAuthModalOpen(false);
    setPendingActionOffer(null);
    // After closing login modal on entry, run mandatory live location check once per page load
    if (typeof window !== "undefined" && !hasCheckedLocationAfterAuth.current) {
      hasCheckedLocationAfterAuth.current = true;
      checkLiveLocation();
    }
  };

  const addToCartDirect = (offer: Offer) => {
    // Single-store restriction: all cart items must belong to the same business/shop
    if (cart.length > 0) {
      const firstShopName = cart[0].offer.businessName.trim().toLowerCase();
      const newShopName = offer.businessName.trim().toLowerCase();
      if (firstShopName !== newShopName) {
        setCartConflictOffer(offer);
        return;
      }
    }

    const existingIndex = cart.findIndex((item) => item.offer.id === offer.id);
    if (existingIndex > -1) {
      const updated = [...cart];
      updated[existingIndex].quantity += 1;
      saveCartToStorage(updated);
    } else {
      saveCartToStorage([...cart, { offer, quantity: 1 }]);
    }
    setTab("cart");
  };

  const resolveCartConflict = (clearAndAdd: boolean) => {
    if (clearAndAdd && cartConflictOffer) {
      const offerToAdd = cartConflictOffer;
      setCartConflictOffer(null);
      saveCartToStorage([{ offer: offerToAdd, quantity: 1 }]);
      setTab("cart");
    } else {
      setCartConflictOffer(null);
    }
  };

  const completeAuthSuccess = () => {
    setIsAuthModalOpen(false);
    if (pendingActionOffer) {
      const offerToCart = pendingActionOffer;
      setPendingActionOffer(null);
      addToCartDirect(offerToCart);
    }
    // Ask for location permission and get location first after logging in
    openLocationModal(true);
  };

  const loginWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
    completeAuthSuccess();
  };

  const loginWithEmail = async (email: string, pass: string) => {
    await signInWithEmailAndPassword(auth, email, pass);
    completeAuthSuccess();
  };

  const signUpWithEmail = async (email: string, pass: string) => {
    await createUserWithEmailAndPassword(auth, email, pass);
    completeAuthSuccess();
  };

  const logout = async () => {
    await signOut(auth);
  };

  // Theme management: dark mode disabled for now (always light)
  const [themeMode, setThemeModeState] = useState<"light" | "dark" | "system">("light");
  const [theme, setTheme] = useState<"light" | "dark">("light");
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Global Favourites state
  const [likedShops, setLikedShops] = useState<Record<string, boolean>>({});
  const [likedOffers, setLikedOffers] = useState<Record<string, boolean>>({});

  const toggleDrawer = () => setIsDrawerOpen(prev => !prev);

  // Lock background page scroll whenever any modal, drawer, or detail panel is open
  const isAnyOverlayOpen = Boolean(
    isAuthModalOpen ||
    isLocationModalOpen ||
    selectedOffer ||
    selectedShop ||
    selectedDestination ||
    isDrawerOpen ||
    cartConflictOffer ||
    couponCode
  );

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (!isAnyOverlayOpen) return;

    const prevBodyOverflow = document.body.style.overflow;
    const prevHtmlOverflow = document.documentElement.style.overflow;
    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = prevBodyOverflow;
      document.documentElement.style.overflow = prevHtmlOverflow;
    };
  }, [isAnyOverlayOpen]);

  // Helper function to force light theme on HTML document root (dark mode disabled for now)
  const applyTheme = (_mode: "light" | "dark" | "system") => {
    if (typeof window === "undefined") return;
    const root = window.document.documentElement;
    const active: "light" | "dark" = "light";

    setTheme((prev) => (prev === active ? prev : active));
    root.classList.remove("dark");
    if (!root.classList.contains("light")) {
      root.classList.add("light");
    }
  };

  const setThemeMode = (_mode: "light" | "dark" | "system") => {
    setThemeModeState("light");
    if (typeof window !== "undefined") {
      localStorage.setItem("ouiya_theme_mode", "light");
      applyTheme("light");
    }
  };

  const toggleTheme = () => {
    setThemeMode("light");
  };

  // Enforce light mode on initial mount while dark mode is disabled
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("ouiya_theme_mode", "light");
      setThemeModeState("light");
      applyTheme("light");
    }
  }, []);

  // Sync System theme changes in real-time when system theme is active
  useEffect(() => {
    if (themeMode !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const listener = () => applyTheme("system");
    media.addEventListener("change", listener);
    return () => media.removeEventListener("change", listener);
  }, [themeMode]);

  // Sync global likes from localStorage on initial mount
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedShops = localStorage.getItem("ouiya_liked_shops");
      if (savedShops) {
        try { setLikedShops(JSON.parse(savedShops)); } catch {}
      }
      const savedOffers = localStorage.getItem("ouiya_liked_offers");
      if (savedOffers) {
        try { setLikedOffers(JSON.parse(savedOffers)); } catch {}
      }
    }
  }, []);

  const toggleShopLike = (shopId: string) => {
    setLikedShops(prev => {
      const next = { ...prev, [shopId]: !prev[shopId] };
      if (typeof window !== "undefined") {
        localStorage.setItem("ouiya_liked_shops", JSON.stringify(next));
      }
      return next;
    });
  };

  const toggleOfferLike = (offerId: string) => {
    setLikedOffers(prev => {
      const next = { ...prev, [offerId]: !prev[offerId] };
      if (typeof window !== "undefined") {
        localStorage.setItem("ouiya_liked_offers", JSON.stringify(next));
      }
      return next;
    });
  };

  // Sync Cart with LocalStorage on Client-side
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedCart = localStorage.getItem("ouiya_cart");
      if (savedCart) {
        try {
          setCart(JSON.parse(savedCart));
        } catch (e) {
          console.error("Failed to parse cart local storage", e);
        }
      }
    }
  }, []);

  const saveCartToStorage = (newCart: CartItem[]) => {
    setCart(newCart);
    if (typeof window !== "undefined") {
      localStorage.setItem("ouiya_cart", JSON.stringify(newCart));
    }
  };

  const setTab = (tab: "home" | "categories" | "cart" | "discover") => {
    setActiveTab(tab);
    if (tab === "home" || tab === "discover") {
      setSelectedShop(null);
      setSelectedOffer(null);
    }
  };

  const openShopDetails = async (shopId: string, clickedOffer?: Offer) => {
    const { getBusinessesFromFirebase } = await import("./db");
    const businesses = await getBusinessesFromFirebase();
    let foundShop = businesses.find(b => b.id === shopId || (clickedOffer && b.name.toLowerCase() === clickedOffer.businessName.toLowerCase()));
    
    if (!foundShop && clickedOffer) {
      foundShop = {
        id: shopId,
        name: clickedOffer.businessName,
        logoUrl: clickedOffer.businessLogo,
        rating: clickedOffer.rating,
        reviewsCount: clickedOffer.reviewsCount,
        offersCount: 1,
        address: clickedOffer.location,
        phone: "+91 98765 43210",
        gallery: [clickedOffer.businessLogo],
        about: clickedOffer.aboutOffer || clickedOffer.description || "Partner Business on Ouiya",
        comments: []
      };
    }

    if (foundShop) {
      setSelectedShop(foundShop);
      if (clickedOffer) {
        setSelectedOffer(clickedOffer);
      }
    }
  };

  const closeShopDetails = () => {
    setSelectedShop(null);
  };

  const openOfferDetails = (offer: Offer) => {
    setSelectedOffer(offer);
  };

  const closeOfferDetails = () => {
    setSelectedOffer(null);
  };

  const addToCart = (offer: Offer) => {
    if (!user) {
      setPendingActionOffer(offer);
      setIsAuthModalOpen(true);
      return;
    }
    addToCartDirect(offer);
  };

  const removeFromCart = (offerId: string) => {
    const filtered = cart.filter((item) => item.offer.id !== offerId);
    saveCartToStorage(filtered);
  };

  const updateCartQuantity = (offerId: string, delta: number) => {
    const updated = cart.map((item) => {
      if (item.offer.id === offerId) {
        const newQty = item.quantity + delta;
        return { ...item, quantity: Math.max(1, newQty) };
      }
      return item;
    });
    saveCartToStorage(updated);
  };

  const clearCart = () => {
    saveCartToStorage([]);
  };

  const processPayment = () => {
    if (typeof window !== "undefined") {
      const existingPurchasesStr = localStorage.getItem("ouiya_purchased_coupons") || "[]";
      let existingPurchases = [];
      try {
        existingPurchases = JSON.parse(existingPurchasesStr);
      } catch {
        existingPurchases = [];
      }
      
      const timestampStr = Date.now().toString(36).toUpperCase();
      const newPurchases = cart.map((item, idx) => ({
        id: `purch-${Date.now()}-${idx}`,
        businessName: item.offer.businessName,
        title: item.offer.title,
        discount: item.offer.discount,
        code: item.offer.code || `OUIYA-${item.offer.id.substring(0, 6).toUpperCase()}`,
        validTill: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toLocaleDateString("en-GB", {
          day: "numeric",
          month: "short",
          year: "numeric"
        }),
        qrText: `OUIYA-${item.offer.code || "DEAL"}-${timestampStr}`
      }));

      localStorage.setItem("ouiya_purchased_coupons", JSON.stringify([...newPurchases, ...existingPurchases]));
    }

    const orderCouponCode = "OUIYA-" + Date.now().toString(36).toUpperCase();
    setCouponCode(orderCouponCode);
    
    const targetDate = new Date();
    targetDate.setDate(targetDate.getDate() + 7);
    
    const formattedDate = targetDate.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "long",
      year: "numeric"
    });
    
    setCouponExpiry(formattedDate);
    clearCart();
  };

  const closeCouponSuccess = () => {
    setCouponCode(null);
    setCouponExpiry(null);
    setTab("home");
  };

  return (
    <AppContext.Provider
      value={{
        cart,
        activeTab,
        selectedCategory,
        selectedSubCategory,
        selectedShop,
        selectedOffer,
        selectedDestination,
        couponCode,
        couponExpiry,
        searchQuery,
        themeMode,
        theme,
        location,
        userCoords,
        isLocationModalOpen,
        isLocationPrompt,
        isLocationMandatory,
        cartConflictOffer,
        user,
        authLoading,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
        completeAuthSuccess,
        loginWithGoogle,
        loginWithEmail,
        signUpWithEmail,
        logout,
        openDestinationDetails,
        closeDestinationDetails,
        bookActivityRedirect,
        setTab,
        setSelectedCategory,
        setSelectedSubCategory,
        setSearchQuery,
        setLocation,
        openLocationModal,
        closeLocationModal,
        openShopDetails,
        closeShopDetails,
        openOfferDetails,
        closeOfferDetails,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        resolveCartConflict,
        processPayment,
        closeCouponSuccess,
        setThemeMode,
        toggleTheme,
        isDrawerOpen,
        toggleDrawer,
        likedShops,
        toggleShopLike,
        likedOffers,
        toggleOfferLike
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}

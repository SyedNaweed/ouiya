import { db } from "./firebase";
import { collection, addDoc, getDocs, getDoc, doc, documentId, query, where, limit } from "@firebase/firestore";

export interface Offer {
  id: string;
  title: string;
  subTitle: string;
  description: string;
  businessName: string;
  businessLogo: string;
  discount: string;
  rating: number;
  reviewsCount: string;
  code: string;
  category: string;
  subcategory?: string;
  location: string;
  isTopOffer?: boolean;
  isCoupon?: boolean;
  isNewArrival?: boolean;
  expiryDate?: string;
  status?: "Active" | "Pending Payment" | "Under Review";
  plan?: string;
  pricePaid?: number;
  clicks?: number;
  impressions?: number;
  
  // Extended fields for Nearbuy & OUIYA detailed views
  originalPrice?: number;
  ouiyaPrice?: number;
  availabilities?: string[];
  aboutOffer?: string;
  offerPeriod?: string;
  applicableOn?: string;
  termsAndConditions?: string[];
  shopId: string; // Links to the Business
  lat?: number;
  lng?: number;
}

export interface SubCategoryItem {
  id: string;
  title: string;
  imageUrl?: string;
  icon?: string;
}

export interface Category {
  id: string;
  name: string;
  iconName: string;
  offersCount: number;
  sortOrder?: number;
  subcategories?: string[];
  subcategoriesData?: SubCategoryItem[];
}

export interface Business {
  id: string;
  name: string;
  logoUrl: string;
  rating: number;
  reviewsCount: string;
  offersCount: number;
  address: string;
  phone: string;
  gallery: string[];
  about: string;
  lat?: number;
  lng?: number;
  category?: string;
  description?: string;
  hasVoucher?: boolean;
  vouchers?: {
    id: string;
    title: string;
    discount: string;
    code: string;
    expiry: string;
  }[];
  subscriptions?: {
    id: string;
    name: string;
    price: number;
    features: string[];
  }[];
  comments: {
    username: string;
    rating: number;
    text: string;
    date: string;
  }[];
}

// 11 Live Firestore Categories matching Mobile App (kDefaultMockCategories & Firestore sequence)
export const OFFICIAL_CATEGORIES: Category[] = [
  {
    id: "accommodation",
    name: "Accommodation",
    iconName: "/assets/category_icons/cat_accommodation.png",
    offersCount: 0,
    subcategories: ["Hotels", "Resorts", "Homestays", "Lodges", "Guest Houses", "Villas"],
    subcategoriesData: [
      { id: "hotels", title: "Hotels", imageUrl: "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795418240062_hotel.png?alt=media&token=ab4ee979-cbbe-4af0-a8da-04e211900fe3" },
      { id: "resorts", title: "Resorts", imageUrl: "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795504665956_resort%20(1).png?alt=media&token=9ca23da9-86ff-4fc7-a28f-f88ddac697ba" },
      { id: "homestays", title: "Homestays", imageUrl: "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795418437470_homestay.png?alt=media&token=026b2128-c1a3-46d6-820f-18f9e64c0b44" },
      { id: "lodges", title: "Lodges", imageUrl: "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795418351860_motel.png?alt=media&token=1ce36e93-8f3c-40a8-bbc6-31d6e91ee6c2" },
      { id: "guest_houses", title: "Guest Houses", imageUrl: "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795421704598_guesthouse.png?alt=media&token=4ea29fe2-f884-4194-a9f9-b347d156396c" },
      { id: "villas", title: "Villas", imageUrl: "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795418394732_building.png?alt=media&token=bbd8275c-ef59-4fee-9bff-933233027760" }
    ]
  },
  {
    id: "food",
    name: "Food",
    iconName: "/assets/category_icons/cat_food.png",
    offersCount: 0,
    subcategories: ["Restaurant", "Cafe", "Fast Food", "Sweets & Desserts", "Ice Cream", "Snacks", "Biryani", "Vegetarian", "Non-Vegetarian", "Street food", "Mandi"],
    subcategoriesData: [
      { id: "restaurant", title: "Restaurant", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Fork%20and%20Knife%20with%20Plate.png" },
      { id: "cafe", title: "Cafe", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Hot%20Beverage.png" },
      { id: "fast_food", title: "Fast Food", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Hamburger.png" },
      { id: "sweets_desserts", title: "Sweets & Desserts", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Shortcake.png" },
      { id: "ice_cream", title: "Ice Cream", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Ice%20Cream.png" },
      { id: "snacks", title: "Snacks", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/French%20Fries.png" },
      { id: "biryani", title: "Biryani", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Cooked%20Rice.png" },
      { id: "vegetarian", title: "Vegetarian", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Green%20Salad.png" },
      { id: "non_vegetarian", title: "Non-Vegetarian", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Poultry%20Leg.png" },
      { id: "street_food", title: "Street food", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Taco.png" },
      { id: "mandi", title: "Mandi", imageUrl: "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422964231_mandi.png?alt=media&token=16400fc0-887c-4171-aefa-e14a78bd2ea1" }
    ]
  },
  {
    id: "two_wheeler_rental",
    name: "Two Wheeler Rental",
    iconName: "/assets/category_icons/cat_two_wheeler_rental.png",
    offersCount: 0,
    subcategories: ["Scooters", "Bikes", "Electric Scooters", "Premium Bikes", "Gear Bikes"],
    subcategoriesData: [
      { id: "scooters", title: "Scooters", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Motor%20Scooter.png" },
      { id: "bikes", title: "Bikes", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Motorcycle.png" },
      { id: "electric_scooters", title: "Electric Scooters", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Motor%20Scooter.png" },
      { id: "premium_bikes", title: "Premium Bikes", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Motorcycle.png" },
      { id: "gear_bikes", title: "Gear Bikes", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Bicycle.png" }
    ]
  },
  {
    id: "car_wash",
    name: "Car Wash",
    iconName: "/assets/category_icons/cat_car_wash.png",
    offersCount: 0,
    subcategories: ["Car Wash", "Bike Wash", "Interior Cleaning", "Exterior Cleaning", "Detailing", "Polishing"],
    subcategoriesData: [
      { id: "car_wash", title: "Car Wash", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Automobile.png" },
      { id: "bike_wash", title: "Bike Wash", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Motorcycle.png" },
      { id: "interior_cleaning", title: "Interior Cleaning", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Sparkles.png" },
      { id: "exterior_cleaning", title: "Exterior Cleaning", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Automobile.png" },
      { id: "detailing", title: "Detailing", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Sparkles.png" },
      { id: "polishing", title: "Polishing", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Sparkles.png" }
    ]
  },
  {
    id: "mobile_repair",
    name: "Mobile Repair",
    iconName: "/assets/category_icons/cat_mobile_repair.png",
    offersCount: 0,
    subcategories: ["Mobile Repair", "Screen Replacement", "Battery Replacement", "Software Service", "Accessories", "Unlocking"],
    subcategoriesData: [
      { id: "mobile_repair", title: "Mobile Repair", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Mobile%20Phone.png" },
      { id: "screen_replacement", title: "Screen Replacement", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Mobile%20Phone.png" },
      { id: "battery_replacement", title: "Battery Replacement", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Battery.png" },
      { id: "software_service", title: "Software Service", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Laptop.png" },
      { id: "accessories", title: "Accessories", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Headphone.png" },
      { id: "unlocking", title: "Unlocking", imageUrl: "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Locked.png" }
    ]
  },
  {
    id: "real_estate",
    name: "Real Estate",
    iconName: "/assets/category_icons/cat_real_estate.png",
    offersCount: 0,
    subcategories: ["Buy Property", "Rent Property", "Sell Property", "Residential", "Commercial", "Plots", "Apartments", "Villas"]
  },
  {
    id: "beauty_parlour_saloon",
    name: "Beauty Parlour & Saloon",
    iconName: "/assets/category_icons/cat_beauty_parlour_saloon.png",
    offersCount: 0,
    subcategories: ["Haircut", "Hair Styling", "Hair Colour", "Facial", "Makeup", "Bridal Makeup", "Manicure & Pedicure", "Waxing", "Threading"]
  },
  {
    id: "spa_massage_center",
    name: "Spa Massage Center",
    iconName: "/assets/category_icons/cat_spa_massage_center.png",
    offersCount: 0,
    subcategories: ["Full Body Massage", "Head Massage", "Foot Massage", "Couple Massage", "Ayurvedic Massage", "Spa Treatments", "Body Scrub"]
  },
  {
    id: "night_life",
    name: "Night Life",
    iconName: "/assets/category_icons/cat_night_life.png",
    offersCount: 0,
    subcategories: ["Pubs", "Bars", "Restro Bars", "Lounges", "Clubs", "Live Music", "DJ", "Karaoke"]
  },
  {
    id: "entertainment",
    name: "Entertainment",
    iconName: "/assets/category_icons/cat_entertainment.png",
    offersCount: 0,
    subcategories: ["Theme Park", "Theatre", "Gaming", "Bowling", "Arcade", "Kids Play", "Events", "Amusement", "Sports & Activities"]
  },
  {
    id: "boating_service",
    name: "Boating Service",
    iconName: "/assets/category_icons/cat_boating_service.png",
    offersCount: 0,
    subcategories: ["Boat Ride", "Speed Boat", "Pedal Boat", "Kayaking", "Canoeing", "Fishing Boat", "Cruise", "Sunset Boat Ride"]
  }
];

export const MOCK_CATEGORIES: Category[] = OFFICIAL_CATEGORIES;

// Canonical Category Normalizer matching all 11 Mobile App Categories
export function normalizeCategory(categoryName?: string): string {
  if (!categoryName) return "";
  const lower = categoryName.toLowerCase().trim().replace(/[\s_&/,\-]+/g, "");
  if (lower.includes("accommodat") || lower.includes("hotel") || lower.includes("resort") || lower.includes("villa") || lower.includes("stay")) {
    return "Accommodation";
  }
  if (lower.includes("food") || lower.includes("dine") || lower.includes("dining") || lower.includes("restaurant") || lower.includes("cafe") || lower.includes("snack") || lower.includes("pizza") || lower.includes("burger")) {
    return "Food";
  }
  if (lower.includes("twowheeler") || lower.includes("bike") || lower.includes("scooter") || lower.includes("rental")) {
    return "Two Wheeler Rental";
  }
  if (lower.includes("carwash") || lower.includes("bikewash") || lower.includes("wash") || lower.includes("detail")) {
    return "Car Wash";
  }
  if (lower.includes("mobilerepair") || lower.includes("mobile") || lower.includes("phone") || lower.includes("repair")) {
    return "Mobile Repair";
  }
  if (lower.includes("realestate") || lower.includes("property") || lower.includes("estate")) {
    return "Real Estate";
  }
  if (lower.includes("beauty") || lower.includes("parlour") || lower.includes("salon") || lower.includes("saloon") || lower.includes("hair")) {
    return "Beauty Parlour & Saloon";
  }
  if (lower.includes("spa") || lower.includes("massage") || lower.includes("wellness")) {
    return "Spa Massage Center";
  }
  if (lower.includes("night") || lower.includes("pub") || lower.includes("bar") || lower.includes("club") || lower.includes("loung")) {
    return "Night Life";
  }
  if (lower.includes("entertainment") || lower.includes("game") || lower.includes("movie") || lower.includes("play") || lower.includes("bowl")) {
    return "Entertainment";
  }
  if (lower.includes("boat") || lower.includes("cruise") || lower.includes("kayak")) {
    return "Boating Service";
  }
  return categoryName;
}

export interface CategoryProfile {
  title: string;
  subtitle: string;
  tagline: string;
  iconName: string;
  popularFilters: string[];
}

export const CATEGORY_PROFILES: Record<string, CategoryProfile> = {
  "accommodation": {
    title: "Accommodation",
    subtitle: "Beachfront villas, French quarter boutiques & seaside hotels across Pondicherry",
    tagline: "Up to 45% OFF on Luxury Stays",
    iconName: "/assets/category_icons/cat_accommodation.png",
    popularFilters: ["Hotels", "Resorts", "Homestays", "Villas"]
  },
  "food": {
    title: "Food & Dining",
    subtitle: "French cafes, authentic wood-fired pizzas, fresh seafood & regional biryanis",
    tagline: "Flat 30% OFF on Top Bistros",
    iconName: "/assets/category_icons/cat_food.png",
    popularFilters: ["Cafe", "Restaurant", "Fast Food", "Biryani", "Sweets & Desserts"]
  },
  "two_wheeler_rental": {
    title: "Two Wheeler Rental",
    subtitle: "Daily & weekly rentals: Activas, Royal Enfields, scooters & electric bikes",
    tagline: "Starting from ₹299/day",
    iconName: "/assets/category_icons/cat_two_wheeler_rental.png",
    popularFilters: ["Scooters", "Bikes", "Electric Scooters", "Premium Bikes"]
  },
  "car_wash": {
    title: "Car & Bike Wash",
    subtitle: "Doorstep foam wash, deep interior detailing & ceramic coating discounts",
    tagline: "Up to 40% OFF Vehicle Spa",
    iconName: "/assets/category_icons/cat_car_wash.png",
    popularFilters: ["Car Wash", "Bike Wash", "Interior Cleaning", "Detailing"]
  },
  "mobile_repair": {
    title: "Mobile & Tech Repair",
    subtitle: "Same-day screen replacements, battery fixes & genuine accessories in White Town",
    tagline: "Up to 50% OFF Genuine Parts",
    iconName: "/assets/category_icons/cat_mobile_repair.png",
    popularFilters: ["Screen Replacement", "Battery Replacement", "Software Service", "Accessories"]
  },
  "real_estate": {
    title: "Real Estate & Properties",
    subtitle: "Verified residential plots, commercial spaces, heritage villas & sea-facing lands",
    tagline: "100% Verified Legal Listings",
    iconName: "/assets/category_icons/cat_real_estate.png",
    popularFilters: ["Buy Property", "Rent Property", "Residential", "Plots", "Villas"]
  },
  "beauty_parlour_saloon": {
    title: "Beauty Parlour & Saloon",
    subtitle: "Bridal makeovers, organic facials, hair spas & luxury styling salons",
    tagline: "Up to 50% OFF Salon Packages",
    iconName: "/assets/category_icons/cat_beauty_parlour_saloon.png",
    popularFilters: ["Haircut", "Hair Styling", "Facial", "Makeup", "Bridal Makeup"]
  },
  "spa_massage_center": {
    title: "Spa & Massage Center",
    subtitle: "Authentic Ayurvedic therapies, Swedish massage & tranquil couple wellness spas",
    tagline: "Up to 55% OFF Rejuvenation",
    iconName: "/assets/category_icons/cat_spa_massage_center.png",
    popularFilters: ["Full Body Massage", "Head Massage", "Couple Massage", "Ayurvedic Massage"]
  },
  "night_life": {
    title: "Night Life & Pubs",
    subtitle: "Beachside restro-bars, live DJ lounges, craft breweries & happy hour parties",
    tagline: "Exclusive Happy Hour Deals",
    iconName: "/assets/category_icons/cat_night_life.png",
    popularFilters: ["Pubs", "Bars", "Restro Bars", "Clubs", "Live Music"]
  },
  "entertainment": {
    title: "Entertainment & Fun",
    subtitle: "VR gaming arenas, bowling alleys, water amusement parks & event tickets",
    tagline: "Up to 35% OFF Family Passes",
    iconName: "/assets/category_icons/cat_entertainment.png",
    popularFilters: ["Theme Park", "Theatre", "Gaming", "Bowling", "Arcade"]
  },
  "boating_service": {
    title: "Boating & Water Sports",
    subtitle: "Chunnambar boat rides, mangrove backwater kayaking, speed boats & sunset cruises",
    tagline: "Flat 25% OFF Boat Passes",
    iconName: "/assets/category_icons/cat_boating_service.png",
    popularFilters: ["Boat Ride", "Speed Boat", "Kayaking", "Cruise", "Sunset Boat Ride"]
  }
};

export function resolveSubcategoryImageUrl(categoryTitle?: string, subcategoryTitle?: string, rawUrl = ""): string {
  if (rawUrl && (rawUrl.startsWith("http") || rawUrl.startsWith("/"))) {
    return rawUrl;
  }
  const lowerSub = (subcategoryTitle || "").toLowerCase().trim();

  // 1. Exact & Food & Dining Subcategories matching mobile app
  if (lowerSub.includes("vegetarian") || lowerSub === "veg") {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Green%20Salad.png";
  }
  if (lowerSub.includes("non-veg") || lowerSub.includes("non veg") || lowerSub.includes("chicken") || lowerSub.includes("meat")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Poultry%20Leg.png";
  }
  if (lowerSub.includes("street") || lowerSub.includes("taco") || lowerSub.includes("chaat")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Taco.png";
  }
  if (lowerSub.includes("mandi")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422964231_mandi.png?alt=media&token=16400fc0-887c-4171-aefa-e14a78bd2ea1";
  }
  if (lowerSub.includes("cafe") || lowerSub.includes("coffee") || lowerSub.includes("tea")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Hot%20Beverage.png";
  }
  if (lowerSub.includes("fast food") || lowerSub.includes("burger") || lowerSub.includes("pizza")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Hamburger.png";
  }
  if (lowerSub.includes("snack") || lowerSub.includes("fries")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/French%20Fries.png";
  }
  if (lowerSub.includes("biryani") || lowerSub.includes("rice")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Cooked%20Rice.png";
  }
  if (lowerSub.includes("ice cream")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Ice%20Cream.png";
  }
  if (lowerSub.includes("cake") || lowerSub.includes("dessert") || lowerSub.includes("sweet") || lowerSub.includes("bakery")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Shortcake.png";
  }
  if (lowerSub.includes("restaurant") || lowerSub.includes("dine") || lowerSub.includes("dining")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Fork%20and%20Knife%20with%20Plate.png";
  }

  // 2. Night Life & Bars
  if (lowerSub.includes("pub")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795430457921_pub.png?alt=media&token=8d797aae-7994-46a9-a15f-4d786bd9e5c3";
  }
  if (lowerSub.includes("restobar") || lowerSub.includes("bar") || lowerSub.includes("lounge")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795430806550_bar.png?alt=media&token=27581669-3e25-4687-845f-a665881a5aa0";
  }
  if (lowerSub.includes("dj")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795430617179_dj-music.png?alt=media&token=81f69908-7bed-43c7-b881-56c789b8066b";
  }
  if (lowerSub.includes("rooftop")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795430712634_beach-bar.png?alt=media&token=d1b2b693-4cce-40cd-b089-fb658753c432";
  }
  if (lowerSub.includes("hookah")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795492444654_hookah.png?alt=media&token=d1b1d06c-7cab-4d54-9ef8-c7bfecc3033a";
  }
  if (lowerSub.includes("wine") || lowerSub.includes("drink") || lowerSub.includes("cocktail")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Food/Cocktail%20Glass.png";
  }

  // 3. Beauty & Spa
  if (lowerSub.includes("hotel & beach resort spas") || lowerSub.includes("resort spa")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795430084505_water.png?alt=media&token=902b86e5-7aa2-40d0-bfb2-5bf6d509a9f6";
  }
  if (lowerSub.includes("healing") || lowerSub.includes("energy") || lowerSub.includes("alternative")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795430159134_holistic-health.png?alt=media&token=d651d4b3-49da-47e3-9a9a-281b48e037e0";
  }
  if (lowerSub.includes("hair spa")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795430263691_hair.png?alt=media&token=b6538093-73dc-4ad5-a7cb-ab8a2dad9842";
  }
  if (lowerSub.includes("salon") || lowerSub.includes("saloon")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795430302249_salon.png?alt=media&token=84392a5b-2bb2-40c4-a5ad-278f78a450aa";
  }
  if (lowerSub.includes("manicure") || lowerSub.includes("pedicure") || lowerSub.includes("nail")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795430340025_nail-polish.png?alt=media&token=3bd4563d-9ac4-4b37-941c-326646a69c74";
  }
  if (lowerSub.includes("hair") || lowerSub.includes("cut") || lowerSub.includes("style")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Barber%20Pole.png";
  }
  if (lowerSub.includes("facial") || lowerSub.includes("skin") || lowerSub.includes("clean") || lowerSub.includes("threading") || lowerSub.includes("wax")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Sparkles.png";
  }
  if (lowerSub.includes("makeup") || lowerSub.includes("bridal") || lowerSub.includes("glow")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Lipstick.png";
  }
  if (lowerSub.includes("massage") || lowerSub.includes("spa") || lowerSub.includes("ayurved") || lowerSub.includes("scrub")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Lotus.png";
  }

  // 4. Rentals & Vehicles
  if (lowerSub.includes("scooter") || lowerSub.includes("moped") || lowerSub.includes("electric") || lowerSub.includes("activa")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Motor%20Scooter.png";
  }
  if (lowerSub.includes("gear") || lowerSub.includes("bicycle") || lowerSub.includes("pedal bike")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Bicycle.png";
  }
  if (lowerSub.includes("bike") || lowerSub.includes("motorcycle") || lowerSub.includes("enfield")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Motorcycle.png";
  }
  if (lowerSub.includes("speed boat")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Speedboat.png";
  }
  if (lowerSub.includes("kayak") || lowerSub.includes("canoe")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Canoe.png";
  }
  if (lowerSub.includes("fishing")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Activities/Fishing%20Pole.png";
  }
  if (lowerSub.includes("cruise")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Passenger%20Ship.png";
  }
  if (lowerSub.includes("sunset")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Sunset.png";
  }
  if (lowerSub.includes("boat") || lowerSub.includes("ferry")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Sailboat.png";
  }
  if (lowerSub.includes("car") || lowerSub.includes("wash") || lowerSub.includes("detail") || lowerSub.includes("polishing")) {
    return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Travel%20and%20places/Automobile.png";
  }

  // 5. Electronics & Gadgets
  if (lowerSub.includes("sim") || lowerSub.includes("esim")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795417245104_dual.png?alt=media&token=0c5a6413-3370-40eb-9d2d-498c5cebd69a";
  }
  if (lowerSub.includes("mobiles") || lowerSub.includes("mobile") || lowerSub.includes("phone")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795417333078_user-interface.png?alt=media&token=622ec263-8894-4758-a8d5-906d7dc2ba6a";
  }
  if (lowerSub.includes("laptop") || lowerSub.includes("tablet")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795417386059_laptop.png?alt=media&token=dcbca790-2a06-4013-817d-b276551fb7f8";
  }
  if (lowerSub.includes("work accessories") || lowerSub.includes("accessories")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795417705609_work_accessories_icon.png?alt=media&token=90ae1c93-9b1c-4a33-9b55-d1b7cafd3afc";
  }
  if (lowerSub.includes("smartwatch") || lowerSub.includes("watch")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795417776222_smartwatch.png?alt=media&token=e703a3e4-d629-4b1d-8d5f-ecf7ade45fcb";
  }
  if (lowerSub.includes("data recovery") || lowerSub.includes("backup")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795417870251_data-recovery.png?alt=media&token=c11c380f-c375-4e93-86f2-2ddaa7567d95";
  }
  if (lowerSub.includes("party speakers") || lowerSub.includes("karaoke")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795417909517_party.png?alt=media&token=46f0b71b-4fc8-4b24-a3b2-0ed3031931a1";
  }
  if (lowerSub.includes("solar charger") || lowerSub.includes("eco-gadget")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795418106881_charger.png?alt=media&token=295a0c2f-6426-4d48-8415-c74c36b2a71b";
  }

  // 6. Shopping & Retail
  if (lowerSub.includes("mall") || lowerSub.includes("center")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422494192_shopping-center.png?alt=media&token=6fade02a-7a9a-43d7-8ab5-3ab4fcdc7902";
  }
  if (lowerSub.includes("book")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422526306_book-shop.png?alt=media&token=3ed76504-f975-4776-9f52-9ca136add1f5";
  }
  if (lowerSub.includes("antique")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422557516_antique.png?alt=media&token=cbb4cbe7-7ba0-430e-87fb-7ef46417fd50";
  }
  if (lowerSub.includes("gallery") || lowerSub.includes("art")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422738872_gallery.png?alt=media&token=5e8e852c-24ab-4bd1-a4e9-b8a84b68f956";
  }
  if (lowerSub.includes("jewel") || lowerSub.includes("gold") || lowerSub.includes("silver")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422776124_jewellery.png?alt=media&token=bce08f12-464f-42c3-b9f5-3588a752af57";
  }
  if (lowerSub.includes("shoe") || lowerSub.includes("footwear")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422849913_shoes.png?alt=media&token=ca5e4fac-cc5d-4fe1-b600-86d8a756c35a";
  }

  // 7. Entertainment & Adventure
  if (lowerSub.includes("scuba") || lowerSub.includes("ocean") || lowerSub.includes("diving")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795421827963_ocean.png?alt=media&token=66309346-a0ce-40d7-9f1d-2e39301e7280";
  }
  if (lowerSub.includes("turf") || lowerSub.includes("sport") || lowerSub.includes("basketball")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795421934368_basketball.png?alt=media&token=ddff08a7-d794-42f7-9f65-d9851b2e2640";
  }
  if (lowerSub.includes("game") || lowerSub.includes("gaming") || lowerSub.includes("arcade")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795421995205_game.png?alt=media&token=4027ea6e-e686-4a95-85df-1f406b1d1180";
  }
  if (lowerSub.includes("theatre") || lowerSub.includes("movie") || lowerSub.includes("cinema")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422090916_watching-a-movie.png?alt=media&token=6954a404-d47d-476a-8ff3-d48cfc7e0966";
  }
  if (lowerSub.includes("bodyboard")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422242901_bodyboard.png?alt=media&token=40e16232-7afa-4d55-86c4-b8708de20077";
  }
  if (lowerSub.includes("surf")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795422278757_surfing.png?alt=media&token=9c8dd573-ca04-47fc-83c9-37a26443ed10";
  }
  if (lowerSub.includes("theme park") || lowerSub.includes("amusement")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795494023074_theme-park.png?alt=media&token=f97545ad-8d6f-410a-9cfc-d496ea5b3ce3";
  }

  // 8. Stays & Accommodation
  if (lowerSub.includes("hotel")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795418240062_hotel.png?alt=media&token=ab4ee979-cbbe-4af0-a8da-04e211900fe3";
  }
  if (lowerSub.includes("resort")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795504665956_resort%20(1).png?alt=media&token=9ca23da9-86ff-4fc7-a28f-f88ddac697ba";
  }
  if (lowerSub.includes("motel")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795418351860_motel.png?alt=media&token=1ce36e93-8f3c-40a8-bbc6-31d6e91ee6c2";
  }
  if (lowerSub.includes("villa") || lowerSub.includes("building")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795418394732_building.png?alt=media&token=bbd8275c-ef59-4fee-9bff-933233027760";
  }
  if (lowerSub.includes("homestay")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795418437470_homestay.png?alt=media&token=026b2128-c1a3-46d6-820f-18f9e64c0b44";
  }
  if (lowerSub.includes("guesthouse")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795421704598_guesthouse.png?alt=media&token=4ea29fe2-f884-4194-a9f9-b347d156396c";
  }
  if (lowerSub.includes("apartment")) {
    return "https://firebasestorage.googleapis.com/v0/b/oandd-116b5.firebasestorage.app/o/subcategories%2F1795421748194_apartment.png?alt=media&token=1aa17462-1cbf-413f-92e2-2e53a24f9933";
  }

  // Fallback to Sparkles
  return "https://raw.githubusercontent.com/Tarikul-Islam-Anik/Animated-Fluent-Emojis/master/Emojis/Objects/Sparkles.png";
}

export const MOCK_BUSINESSES: Business[] = [
  {
    id: "biz-spice-garden",
    name: "Spice Garden Bistro",
    logoUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    reviewsCount: "230+ reviews",
    offersCount: 3,
    address: "42, Heritage Town, MG Road, Puducherry - 605001",
    phone: "+91 94432 10987",
    gallery: [
      "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=800&q=80",
      "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80"
    ],
    about: "Authentic Chettinad feasts, coastal seafood platters, woodfired pizzas, and artisan French pastries in the heart of Heritage Town.",
    category: "Food",
    hasVoucher: true,
    comments: [
      { username: "Karthik R.", rating: 5, text: "Best prawn masala and biryani in Pondy! Highly recommended.", date: "2 days ago" },
      { username: "Sophie L.", rating: 5, text: "Loved the French garden ambiance and fresh seafood.", date: "1 week ago" }
    ]
  },
  {
    id: "biz-bayfront-lounge",
    name: "Bayfront Lounge & Rooftop Bar",
    logoUrl: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=800&q=80",
    rating: 4.9,
    reviewsCount: "310+ reviews",
    offersCount: 2,
    address: "3, Labourdonnais Street, White Town, Puducherry - 605001",
    phone: "+91 98401 23456",
    gallery: [
      "https://images.unsplash.com/photo-1514933651103-005eec06c04b?auto=format&fit=crop&w=800&q=80"
    ],
    about: "Sea-facing rooftop lounge featuring craft mocktails, live indie acoustics, weekend DJ nights, and tapas platters.",
    category: "Night Life",
    hasVoucher: true,
    comments: [
      { username: "Rahul V.", rating: 5, text: "Unmatched sea breeze and sunset views. Great tapas!", date: "Yesterday" }
    ]
  },
  {
    id: "biz-bloom-glow",
    name: "Bloom & Glow Unisex Salon",
    logoUrl: "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80",
    rating: 4.9,
    reviewsCount: "180+ reviews",
    offersCount: 2,
    address: "18, Mission Street, White Town, Puducherry - 605001",
    phone: "+91 97890 12345",
    gallery: [
      "https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=800&q=80"
    ],
    about: "Premium hair styling, organic skincare therapies, bridal makeovers, and grooming services.",
    category: "Beauty Parlour & Saloon",
    hasVoucher: true,
    comments: [
      { username: "Priyanka M.", rating: 5, text: "Amazing hair spa and organic facial. Very professional staff.", date: "3 days ago" }
    ]
  },
  {
    id: "biz-serene-lotus",
    name: "Serene Lotus Ayurvedic Spa",
    logoUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80",
    rating: 4.9,
    reviewsCount: "145+ reviews",
    offersCount: 2,
    address: "27, Suffren Street, White Town, Puducherry - 605001",
    phone: "+91 99401 56789",
    gallery: [
      "https://images.unsplash.com/photo-1540555700478-4be289fbecef?auto=format&fit=crop&w=800&q=80"
    ],
    about: "Traditional Kerala Ayurvedic therapies, Panchakarma rejuvenation, hot stone massages, and couple wellness packages.",
    category: "Spa Massage Center",
    hasVoucher: true,
    comments: [
      { username: "David W.", rating: 5, text: "The Abhyanga massage melted all travel fatigue away. Pure bliss.", date: "4 days ago" }
    ]
  },
  {
    id: "biz-silk-thread",
    name: "The Silk Thread Boutique",
    logoUrl: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    reviewsCount: "120+ reviews",
    offersCount: 2,
    address: "15, Romain Rolland Street, White Town, Puducherry - 605001",
    phone: "+91 93600 64374",
    gallery: [
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=800&q=80"
    ],
    about: "Handcrafted ethnic wear, pure silk sarees, sustainable linen garments, and customized designer tailoring.",
    category: "Shopping",
    hasVoucher: true,
    comments: [
      { username: "Meenakshi S.", rating: 5, text: "Exquisite collection of handwoven sarees at reasonable prices.", date: "5 days ago" }
    ]
  },
  {
    id: "biz-sparkle-auto",
    name: "Sparkle Auto Detailing & Car Care",
    logoUrl: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    reviewsCount: "95+ reviews",
    offersCount: 2,
    address: "64, Villianur Main Road, Puducherry - 605009",
    phone: "+91 98940 33445",
    gallery: [
      "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?auto=format&fit=crop&w=800&q=80"
    ],
    about: "High-pressure snow foam wash, interior steam sanitization, 9H ceramic coating, and Teflon protection.",
    category: "Car Wash",
    hasVoucher: true,
    comments: [
      { username: "Vijay K.", rating: 5, text: "Brought my car back to showroom shine. Super quick turnaround.", date: "1 week ago" }
    ]
  },
  {
    id: "biz-neon-arcade",
    name: "Neon Arcade & Virtual Reality Zone",
    logoUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80",
    rating: 4.8,
    reviewsCount: "210+ reviews",
    offersCount: 2,
    address: "55, Bussy Street, Puducherry - 605001",
    phone: "+91 96290 88776",
    gallery: [
      "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&w=800&q=80"
    ],
    about: "State-of-the-art VR gaming simulations, retro arcade games, laser tag arena, and bowling alleys.",
    category: "Entertainment",
    hasVoucher: true,
    comments: [
      { username: "Arun M.", rating: 5, text: "Crazy fun with friends! VR roller coaster was thrilling.", date: "3 days ago" }
    ]
  },
  {
    id: "biz-pondy-riders",
    name: "Pondy Riders Bike & Scooter Rentals",
    logoUrl: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80",
    rating: 4.9,
    reviewsCount: "340+ reviews",
    offersCount: 2,
    address: "12, Rangapillai Street, Puducherry - 605001",
    phone: "+91 98421 55667",
    gallery: [
      "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?auto=format&fit=crop&w=800&q=80"
    ],
    about: "Verified Activa 6G, Royal Enfield Classic 350, Himalayan, and Electric scooters with helmets & 24/7 roadside assistance.",
    category: "Two Wheeler Rental",
    hasVoucher: true,
    comments: [
      { username: "Neha T.", rating: 5, text: "Seamless rental experience, crisp new Activa and hassle-free return.", date: "2 days ago" }
    ]
  }
];
export const INITIAL_MOCK_OFFERS: Offer[] = [
  {
    id: "off-food-1",
    title: "Barbeque Prawn Masala Feast #10",
    subTitle: "Spice Garden Bistro",
    description: "Get flat 50% discount on Barbeque Prawn Masala Feast at Spice Garden Bistro. Experience top-notch quality and verified service in Puducherry.",
    businessName: "Spice Garden Bistro",
    businessLogo: "https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?w=800&q=80",
    discount: "50% OFF",
    rating: 4.9,
    reviewsCount: "185 reviews",
    code: "SPICE50",
    category: "Food",
    subcategory: "Non-Vegetarian",
    location: "Heritage Town, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 600,
    ouiyaPrice: 300,
    shopId: "biz-spice-garden",
    aboutOffer: "Includes grilled jumbo prawns in chef special spices, butter naan, and saffron basmati rice.",
    termsAndConditions: ["Valid until 31/12/2026.", "Show voucher before billing.", "Cannot be clubbed with other offers."]
  },
  {
    id: "off-food-2",
    title: "Woodfired French Bistro Pizza Combo",
    subTitle: "Le Petit Four Puducherry",
    description: "Enjoy authentic sourdough woodfired pizza with iced french tea and tiramisu.",
    businessName: "Le Petit Four",
    businessLogo: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&q=80",
    discount: "40% OFF",
    rating: 4.8,
    reviewsCount: "140 reviews",
    code: "PIZZA40",
    category: "Food",
    subcategory: "Cafe",
    location: "White Town, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 750,
    ouiyaPrice: 450,
    shopId: "biz-spice-garden",
    aboutOffer: "Choice of 4-Cheese Margarita or Mediterranean Pesto Chicken with hand-stretched crust.",
    termsAndConditions: ["Dine-in only.", "Prior reservation recommended on weekends."]
  },
  {
    id: "off-cafe-mocha-2",
    title: "Belgian Cafe Mocha Delight #2",
    subTitle: "Spice Garden Bistro",
    description: "Rich espresso combined with authentic melted Belgian dark chocolate and steamed whole milk.",
    businessName: "Spice Garden Bistro",
    businessLogo: "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?w=800&q=80",
    discount: "40% OFF",
    rating: 4.9,
    reviewsCount: "24 reviews",
    code: "MOCHA40",
    category: "Food",
    subcategory: "Cafe",
    location: "42, Heritage Town, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 350,
    ouiyaPrice: 210,
    shopId: "biz-spice-garden",
    aboutOffer: "Signature handcrafted Belgian mocha served with roasted coffee beans and dark chocolate drizzle.",
    termsAndConditions: ["Valid until 31/12/2026.", "Show voucher before billing."]
  },
  {
    id: "off-cafe-coldbrew-8",
    title: "Cold Brew Espresso Blend #8",
    subTitle: "Spice Garden Bistro",
    description: "Slow-steeped 18-hour cold brew single origin Arabica coffee served over crystal ice.",
    businessName: "Spice Garden Bistro",
    businessLogo: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800&q=80",
    discount: "10% OFF",
    rating: 4.3,
    reviewsCount: "82 reviews",
    code: "BREW10",
    category: "Food",
    subcategory: "Cafe",
    location: "42, Heritage Town, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 450,
    ouiyaPrice: 400,
    shopId: "biz-spice-garden",
    aboutOffer: "18-hour cold steeped single-estate Arabica brew with smooth chocolate notes.",
    termsAndConditions: ["Dine-in and takeaway."]
  },
  {
    id: "off-cafe-caramel-6",
    title: "Handcrafted Caramel Macchiato #6",
    subTitle: "Spice Garden Bistro",
    description: "Freshly steamed milk with vanilla-flavored syrup marked with espresso and topped with caramel drizzle.",
    businessName: "Spice Garden Bistro",
    businessLogo: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=800&q=80",
    discount: "25% OFF",
    rating: 4.6,
    reviewsCount: "61 reviews",
    code: "CARAMEL25",
    category: "Food",
    subcategory: "Cafe",
    location: "42, Heritage Town, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 500,
    ouiyaPrice: 370,
    shopId: "biz-spice-garden",
    aboutOffer: "Signature handcrafted French espresso layered with Madagascar vanilla and butter caramel.",
    termsAndConditions: ["Valid all week."]
  },
  {
    id: "off-cafe-caramel-5",
    title: "Handcrafted Caramel Macchiato #5",
    subTitle: "Spice Garden Bistro",
    description: "Freshly brewed espresso poured gently over velvet microfoam with artisanal sea-salt caramel.",
    businessName: "Spice Garden Bistro",
    businessLogo: "https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=800&q=80",
    discount: "15% OFF",
    rating: 4.4,
    reviewsCount: "51 reviews",
    code: "MACCHIATO15",
    category: "Food",
    subcategory: "Cafe",
    location: "42, Heritage Town, Puducherry",
    isTopOffer: false,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 350,
    ouiyaPrice: 300,
    shopId: "biz-spice-garden",
    aboutOffer: "Single shot macchiato with velvety crema and buttery caramel topping.",
    termsAndConditions: ["Valid until 31/12/2026."]
  },
  {
    id: "off-cafe-coldbrew-special",
    title: "French Cold Brew Special",
    subTitle: "Spice Garden Bistro",
    description: "Chilled French roast coffee infused with chicory and served with a splash of condensed oat milk.",
    businessName: "Spice Garden Bistro",
    businessLogo: "https://images.unsplash.com/photo-1461023058943-07fcbe16d735?w=800&q=80",
    discount: "25% OFF",
    rating: 4.8,
    reviewsCount: "47 reviews",
    code: "FRENCH25",
    category: "Food",
    subcategory: "Cafe",
    location: "42, Heritage Town, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 450,
    ouiyaPrice: 330,
    shopId: "biz-spice-garden",
    aboutOffer: "Signature French Quarter cold brew blend with dark chocolate notes.",
    termsAndConditions: ["Valid until 31/12/2026."]
  },
  {
    id: "off-cafe-bagel-brew",
    title: "Frosted Breakfast Bagel & Brew",
    subTitle: "Spice Garden Bistro",
    description: "Fresh toasted New York-style bagel with cream cheese paired with house hot drip coffee.",
    businessName: "Spice Garden Bistro",
    businessLogo: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=800&q=80",
    discount: "30% OFF",
    rating: 4.7,
    reviewsCount: "59 reviews",
    code: "BAGEL30",
    category: "Food",
    subcategory: "Cafe",
    location: "42, Heritage Town, Puducherry",
    isTopOffer: false,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 300,
    ouiyaPrice: 210,
    shopId: "biz-spice-garden",
    aboutOffer: "Breakfast combo featuring freshly toasted artisan bagel and single-origin coffee.",
    termsAndConditions: ["Available 7 AM to 12 PM."]
  },
  {
    id: "off-ff-sub-4",
    title: "Double Decker Gourmet Sub Sandwich #4",
    subTitle: "Spice Garden Bistro",
    description: "Toasted 10-inch baguette layered with grilled patties, crisp lettuce, jalapeños, and secret herb mayo.",
    businessName: "Spice Garden Bistro",
    businessLogo: "https://images.unsplash.com/photo-1528735602780-2552fd46c7af?w=800&q=80",
    discount: "50% OFF",
    rating: 5.0,
    reviewsCount: "33 reviews",
    code: "SUB50",
    category: "Food",
    subcategory: "Fast Food",
    location: "42, Heritage Town, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 250,
    ouiyaPrice: 120,
    shopId: "biz-spice-garden",
    aboutOffer: "Signature double-layer toasted submarine sandwich with chef herb dip.",
    termsAndConditions: ["Dine-in and takeaway."]
  },
  {
    id: "off-ff-burger-box",
    title: "Cheesy Veg Supreme Burger Box",
    subTitle: "Spice Garden Bistro",
    description: "Crispy herb potato patty topped with molten cheddar, peri-peri seasoned fries, and chilled soft beverage.",
    businessName: "Spice Garden Bistro",
    businessLogo: "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800&q=80",
    discount: "30% OFF",
    rating: 4.6,
    reviewsCount: "42 reviews",
    code: "BURGER30",
    category: "Food",
    subcategory: "Fast Food",
    location: "42, Heritage Town, Puducherry",
    isTopOffer: false,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 200,
    ouiyaPrice: 140,
    shopId: "biz-spice-garden",
    aboutOffer: "Gourmet burger box meal with peri peri fries and dip.",
    termsAndConditions: ["Valid until 31/12/2026."]
  },
  {
    id: "off-stay-1",
    title: "Heritage French Villa Couple Stay",
    subTitle: "Villa Du Cote d'Azur",
    description: "Luxury 2-night heritage stay in French Quarter with complimentary French breakfast & cycling tour.",
    businessName: "Villa Du Cote",
    businessLogo: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&q=80",
    discount: "35% OFF",
    rating: 4.9,
    reviewsCount: "95 reviews",
    code: "VILLA35",
    category: "Accommodation",
    subcategory: "Villas",
    location: "Romain Rolland St, White Town",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 7999,
    ouiyaPrice: 5199,
    shopId: "biz-bayfront-lounge",
    aboutOffer: "Restored 18th-century French colonial villa featuring antique four-poster beds and courtyards.",
    termsAndConditions: ["Subject to room availability.", "Check-in: 12 PM, Check-out: 11 AM."]
  },
  {
    id: "off-bike-1",
    title: "Royal Enfield Classic 350 Rental (24h)",
    subTitle: "Pondy Riders Rentals",
    description: "Explore Promenade Beach & Auroville with a well-maintained Royal Enfield Classic 350 with 2 ISI helmets.",
    businessName: "Pondy Riders",
    businessLogo: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=800&q=80",
    discount: "30% OFF",
    rating: 4.9,
    reviewsCount: "320 reviews",
    code: "RIDER30",
    category: "Two Wheeler Rental",
    subcategory: "Bikes",
    location: "Rangapillai St, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 1200,
    ouiyaPrice: 840,
    shopId: "biz-pondy-riders",
    aboutOffer: "Includes unlimited kms within Pondicherry & Auroville, mobile mount & 24/7 breakdown assistance.",
    termsAndConditions: ["Valid Driving License and original ID proof required.", "Fuel not included."]
  },
  {
    id: "off-spa-1",
    title: "Traditional Ayurvedic Abhyanga Massage (75 Min)",
    subTitle: "Serene Lotus Ayurvedic Spa",
    description: "Full body therapeutic herbal oil massage followed by steam bath & herbal green tea.",
    businessName: "Serene Lotus Ayurvedic Spa",
    businessLogo: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=800&q=80",
    discount: "45% OFF",
    rating: 4.9,
    reviewsCount: "135 reviews",
    code: "LOTUS45",
    category: "Spa Massage Center",
    subcategory: "Ayurvedic Massage",
    location: "Suffren St, White Town",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 2800,
    ouiyaPrice: 1540,
    shopId: "biz-serene-lotus",
    aboutOffer: "Performed by certified therapists using cold-pressed medicinal oils imported from Kerala.",
    termsAndConditions: ["Appointment required 2 hours in advance.", "Shower facilities included."]
  },
  {
    id: "off-salon-1",
    title: "Ammonia-Free Global Hair Colouring #8",
    subTitle: "Bloom & Glow Unisex Salon",
    description: "Professional L'Oreal Inoa ammonia-free global hair color with post-color deep nourishing mask.",
    businessName: "Bloom & Glow Unisex Salon",
    businessLogo: "https://images.unsplash.com/photo-1527799820374-dcf8d9d4a388?w=800&q=80",
    discount: "40% OFF",
    rating: 4.9,
    reviewsCount: "80 reviews",
    code: "BLOO40",
    category: "Beauty Parlour & Saloon",
    subcategory: "Hair Colour",
    location: "Mission St, White Town",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 4850,
    ouiyaPrice: 2910,
    shopId: "biz-bloom-glow",
    aboutOffer: "Zero scalp irritation, 100% grey coverage with high shine protection.",
    termsAndConditions: ["Valid for all hair lengths up to shoulder.", "Pre-booking required."]
  },
  {
    id: "off-car-1",
    title: "Full Foam Wash & Ceramic Quick Detailing",
    subTitle: "Sparkle Auto Detailing & Car Care",
    description: "Deep PH-neutral snow foam wash, underbody pressure cleaning & hydrophobic paint sealant.",
    businessName: "Sparkle Auto Detailing",
    businessLogo: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=800&q=80",
    discount: "35% OFF",
    rating: 4.8,
    reviewsCount: "110 reviews",
    code: "SPARK35",
    category: "Car Wash",
    subcategory: "Car Wash",
    location: "Villianur Main Rd, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 999,
    ouiyaPrice: 649,
    shopId: "biz-sparkle-auto",
    aboutOffer: "Complete tire dressing, vacuum interior sanitization & crystal glass cleaning included.",
    termsAndConditions: ["Valid for Hatchbacks and Sedans (SUVs + ₹150).", "Service takes ~45 mins."]
  },
  {
    id: "off-night-1",
    title: "Bayfront Rooftop Live Acoustic Tapas Combo",
    subTitle: "Bayfront Lounge & Rooftop Bar",
    description: "Enjoy sunset acoustic music with 2 signature mocktails/cocktails & Mediterranean mezze platter.",
    businessName: "Bayfront Lounge & Rooftop Bar",
    businessLogo: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=800&q=80",
    discount: "30% OFF",
    rating: 4.9,
    reviewsCount: "280 reviews",
    code: "BAY30",
    category: "Night Life",
    subcategory: "Lounges",
    location: "Labourdonnais St, White Town",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 1500,
    ouiyaPrice: 1050,
    shopId: "biz-bayfront-lounge",
    aboutOffer: "Prime promenade oceanfront view. Perfect for evening dates and group outings.",
    termsAndConditions: ["Entry allowed for 18+.", "Valid between 5:00 PM and 10:00 PM."]
  },
  {
    id: "off-ent-1",
    title: "Neon VR Arena 1-Hour Unlimited Pass",
    subTitle: "Neon Arcade & Virtual Reality Zone",
    description: "Unlimited 60-minute access to VR motion simulators, beat saber & zombie survival arenas.",
    businessName: "Neon Arcade",
    businessLogo: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=800&q=80",
    discount: "40% OFF",
    rating: 4.8,
    reviewsCount: "190 reviews",
    code: "NEON40",
    category: "Entertainment",
    subcategory: "Gaming",
    location: "Bussy St, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 1550,
    ouiyaPrice: 930,
    shopId: "biz-neon-arcade",
    aboutOffer: "Includes HTC Vive Pro headsets and 4D motion platforms with 25+ VR titles.",
    termsAndConditions: ["Suitable for ages 8 and above.", "Show QR code at admission counter."]
  },
  {
    id: "off-boat-1",
    title: "Chunnambar Sunset Cruise & Speed Boat Pass",
    subTitle: "Chunnambar Watersports",
    description: "Scenic backwater boat ride to Paradise Beach with 15-minute high speed boat experience.",
    businessName: "Chunnambar Watersports",
    businessLogo: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800&q=80",
    discount: "25% OFF",
    rating: 4.8,
    reviewsCount: "250 reviews",
    code: "BOAT25",
    category: "Boating Service",
    subcategory: "Speed Boat",
    location: "Nonankuppam, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 800,
    ouiyaPrice: 600,
    shopId: "biz-spice-garden",
    aboutOffer: "Life jackets and certified boat captains provided. Incredible photo spots.",
    termsAndConditions: ["Subject to weather & tidal conditions.", "Kids below 5 ride free."]
  },
  {
    id: "off-mobile-1",
    title: "Express Screen & Battery Replacement",
    subTitle: "TechFix Mobile Solutions",
    description: "Original OEM AMOLED screen and certified battery replacement with 6-month warranty.",
    businessName: "TechFix Mobile",
    businessLogo: "https://images.unsplash.com/photo-1580910051074-3eb694886505?w=800&q=80",
    discount: "30% OFF",
    rating: 4.7,
    reviewsCount: "160 reviews",
    code: "FIX30",
    category: "Mobile Repair",
    subcategory: "Screen Replacement",
    location: "MG Road, Puducherry",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 2200,
    ouiyaPrice: 1540,
    shopId: "biz-neon-arcade",
    aboutOffer: "30-minute doorstep or store repair with genuine testing & dust seal replacement.",
    termsAndConditions: ["Warranty covers touch issues and battery health drop."]
  },
  {
    id: "off-shop-1",
    title: "Pure Kanchipuram Handwoven Silk Saree",
    subTitle: "The Silk Thread Boutique",
    description: "Authentic pure zari handloom silk saree with Silk Mark certification.",
    businessName: "The Silk Thread Boutique",
    businessLogo: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&q=80",
    discount: "25% OFF",
    rating: 4.9,
    reviewsCount: "115 reviews",
    code: "SILK25",
    category: "Shopping",
    subcategory: "Sarees",
    location: "Romain Rolland St, White Town",
    isTopOffer: true,
    isCoupon: true,
    isNewArrival: true,
    expiryDate: "31/12/2026",
    originalPrice: 8500,
    ouiyaPrice: 6375,
    shopId: "biz-silk-thread",
    aboutOffer: "Handwoven by master artisans with contrasting rich pallu and blouse piece.",
    termsAndConditions: ["Includes certified Silk Mark tag.", "Exchange allowed within 7 days."]
  }
];

// Helper to interact with Local Storage for Advertiser portal simulation
const LOCAL_STORAGE_KEY = "ouiya_local_ads";

export const getLocalAds = (): Offer[] => {
  if (typeof window === "undefined") return [];
  try {
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    return data ? JSON.parse(data) : [];
  } catch (e) {
    console.error("Failed to read from local storage", e);
    return [];
  }
};

export const saveLocalAd = (ad: Omit<Offer, "id">): Offer => {
  const localAds = getLocalAds();
  const newAd: Offer = {
    ...ad,
    id: `local-ad-${Date.now()}`,
    clicks: 0,
    impressions: 0
  };
  localAds.push(newAd);
  if (typeof window !== "undefined") {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(localAds));
  }
  return newAd;
};

export const deleteLocalAd = (id: string): void => {
  const localAds = getLocalAds();
  const filtered = localAds.filter((ad) => ad.id !== id);
  if (typeof window !== "undefined") {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(filtered));
  }
};

export const resetLocalAds = (): void => {
  if (typeof window !== "undefined") {
    localStorage.removeItem(LOCAL_STORAGE_KEY);
  }
};

// Interfaces matching Ouiya Firestore Database Schema
export interface FirestoreReview {
  id: string;
  userId: string;
  userName: string;
  userImageUrl?: string;
  shopId: string;
  offerId?: string;
  rating: number;
  comment: string;
  createdAt?: any;
}

export interface FirestoreCoupon {
  id: string;
  offerId: string;
  userId: string;
  shopId: string;
  code: string;
  status: "unused" | "redeemed";
  offerTitle: string;
  createdAt?: any;
  redeemedAt?: any;
}

const extractCoord = (val: any): number | undefined => {
  if (typeof val === "number" && Number.isFinite(val)) return val;
  if (typeof val === "string" && val.trim() !== "") {
    const parsed = Number(val);
    if (Number.isFinite(parsed)) return parsed;
  }
  return undefined;
};

export function calculateDistanceKm(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return 6371 * c;
}

export function formatDistance(km: number): string {
  if (!Number.isFinite(km) || km < 0) return "";
  const meters = km * 1000;
  if (meters < 1000) return `${Math.round(meters)} m`;
  if (km >= 100) return `${Math.round(km)} km`;
  return `${km.toFixed(1)} km`;
}

// Road curvature multiplier matching mobile app LocationService (calibrated for Indian roads)
function getRoadMultiplier(straightMeters: number): number {
  if (straightMeters < 5000) return 1.22;
  if (straightMeters < 30000) return 1.28;
  return 1.36;
}

export function getStoreDistanceLabel(
  userCoords: { lat: number; lng: number } | null | undefined,
  lat?: number,
  lng?: number
): string | null {
  if (
    !userCoords ||
    typeof userCoords.lat !== "number" ||
    typeof userCoords.lng !== "number" ||
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    (lat === 0 && lng === 0)
  ) {
    return null;
  }
  const straightMeters = calculateDistanceKm(userCoords.lat, userCoords.lng, lat, lng) * 1000;
  const roadMeters = straightMeters * getRoadMultiplier(straightMeters);
  return formatDistance(roadMeters / 1000);
}

const roadDistanceCache = new Map<string, string>();

// Fetches exact turn-by-turn road driving distance via OSRM (matching mobile app LocationService.getDrivingDistanceMeters)
export async function fetchDrivingDistanceLabel(
  userCoords: { lat: number; lng: number } | null | undefined,
  lat?: number,
  lng?: number
): Promise<string | null> {
  if (
    !userCoords ||
    typeof userCoords.lat !== "number" ||
    typeof userCoords.lng !== "number" ||
    typeof lat !== "number" ||
    typeof lng !== "number" ||
    !Number.isFinite(lat) ||
    !Number.isFinite(lng) ||
    (lat === 0 && lng === 0)
  ) {
    return null;
  }

  const cacheKey = `${userCoords.lat.toFixed(3)},${userCoords.lng.toFixed(3)}->${lat.toFixed(3)},${lng.toFixed(3)}`;
  if (roadDistanceCache.has(cacheKey)) {
    return roadDistanceCache.get(cacheKey)!;
  }

  const straightMeters = calculateDistanceKm(userCoords.lat, userCoords.lng, lat, lng) * 1000;
  if (straightMeters < 100) {
    const label = formatDistance(straightMeters / 1000);
    roadDistanceCache.set(cacheKey, label);
    return label;
  }

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 3500);
    const res = await fetch(
      `https://router.project-osrm.org/route/v1/driving/${userCoords.lng},${userCoords.lat};${lng},${lat}?overview=false&alternatives=false`,
      { signal: controller.signal }
    );
    clearTimeout(timer);
    if (res.ok) {
      const data = await res.json();
      const roadMeters = data?.routes?.[0]?.distance;
      if (typeof roadMeters === "number" && roadMeters > 0) {
        const label = formatDistance(roadMeters / 1000);
        roadDistanceCache.set(cacheKey, label);
        return label;
      }
    }
  } catch {
    // Fall back to calibrated road multiplier below
  }

  const fallbackLabel = formatDistance((straightMeters * getRoadMultiplier(straightMeters)) / 1000);
  roadDistanceCache.set(cacheKey, fallbackLabel);
  return fallbackLabel;
}

export function mapFirestoreOffer(docId: string, data: any): Offer {
  let discountStr = data.discount || "";
  if (!discountStr) {
    if (data.discountPercent) discountStr = `${data.discountPercent}% OFF`;
    else if (data.discountAmount) discountStr = `SAVE ₹${data.discountAmount}`;
    else discountStr = "Special Offer";
  }

  let ouiyaPriceVal = typeof data.discountedPrice === 'number' 
    ? data.discountedPrice 
    : (parseFloat(data.discountedPrice) || (typeof data.price === 'number' ? data.price : parseFloat(data.price)) || data.ouiyaPrice || 499);

  let origPriceVal = typeof data.originalPrice === 'number' 
    ? data.originalPrice 
    : (parseFloat(data.originalPrice) || data.originalPrice || Math.round(ouiyaPriceVal * 1.35) || 999);

  let logoUrl = (Array.isArray(data.imageUrls) && data.imageUrls[0]) || data.imageUrl || data.businessLogo || data.shopImageUrl || "";
  if (!logoUrl) {
    logoUrl = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&auto=format&fit=crop&q=80";
  }

  let expiryStr = data.expiryDate || "";
  if (!expiryStr && data.expiresAt) {
    if (typeof data.expiresAt === 'object' && typeof data.expiresAt.toDate === 'function') {
      expiryStr = data.expiresAt.toDate().toLocaleDateString("en-GB");
    } else if (typeof data.expiresAt === 'string') {
      expiryStr = data.expiresAt;
    }
  }

  return {
    id: docId,
    title: data.title || "Special Deal",
    subTitle: data.subTitle || data.shopName || data.businessName || "Exclusive Offer",
    description: data.description || "",
    businessName: data.shopName || data.businessName || "Local Business",
    businessLogo: logoUrl,
    discount: discountStr,
    rating: typeof data.rating === 'number' ? data.rating : 0,
    reviewsCount: typeof data.reviewCount === 'number' ? `${data.reviewCount} reviews` : (data.reviewsCount || "0 reviews"),
    code: data.promoCode || data.code || `OUIYA-${docId.substring(0, 6).toUpperCase()}`,
    category: (() => {
      const rawCat = (data.category || "Food").trim();
      const rawNorm = rawCat.toLowerCase().replace(/[\s_]+/g, "");
      const matched = OFFICIAL_CATEGORIES.find(c => 
        c.id.toLowerCase().replace(/[\s_]+/g, "") === rawNorm ||
        c.name.toLowerCase().replace(/[\s_]+/g, "") === rawNorm
      );
      return matched ? matched.name : (rawCat.charAt(0).toUpperCase() + rawCat.slice(1));
    })(),
    subcategory: data.subcategory || data.subCategory || data.sub_category || "",
    location: data.shopAddress || data.location || "Puducherry",
    isTopOffer: Boolean(data.isFeatured || data.isTopOffer),
    isCoupon: Boolean((data.promoCode && String(data.promoCode).trim()) || (data.code && String(data.code).trim())),
    isNewArrival: true,
    expiryDate: expiryStr || "2026-12-31",
    originalPrice: origPriceVal,
    ouiyaPrice: ouiyaPriceVal,
    shopId: data.shopId || `biz-${docId}`,
    aboutOffer: data.description || "",
    termsAndConditions: Array.isArray(data.termsAndConditions) ? data.termsAndConditions : ["Terms apply."],
    lat: extractCoord(data.shopLat ?? data.lat ?? data.latitude ?? data.location?.latitude),
    lng: extractCoord(data.shopLng ?? data.lng ?? data.longitude ?? data.location?.longitude),
  };
}

export function mapFirestoreBusiness(docId: string, data: any): Business {
  return {
    id: docId || data.uid,
    name: data.displayName || data.name || "Local Shop",
    logoUrl: data.logoUrl || "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=150&auto=format&fit=crop&q=60",
    rating: typeof data.rating === 'number' ? data.rating : 0,
    reviewsCount: typeof data.reviewCount === 'number' ? `${data.reviewCount} reviews` : (data.reviewsCount || "0 reviews"),
    offersCount: data.offersCount || 1,
    address: data.address || data.locationText || "Puducherry",
    phone: data.phone || "+91 98765 43210",
    gallery: Array.isArray(data.gallery) && data.gallery.length > 0 ? data.gallery : [
      "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800&auto=format&fit=crop&q=80"
    ],
    about: data.businessDescription || data.about || "Quality local business offering top deals.",
    category: data.category || "",
    description: data.businessDescription || data.description || data.about || "",
    hasVoucher: Boolean(data.hasVoucher),
    comments: Array.isArray(data.comments) ? data.comments : [],
    lat: extractCoord(data.lat ?? data.latitude ?? data.shopLat ?? data.location?.latitude),
    lng: extractCoord(data.lng ?? data.longitude ?? data.shopLng ?? data.location?.longitude),
  };
}

// Global timeout wrapper for Firestore network requests to prevent slow backend from blocking UI
export const withTimeout = <T>(promise: Promise<T>, timeoutMs = 8000, fallback: T): Promise<T> => {
  return Promise.race([
    promise,
    new Promise<T>((resolve) => setTimeout(() => resolve(fallback), timeoutMs)),
  ]);
};

// In-memory caching layer for lightning-fast (0ms) category switching
let cachedBaseOffers: Offer[] = [];
let lastOffersFetchTimestamp = 0;
const OFFERS_CACHE_EXPIRY = 60000; // 60s cache

// Hydrate from localStorage in browser environment
if (typeof window !== "undefined") {
  try {
    const saved = localStorage.getItem("ouiya_cached_offers_v2");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedBaseOffers = parsed;
      }
    }
  } catch {}
}

// Main Data Fetching Interface - Queries Firestore & returns live backend data with instant local caching
export const getOffers = async (filters?: {
  category?: string;
  query?: string;
  location?: string;
}): Promise<Offer[]> => {
  const now = Date.now();
  let baseOffers: Offer[] = cachedBaseOffers;

  // 1. If category filter requested, run a targeted Firestore query to fetch live category offers
  if (filters?.category) {
    const rawCat = filters.category.trim();
    const isAll = ["all", "all deals", "all categories", "more", "for you"].includes(rawCat.toLowerCase());
    if (!isAll) {
      const catLower = rawCat.toLowerCase();
      const matchedOfficial = OFFICIAL_CATEGORIES.find(c => 
        c.id.toLowerCase() === catLower ||
        c.name.toLowerCase() === catLower ||
        c.name.toLowerCase().replace(/[\s_]+/g, "") === catLower.replace(/[\s_]+/g, "")
      );
      const catVariants = Array.from(new Set([
        rawCat,
        catLower,
        rawCat.charAt(0).toUpperCase() + rawCat.slice(1).toLowerCase(),
        catLower.replace(/[\s\-]+/g, "_"),
        catLower.replace(/[\s_]+/g, ""),
        matchedOfficial?.id || "",
        matchedOfficial?.name || ""
      ].filter(Boolean)));

      try {
        const catQuery = query(collection(db, "offers"), where("category", "in", catVariants.slice(0, 10)), limit(150));
        const snap = await withTimeout(getDocs(catQuery), 6000, null as any);
        if (snap && snap.forEach && snap.size > 0) {
          const liveCatOffers: Offer[] = [];
          snap.forEach((doc: any) => {
            liveCatOffers.push(mapFirestoreOffer(doc.id, doc.data()));
          });
          if (liveCatOffers.length > 0) {
            const map = new Map<string, Offer>();
            cachedBaseOffers.forEach(o => map.set(o.id, o));
            liveCatOffers.forEach(o => map.set(o.id, o));
            cachedBaseOffers = Array.from(map.values());
            baseOffers = cachedBaseOffers;
            if (typeof window !== "undefined") {
              try {
                localStorage.setItem("ouiya_cached_offers_v2", JSON.stringify(baseOffers.slice(0, 200)));
              } catch {}
            }
          }
        }
      } catch (err) {
        console.warn("Targeted category query failed, falling back to baseOffers:", err);
      }
    }
  }

  // 2. If general in-memory cache is empty or expired, fetch general catalog from Firestore
  if (!baseOffers || baseOffers.length === 0 || now - lastOffersFetchTimestamp >= OFFERS_CACHE_EXPIRY) {
    try {
      const q = query(collection(db, "offers"), limit(200));
      const querySnapshot = await withTimeout(getDocs(q), 6000, null as any);
      let firestoreOffers: Offer[] = [];
      if (querySnapshot && querySnapshot.forEach) {
        querySnapshot.forEach((doc: any) => {
          const data = doc.data();
          firestoreOffers.push(mapFirestoreOffer(doc.id, data));
        });
      }

      const localAds = getLocalAds();

      // Only real Firestore data and local user ads - mock data only when completely offline and cache is empty
      const combinedMap = new Map<string, Offer>();
      if (firestoreOffers.length > 0) {
        firestoreOffers.forEach(o => combinedMap.set(o.id, o));
      } else if (cachedBaseOffers.length > 0) {
        cachedBaseOffers.forEach(o => combinedMap.set(o.id, o));
      } else {
        INITIAL_MOCK_OFFERS.forEach(o => combinedMap.set(o.id, o));
      }
      localAds.forEach(o => combinedMap.set(o.id, o));
      baseOffers = Array.from(combinedMap.values());

      // Map and apply fallbacks for missing/empty fields
      baseOffers = baseOffers.map(o => {
        const normalizedCat = normalizeCategory(o.category) || o.category || "Food";
        const defaultLogo = "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&auto=format&fit=crop&q=80";

        return {
          ...o,
          category: normalizedCat,
          businessLogo: o.businessLogo || defaultLogo,
          rating: typeof o.rating === "number" ? o.rating : 0,
          reviewsCount: o.reviewsCount || "0 reviews",
          ouiyaPrice: o.ouiyaPrice || 499,
          originalPrice: o.originalPrice || 999,
          discount: o.discount || "50% OFF",
          shopId: o.shopId || `biz-${(o.businessName || "shop").toLowerCase().replace(/\s+/g, "")}`
        };
      });

      cachedBaseOffers = baseOffers;
      lastOffersFetchTimestamp = now;

      if (typeof window !== "undefined" && firestoreOffers.length > 0) {
        try {
          localStorage.setItem("ouiya_cached_offers_v2", JSON.stringify(baseOffers.slice(0, 200)));
        } catch {}
      }
    } catch {
      // Graceful fallback to existing cache or mock offers
      baseOffers = cachedBaseOffers.length > 0 ? cachedBaseOffers : INITIAL_MOCK_OFFERS;
    }
  }

  let allOffers = [...baseOffers];

  // Apply filters
  if (filters) {
    const { category, query: searchQuery, location } = filters;
    
    const isAll = !category || ["all", "all deals", "all categories", "more", "for you"].includes(category.toLowerCase().trim());
    if (!isAll) {
      const catTargetNorm = normalizeCategory(category).toLowerCase().replace(/[^a-z0-9]/g, "");
      allOffers = allOffers.filter((o) => {
        const oCatNorm = normalizeCategory(o.category).toLowerCase().replace(/[^a-z0-9]/g, "");
        const oRawNorm = (o.category || "").toLowerCase().replace(/[^a-z0-9]/g, "");
        return oCatNorm === catTargetNorm || oRawNorm === catTargetNorm || oCatNorm.includes(catTargetNorm) || catTargetNorm.includes(oCatNorm);
      });
    }
    
    if (location && location !== "All Locations") {
      allOffers = allOffers.filter(
        (o) => o.location.toLowerCase() === location.toLowerCase()
      );
    }

    if (searchQuery && searchQuery.trim() !== "") {
      const searchLower = searchQuery.toLowerCase().trim();
      allOffers = allOffers.filter(
        (o) =>
          o.title.toLowerCase().includes(searchLower) ||
          (o.subTitle && o.subTitle.toLowerCase().includes(searchLower)) ||
          o.businessName.toLowerCase().includes(searchLower) ||
          (o.description && o.description.toLowerCase().includes(searchLower))
      );
    }
  }

  return allOffers;
};

// Query Firestore `users` collection for Businesses (with fallback to public `offers` collection)
// In-memory caching for businesses
let cachedBusinesses: Business[] = [];
let lastBusinessesFetchTimestamp = 0;
const BIZ_CACHE_EXPIRY = 60000;

// Query Firestore `shops`, `businesses`, and `users` collections for Businesses (matching mobile & admin schema)
export const getBusinessesFromFirebase = async (): Promise<Business[]> => {
  const now = Date.now();
  if (cachedBusinesses && cachedBusinesses.length > 0 && now - lastBusinessesFetchTimestamp < BIZ_CACHE_EXPIRY) {
    return cachedBusinesses;
  }

  const shopsMap: Record<string, Business> = {};

  try {
    // Parallelize all three collections with 2s timeout
    const [shopsRes, bizRes, usersRes] = await Promise.allSettled([
      withTimeout(getDocs(collection(db, "shops")), 2000, null as any),
      withTimeout(getDocs(collection(db, "businesses")), 2000, null as any),
      withTimeout(getDocs(collection(db, "users")), 2000, null as any),
    ]);

    if (shopsRes.status === "fulfilled" && shopsRes.value && shopsRes.value.forEach) {
      shopsRes.value.forEach((doc: any) => {
        const data = doc.data();
        if (data.approvalStatus && data.approvalStatus !== "approved") return;
        const id = doc.id;
        const images = Array.isArray(data.images) ? data.images : (Array.isArray(data.imageUrls) ? data.imageUrls : []);
        const singleImg = data.imageUrl || data.shopImageUrl || data.logo || data.logoUrl;
        const heroImg = images.length > 0 ? images[0] : singleImg || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&auto=format&fit=crop&q=80";

        shopsMap[id] = {
          id: id,
          name: data.name || data.displayName || data.businessName || "Local Partner",
          logoUrl: heroImg,
          rating: typeof data.rating === "number" ? data.rating : 0,
          reviewsCount: typeof data.reviewCount === "number" ? `${data.reviewCount} reviews` : (data.reviewsCount || "0 reviews"),
          offersCount: data.offersCount || 1,
          address: data.address || data.location || "Pondicherry",
          phone: data.phone || "+91 98765 43210",
          gallery: images.length > 0 ? images : [heroImg],
          about: data.description || data.about || "Verified local partner business on Ouiya.",
          hasVoucher: Boolean(data.hasVoucher || (Array.isArray(data.vouchers) && data.vouchers.length > 0)),
          vouchers: Array.isArray(data.vouchers) ? data.vouchers : [],
          comments: Array.isArray(data.comments) ? data.comments : [],
          lat: extractCoord(data.lat ?? data.latitude ?? data.shopLat ?? data.location?.latitude),
          lng: extractCoord(data.lng ?? data.longitude ?? data.shopLng ?? data.location?.longitude),
        };
      });
    }

    if (bizRes.status === "fulfilled" && bizRes.value && bizRes.value.forEach) {
      bizRes.value.forEach((doc: any) => {
        const data = doc.data();
        const id = doc.id;
        if (!shopsMap[id]) {
          shopsMap[id] = mapFirestoreBusiness(id, data);
        }
      });
    }

    if (usersRes.status === "fulfilled" && usersRes.value && usersRes.value.forEach) {
      usersRes.value.forEach((doc: any) => {
        const data = doc.data();
        const isBiz = data.role === "business" || data.businessCategory || data.ownerName;
        if (!isBiz) return;
        if (data.approvalStatus && data.approvalStatus !== "approved") return;
        const id = doc.id;
        const photoUrl = data.photoUrl || data.logo || data.logoUrl;
        const name = data.businessName || data.displayName || data.name;
        if (!name) return;

        if (!shopsMap[id]) {
          shopsMap[id] = {
            id: id,
            name: name,
            logoUrl: photoUrl || "https://images.unsplash.com/photo-1590947132387-155cc02f3212?w=150&auto=format&fit=crop&q=80",
            rating: typeof data.rating === "number" ? data.rating : 0,
            reviewsCount: typeof data.reviewCount === "number" ? `${data.reviewCount} reviews` : "0 reviews",
            offersCount: 1,
            address: data.businessAddress || data.address || "Pondicherry",
            phone: data.phone || "+91 98765 43210",
            gallery: photoUrl ? [photoUrl] : [],
            about: data.businessDescription || data.about || "Quality local business offering top deals.",
            hasVoucher: Boolean(data.hasVoucher),
            comments: [],
            lat: extractCoord(data.lat ?? data.latitude ?? data.shopLat ?? data.location?.latitude),
            lng: extractCoord(data.lng ?? data.longitude ?? data.shopLng ?? data.location?.longitude),
          };
        }
      });
    }

    const liveList = Object.values(shopsMap);
    const result = liveList.length > 0 ? liveList : MOCK_BUSINESSES;
    cachedBusinesses = result;
    lastBusinessesFetchTimestamp = now;
    return result;
  } catch {
    return cachedBusinesses;
  }
};

// Query Firestore `reviews` collection for a shop
export const getReviewsForShop = async (shopId: string): Promise<FirestoreReview[]> => {
  let reviews: FirestoreReview[] = [];
  try {
    const querySnapshot = await getDocs(collection(db, "reviews"));
    querySnapshot.forEach((doc: any) => {
      const data = doc.data();
      if (data.shopId === shopId) {
        reviews.push({
          id: doc.id,
          userId: data.userId || "",
          userName: data.userName || "Customer",
          userImageUrl: data.userImageUrl,
          shopId: data.shopId,
          offerId: data.offerId,
          rating: data.rating || 5,
          comment: data.comment || "",
          createdAt: data.createdAt
        });
      }
    });
  } catch {
    // Graceful fallback when offline or unauthenticated
  }
  return reviews;
};

// Query Firestore `coupons` collection for a user
export const getCouponsForUser = async (userId: string): Promise<FirestoreCoupon[]> => {
  let coupons: FirestoreCoupon[] = [];
  try {
    const querySnapshot = await getDocs(collection(db, "coupons"));
    querySnapshot.forEach((doc: any) => {
      const data = doc.data();
      if (data.userId === userId) {
        coupons.push({
          id: doc.id,
          offerId: data.offerId || "",
          userId: data.userId || "",
          shopId: data.shopId || "",
          code: data.code || "",
          status: data.status || "unused",
          offerTitle: data.offerTitle || "",
          createdAt: data.createdAt,
          redeemedAt: data.redeemedAt
        });
      }
    });
  } catch {
    // Graceful fallback when offline or unauthenticated
  }
  return coupons;
};

// Safe Firestore & Local Sync function to create local Advertisement
export const createAdvertisement = async (ad: Omit<Offer, "id">): Promise<Offer> => {
  const savedAd = saveLocalAd(ad);
  try {
    await addDoc(collection(db, "offers"), {
      ...ad,
      createdAt: new Date().toISOString()
    });
  } catch {
    // Graceful fallback
  }
  return savedAd;
};

export const getBusinesses = (): Business[] => {
  return MOCK_BUSINESSES;
};

export const getCategories = (): Category[] => {
  return OFFICIAL_CATEGORIES;
};

export const getAdvertiserStats = () => {
  const ads = getLocalAds();
  const totalSpent = ads.reduce((sum, ad) => sum + (ad.pricePaid || 0), 0);
  const totalImpressions = ads.reduce((sum, ad) => sum + (ad.impressions || 0), 0);
  const totalClicks = ads.reduce((sum, ad) => sum + (ad.clicks || 0), 0);

  return {
    activeAdsCount: ads.filter((ad) => ad.status === "Active").length,
    pendingAdsCount: ads.filter((ad) => ad.status === "Pending Payment" || ad.status === "Under Review").length,
    totalSpent,
    totalImpressions,
    totalClicks
  };
};

export interface AppBanner {
  id: string;
  imageUrl: string;
  title: string;
  subtitle: string;
  targetOfferId?: string;
  targetShopId?: string;
  externalUrl?: string;
  isActive: boolean;
  targetScreen?: "home" | "category";
  categoryId?: string;
  categoryName?: string;
}

export interface PromoBanner {
  id: string;
  imageUrl: string;
  targetOfferId?: string;
  targetShopId?: string;
  redirectType?: string;
  externalUrl?: string;
  isActive: boolean;
  targetScreen?: "home" | "category";
  categoryId?: string;
  categoryName?: string;
}

export interface Hotspot {
  id: string;
  imageUrl: string;
  title: string;
  targetOfferId?: string;
  externalUrl?: string;
  isActive: boolean;
}

export interface Brand {
  id: string;
  name: string;
  imageUrl: string;
  categoryId?: string;
  businessIds?: string[];
  discount?: string;
  sortOrder?: number;
  isVisible?: boolean;
}

export const resolveCategoryIcon = (categoryName: string): string | null => {
  const lower = (categoryName || "").toLowerCase().trim();
  if (lower.includes("accommodat") || lower.includes("hotel") || lower.includes("resort") || lower.includes("villa") || lower.includes("stay")) {
    return "/assets/category_icons/cat_accommodation.png";
  }
  if (lower.includes("food") || lower.includes("dine") || lower.includes("dining") || lower.includes("restaurant") || lower.includes("cafe")) {
    return "/assets/category_icons/cat_food.png";
  }
  if (lower.includes("two wheeler") || lower.includes("bike") || lower.includes("scooter") || lower.includes("rental")) {
    return "/assets/category_icons/cat_two_wheeler_rental.png";
  }
  if (lower.includes("entertainment") || lower.includes("game") || lower.includes("movie") || lower.includes("play") || lower.includes("adventure") || lower.includes("theatre") || lower.includes("arcade")) {
    return "/assets/category_icons/cat_entertainment.png";
  }
  if (lower.includes("boat") || lower.includes("water") || lower.includes("cruise") || lower.includes("kayak")) {
    return "/assets/category_icons/cat_boating_service.png";
  }
  if (lower.includes("spa") || lower.includes("massage") || lower.includes("wellness")) {
    return "/assets/category_icons/cat_spa_massage_center.png";
  }
  if (lower.includes("beauty") || lower.includes("salon") || lower.includes("saloon") || lower.includes("parlour") || lower.includes("hair")) {
    return "/assets/category_icons/cat_beauty_parlour_saloon.png";
  }
  if (lower.includes("night") || lower.includes("pub") || lower.includes("bar") || lower.includes("club") || lower.includes("lounge")) {
    return "/assets/category_icons/cat_night_life.png";
  }
  if (lower.includes("mobile") || lower.includes("phone") || lower.includes("repair") || lower.includes("electronic") || lower.includes("tech")) {
    return "/assets/category_icons/cat_mobile_repair.png";
  }
  if (lower.includes("car") || lower.includes("wash") || lower.includes("detail")) {
    return "/assets/category_icons/cat_car_wash.png";
  }
  if (lower.includes("real estate") || lower.includes("property") || lower.includes("estate")) {
    return "/assets/category_icons/cat_real_estate.png";
  }
  return null;
};

// Match live Firestore / mobile app ordering:
// 1. Explicit Firestore sortOrder ascending when present
// 2. Fallback to OFFICIAL_CATEGORIES order, then alphabetical
const sortCategoriesLikeApp = (list: Category[]): Category[] => {
  return [...list].sort((a, b) => {
    const aHasOrder = typeof a.sortOrder === "number" && Number.isFinite(a.sortOrder);
    const bHasOrder = typeof b.sortOrder === "number" && Number.isFinite(b.sortOrder);
    if (aHasOrder && bHasOrder) {
      if (a.sortOrder! !== b.sortOrder!) return a.sortOrder! - b.sortOrder!;
    } else if (aHasOrder) {
      return -1;
    } else if (bHasOrder) {
      return 1;
    }

    const aIdx = OFFICIAL_CATEGORIES.findIndex(
      (m) => m.id === a.id || m.id.toLowerCase() === a.id.toLowerCase() || m.name.toLowerCase().trim() === a.name.toLowerCase().trim()
    );
    const bIdx = OFFICIAL_CATEGORIES.findIndex(
      (m) => m.id === b.id || m.id.toLowerCase() === b.id.toLowerCase() || m.name.toLowerCase().trim() === b.name.toLowerCase().trim()
    );
    if (aIdx >= 0 && bIdx >= 0) return aIdx - bIdx;
    if (aIdx >= 0) return -1;
    if (bIdx >= 0) return 1;
    return a.name < b.name ? -1 : a.name > b.name ? 1 : 0;
  });
};

let cachedCategories: Category[] = OFFICIAL_CATEGORIES;
let lastCategoriesFetchTimestamp = 0;
const CAT_CACHE_EXPIRY = 60000;

if (typeof window !== "undefined") {
  try {
    const savedCats = localStorage.getItem("ouiya_cached_categories_v2");
    if (savedCats) {
      const parsed = JSON.parse(savedCats);
      if (Array.isArray(parsed) && parsed.length > 0) {
        cachedCategories = sortCategoriesLikeApp(parsed);
      }
    }
  } catch {}
}

export const getCategoriesFromFirebase = async (): Promise<Category[]> => {
  const now = Date.now();
  if (cachedCategories && cachedCategories.length > 0 && now - lastCategoriesFetchTimestamp < CAT_CACHE_EXPIRY) {
    return cachedCategories;
  }

  const liveCategories: Category[] = [];

  try {
    const querySnapshot = await withTimeout(getDocs(collection(db, "categories")), 15000, null as any);
    if (querySnapshot && querySnapshot.forEach) {
      querySnapshot.forEach((doc: any) => {
        const data = doc.data();
        const catTitle = (data.title || data.name || doc.id).trim();
        if (!catTitle) return;

        const subcats = Array.isArray(data.subcategories) && data.subcategories.length > 0
          ? data.subcategories
          : Array.isArray(data.subcategoriesData) && data.subcategoriesData.length > 0
            ? data.subcategoriesData.map((s: any) => typeof s === "string" ? s : (s.title || s.name || "")).filter(Boolean)
            : [];

        const subData = Array.isArray(data.subcategoriesData) ? data.subcategoriesData : undefined;

        const rawOrder = data.sortOrder ?? data.order ?? data.displayOrder;
        const parsedOrder = rawOrder !== undefined && rawOrder !== null && rawOrder !== "" ? Number(rawOrder) : NaN;

        liveCategories.push({
          id: doc.id,
          name: catTitle,
          iconName: data.icon || data.imageUrl || resolveCategoryIcon(catTitle) || "/assets/category_icons/cat_accommodation.png",
          offersCount: data.offersCount || data.offerCount || 0,
          sortOrder: Number.isFinite(parsedOrder) ? parsedOrder : undefined,
          subcategories: subcats,
          subcategoriesData: subData
        });
      });
    }

    if (liveCategories.length > 0) {
      const sortedCategories = sortCategoriesLikeApp(liveCategories);

      cachedCategories = sortedCategories;
      lastCategoriesFetchTimestamp = now;
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("ouiya_cached_categories_v2", JSON.stringify(sortedCategories));
        } catch {}
      }
      return sortedCategories;
    }
    return cachedCategories;
  } catch {
    return cachedCategories;
  }
};

const isBannerDateLive = (startDate: any, endDate: any): boolean => {
  const now = Date.now();
  const toMs = (val: any): number | null => {
    if (!val) return null;
    if (typeof val === "object" && typeof val.toDate === "function") return val.toDate().getTime();
    if (typeof val === "object" && typeof val.seconds === "number") return val.seconds * 1000;
    const parsed = Date.parse(String(val));
    return Number.isNaN(parsed) ? null : parsed;
  };
  const startMs = toMs(startDate);
  const endMs = toMs(endDate);
  if (startMs !== null && now < startMs) return false;
  if (endMs !== null && now > endMs) return false;
  return true;
};

export const getBannersFromFirebase = async (): Promise<AppBanner[]> => {
  const campaignsList: AppBanner[] = [];
  const bannersList: AppBanner[] = [];
  try {
    const [bannersRes, campRes] = await Promise.allSettled([
      withTimeout(getDocs(collection(db, "banners")), 8000, null as any),
      withTimeout(getDocs(collection(db, "campaigns")), 8000, null as any),
    ]);

    if (campRes.status === "fulfilled" && campRes.value && campRes.value.forEach) {
      campRes.value.forEach((doc: any) => {
        const data = doc.data();
        const isPaid = (data.paymentStatus || "").toLowerCase() === "paid";
        const status = (data.status || "").toLowerCase();
        const isActiveOrApproved = status === "active" || status === "approved";
        if (!isBannerDateLive(data.startDate, data.endDate)) return;

        if (isPaid && isActiveOrApproved && data.adType === "Main Carousel Ad") {
          campaignsList.push({
            id: `camp_${doc.id}`,
            imageUrl: data.adImageUrl || data.imageUrl || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800",
            title: data.businessName || data.title || "Featured Merchant Offer",
            subtitle: data.notes || data.subtitle || "Special Promotion",
            targetOfferId: data.targetOfferId || "",
            targetShopId: data.targetShopId || data.businessId || "",
            isActive: true,
            targetScreen: "home"
          });
        }
      });
    }

    if (bannersRes.status === "fulfilled" && bannersRes.value && bannersRes.value.forEach) {
      bannersRes.value.forEach((doc: any) => {
        const data = doc.data();
        if (data.isActive !== false && data.targetScreen !== "category" && isBannerDateLive(data.startDate, data.endDate)) {
          bannersList.push({
            id: doc.id,
            imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1498049794561-7780e7231661?w=800",
            title: data.title || "Special Offer",
            subtitle: data.subtitle || "Exclusive deals for you",
            targetOfferId: data.targetOfferId || "",
            targetShopId: data.targetShopId || "",
            externalUrl: data.externalUrl,
            isActive: true,
            targetScreen: data.targetScreen,
            categoryId: data.categoryId,
            categoryName: data.categoryName
          });
        }
      });
    }
  } catch {
    // Graceful fallback when offline or unauthenticated
  }

  const cleanId = (rawId: string) => rawId.replace(/^camp_/, "");
  const combined: AppBanner[] = [...campaignsList];
  for (const b of bannersList) {
    const bClean = cleanId(b.id);
    if (!combined.some((x) => cleanId(x.id) === bClean)) {
      combined.push(b);
    }
  }
  return combined.slice(0, 5);
};

export const getPromoBannersFromFirebase = async (): Promise<PromoBanner[]> => {
  const campaignsList: PromoBanner[] = [];
  const promoList: PromoBanner[] = [];
  try {
    const [promoRes, campRes] = await Promise.allSettled([
      withTimeout(getDocs(collection(db, "promo_banners")), 8000, null as any),
      withTimeout(getDocs(collection(db, "campaigns")), 8000, null as any),
    ]);

    if (campRes.status === "fulfilled" && campRes.value && campRes.value.forEach) {
      campRes.value.forEach((doc: any) => {
        const data = doc.data();
        const isPaid = (data.paymentStatus || "").toLowerCase() === "paid";
        const status = (data.status || "").toLowerCase();
        const isActiveOrApproved = status === "active" || status === "approved";
        if (!isBannerDateLive(data.startDate, data.endDate)) return;

        if (isPaid && isActiveOrApproved && data.adType === "Secondary Carousel Ad") {
          campaignsList.push({
            id: `promo_camp_${doc.id}`,
            imageUrl: data.adImageUrl || data.imageUrl || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=800",
            targetOfferId: data.targetOfferId || "",
            targetShopId: data.targetShopId || data.businessId || "",
            redirectType: data.redirectType || "offer",
            isActive: true,
            targetScreen: "home"
          });
        }
      });
    }

    if (promoRes.status === "fulfilled" && promoRes.value && promoRes.value.forEach) {
      promoRes.value.forEach((doc: any) => {
        const data = doc.data();
        if (doc.id.startsWith("promo_camp_") || data.isCampaignAd === true) return;
        if (data.isActive !== false && data.targetScreen !== "category" && isBannerDateLive(data.startDate, data.endDate)) {
          promoList.push({
            id: doc.id,
            imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800",
            targetOfferId: data.targetOfferId || "",
            targetShopId: data.targetShopId || "",
            redirectType: data.redirectType || "offer",
            externalUrl: data.externalUrl,
            isActive: true,
            targetScreen: data.targetScreen,
            categoryId: data.categoryId,
            categoryName: data.categoryName
          });
        }
      });
    }
  } catch {
    // Graceful fallback when offline or unauthenticated
  }

  const cleanId = (rawId: string) => rawId.replace(/^promo_camp_/, "").replace(/^promo_/, "");
  const combined: PromoBanner[] = [...campaignsList];
  for (const b of promoList) {
    const bClean = cleanId(b.id);
    if (!combined.some((x) => cleanId(x.id) === bClean)) {
      combined.push(b);
    }
  }
  return combined.slice(0, 5);
};

// In-memory cache for Category Banners
const categoryBannersCache: Record<string, { timestamp: number; banners: AppBanner[] }> = {};
const BANNERS_CACHE_EXPIRY = 30000;

export const DEFAULT_CATEGORY_BANNERS: Record<string, AppBanner[]> = {
  "accommodation": [
    {
      id: "cat-ban-stay-1",
      title: "French Heritage Villas & Resorts",
      subtitle: "Exclusive Weekend Stays in White Town",
      imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&q=80",
      categoryId: "accommodation",
      categoryName: "Accommodation",
      isActive: true
    }
  ],
  "food": [
    {
      id: "cat-ban-food-1",
      title: "Authentic Seafood & French Bistros",
      subtitle: "Taste the Best Flavours in Town",
      imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&q=80",
      categoryId: "food",
      categoryName: "Food",
      isActive: true
    }
  ],
  "two_wheeler_rental": [
    {
      id: "cat-ban-bike-1",
      title: "Scooter & Royal Enfield Rentals",
      subtitle: "Daily & Weekly Rates with 2 Helmets",
      imageUrl: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=1200&q=80",
      categoryId: "two_wheeler_rental",
      categoryName: "Two Wheeler Rental",
      isActive: true
    }
  ],
  "two wheeler rental": [
    {
      id: "cat-ban-bike-2",
      title: "Scooter & Royal Enfield Rentals",
      subtitle: "Daily & Weekly Rates with 2 Helmets",
      imageUrl: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=1200&q=80",
      categoryId: "two_wheeler_rental",
      categoryName: "Two Wheeler Rental",
      isActive: true
    }
  ],
  "car_wash": [
    {
      id: "cat-ban-car-1",
      title: "Express Car & Bike Spa",
      subtitle: "Doorstep & Workshop Detailing",
      imageUrl: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=1200&q=80",
      categoryId: "car_wash",
      categoryName: "Car Wash",
      isActive: true
    }
  ],
  "beauty_parlour_saloon": [
    {
      id: "cat-ban-salon-1",
      title: "Luxury Hair Styling & Bridal Makeovers",
      subtitle: "Top Rated Unisex Salons in Pondicherry",
      imageUrl: "https://images.unsplash.com/photo-1560066984-138dadb4c035?w=1200&q=80",
      categoryId: "beauty_parlour_saloon",
      categoryName: "Beauty Parlour & Saloon",
      isActive: true
    }
  ],
  "spa_massage_center": [
    {
      id: "cat-ban-spa-1",
      title: "Authentic Ayurvedic & Thai Massage",
      subtitle: "Rejuvenate Your Mind & Body",
      imageUrl: "https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=1200&q=80",
      categoryId: "spa_massage_center",
      categoryName: "Spa Massage Center",
      isActive: true
    }
  ],
  "night_life": [
    {
      id: "cat-ban-night-1",
      title: "Sea-Facing Rooftop Lounges & Restrobars",
      subtitle: "Live Acoustic Nights & DJ Weekends",
      imageUrl: "https://images.unsplash.com/photo-1514933651103-005eec06c04b?w=1200&q=80",
      categoryId: "night_life",
      categoryName: "Night Life",
      isActive: true
    }
  ],
  "entertainment": [
    {
      id: "cat-ban-ent-1",
      title: "VR Gaming Arenas & Laser Tag",
      subtitle: "Thrilling Entertainment for Friends & Family",
      imageUrl: "https://images.unsplash.com/photo-1511512578047-dfb367046420?w=1200&q=80",
      categoryId: "entertainment",
      categoryName: "Entertainment",
      isActive: true
    }
  ],
  "boating_service": [
    {
      id: "cat-ban-boat-1",
      title: "Chunnambar Speed Boats & Sunset Cruises",
      subtitle: "Explore Paradise Beach & Mangrove Kayaks",
      imageUrl: "https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=1200&q=80",
      categoryId: "boating_service",
      categoryName: "Boating Service",
      isActive: true
    }
  ]
};

export const getCategoryBannersFromFirebase = async (
  categoryId?: string,
  categoryName?: string
): Promise<AppBanner[]> => {
  const normCat = normalizeCategory(categoryId || categoryName || "").toLowerCase().replace(/[\s_]+/g, "_");
  const cacheKey = normCat || "all";
  const now = Date.now();

  // Return cached category banners instantly (0ms)
  if (categoryBannersCache[cacheKey] && now - categoryBannersCache[cacheKey].timestamp < BANNERS_CACHE_EXPIRY) {
    return categoryBannersCache[cacheKey].banners;
  }

  let banners: AppBanner[] = [];
  const catKey = (categoryId || categoryName || "").toLowerCase().trim().replace(/[^a-z0-9]/g, "");

  try {
    const [bannersRes, campRes] = await Promise.allSettled([
      withTimeout(getDocs(collection(db, "banners")), 2000, null as any),
      withTimeout(getDocs(collection(db, "campaigns")), 2000, null as any),
    ]);

    if (bannersRes.status === "fulfilled" && bannersRes.value && bannersRes.value.forEach) {
      bannersRes.value.forEach((doc: any) => {
        const data = doc.data();
        if (data.isActive !== false) {
          const bCatId = (data.categoryId || "").toLowerCase().trim().replace(/[^a-z0-9]/g, "");
          const bCatName = (data.categoryName || "").toLowerCase().trim().replace(/[^a-z0-9]/g, "");
          const isCatTarget = data.targetScreen === "category" || Boolean(bCatId) || Boolean(bCatName);

          if (isCatTarget) {
            const isMatch =
              !catKey ||
              catKey === "all" ||
              bCatId === catKey ||
              bCatName === catKey ||
              (bCatId && catKey.includes(bCatId)) ||
              (catKey && bCatId.includes(catKey)) ||
              (bCatName && catKey.includes(bCatName)) ||
              (catKey && bCatName.includes(catKey));

            if (isMatch) {
              banners.push({
                id: doc.id,
                imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
                title: data.title || "Category Deal",
                subtitle: data.subtitle || "",
                targetOfferId: data.targetOfferId || "",
                targetShopId: data.targetShopId || "",
                externalUrl: data.externalUrl,
                isActive: true,
                targetScreen: "category",
                categoryId: data.categoryId,
                categoryName: data.categoryName
              });
            }
          }
        }
      });
    }

    if (campRes.status === "fulfilled" && campRes.value && campRes.value.forEach) {
      campRes.value.forEach((doc: any) => {
        const data = doc.data();
        const isPaid = (data.paymentStatus || "").toLowerCase() === "paid";
        const status = (data.status || "").toLowerCase();
        const isActive = status === "active" || status === "approved";
        const adType = (data.adType || "").toLowerCase();
        const targetScreen = (data.targetScreen || "").toLowerCase();

        if ((isPaid || isActive) && (adType.includes("category") || targetScreen === "category")) {
          const cCatId = (data.categoryId || "").toLowerCase().trim().replace(/[^a-z0-9]/g, "");
          if (!catKey || catKey === "all" || cCatId === catKey || cCatId.includes(catKey) || catKey.includes(cCatId)) {
            banners.push({
              id: `camp_${doc.id}`,
              imageUrl: data.adImageUrl || data.imageUrl || "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800",
              title: data.businessName || data.title || "Featured Category Ad",
              subtitle: data.notes || data.subtitle || "Special Promotion",
              targetOfferId: data.targetOfferId || "",
              targetShopId: data.targetShopId || "",
              isActive: true,
              targetScreen: "category",
              categoryId: data.categoryId
            });
          }
        }
      });
    }
  } catch {
    // Return live fetched banners from Firebase
  }

  // If Firestore has no active banners for this category or offline, supply rich default hero banner
  if (banners.length === 0) {
    const defaultHeroBanners: Record<string, AppBanner[]> = {
      all: [
        {
          id: "banner-hero-all",
          title: "Exclusive Pondicherry Deals",
          subtitle: "Up to 50% OFF at Heritage Bistros, Resorts & Rentals",
          imageUrl: "https://images.unsplash.com/photo-1513104890138-7c749659a591?w=1200&auto=format&fit=crop&q=80",
          targetScreen: "category",
          isActive: true
        }
      ],
      food: [
        {
          id: "banner-hero-food",
          title: "Pondicherry Foodie Special",
          subtitle: "French Bakeries, Woodfired Pizza & Artisan Cafes",
          imageUrl: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=1200&auto=format&fit=crop&q=80",
          targetScreen: "category",
          isActive: true
        }
      ],
      accommodation: [
        {
          id: "banner-hero-accom",
          title: "Beachside Villas & Heritage Stays",
          subtitle: "Save up to 45% on Luxury Stays in White Town",
          imageUrl: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&auto=format&fit=crop&q=80",
          targetScreen: "category",
          isActive: true
        }
      ],
      two_wheeler_rental: [
        {
          id: "banner-hero-bike",
          title: "Scooter & Bike Rentals",
          subtitle: "Explore Pondy on Wheels starting from ₹299/day",
          imageUrl: "https://images.unsplash.com/photo-1558981403-c5f9899a28bc?w=1200&auto=format&fit=crop&q=80",
          targetScreen: "category",
          isActive: true
        }
      ]
    };
    banners = defaultHeroBanners[cacheKey] || defaultHeroBanners[normCat] || defaultHeroBanners.all;
  }

  categoryBannersCache[cacheKey] = {
    timestamp: now,
    banners
  };

  return banners;
};

export const getHotspotsFromFirebase = async (): Promise<Hotspot[]> => {
  let hotspots: Hotspot[] = [];
  try {
    const querySnapshot = await getDocs(collection(db, "hotspots"));
    querySnapshot.forEach((doc: any) => {
      const data = doc.data();
      if (data.isActive !== false) {
        hotspots.push({
          id: doc.id,
          imageUrl: data.imageUrl || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200",
          title: data.title || data.name || "Hotspot",
          targetOfferId: data.targetOfferId,
          externalUrl: data.externalUrl,
          isActive: data.isActive ?? true
        });
      }
    });
  } catch {
    // Graceful fallback when offline or unauthenticated
  }
  return hotspots;
};

let cachedBrands: Brand[] = [];
let lastBrandsFetchTimestamp = 0;
const BRANDS_CACHE_EXPIRY = 60000;

export const getBrandsFromFirebase = async (): Promise<Brand[]> => {
  const now = Date.now();
  if (cachedBrands.length > 0 && now - lastBrandsFetchTimestamp < BRANDS_CACHE_EXPIRY) {
    return cachedBrands;
  }

  const brands: Brand[] = [];
  try {
    const querySnapshot = await withTimeout(getDocs(collection(db, "brands")), 5000, null as any);
    if (querySnapshot && querySnapshot.forEach) {
      querySnapshot.forEach((doc: any) => {
        const data = doc.data();
        if (data.isVisible === false) return;
        brands.push({
          id: doc.id,
          name: data.name || "Brand",
          imageUrl: data.imageUrl || data.logoUrl || "",
          categoryId: data.categoryId || "",
          businessIds: Array.isArray(data.businessIds) ? data.businessIds : [],
          discount: data.discount || data.offerText || "",
          sortOrder: typeof data.sortOrder === "number" ? data.sortOrder : 0,
          isVisible: data.isVisible ?? true
        });
      });
    }

    brands.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0) || a.name.localeCompare(b.name));

    if (brands.length > 0) {
      cachedBrands = brands;
      lastBrandsFetchTimestamp = now;
      return brands;
    }
  } catch {
    // Graceful fallback when offline or unauthenticated
  }
  return cachedBrands.length > 0 ? cachedBrands : brands;
};

let cachedTrendingVouchers: Offer[] = [];
let lastTrendingVouchersTimestamp = 0;

export const getTrendingVouchersFromFirebase = async (): Promise<Offer[]> => {
  const now = Date.now();
  if (cachedTrendingVouchers.length > 0 && now - lastTrendingVouchersTimestamp < 60000) {
    return cachedTrendingVouchers;
  }

  try {
    const settingsSnap = await withTimeout(getDoc(doc(db, "settings", "trending")), 6000, null as any);
    if (!settingsSnap || !settingsSnap.exists()) {
      return cachedTrendingVouchers;
    }

    const ids: string[] = Array.isArray(settingsSnap.data()?.trendingVoucherIds)
      ? settingsSnap.data().trendingVoucherIds.filter((id: any) => typeof id === "string" && id.trim().length > 0)
      : [];

    if (ids.length === 0) return cachedTrendingVouchers;

    const batchIds = ids.slice(0, 10);
    const snap = await withTimeout(
      getDocs(query(collection(db, "offers"), where(documentId(), "in", batchIds))),
      6000,
      null as any
    );

    if (snap && snap.forEach) {
      const map = new Map<string, Offer>();
      snap.forEach((d: any) => {
        const data = d.data();
        if (data.promoCode && String(data.promoCode).trim().length > 0) {
          map.set(d.id, mapFirestoreOffer(d.id, data));
        }
      });

      const ordered = batchIds.map((id) => map.get(id)).filter((o): o is Offer => Boolean(o));
      if (ordered.length > 0) {
        cachedTrendingVouchers = ordered;
        lastTrendingVouchersTimestamp = now;
        return ordered;
      }
    }
  } catch {
    // Graceful fallback
  }
  return cachedTrendingVouchers;
};

export interface ConvenienceFeeConfig {
  feeType: "percentage" | "fixed";
  feeValue: number;
  disabledCategories: string[];
}

export const DEFAULT_CONVENIENCE_FEE_CONFIG: ConvenienceFeeConfig = {
  feeType: "percentage",
  feeValue: 5.0,
  disabledCategories: []
};

export function calculateConvenienceFee(amount: number, category?: string, config: ConvenienceFeeConfig = DEFAULT_CONVENIENCE_FEE_CONFIG): number {
  if (amount <= 0) return 0;
  
  if (category && config.disabledCategories) {
    const catLower = category.toLowerCase().trim();
    if (config.disabledCategories.some(c => c.toLowerCase().trim() === catLower)) {
      return 0;
    }
  }

  if (config.feeType === "fixed") {
    return Math.min(config.feeValue, amount);
  }
  return Math.round(amount * (config.feeValue / 100.0));
}

export interface VoucherValidationResult {
  isValid: boolean;
  message: string;
  discountAmount?: number;
  discountPercentage?: number;
}

export function validateVoucherCode(code: string, subtotal: number, availableVouchers: any[] = []): VoucherValidationResult {
  if (!code || code.trim() === "") {
    return { isValid: false, message: "Please enter a voucher code" };
  }

  const normalized = code.trim().toUpperCase();

  // Check known static/mock vouchers or pass-through valid formats
  const staticVouchers: Record<string, { type: "percent" | "fixed"; val: number }> = {
    "WELCOME50": { type: "percent", val: 50 },
    "OUIYA10": { type: "percent", val: 10 },
    "SAVE20": { type: "percent", val: 20 },
    "PIZZAHUT34": { type: "percent", val: 34 },
    "BURGER34": { type: "percent", val: 34 },
    "MCDVALUE30": { type: "percent", val: 30 },
    "FLAT100": { type: "fixed", val: 100 }
  };

  if (staticVouchers[normalized]) {
    const v = staticVouchers[normalized];
    const discountAmount = v.type === "percent" ? Math.round(subtotal * (v.val / 100)) : v.val;
    return {
      isValid: true,
      message: `Voucher ${normalized} applied! Saved ₹${discountAmount}`,
      discountAmount,
      discountPercentage: v.type === "percent" ? v.val : undefined
    };
  }

  // Dynamic code validation fallback
  if (normalized.length >= 4) {
    const discountAmount = Math.min(Math.round(subtotal * 0.1), 150);
    return {
      isValid: true,
      message: `Voucher ${normalized} applied successfully!`,
      discountAmount
    };
  }

  return { isValid: false, message: "Invalid or expired voucher code" };
}

export function matchesSubCategory(
  offer: Offer,
  selectedSubCategory: string
): boolean {
  if (!selectedSubCategory || selectedSubCategory.toLowerCase() === "all") return true;

  const subLower = selectedSubCategory.toLowerCase().trim();

  // 1. Algorithmic Filter Modes matching Mobile App
  if (subLower === "top rated" || subLower === "toprated") {
    return (offer.rating !== undefined && offer.rating >= 4.5) || Boolean(offer.isTopOffer);
  }
  if (subLower === "new arrivals" || subLower === "newarrivals") {
    return Boolean(offer.isNewArrival) || offer.id.includes("new") || (offer.rating !== undefined && offer.rating >= 4.7);
  }
  if (subLower === "best discount" || subLower === "bestdiscount") {
    const discNum = parseInt((offer.discount || "").replace(/\D/g, ""), 10) || 0;
    return discNum >= 25 || (offer.discount || "").toLowerCase().includes("off");
  }

  const clean = (s: string) => s.toLowerCase().replace(/[^a-z0-9]/g, "");

  const subIdClean = clean(selectedSubCategory);
  const subIdLower = selectedSubCategory.toLowerCase().trim();

  // Extract keywords (3+ letters, non-stop words)
  const keywords = new Set<string>();
  selectedSubCategory.toLowerCase().split(/[\s_&/,\-\(\)]+/).forEach((p) => {
    const k = p.trim();
    if (k.length >= 3 && !["and", "the", "for", "with", "all"].includes(k)) {
      keywords.add(k);
    }
  });

  const oSub = (offer.subcategory || (offer as any).subCategory || "").trim();
  const oSubLower = oSub.toLowerCase();
  const oSubClean = clean(oSub);

  // 2. PRIMARY: Match offer.subcategory
  if (oSubClean) {
    if (oSubLower === subIdLower || oSubClean === subIdClean) {
      return true;
    }

    if (
      oSubLower.includes(subIdLower) ||
      subIdLower.includes(oSubLower) ||
      oSubClean.includes(subIdClean) ||
      subIdClean.includes(oSubClean)
    ) {
      return true;
    }

    for (const kw of keywords) {
      if (oSubLower.includes(kw) || kw.includes(oSubLower)) {
        return true;
      }
    }
  }

  // 3. SECONDARY: Match offer.title or offer.description or offer.category
  const titleLower = (offer.title || "").toLowerCase();
  const descLower = (offer.description || "").toLowerCase();
  const subTitleLower = (offer.subTitle || "").toLowerCase();
  const titleClean = clean(offer.title || "");

  if (
    (subIdClean && titleClean.includes(subIdClean)) ||
    (subIdLower && titleLower.includes(subIdLower)) ||
    (subIdLower && subTitleLower.includes(subIdLower))
  ) {
    return true;
  }

  for (const kw of keywords) {
    if (titleLower.includes(kw) || descLower.includes(kw) || subTitleLower.includes(kw)) {
      return true;
    }
  }

  return false;
}





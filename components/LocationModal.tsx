"use client";

import React, { useState, useEffect } from "react";
import { 
  MapPin, 
  Navigation, 
  X, 
  Check, 
  Search, 
  ShieldCheck, 
  Sparkles, 
  Compass, 
  ArrowRight,
  AlertCircle,
  Loader2
} from "lucide-react";

export interface LocationItem {
  name: string;
  area: string;
  lat: number;
  lng: number;
}

export const POPULAR_LOCATIONS: LocationItem[] = [
  { name: "White Town / Heritage Town", area: "French Quarter, Beach Rd", lat: 11.9341, lng: 79.8359 },
  { name: "Mission Street / MG Road", area: "Central Shopping District", lat: 11.9360, lng: 79.8290 },
  { name: "ECR / Lawspet", area: "North Pondicherry", lat: 11.9620, lng: 79.8200 },
  { name: "Auroville / Kottakuppam", area: "International City Area", lat: 11.9900, lng: 79.8050 },
  { name: "Subbiah Salai / Railway Station", area: "South Pondicherry", lat: 11.9280, lng: 79.8260 },
  { name: "Muthialpet", area: "East Coastal Zone", lat: 11.9540, lng: 79.8310 },
  { name: "Villianur", area: "West Heritage Zone", lat: 11.9150, lng: 79.7570 },
  { name: "JIPMER / Gorimedu", area: "North Academic Zone", lat: 11.9520, lng: 79.7990 },
  { name: "Outside Pondicherry", area: "Outside Union Territory bounds", lat: 13.0827, lng: 80.2707 },
  { name: "All Locations", area: "Puducherry Union Territory", lat: 11.9416, lng: 79.8083 },
];

/**
 * Checks if coordinates fall within Pondicherry / Puducherry region (matching mobile app LocationService)
 */
export function isCoordinatesInPondicherry(lat: number, lng: number): boolean {
  return lat >= 11.65 && lat <= 12.25 && lng >= 79.55 && lng <= 80.10;
}

/**
 * Resolves nearest Pondicherry neighborhood by Haversine formula
 */
export function getNearestPondicherryArea(lat: number, lng: number): { name: string; isPondy: boolean } {
  const inPondy = isCoordinatesInPondicherry(lat, lng);

  let minDistance = Infinity;
  let nearest = POPULAR_LOCATIONS[0].name;

  for (const loc of POPULAR_LOCATIONS) {
    if (loc.name === "All Locations") continue;
    const dLat = (lat - loc.lat) * (Math.PI / 180);
    const dLng = (lng - loc.lng) * (Math.PI / 180);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(loc.lat * (Math.PI / 180)) *
        Math.cos(lat * (Math.PI / 180)) *
        Math.sin(dLng / 2) *
        Math.sin(dLng / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const dist = 6371 * c; // distance in km
    if (dist < minDistance) {
      minDistance = dist;
      nearest = loc.name;
    }
  }

  if (inPondy) {
    return { name: nearest, isPondy: true };
  }
  return { name: "Outside Pondicherry", isPondy: false };
}

interface LocationModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedLocation: string;
  isPromptMode?: boolean;
  isMandatory?: boolean;
  onSelectLocation: (loc: string, coords?: { lat: number; lng: number }) => void;
}

export default function LocationModal({
  isOpen,
  onClose,
  selectedLocation,
  isPromptMode = false,
  isMandatory = false,
  onSelectLocation,
}: LocationModalProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [isLocating, setIsLocating] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);
  const [gpsFailed, setGpsFailed] = useState(false);
  const [permissionDenied, setPermissionDenied] = useState(false);
  const [showManualList, setShowManualList] = useState(!isPromptMode && !isMandatory);

  const getUnblockSteps = (): string[] => {
    if (typeof navigator === "undefined") {
      return [
        "Open site settings from your browser address bar.",
        "Set Location to Allow (or Reset permission).",
        "Come back here and tap Try Again below.",
      ];
    }
    const ua = navigator.userAgent || "";
    const isIOS = /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
    const isAndroid = /Android/i.test(ua);

    if (isIOS) {
      return [
        "Tap the AA / page icon in the address bar → Website Settings.",
        "Set Location to Allow (or check Settings → Privacy → Location Services → Safari).",
        "Reload or tap Try Again below.",
      ];
    }
    if (isAndroid) {
      return [
        "Tap the tune / lock icon next to the URL in your browser.",
        "Tap Permissions → Location → Allow (also ensure device GPS is ON).",
        "Come back here and tap Try Again below.",
      ];
    }
    return [
      "Click the tune / lock icon next to the website URL.",
      "Find Location and switch it to Allow (or click Reset permission).",
      "Come back here and click Try Again below.",
    ];
  };

  // Sync mode whenever modal is opened and watch permission state changes
  useEffect(() => {
    if (!isOpen) return;

    setShowManualList(!isPromptMode && !isMandatory);
    setStatusMessage(null);
    setIsSuccess(false);
    setIsLocating(false);
    setGpsFailed(false);
    setPermissionDenied(false);
    setSearchQuery("");

    let permStatus: PermissionStatus | null = null;
    const handlePermChange = () => {
      if (!permStatus) return;
      if (permStatus.state === "granted") {
        setPermissionDenied(false);
        handleDetectGPS();
      } else if (permStatus.state === "denied") {
        setPermissionDenied(true);
        setGpsFailed(true);
      } else {
        setPermissionDenied(false);
      }
    };

    if (typeof window !== "undefined" && navigator.permissions?.query) {
      navigator.permissions
        .query({ name: "geolocation" as PermissionName })
        .then((status) => {
          permStatus = status;
          if (status.state === "denied") {
            setPermissionDenied(true);
            setGpsFailed(true);
            setStatusMessage(
              "Location is blocked in your browser. Click the site settings icon in the address bar, set Location to Allow, then tap Check Again."
            );
          }
          status.addEventListener("change", handlePermChange);
        })
        .catch(() => {});
    }

    return () => {
      if (permStatus) {
        permStatus.removeEventListener("change", handlePermChange);
      }
    };
  }, [isOpen, isPromptMode, isMandatory]);

  if (!isOpen) return null;

  // Primary GPS Location Request (matching mobile app detectAndVerifyLocation)
  const handleDetectGPS = () => {
    if (typeof window === "undefined" || !navigator.geolocation) {
      setStatusMessage("Geolocation is not supported by your browser. Please select an area manually.");
      setShowManualList(true);
      return;
    }

    setIsLocating(true);
    setStatusMessage("Requesting GPS coordinates in Pondicherry...");

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        const result = getNearestPondicherryArea(latitude, longitude);

        setIsLocating(false);
        setIsSuccess(true);

        const chosenLocation = result.name;
        if (result.isPondy) {
          setStatusMessage(`Location verified: ${chosenLocation} ✓`);
        } else {
          setStatusMessage("You are outside Pondicherry. Displaying verified Pondicherry deals!");
        }

        onSelectLocation(chosenLocation, { lat: latitude, lng: longitude });

        // Smooth auto-dismiss after confirming detected location
        setTimeout(() => {
          onClose();
        }, 1200);
      },
      (error) => {
        console.warn("GPS Location error:", error);
        setIsLocating(false);
        setIsSuccess(false);
        setGpsFailed(true);

        if (error.code === error.PERMISSION_DENIED) {
          setPermissionDenied(true);
          setStatusMessage(
            "Location is blocked in your browser. Browsers do not allow websites to re-open the popup once blocked — click the icon on the left side of the address bar, allow Location, and this will continue automatically."
          );
        } else if (error.code === error.TIMEOUT) {
          setStatusMessage("Location request timed out. Try again or choose an area from the list.");
        } else {
          setStatusMessage("Unable to retrieve GPS position. Try again or pick your area below.");
        }
        if (!isMandatory) {
          setShowManualList(true);
        }
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const filteredLocations = POPULAR_LOCATIONS.filter((loc) =>
    loc.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    loc.area.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/75 backdrop-blur-md animate-fade-in select-none">
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl shadow-2xl max-w-md w-full overflow-hidden flex flex-col max-h-[92vh] animate-scale-up relative">
        
        {/* Close Button (hidden when live location is mandatory) */}
        {!isMandatory && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 z-10 p-2 rounded-full text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        )}

        {/* ======================================================== */}
        {/* POST-LOGIN PERMISSION PROMPT VIEW                        */}
        {/* ======================================================== */}
        {!showManualList ? (
          <div className="p-5 sm:p-8 flex flex-col items-center text-center overflow-y-auto">
            {/* Glowing Map Pin Icon */}
            <div className="relative mb-5">
              <div className="w-16 h-16 rounded-3xl bg-gradient-to-br from-[#DC0101] to-[#970202] flex items-center justify-center text-white shadow-xl shadow-red-500/30">
                <Compass className="w-8 h-8 animate-pulse" />
              </div>
              <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-amber-400 border-2 border-white dark:border-zinc-900 flex items-center justify-center text-zinc-900">
                <Sparkles className="w-3.5 h-3.5 fill-current" />
              </div>
            </div>

            {/* Header Badge */}
            <div className="inline-flex items-center gap-1.5 bg-red-500/10 border border-red-500/20 text-[#DC0101] dark:text-red-400 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase mb-3">
              <MapPin className="w-3.5 h-3.5" />
              <span>Location Permission • Verified Pondicherry Deals</span>
            </div>

            {/* Title & Description */}
            <h3 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight">
              {isMandatory ? "Live Location Required" : "Enable Location Access"}
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-2 leading-relaxed max-w-xs">
              {isMandatory
                ? "Please allow live location access so Ouiya can show accurate distances to stores, cafes, and offers near you."
                : "Ouiya needs your location to show verified discounts, French cafes, boutique stays, and stores closest to you in Pondicherry."}
            </p>

            {/* Status / Feedback Banner */}
            {statusMessage && (
              <div className={`mt-4 w-full p-3.5 rounded-2xl text-xs font-bold flex flex-col gap-2 text-left ${
                isSuccess 
                  ? "bg-emerald-500/10 border border-emerald-500/25 text-emerald-600 items-center text-center"
                  : "bg-red-500/10 border border-red-500/25 text-[#DC0101]"
              }`}>
                <div className="flex items-start gap-2">
                  {isSuccess ? <Check className="w-4 h-4 shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />}
                  <span className="leading-relaxed">{statusMessage}</span>
                </div>
                {permissionDenied && !isSuccess && (
                  <ol className="text-[11px] font-semibold text-zinc-700 bg-white/80 rounded-xl p-2.5 pl-6 list-decimal space-y-1 border border-red-100">
                    {getUnblockSteps().map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                )}
              </div>
            )}

            {/* Action Buttons */}
            <div className="w-full mt-6 space-y-3">
              {/* Primary Allow Location Access Button */}
              <button
                onClick={handleDetectGPS}
                disabled={isLocating || isSuccess}
                className="w-full bg-gradient-to-r from-[#DC0101] via-[#E53935] to-[#B71C1C] hover:opacity-95 text-white font-black text-sm py-4 rounded-2xl shadow-xl shadow-red-500/25 transition-all cursor-pointer active:scale-98 flex items-center justify-center gap-2.5 disabled:opacity-60 disabled:cursor-not-allowed focus:outline-none focus-visible:ring-2 focus-visible:ring-red-400"
              >
                {isLocating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>Detecting Location...</span>
                  </>
                ) : isSuccess ? (
                  <>
                    <Check className="w-5 h-5" />
                    <span>Location Verified!</span>
                  </>
                ) : (
                  <>
                    <Navigation className="w-5 h-5" />
                    <span>{permissionDenied ? "Try Again / Check Permission" : "Allow Location Access"}</span>
                  </>
                )}
              </button>

              {/* Manual Selection Trigger (shown immediately when optional, or after GPS error when mandatory) */}
              {(!isMandatory || gpsFailed) && (
                <button
                  type="button"
                  onClick={() => setShowManualList(true)}
                  disabled={isLocating}
                  className="w-full py-3 px-4 rounded-2xl bg-zinc-100 dark:bg-zinc-800/80 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-700 dark:text-zinc-300 font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <span>Select Pondicherry Area Manually</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* Skip Option (hidden when mandatory) */}
            {!isMandatory && (
              <button
                onClick={() => {
                  onSelectLocation("White Town / Heritage Town", { lat: 11.9341, lng: 79.8359 });
                  onClose();
                }}
                className="mt-4 text-[11px] font-bold text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:underline cursor-pointer"
              >
                Skip for now • Use White Town, Pondicherry
              </button>
            )}
          </div>
        ) : (
          /* ======================================================== */
          /* STANDARD LOCATION PICKER VIEW                            */
          /* ======================================================== */
          <>
            {/* Header */}
            <div className="p-5 border-b border-zinc-100 dark:border-zinc-800 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2.5 rounded-2xl bg-red-500/10 text-[#DC0101] dark:text-red-400">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-zinc-900 dark:text-white">Select Location</h3>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">Find offers and deals near you</p>
                </div>
              </div>
            </div>

            {/* Auto Detect GPS button */}
            <div className="p-4 border-b border-zinc-100 dark:border-zinc-800 bg-red-50/50 dark:bg-red-950/20">
              <button
                onClick={handleDetectGPS}
                disabled={isLocating}
                className="w-full flex items-center justify-center gap-2 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#DC0101] to-[#B71C1C] hover:opacity-95 text-white font-extrabold text-xs sm:text-sm transition-all shadow-md active:scale-98 disabled:opacity-70 cursor-pointer"
              >
                <Navigation className={`w-4 h-4 ${isLocating ? "animate-spin" : ""}`} />
                <span>{isLocating ? "Detecting GPS position..." : "Use Current GPS Location"}</span>
              </button>

              {statusMessage && (
                <div className="mt-2 text-[11px] font-bold text-center text-zinc-600 dark:text-zinc-300">
                  {statusMessage}
                </div>
              )}
            </div>

            {/* Search Input */}
            <div className="p-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3.5 top-3 text-zinc-400" />
                <input
                  type="text"
                  placeholder="Search Pondicherry area or landmark..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 text-zinc-900 dark:text-white placeholder:text-zinc-400 text-xs font-semibold focus:outline-none focus:border-[#DC0101] transition-colors"
                />
              </div>
            </div>

            {/* Locations List */}
            <div className="p-2 overflow-y-auto flex-1 divide-y divide-zinc-100 dark:divide-zinc-800/60 max-h-[320px]">
              {filteredLocations.map((loc) => {
                const isSelected = selectedLocation.toLowerCase().includes(loc.name.toLowerCase()) || 
                                   loc.name.toLowerCase().includes(selectedLocation.toLowerCase());
                return (
                  <button
                    key={loc.name}
                    onClick={() => {
                      onSelectLocation(loc.name, { lat: loc.lat, lng: loc.lng });
                      onClose();
                    }}
                    className={`w-full text-left p-3 rounded-2xl flex items-center justify-between transition-all group cursor-pointer ${
                      isSelected
                        ? "bg-red-500/10 text-[#DC0101] dark:text-red-400 font-extrabold"
                        : "hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-800 dark:text-zinc-200"
                    }`}
                  >
                    <div>
                      <div className="text-xs sm:text-sm font-bold group-hover:text-[#DC0101] dark:group-hover:text-red-400 transition-colors">
                        {loc.name}
                      </div>
                      <div className="text-[11px] text-zinc-400 font-medium mt-0.5">{loc.area}</div>
                    </div>
                    {isSelected && (
                      <div className="w-6 h-6 rounded-full bg-[#DC0101] text-white flex items-center justify-center shrink-0 ml-2">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          </>
        )}

      </div>
    </div>
  );
}

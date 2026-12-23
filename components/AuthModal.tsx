"use client";

import React, { useState, useEffect, useRef } from "react";
import { useApp } from "../lib/AppContext";
import { auth, db } from "../lib/firebase";
import { 
  RecaptchaVerifier, 
  signInWithPhoneNumber, 
  ConfirmationResult, 
  updateProfile,
  signInAnonymously,
  User as FirebaseUser
} from "@firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "@firebase/firestore";
import { 
  X, 
  Smartphone, 
  ShieldCheck, 
  UserCheck, 
  ArrowLeft, 
  AlertCircle, 
  Loader2, 
  User, 
  Mail, 
  RefreshCw, 
  Edit3,
  Sparkles,
  Zap,
  CheckCircle2
} from "lucide-react";

declare global {
  interface Window {
    recaptchaVerifier?: RecaptchaVerifier | null;
  }
}

// Generate unique customer ID matching mobile app IdGenerator: CUS-XXXXXX
function generateCustomerDisplayId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let rand = "";
  for (let i = 0; i < 6; i++) {
    rand += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `CUS-${rand}`;
}

export default function AuthModal() {
  const { 
    isAuthModalOpen, 
    closeAuthModal, 
    completeAuthSuccess
  } = useApp();

  // Steps matching mobile app: 'phone' (AuthScreen) -> 'otp' (PhoneOtpScreen) -> 'profile' (EnterNameScreen & EnterEmailScreen)
  const [step, setStep] = useState<"phone" | "otp" | "profile">("phone");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  
  // Profile fields for Step 3
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [authedUser, setAuthedUser] = useState<FirebaseUser | null>(null);

  // Status & feedback
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isBillingBlocked, setIsBillingBlocked] = useState(false);
  
  // Resend OTP 30s countdown timer
  const [timer, setTimer] = useState<number>(30);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // OTP box refs for auto-focusing
  const otpInputRefs = useRef<(HTMLInputElement | null)[]>([]);
  const recaptchaContainerRef = useRef<HTMLDivElement | null>(null);
  const [recaptchaSize, setRecaptchaSize] = useState<"invisible" | "normal">("invisible");

  // Completely clean up reCAPTCHA verifier and its DOM container
  const cleanupRecaptcha = () => {
    if (typeof window !== "undefined") {
      if (window.recaptchaVerifier) {
        try {
          window.recaptchaVerifier.clear();
        } catch (_) {}
        window.recaptchaVerifier = null;
      }
      if (recaptchaContainerRef.current) {
        recaptchaContainerRef.current.innerHTML = "";
      }
      const existingContainer = document.getElementById("ouiya-recaptcha-container");
      if (existingContainer) {
        existingContainer.remove();
      }
    }
  };

  // Create a brand-new container and fresh RecaptchaVerifier inside the modal every time OTP is requested.
  const setupFreshRecaptcha = async (size: "invisible" | "normal" = recaptchaSize): Promise<RecaptchaVerifier | null> => {
    if (typeof window === "undefined") return null;

    // 1. Clear any prior verifier instance
    cleanupRecaptcha();

    // 2. Create an isolated, fresh DOM container inside the modal (so challenges stay above backdrop)
    const container = document.createElement("div");
    container.id = "ouiya-recaptcha-container";
    if (recaptchaContainerRef.current) {
      recaptchaContainerRef.current.appendChild(container);
    } else {
      document.body.appendChild(container);
    }

    // 3. Instantiate fresh RecaptchaVerifier on the new DOM node
    try {
      const verifier = new RecaptchaVerifier(auth, container, {
        size,
        callback: () => {
          // reCAPTCHA solved
        },
        "expired-callback": () => {
          setErrorMessage("Verification session expired. Please click Send OTP again.");
        }
      });
      await verifier.render();
      window.recaptchaVerifier = verifier;
      return verifier;
    } catch (err: any) {
      console.error("reCAPTCHA initialization error:", err);
      return null;
    }
  };

  // Reset modal state whenever opened/closed
  useEffect(() => {
    if (isAuthModalOpen) {
      setStep("phone");
      setPhoneNumber("");
      setOtpDigits(["", "", "", "", "", ""]);
      setConfirmationResult(null);
      setFullName("");
      setEmail("");
      setErrorMessage(null);
      setIsBillingBlocked(false);
      setLoading(false);
      setTimer(30);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
      cleanupRecaptcha();
    }

    return () => {
      cleanupRecaptcha();
    };
  }, [isAuthModalOpen]);

  // Resend countdown timer logic
  useEffect(() => {
    if (step === "otp" && timer > 0) {
      timerRef.current = setTimeout(() => {
        setTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [step, timer]);

  if (!isAuthModalOpen) return null;

  // Clean phone input and strip leading +91 / 91 / 0
  const handlePhoneChange = (raw: string) => {
    let digits = raw.replace(/\D/g, "");
    if (digits.startsWith("91") && digits.length > 10) {
      digits = digits.slice(2);
    } else if (digits.startsWith("0") && digits.length > 10) {
      digits = digits.slice(1);
    }
    setPhoneNumber(digits.slice(0, 10));
    if (isBillingBlocked) setIsBillingBlocked(false);
  };

  // Step 1: Send OTP to Phone Number
  const handleSendOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleanDigits = phoneNumber.replace(/\D/g, "");
    
    if (cleanDigits.length !== 10) {
      setErrorMessage("Please enter a valid 10-digit Indian mobile number.");
      return;
    }

    setErrorMessage(null);
    setIsBillingBlocked(false);
    setLoading(true);

    try {
      const appVerifier =
        recaptchaSize === "normal" && window.recaptchaVerifier
          ? window.recaptchaVerifier
          : await setupFreshRecaptcha(recaptchaSize);
      if (!appVerifier) {
        throw new Error("Unable to initialize security verification. Please check your connection.");
      }

      const formattedNumber = `+91${cleanDigits}`;
      const confirmation = await signInWithPhoneNumber(auth, formattedNumber, appVerifier);
      
      setConfirmationResult(confirmation);
      setStep("otp");
      setTimer(30);
      setOtpDigits(["", "", "", "", "", ""]);
      setTimeout(() => {
        otpInputRefs.current[0]?.focus();
      }, 150);
    } catch (err: any) {
      console.warn("Phone Auth Send OTP warning:", err?.code || err?.message || err);
      cleanupRecaptcha();
      
      const code = err?.code || "";
      if (code === "auth/billing-not-enabled") {
        setIsBillingBlocked(true);
        setErrorMessage(
          "Firebase project is on the Free Spark plan. Real SMS requires the Blaze plan (pay-as-you-go). You can test right now via Instant Test Login!"
        );
      } else if ((code === "auth/invalid-app-credential" || code === "auth/captcha-check-failed") && recaptchaSize === "invisible") {
        setRecaptchaSize("normal");
        setErrorMessage(
          "Automatic verification failed. Please complete the security check below and click Send OTP again."
        );
        await setupFreshRecaptcha("normal");
      } else if (code === "auth/invalid-app-credential") {
        setIsBillingBlocked(true);
        const isLocalhost = typeof window !== "undefined" && window.location.hostname === "localhost";
        setErrorMessage(
          isLocalhost
            ? "Firebase rejected Phone Auth on localhost (auth/invalid-app-credential). Try http://127.0.0.1:3000 (with 127.0.0.1 in Authorized domains), ensure Phone Auth & SMS/Blaze billing are active in Firebase Console, or use Instant Test Login below."
            : "Firebase rejected the app credential for this domain. Verify Phone Auth is enabled, check API key referrer / App Check settings in Firebase Console, or use Instant Test Login below."
        );
      } else if (code === "auth/invalid-phone-number") {
        setErrorMessage("Please enter a valid 10-digit mobile number.");
      } else if (code === "auth/too-many-requests") {
        setErrorMessage("Too many SMS requests sent. Please wait a few moments before trying again.");
      } else if (code === "auth/quota-exceeded") {
        setErrorMessage("SMS quota reached for today. Please contact support or try again later.");
      } else if (code === "auth/captcha-check-failed") {
        setErrorMessage("reCAPTCHA check failed. Please tap Send OTP again.");
      } else if (code === "auth/unauthorized-domain") {
        setErrorMessage("Domain not authorized in Firebase Auth. Add localhost in Firebase console.");
      } else if (err?.message?.includes("reCAPTCHA has already been rendered")) {
        cleanupRecaptcha();
        setErrorMessage("Verification refreshed. Please click Send OTP again.");
      } else {
        setErrorMessage(err?.message || "Failed to send OTP. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  // Instant Test Login (Bypasses SMS billing blockage so user and admin can test immediately)
  const handleInstantTestLogin = async () => {
    const cleanDigits = phoneNumber.replace(/\D/g, "");
    if (cleanDigits.length !== 10) {
      setErrorMessage("Please enter a valid 10-digit mobile number first.");
      return;
    }

    setLoading(true);
    setErrorMessage(null);

    try {
      // 1. Sign in anonymously or attach to Firebase Auth session
      let user = auth.currentUser;
      if (!user) {
        try {
          const cred = await signInAnonymously(auth);
          user = cred.user;
        } catch (anonErr) {
          console.warn("Anonymous auth not enabled in Firebase:", anonErr);
        }
      }

      const uid = user ? user.uid : `test_user_${cleanDigits}`;
      const userDocRef = doc(db, "users", uid);

      // 2. Check for existing profile in Firestore
      let existingName = "";
      let displayId = generateCustomerDisplayId();

      try {
        const snap = await getDoc(userDocRef);
        if (snap.exists()) {
          const data = snap.data();
          if (data?.displayName) existingName = data.displayName.trim();
          if (data?.displayId) displayId = data.displayId;
        }

        // Save phone number record
        await setDoc(userDocRef, {
          uid: uid,
          phoneNumber: `+91${cleanDigits}`,
          role: "customer",
          displayId: displayId,
          createdAt: snap.exists() ? snap.data().createdAt : serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      } catch (firestoreErr) {
        console.warn("Firestore test login sync warning:", firestoreErr);
      }

      if (user) {
        setAuthedUser(user);
      }

      cleanupRecaptcha();

      if (existingName.length > 0) {
        // Returning test user -> complete auth and trigger location permission prompt!
        completeAuthSuccess();
      } else {
        // New test user -> complete profile
        setStep("profile");
      }
    } catch (err: any) {
      console.error("Instant test login error:", err);
      setErrorMessage(err?.message || "Failed to complete test sign-in. Please try again or continue as Guest.");
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP
  const handleResendOtp = async () => {
    if (timer > 0 || loading) return;
    setErrorMessage(null);
    await handleSendOtp();
  };

  // Handle OTP digit box input
  const handleOtpChange = (index: number, val: string) => {
    const char = val.slice(-1).replace(/\D/g, "");
    const updated = [...otpDigits];
    updated[index] = char;
    setOtpDigits(updated);

    if (char && index < 5) {
      otpInputRefs.current[index + 1]?.focus();
    }

    // Auto-verify when all 6 digits are typed
    const fullOtp = updated.join("");
    if (fullOtp.length === 6 && !loading) {
      triggerVerifyWithCode(fullOtp);
    }
  };

  // Handle backspace navigation in OTP input
  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      otpInputRefs.current[index - 1]?.focus();
    } else if (e.key === "Enter") {
      const fullOtp = otpDigits.join("");
      if (fullOtp.length === 6) {
        triggerVerifyWithCode(fullOtp);
      }
    }
  };

  // Handle paste in OTP input
  const handleOtpPaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const updated = [...otpDigits];
    for (let i = 0; i < 6; i++) {
      updated[i] = pasted[i] || "";
    }
    setOtpDigits(updated);

    const lastFilled = Math.min(pasted.length, 5);
    otpInputRefs.current[lastFilled]?.focus();

    if (pasted.length === 6 && !loading) {
      triggerVerifyWithCode(pasted);
    }
  };

  // Helper to trigger OTP verification
  const triggerVerifyWithCode = async (code: string) => {
    if (!confirmationResult) {
      setErrorMessage("Session expired. Please request a new OTP.");
      setStep("phone");
      return;
    }

    setErrorMessage(null);
    setLoading(true);

    try {
      const userCredential = await confirmationResult.confirm(code);
      const user = userCredential.user;
      setAuthedUser(user);

      cleanupRecaptcha();

      // Check if user already has an existing completed profile in Firestore
      let existingName = (user.displayName || "").trim();
      let customerDisplayId = generateCustomerDisplayId();

      try {
        const userDocRef = doc(db, "users", user.uid);
        const userSnap = await getDoc(userDocRef);
        const data = userSnap.data();

        if (data?.displayName) {
          existingName = (data.displayName || "").trim();
        }
        if (data?.displayId) {
          customerDisplayId = data.displayId;
        }

        // Save or update phone number record immediately in Firestore
        await setDoc(userDocRef, {
          uid: user.uid,
          phoneNumber: user.phoneNumber || `+91${phoneNumber}`,
          role: data?.role || "customer",
          displayId: customerDisplayId,
          createdAt: data?.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      } catch (firestoreErr) {
        console.warn("Firestore user sync warning:", firestoreErr);
      }

      if (existingName.length > 0) {
        // Returning user with completed profile -> authenticate and ask for location permission!
        completeAuthSuccess();
      } else {
        // New user or incomplete profile -> move to Step 3 (Profile Setup)
        setStep("profile");
      }
    } catch (err: any) {
      console.error("Phone Auth Verify OTP error:", err);
      const errCode = err?.code || "";
      if (errCode === "auth/invalid-verification-code") {
        setErrorMessage("Invalid OTP code. Please check your SMS and try again.");
      } else if (errCode === "auth/code-expired") {
        setErrorMessage("This OTP has expired. Please click Resend OTP.");
      } else if (errCode === "auth/session-expired") {
        setErrorMessage("Session expired. Please enter your mobile number again.");
        setStep("phone");
      } else {
        setErrorMessage(err?.message || "Failed to verify OTP. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const fullOtp = otpDigits.join("");
    if (fullOtp.length !== 6) {
      setErrorMessage("Please enter all 6 digits of the OTP.");
      return;
    }
    await triggerVerifyWithCode(fullOtp);
  };

  // Step 3: Complete User Profile (Name & Optional Email)
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || fullName.trim().length < 2) {
      setErrorMessage("Please enter your full name.");
      return;
    }

    setErrorMessage(null);
    setLoading(true);

    try {
      const currentUser = authedUser || auth.currentUser;
      const uid = currentUser?.uid || `user_${phoneNumber.replace(/\D/g, "")}`;

      // 1. Update Firebase Auth Profile Display Name if session exists
      if (currentUser) {
        try {
          await updateProfile(currentUser, {
            displayName: fullName.trim()
          });
        } catch (_) {}
      }

      // 2. Save profile details into Firestore matching mobile app schema
      try {
        const userDocRef = doc(db, "users", uid);
        const userSnap = await getDoc(userDocRef);
        const existing = userSnap.data() || {};

        await setDoc(userDocRef, {
          uid: uid,
          displayName: fullName.trim(),
          email: email.trim() || existing.email || "",
          phoneNumber: existing.phoneNumber || currentUser?.phoneNumber || `+91${phoneNumber}`,
          role: existing.role || "customer",
          displayId: existing.displayId || generateCustomerDisplayId(),
          isProfileComplete: true,
          createdAt: existing.createdAt || serverTimestamp(),
          updatedAt: serverTimestamp(),
        }, { merge: true });
      } catch (firestoreErr) {
        console.warn("Firestore profile save warning:", firestoreErr);
      }

      // Auth successfully completed -> closes modal and prompts for location permission!
      completeAuthSuccess();
    } catch (err: any) {
      console.error("Save profile error:", err);
      setErrorMessage(err?.message || "Failed to save profile. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 select-none">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/65 backdrop-blur-sm transition-opacity animate-fade-in"
        onClick={() => {
          cleanupRecaptcha();
          closeAuthModal();
        }}
      />

      {/* Zepto-style Split Panel Modal Card */}
      <div className="relative w-full max-w-md md:max-w-[780px] bg-gradient-to-br from-[#FFF4F2] via-[#FFECEB] to-[#FFE1DE] rounded-[28px] md:rounded-[32px] shadow-2xl z-10 animate-scale-up overflow-hidden flex flex-col md:flex-row">
        
        {/* ── LEFT BRAND SHOWCASE PANEL (Desktop/Tablet) ── */}
        <div className="hidden md:flex md:w-[44%] flex-col justify-between p-8 relative overflow-hidden">
          <div className="absolute -bottom-16 -left-16 w-52 h-52 rounded-full bg-[#DC0101]/10 blur-2xl pointer-events-none" />
          <div className="absolute top-12 -right-12 w-36 h-36 rounded-full bg-amber-300/20 blur-2xl pointer-events-none" />

          <div className="relative z-10 space-y-6">
            {/* Ouiya White Brand Lockup */}
            <div className="inline-flex items-center gap-2 bg-white rounded-2xl pl-1.5 pr-3.5 py-1.5 shadow-md shadow-red-900/10">
              <div className="w-8 h-8 rounded-xl overflow-hidden shrink-0">
                <img
                  src="/assets/icons/Logo.png"
                  alt="Ouiya"
                  className="w-full h-full object-cover scale-110"
                />
              </div>
              <span className="text-xl font-black tracking-tight text-[#DC0101] leading-none">
                ouiya<span className="text-zinc-900">.</span>
              </span>
            </div>

            {/* Bold Editorial Headline */}
            <div className="space-y-2">
              <h2 className="text-[30px] font-black text-zinc-900 leading-[1.12] tracking-tight">
                Exclusive local deals in{" "}
                <span className="text-[#DC0101]">seconds</span>
              </h2>
              <p className="text-xs text-zinc-600 font-medium leading-relaxed">
                Unlock verified discounts, vouchers, and offers across Pondicherry&apos;s top cafes, stays, salons &amp; rentals.
              </p>
            </div>
          </div>

          {/* Crisp Feature Chips */}
          <div className="relative z-10 space-y-2.5 pt-8">
            <div className="flex items-center gap-2.5 bg-white/80 backdrop-blur-xs border border-white rounded-2xl px-3.5 py-2.5 shadow-xs">
              <div className="w-7 h-7 rounded-xl bg-red-50 text-[#DC0101] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-zinc-800">Verified Pondicherry offers</span>
            </div>
            <div className="flex items-center gap-2.5 bg-white/80 backdrop-blur-xs border border-white rounded-2xl px-3.5 py-2.5 shadow-xs">
              <div className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-zinc-800">Instant voucher &amp; QR claims</span>
            </div>
            <div className="flex items-center gap-2.5 bg-white/80 backdrop-blur-xs border border-white rounded-2xl px-3.5 py-2.5 shadow-xs">
              <div className="w-7 h-7 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
                <Zap className="w-4 h-4" />
              </div>
              <span className="text-xs font-bold text-zinc-800">Real road distance to every store</span>
            </div>
          </div>
        </div>

        {/* ── RIGHT FORM PANEL (Elevated Pure White Card) ── */}
        <div className="flex-1 bg-white md:m-3 rounded-[28px] md:rounded-[26px] md:shadow-xl md:border md:border-zinc-100 p-6 sm:p-8 relative flex flex-col justify-center">
          {/* Close Button */}
          <button
            onClick={() => {
              cleanupRecaptcha();
              closeAuthModal();
            }}
            aria-label="Close login modal"
            className="absolute top-4 right-4 text-zinc-400 hover:text-zinc-700 w-9 h-9 rounded-full bg-zinc-50 hover:bg-zinc-100 border border-zinc-200/80 flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Back Button (Only visible on OTP step) */}
          {step === "otp" && (
            <button
              onClick={() => { 
                setStep("phone"); 
                setErrorMessage(null); 
                setIsBillingBlocked(false);
                cleanupRecaptcha();
              }}
              className="absolute top-4 left-4 text-zinc-500 hover:text-zinc-800 px-2.5 py-1.5 rounded-full hover:bg-zinc-100 transition-all cursor-pointer flex items-center gap-1 text-xs font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </button>
          )}

          {/* ======================================================== */}
          {/* STEP 1: ENTER MOBILE NUMBER                              */}
          {/* ======================================================== */}
          {step === "phone" && (
            <div className="pt-2 space-y-5">
              {/* Mobile-only compact brand pill */}
              <div className="md:hidden inline-flex items-center gap-2 bg-red-50 border border-red-100 rounded-xl pl-1 pr-3 py-1">
                <div className="w-7 h-7 rounded-lg overflow-hidden shrink-0">
                  <img
                    src="/assets/icons/Logo.png"
                    alt="Ouiya"
                    className="w-full h-full object-cover scale-110"
                  />
                </div>
                <span className="text-base font-black tracking-tight text-[#DC0101]">
                  ouiya<span className="text-zinc-900">.</span>
                </span>
              </div>

              {/* Clean Heading */}
              <div className="text-center md:text-left pr-8 md:pr-6">
                <h3 className="text-2xl font-black text-zinc-900 tracking-tight leading-snug">
                  Pondicherry deals in{" "}
                  <span className="text-[#DC0101]">seconds</span>
                </h3>
                <p className="text-xs text-zinc-500 font-medium mt-1">
                  Enter your mobile number to continue
                </p>
              </div>

              {/* Error Alert */}
              {errorMessage && (
                <div className="p-3.5 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-bold flex flex-col gap-2">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-[#DC0101]" />
                    <span>{errorMessage}</span>
                  </div>

                  {/* If billing is not enabled, show direct 1-click test bypass */}
                  {isBillingBlocked && (
                    <div className="pt-2 border-t border-red-200/80 mt-1">
                      <button
                        type="button"
                        onClick={handleInstantTestLogin}
                        disabled={loading}
                        className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs py-2.5 px-3 rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-98"
                      >
                        <Zap className="w-3.5 h-3.5 fill-current" />
                        <span>Instant Test Login (+91 {phoneNumber})</span>
                      </button>
                      <p className="text-[10px] text-zinc-500 font-normal mt-1.5 text-center">
                        Tip: To send real SMS, upgrade Firebase to Blaze plan or add this number under Firebase Console &gt; Authentication &gt; Phone numbers for testing (code: 123456).
                      </p>
                    </div>
                  )}
                </div>
              )}

              {/* Mobile Number Form */}
              <form onSubmit={handleSendOtp} className="space-y-3.5">
                <div className="flex items-center bg-white border border-zinc-300 rounded-xl px-3 py-1 transition-all focus-within:border-[#DC0101] focus-within:ring-2 focus-within:ring-[#DC0101]/15">
                  <div className="flex items-center gap-1.5 pr-2.5 border-r border-zinc-200 select-none shrink-0">
                    <span className="text-lg">🇮🇳</span>
                    <span className="text-sm font-black text-zinc-800">+91</span>
                  </div>

                  <input
                    type="tel"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={10}
                    value={phoneNumber}
                    onChange={(e) => handlePhoneChange(e.target.value)}
                    placeholder="Enter Phone Number"
                    autoFocus
                    required
                    className="w-full min-w-0 bg-transparent px-3 py-2.5 text-sm font-bold text-zinc-900 placeholder:text-zinc-400 placeholder:font-medium focus:outline-none tracking-wide"
                  />
                </div>

                {/* reCAPTCHA Container inside modal */}
                <div
                  ref={recaptchaContainerRef}
                  className={recaptchaSize === "normal" ? "flex justify-center pt-1" : "h-0 overflow-hidden"}
                />

                {/* Continue / Send OTP Button */}
                <button
                  type="submit"
                  disabled={loading || phoneNumber.length !== 10}
                  className="w-full bg-[#DC0101] hover:bg-[#B91C1C] text-white font-black text-sm py-3 rounded-xl shadow-md shadow-red-600/20 transition-all cursor-pointer active:scale-[0.99] flex items-center justify-center gap-2 disabled:bg-zinc-200 disabled:text-zinc-400 disabled:shadow-none disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      <span>Sending OTP...</span>
                    </>
                  ) : (
                    <span>Continue</span>
                  )}
                </button>

                {/* Continue as Guest */}
                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => {
                      cleanupRecaptcha();
                      closeAuthModal();
                    }}
                    className="text-xs font-bold text-zinc-500 hover:text-[#DC0101] hover:underline cursor-pointer inline-flex items-center gap-1 py-1 px-2 transition-colors"
                  >
                    <User className="w-3.5 h-3.5" />
                    <span>Continue as Guest</span>
                  </button>
                </div>

                {/* Legal Line */}
                <p className="text-[11px] text-zinc-400 text-center font-medium leading-relaxed">
                  By continuing, you agree to our{" "}
                  <span className="text-[#DC0101] font-semibold">Terms of Use</span> &amp;{" "}
                  <span className="text-[#DC0101] font-semibold">Privacy Policy</span>
                </p>

                {/* Subtle App Promo Footer Card */}
                <div className="bg-zinc-50 border border-zinc-200/80 rounded-2xl p-3 text-center space-y-2 mt-2">
                  <p className="text-[11px] font-semibold text-zinc-500">
                    Discover deals faster on the Ouiya app
                  </p>
                  <div className="flex items-center justify-center gap-2">
                    <span className="inline-flex items-center gap-1.5 bg-zinc-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg">
                      <Smartphone className="w-3 h-3" />
                      <span>Google Play</span>
                    </span>
                    <span className="inline-flex items-center gap-1.5 bg-zinc-900 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg">
                      <Sparkles className="w-3 h-3" />
                      <span>App Store</span>
                    </span>
                  </div>
                </div>
              </form>
            </div>
          )}

        {/* ======================================================== */}
        {/* STEP 2: VERIFY 6-DIGIT OTP (PhoneOtpScreen in Mobile)     */}
        {/* ======================================================== */}
        {step === "otp" && (
          <div className="pt-2">
            {/* Shield Icon */}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E53935] to-[#B71C1C] flex items-center justify-center text-white shadow-lg shadow-red-500/25 mb-5">
              <ShieldCheck className="w-7 h-7" />
            </div>

            {/* Title & Phone Number with Edit */}
            <h3 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight">
              Verify Mobile Number
            </h3>
            
            <div className="flex items-center gap-2 mt-1.5 flex-wrap">
              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                Sent 6-digit OTP to <strong className="text-zinc-900 dark:text-white font-extrabold">+91 {phoneNumber}</strong>
              </span>
              <button
                type="button"
                onClick={() => { 
                  setStep("phone"); 
                  setErrorMessage(null); 
                  cleanupRecaptcha();
                }}
                className="inline-flex items-center gap-1 text-[11px] font-black text-[#DC0101] hover:underline cursor-pointer"
              >
                <Edit3 className="w-3 h-3" />
                <span>Edit</span>
              </button>
            </div>

            {/* Error Alert */}
            {errorMessage && (
              <div className="mt-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold flex items-start gap-2.5 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* 6 Digit OTP Input Boxes */}
            <form onSubmit={handleVerifyOtp} className="mt-6 space-y-6">
              <div className="flex items-center justify-between gap-2 sm:gap-2.5">
                {otpDigits.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => { otpInputRefs.current[idx] = el; }}
                    type="tel"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    onPaste={handleOtpPaste}
                    className="w-11 h-13 sm:w-12 sm:h-14 text-center text-xl sm:text-2xl font-black text-zinc-900 dark:text-white bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl focus:border-[#DC0101] focus:ring-2 focus:ring-[#DC0101]/25 focus:outline-none transition-all"
                  />
                ))}
              </div>

              {/* Resend OTP Timer Controls */}
              <div className="flex items-center justify-between text-xs font-bold">
                <span className="text-zinc-400">Didn&apos;t get the code?</span>
                {timer > 0 ? (
                  <span className="text-zinc-500 dark:text-zinc-400 font-extrabold">
                    Resend in <span className="text-[#DC0101]">{timer}s</span>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={handleResendOtp}
                    disabled={loading}
                    className="text-[#DC0101] hover:underline flex items-center gap-1 font-black cursor-pointer"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>Resend OTP</span>
                  </button>
                )}
              </div>

              {/* Verify OTP Button */}
              <button
                type="submit"
                disabled={loading || otpDigits.join("").length !== 6}
                className="w-full bg-gradient-to-r from-[#DC0101] via-[#E53935] to-[#B71C1C] hover:opacity-95 text-white font-black text-sm py-3.5 rounded-2xl shadow-lg shadow-red-500/25 transition-all cursor-pointer active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Verifying Code...</span>
                  </>
                ) : (
                  <span>Verify &amp; Continue</span>
                )}
              </button>
            </form>
          </div>
        )}

        {/* ======================================================== */}
        {/* STEP 3: COMPLETE PROFILE (EnterName & EnterEmail Screen)  */}
        {/* ======================================================== */}
        {step === "profile" && (
          <div className="pt-2">
            {/* User Check Icon */}
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E53935] to-[#B71C1C] flex items-center justify-center text-white shadow-lg shadow-red-500/25 mb-5">
              <UserCheck className="w-7 h-7" />
            </div>

            {/* Header Badge */}
            <div className="inline-flex items-center gap-1.5 bg-green-500/10 border border-green-500/20 text-green-600 dark:text-green-400 px-3 py-1 rounded-full text-[10px] font-black tracking-widest uppercase mb-3">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Mobile Verified ✓</span>
            </div>

            {/* Title & Subtitle */}
            <h3 className="text-2xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight">
              Complete Your Profile
            </h3>
            <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mt-1.5 leading-relaxed">
              Enter your name so local partner stores in Pondicherry can recognize your coupon redemptions &amp; orders.
            </p>

            {/* Error Alert */}
            {errorMessage && (
              <div className="mt-4 p-3 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 dark:text-red-400 text-xs font-bold flex items-start gap-2.5 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Profile Form */}
            <form onSubmit={handleSaveProfile} className="mt-6 space-y-4">
              {/* Full Name (Mandatory, matching mobile app) */}
              <div>
                <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400 mb-1.5">
                  Full Name <span className="text-[#DC0101]">*</span>
                </label>
                <div className="relative flex items-center">
                  <User className="w-4 h-4 text-zinc-400 absolute left-3.5" />
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="e.g. Rahul Sharma"
                    required
                    autoFocus
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-10 pr-4 py-3 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-[#DC0101] focus:ring-2 focus:ring-[#DC0101]/20 transition-all"
                  />
                </div>
              </div>

              {/* Email Address (Optional, matching mobile app) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-[10px] font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Email Address
                  </label>
                  <span className="text-[10px] text-zinc-400 font-semibold">(Optional)</span>
                </div>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="name@example.com"
                    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-2xl pl-10 pr-4 py-3 text-xs sm:text-sm font-semibold text-zinc-900 dark:text-white focus:outline-none focus:border-[#DC0101] focus:ring-2 focus:ring-[#DC0101]/20 transition-all"
                  />
                </div>
              </div>

              {/* Save & Complete Button */}
              <button
                type="submit"
                disabled={loading || !fullName.trim()}
                className="w-full bg-gradient-to-r from-[#DC0101] via-[#E53935] to-[#B71C1C] hover:opacity-95 text-white font-black text-sm py-3.5 rounded-2xl shadow-lg shadow-red-500/25 transition-all cursor-pointer active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50 mt-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin text-white" />
                    <span>Saving Profile...</span>
                  </>
                ) : (
                  <span>Save &amp; Complete</span>
                )}
              </button>
            </form>
          </div>
        )}

        </div>
      </div>
    </div>
  );
}

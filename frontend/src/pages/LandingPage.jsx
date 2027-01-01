import React, { useEffect, useMemo, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AREA_NAME_TO_SEO_PATH, LOCAL_SEO_LINKS } from "../data/seoRoutes";
import { Helmet } from "react-helmet-async";
import {
  FaArrowRight,
  FaBolt,
  FaClock,
  FaCheckCircle,
  FaMapMarkerAlt,
  FaCrosshairs,
  FaSpinner,
  FaStar,
  FaShieldAlt,
  FaLock,
  FaSyncAlt,
  FaTint,
  FaCopy,
  FaCheck,
  FaPlus,
  FaMinus,
  FaSnowflake,
} from "react-icons/fa";
import { toast } from "react-toastify";
import { trackEvent } from "../utils/analytics";

import { useAuth } from "../context/AuthContext";
import { useOrder } from "../context/OrderContext";
import { useServiceCatalog } from "../utils/serviceCatalog";
import {
  isServiceablePunePincode,
  PUNE_AREA_COORDS,
  buildPickupDateOptions,
} from "../utils/puneServiceability";
import {
  detectUserLocation,
  getSavedDetectedLocation,
  saveDetectedLocation,
} from "../utils/locationDetector";
import {
  fetchHomeCoupons,
  DEFAULT_HOME_COUPONS,
} from "../services/homeStorefrontService";
import { fetchAppConfig, DEFAULT_APP_CONFIG } from "../services/appConfigService";

import HomeStealDeals from "../components/HomeStealDeals";
import CustomerReviews from "../components/CustomerReview";
import FAQ from "../components/Faq";
import MonthlyPassesSpotlight from "../components/MonthlyPassesSpotlight";
import AndesPassSpotlight from "../components/AndesPassSpotlight";
import SnowCap from "../components/holiday/SnowCap";
import { useHoliday, emitSnowPuff } from "../context/HolidayContext";

// Editorial WebP photography
import PrimaryElement from "../assets/editorial/PrimaryElement.webp";
import washFoldPhoto from "../assets/editorial/wash_fold.webp";
import washIronPhoto from "../assets/editorial/wash_iron.webp";
import ironPhoto from "../assets/editorial/iron.webp";
import cellWashFold from "../assets/editorial/cell_wash_fold.webp";
import cellWashIron from "../assets/editorial/cell_wash_iron.webp";
import cellCurtains from "../assets/editorial/cell_curtains.webp";
import cellShoe from "../assets/editorial/cell_shoe.webp";
import cellDryClean from "../assets/editorial/cell_dry_clean.webp";

// Official store icons & QR
import appStoreIcon from "../assets/appstoreicon.svg";
import playStoreIcon from "../assets/playstoreicon.svg";
import appQr from "../assets/appqr.jpeg";

// Partner logos
import ibisLogo from "../assets/ibis.png";
import hostel99Logo from "../assets/hostel99.png";
import zoloLogo from "../assets/zolo.png";
import treeboLogo from "../assets/treebo.png";
import fabLogo from "../assets/fab.jpg";
import aaalayLogo from "../assets/aaalay.png";

const QUICK_PUNE_AREAS = [
  { name: "Kothrud", pincode: "411038" },
  { name: "Karve Nagar", pincode: "411052" },
  { name: "Deccan", pincode: "411004" },
  { name: "Shivajinagar", pincode: "411005" },
  { name: "Bavdhan", pincode: "411021" },
  { name: "SB Road", pincode: "411016" },
];

const ALL_PUNE_AREAS = Object.entries(PUNE_AREA_COORDS).map(([name, info]) => ({
  name,
  pincode: info.pincode,
}));

const SERVICE_TABS = [
  { id: "all", label: "Most popular" },
  { id: "everyday", label: "Everyday wash" },
  { id: "dryclean", label: "Dry cleaning" },
  { id: "footwear", label: "Shoe & bag care" },
  { id: "home", label: "Home & curtains" },
];

const HOW_IT_WORKS = [
  {
    step: "01",
    tabLabel: "Book slot",
    title: "Schedule a doorstep window",
    description:
      "Pick your Pune address, choose 24-hour Standard or 4-hour Instant, and lock your 18:00–22:00 slot. No pre-weighing or counting needed before pickup — our rider weighs and counts at your doorstep.",
    points: [
      "Regular 24h or 4-hour Andes Instant",
      "Free pickup & drop on ₹300+ (₹149+ with Pass)",
    ],
    caption: "Tagged at your doorstep, zero sorting required",
    image: washFoldPhoto,
    video: null,
    alt: "Folded cotton laundry placed into an Andes navy canvas bag",
  },
  {
    step: "02",
    tabLabel: "RO wash",
    title: "Cleaned in your own dedicated drum",
    description:
      "Hand your bag over with your private 6-digit OTP. Every load is tagged individually, washed in RO-filtered water, and steam pressed to finish.",
    points: [
      "100% separate drum, never mixed",
      "Live status updates on web & mobile",
    ],
    caption: "Industrial steam finish & fabric-safe RO wash",
    image: washIronPhoto,
    video: "/media/steam-press.mp4",
    alt: "Garments carefully steam pressed at our Pune store",
  },
  {
    step: "03",
    tabLabel: "Return",
    title: "Back at your door, ready to wear",
    description:
      "Crisply folded or hanger-pressed garments return on time with your delivery OTP. Pay effortlessly online, via Andes Wallet, or at the door.",
    points: [
      "Up to 10× Andes Assured garment cover",
      "Free 24-hour re-wash if anything is missed",
    ],
    caption: "OTP-verified doorstep return in 24 hours",
    image: ironPhoto,
    video: "/media/delivery.mp4",
    alt: "Freshly pressed garments ready for doorstep delivery",
  },
];

const GUARANTEES = [
  {
    icon: FaTint,
    title: "Separate drum, always",
    body: "Your clothes never share a wash with another household. Every bag is tagged at your doorstep before leaving.",
  },
  {
    icon: FaLock,
    title: "6-digit OTP handover",
    body: "Private pickup and drop codes appear live in the Andes app and your web account before the rider arrives.",
  },
  {
    icon: FaShieldAlt,
    title: "Andes Assured cover",
    body: "5-point store inspection, complimentary 24-hour re-wash on missed stains, and up to 10× garment protection.",
  },
  {
    icon: FaSyncAlt,
    title: "One synced account",
    body: "Sign in once with your mobile number. Your wallet, Pune addresses, coupons, and monthly plans stay synced.",
  },
];

const PARTNERS = [
  { name: "ibis Hotel", logo: ibisLogo, darkTile: false },
  { name: "Treebo", logo: treeboLogo, darkTile: false },
  { name: "FabHotels", logo: fabLogo, darkTile: false },
  { name: "Zolo Stays", logo: zoloLogo, darkTile: true },
  { name: "Hostel99", logo: hostel99Logo, darkTile: false },
  { name: "Aaalay", logo: aaalayLogo, darkTile: false },
];

function getIstNewYearCountdown() {
  const targetMs = Date.parse("2027-01-01T00:00:00+05:30");
  const diff = targetMs - Date.now();
  if (diff <= 0) return "Welcome 2027 · Fresh Start";
  const totalHours = Math.floor(diff / 3600000);
  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  if (days > 0) return `${days}d ${String(hours).padStart(2, "0")}h to 2027`;
  const mins = Math.floor((diff % 3600000) / 60000);
  return `${String(hours).padStart(2, "0")}h ${String(mins).padStart(2, "0")}m to 2027`;
}

const LandingPage = () => {
  const navigate = useNavigate();
  const { currentUser } = useAuth();
  const { cart, cartMode, addToCart, updateQuantity } = useOrder();
  const { services } = useServiceCatalog();
  const { isWinter, isNewYear, features, newYearFeatures } = useHoliday();
  const showAccents = isWinter && features?.festiveAccents !== false;
  const showNewYearAccents = isNewYear && newYearFeatures?.festiveAccents !== false;
  const showSnow =
    (isWinter && features?.snowfall !== false) ||
    (isNewYear && newYearFeatures?.confettiSparkles !== false);
  const [nyCountdown, setNyCountdown] = useState(getIstNewYearCountdown);

  useEffect(() => {
    if (!showNewYearAccents) return undefined;
    setNyCountdown(getIstNewYearCountdown());
    const t = window.setInterval(() => setNyCountdown(getIstNewYearCountdown()), 30000);
    return () => window.clearInterval(t);
  }, [showNewYearAccents]);

  const [mode, setMode] = useState("regular");
  const [areaQuery, setAreaQuery] = useState("");
  const [coverageResult, setCoverageResult] = useState(null);
  const [detectingLoc, setDetectingLoc] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeServiceTab, setActiveServiceTab] = useState("all");
  const [activeStepIndex, setActiveStepIndex] = useState(1);
  const [coupons, setCoupons] = useState(DEFAULT_HOME_COUPONS);
  const [copiedCode, setCopiedCode] = useState(null);
  const [stdHours, setStdHours] = useState(DEFAULT_APP_CONFIG.standardTurnaroundHours);
  const [instantEnabled, setInstantEnabled] = useState(DEFAULT_APP_CONFIG.instantEnabled);
  const [instantPausedMessage, setInstantPausedMessage] = useState(DEFAULT_APP_CONFIG.instantPausedMessage);

  useEffect(() => {
    let alive = true;
    fetchAppConfig()
      .then((cfg) => {
        if (!alive) return;
        if (cfg?.standardTurnaroundHours) {
          setStdHours(Number(cfg.standardTurnaroundHours));
        }
        if (typeof cfg?.instantEnabled === "boolean") {
          setInstantEnabled(cfg.instantEnabled);
          if (!cfg.instantEnabled) setMode("regular");
        }
        if (cfg?.instantPausedMessage) {
          setInstantPausedMessage(cfg.instantPausedMessage);
        }
      })
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const howItWorks = useMemo(
    () =>
      HOW_IT_WORKS.map((item) => {
        if (item.step === "01") {
          return {
            ...item,
            description: `Pick your Pune address, choose ${stdHours}-hour Standard or 4-hour Instant, and lock your 18:00–22:00 slot. No pre-weighing or counting needed before pickup — our rider weighs and counts at your doorstep.`,
            points: [`Regular ${stdHours}h or 4-hour Andes Instant`, item.points[1]],
          };
        }
        if (item.step === "03") {
          return {
            ...item,
            caption: `OTP-verified doorstep return in ${stdHours} hours`,
          };
        }
        return item;
      }),
    [stdHours]
  );

  const inputWrapRef = useRef(null);
  const stepHoverTimerRef = useRef(null);
  const stepVideoRefs = useRef({});
  const isInstant = mode === "instant";

  // Smooth hover-intent switching (160ms) so cursor sweeps don't stutter; click switches immediately
  const handleStepHover = (idx) => {
    if (stepHoverTimerRef.current) window.clearTimeout(stepHoverTimerRef.current);
    stepHoverTimerRef.current = window.setTimeout(() => {
      setActiveStepIndex(idx);
    }, 160);
  };

  const handleStepLeave = () => {
    if (stepHoverTimerRef.current) {
      window.clearTimeout(stepHoverTimerRef.current);
      stepHoverTimerRef.current = null;
    }
  };

  const handleStepClick = (idx) => {
    if (stepHoverTimerRef.current) {
      window.clearTimeout(stepHoverTimerRef.current);
      stepHoverTimerRef.current = null;
    }
    setActiveStepIndex(idx);
  };

  // Play only the active step's video while keeping all slides mounted for silky crossfades
  useEffect(() => {
    Object.entries(stepVideoRefs.current).forEach(([idxStr, videoEl]) => {
      if (!videoEl) return;
      if (Number(idxStr) === activeStepIndex) {
        videoEl.play?.().catch(() => {});
      } else {
        videoEl.pause?.();
      }
    });
  }, [activeStepIndex]);

  useEffect(() => {
    return () => {
      if (stepHoverTimerRef.current) window.clearTimeout(stepHoverTimerRef.current);
    };
  }, []);

  // Earliest real pickup slot for the selected mode
  const nextPickupSummary = useMemo(() => {
    const opts = buildPickupDateOptions(isInstant);
    const firstDay = opts[0];
    const firstWin = firstDay?.windows?.[0]?.label;
    return firstDay && firstWin ? `${firstDay.label}, ${firstWin}` : "Today, 18:00 - 22:00";
  }, [isInstant]);

  // Automatic location detection on mount
  useEffect(() => {
    const saved = getSavedDetectedLocation();
    if (saved?.serviceable && saved?.display) {
      setAreaQuery(saved.display);
      setCoverageResult({
        ok: true,
        area: saved.area,
        pincode: saved.pincode,
        autoDetected: true,
      });
      return;
    }

    let active = true;
    setDetectingLoc(true);
    detectUserLocation()
      .then((res) => {
        if (!active) return;
        if (res.display) setAreaQuery(res.display);
        if (res.serviceable) {
          setCoverageResult({
            ok: true,
            area: res.area,
            pincode: res.pincode,
            autoDetected: true,
          });
        } else {
          setCoverageResult({
            ok: false,
            message: res.message,
          });
        }
      })
      .catch(() => {})
      .finally(() => {
        if (active) setDetectingLoc(false);
      });

    return () => {
      active = false;
    };
  }, []);

  // Close autocomplete dropdown on outside click
  useEffect(() => {
    const onDocClick = (e) => {
      if (inputWrapRef.current && !inputWrapRef.current.contains(e.target)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener("mousedown", onDocClick);
    return () => document.removeEventListener("mousedown", onDocClick);
  }, []);

  useEffect(() => {
    let active = true;
    fetchHomeCoupons(Boolean(currentUser?.uid)).then((list) => {
      if (active && list?.length) setCoupons(list);
    });
    return () => {
      active = false;
    };
  }, [currentUser?.uid]);

  const handleManualDetectLocation = async () => {
    setDetectingLoc(true);
    setShowSuggestions(false);
    try {
      const res = await detectUserLocation();
      if (res.display) setAreaQuery(res.display);
      if (res.serviceable) {
        setCoverageResult({
          ok: true,
          area: res.area,
          pincode: res.pincode,
          autoDetected: true,
        });
        toast.success(`Location detected: ${res.area}`);
      } else {
        setCoverageResult({
          ok: false,
          message: res.message,
        });
      }
    } catch (err) {
      toast.info(err?.message || "Enter your Pune pincode or select an area below.");
    } finally {
      setDetectingLoc(false);
    }
  };

  const filteredSuggestions = useMemo(() => {
    const q = areaQuery.trim().toLowerCase();
    if (!q || q.length < 1) return QUICK_PUNE_AREAS;
    return ALL_PUNE_AREAS.filter(
      (a) => a.name.toLowerCase().includes(q) || a.pincode.includes(q)
    ).slice(0, 6);
  }, [areaQuery]);

  const selectPuneArea = (area) => {
    const display = `${area.name}, ${area.pincode}`;
    const areaLabel = `${area.name} (${area.pincode})`;
    setAreaQuery(display);
    setCoverageResult({
      ok: true,
      area: areaLabel,
      pincode: area.pincode,
    });
    saveDetectedLocation({
      serviceable: true,
      area: areaLabel,
      shortArea: area.name,
      pincode: area.pincode,
      display,
    });
    setShowSuggestions(false);
  };

  // Live Firestore rates for featured services
  const featuredServices = useMemo(() => {
    const regular = services.filter((s) => !s.instantOnly && Number(s.price) > 0);
    const findItem = (predicate) => regular.find(predicate) || null;

    const wf = findItem(
      (s) => (s.name || "").toLowerCase().includes("wash & fold") && s.unit === "kg"
    );
    const wi = findItem(
      (s) => (s.name || "").toLowerCase().includes("wash & iron") && s.unit === "kg"
    );
    const steamIron = findItem(
      (s) =>
        ((s.name || "").toLowerCase().includes("steam") ||
          (s.name || "").toLowerCase().includes("iron")) &&
        !(s.name || "").toLowerCase().includes("wash") &&
        Number(s.price) >= 8
    );
    const curtain = findItem(
      (s) => (s.name || "").toLowerCase().includes("curtain") && Number(s.price) >= 40
    );
    const shoe = findItem(
      (s) =>
        (s.mainCategory === "footwear" ||
          (s.name || "").toLowerCase().includes("shoe") ||
          (s.name || "").toLowerCase().includes("sneaker")) &&
        Number(s.price) >= 99
    );
    const dryCleanItems = regular.filter(
      (s) =>
        (s.mainCategory === "dry cleaning" ||
          (s.name || "").toLowerCase().includes("dry clean")) &&
        Number(s.price) >= 30
    );
    const minDryClean =
      dryCleanItems.length > 0
        ? Math.round(Math.min(...dryCleanItems.map((s) => Number(s.price))))
        : 49;

    return [
      {
        id: wf?.id || "home_wash_fold",
        catalogItem: wf,
        category: "everyday",
        title: "Wash & Fold",
        turnaround: `${stdHours}h · 4h Instant`,
        price: wf ? Math.round(Number(wf.price)) : 59,
        unit: "kg",
        pricePrefix: "",
        description: "Everyday clothes & linens washed separately in RO water and folded crisp.",
        image: cellWashFold,
        to: "/services?category=general&search=Wash%20%26%20Fold",
      },
      {
        id: wi?.id || "home_wash_iron",
        catalogItem: wi,
        category: "everyday",
        title: "Wash & Iron",
        turnaround: `${stdHours}h · 4h Instant`,
        price: wi ? Math.round(Number(wi.price)) : 89,
        unit: "kg",
        pricePrefix: "",
        description: "RO wash finished with industrial steam press, ready to hang.",
        image: cellWashIron,
        to: "/services?category=general&search=Wash%20%26%20Iron",
      },
      {
        id: "home_dry_clean",
        catalogItem: null,
        category: "dryclean",
        title: "Dry Cleaning",
        turnaround: `${stdHours}h care`,
        price: minDryClean,
        unit: "pc",
        pricePrefix: "From ",
        description: "Shirts ₹59, sarees ₹149, blazers ₹249. Solvent-safe specialist care.",
        image: cellDryClean,
        to: "/services?category=dry%20cleaning",
      },
      {
        id: shoe?.id || "home_shoe_clean",
        catalogItem: shoe,
        category: "footwear",
        title: "Shoe & Bag Care",
        turnaround: `${stdHours}h care`,
        price: shoe ? Math.round(Number(shoe.price)) : 199,
        unit: "pair",
        pricePrefix: "From ",
        description: "Deep foam cleaning, deodorising, and sole restoration for sneakers & bags.",
        image: cellShoe,
        to: "/services?category=footwear",
      },
      {
        id: steamIron?.id || "home_steam_iron",
        catalogItem: steamIron,
        category: "everyday",
        title: "Steam Iron",
        turnaround: `${stdHours}h · 4h Instant`,
        price: steamIron ? Math.round(Number(steamIron.price)) : 10,
        unit: "pc",
        pricePrefix: "",
        description: "Wrinkle-free steam pressing for office shirts, kurtas & trousers.",
        image: ironPhoto,
        to: "/services?category=general&search=Iron",
      },
      {
        id: curtain?.id || "home_curtain_clean",
        catalogItem: curtain,
        category: "home",
        title: "Home & Curtains",
        turnaround: `${stdHours}h care`,
        price: 35,
        unit: "pc",
        pricePrefix: "From ",
        description: "Bedsheets from ₹35 and heavy curtains from ₹149.",
        image: cellCurtains,
        to: "/services?search=Curtain",
      },
    ];
  }, [services]);

  const displayedServices = useMemo(() => {
    if (activeServiceTab === "all") return featuredServices.slice(0, 4);
    return featuredServices.filter((s) => s.category === activeServiceTab);
  }, [featuredServices, activeServiceTab]);

  const checkCoverage = (rawInput) => {
    const val = String(rawInput || "").trim();
    if (!val) {
      navigate(isInstant ? "/services?mode=instant" : "/services");
      return;
    }

    const digits = val.replace(/\D/g, "");
    if (digits.length === 6) {
      if (isServiceablePunePincode(digits)) {
        const areaName = Object.entries(PUNE_AREA_COORDS).find(
          ([, v]) => v.pincode === digits
        )?.[0];
        const areaLabel = areaName ? `${areaName} (${digits})` : `Pune ${digits}`;
        setCoverageResult({ ok: true, area: areaLabel, pincode: digits });
        saveDetectedLocation({
          serviceable: true,
          area: areaLabel,
          shortArea: areaName || `Pune ${digits}`,
          pincode: digits,
          display: areaName ? `${areaName}, ${digits}` : `Pune, ${digits}`,
        });
        return;
      }
      setCoverageResult({
        ok: false,
        message: "Not available in your area yet. Try a nearby Pune area below, or explore our services.",
      });
      return;
    }

    const lower = val.toLowerCase();
    const matchedArea = ALL_PUNE_AREAS.find((a) => a.name.toLowerCase().includes(lower));
    if (matchedArea) {
      selectPuneArea(matchedArea);
      return;
    }

    setCoverageResult({
      ok: false,
      message: "Not available in your area yet. Try a nearby Pune area below, or explore our services.",
    });
  };

  const handleHeroSubmit = (e) => {
    e.preventDefault();
    if (showSnow && e.currentTarget) {
      const r = e.currentTarget.getBoundingClientRect();
      emitSnowPuff(r.left + r.width / 2, r.top + 4, 18);
    }
    trackEvent("Pickup Availability Checked", {
      area_query: String(areaQuery || "").trim() || null,
      mode: isInstant ? "instant" : "regular",
      already_verified: Boolean(coverageResult?.ok),
    });
    setShowSuggestions(false);
    if (coverageResult?.ok) {
      navigate(isInstant ? "/services?mode=instant" : "/services");
      return;
    }
    checkCoverage(areaQuery);
  };

  const handleQuickAdd = (svc) => {
    if (!svc.catalogItem) {
      navigate(svc.to);
      return;
    }
    if (cartMode === "instant") {
      navigate("/services?mode=instant");
      return;
    }
    const itemPayload = {
      id: svc.catalogItem.id,
      serviceId: svc.catalogItem.serviceId || svc.catalogItem.id,
      name: svc.catalogItem.name,
      displayName: svc.catalogItem.displayName || svc.catalogItem.name,
      price: Number(svc.catalogItem.price),
      unit: svc.catalogItem.unit || svc.unit,
      mainCategory: svc.catalogItem.mainCategory || "general",
      isSpecialKgService: Boolean(svc.catalogItem.isSpecialKgService || svc.unit === "kg"),
      image: svc.image,
    };
    const res = addToCart(itemPayload, 1, "regular", { asPlan: false });
    if (res?.conflict) {
      if (res.conflictType === "billing_mode") {
        toast.warn(
          ({ closeToast }) => (
            <div className="space-y-2">
              <p className="font-semibold text-sm text-[#0B2545]">Replace cart items?</p>
              <p className="text-xs text-slate-600">
                Your cart has subscription items. Clear the cart to add paid items?
              </p>
              <button
                type="button"
                onClick={() => {
                  addToCart(itemPayload, 1, "regular", { asPlan: false, forceReplace: true });
                  closeToast();
                  toast.success(`Added ${svc.title} to your cart`);
                }}
                className="w-full bg-brand text-white text-xs font-semibold py-2 rounded-lg"
              >
                Clear cart &amp; add
              </button>
            </div>
          ),
          { autoClose: 6000, closeOnClick: false }
        );
      } else {
        toast.info("Your cart is locked to Instant mode. Clear cart to add Regular services.");
      }
    } else {
      toast.success(`Added ${svc.title} to your cart`);
    }
  };

  const handleCopyCoupon = async (code, desc) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      trackEvent("Coupon Copied", { coupon_code: code });
      setTimeout(() => setCopiedCode((prev) => (prev === code ? null : prev)), 2000);
      toast.success(`Code ${code} copied! ${desc || "Apply it at checkout."}`);
    } catch {
      toast.info(`Use code ${code} at checkout`);
    }
  };

  const washFoldRate = featuredServices[0]?.price || 59;
  const washIronRate = featuredServices[1]?.price || 89;
  const dryCleanRate = featuredServices[2]?.price || 49;
  const activeStep = howItWorks[activeStepIndex] || howItWorks[0];

  return (
    <div className="bg-white text-[#081B33] font-sans overflow-x-hidden">
      <Helmet>
        <title>Andes Laundry Pune — Laundry, Dry Cleaning &amp; Shoe Care in Kothrud &amp; Karve Nagar</title>
        <meta
          name="description"
          content={`No laundry load with Andes on board. Doorstep laundry, steam ironing, dry cleaning & shoe care in Kothrud, Karve Nagar, Bavdhan, Shivaji Nagar, Nanded City & Pune. Back in ${stdHours} hours, separate RO wash, min order ₹149.`}
        />
        <link rel="canonical" href="https://andes.co.in/" />
      </Helmet>

      {/* ═══════════════════════════════════════════════════════════════════════
          1. FULL-BLEED CINEMATIC HERO — Ambient Motion Canvas + Floating Pill
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative min-h-[100svh] sm:min-h-[640px] lg:min-h-[86vh] flex flex-col justify-between bg-[#07172C] text-white overflow-hidden">
        {/* Full-Bleed Ambient Video Layer */}
        <div className="absolute inset-0 overflow-hidden">
          <img
            src={PrimaryElement}
            alt="Freshly folded laundry beside an Andes navy canvas pickup bag"
            width="1200"
            height="800"
            className="w-full h-full object-cover object-center scale-[1.06] sm:hidden"
          />
          <video
            autoPlay
            loop
            muted
            playsInline
            preload="none"
            poster={PrimaryElement}
            className="hidden sm:block w-full h-full object-cover object-center scale-[1.12]"
          >
            <source src="/media/hero-ambient.mp4" type="video/mp4" />
          </video>
          {/* Directional Editorial Scrim: Deep Ink Left -> Clear Warm Photo Right */}
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(90deg, rgba(6,20,38,0.88) 0%, rgba(6,20,38,0.68) 46%, rgba(6,20,38,0.22) 100%)",
            }}
          />
          <div
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(180deg, rgba(6,20,38,0.45) 0%, rgba(6,20,38,0.05) 35%, rgba(6,20,38,0.75) 100%)",
            }}
          />
        </div>

        {/* Hero Main Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pt-20 pb-6 sm:pt-36 sm:pb-12 lg:pt-40 lg:pb-14 flex-1 flex flex-col justify-center">
          <div className="max-w-2xl space-y-4 sm:space-y-6">
            {/* Clean Trust Eyebrow Pill */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/10 backdrop-blur-md border border-white/15 text-[11px] sm:text-xs font-medium text-white/90">
              {showNewYearAccents ? (
                <>
                  <FaStar className="text-amber-300 shrink-0 holiday-ny-shimmer" size={11} />
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-300 shrink-0" />
                  <span>{nyCountdown}</span>
                </>
              ) : showAccents ? (
                <>
                  <FaSnowflake className="text-sky-300 shrink-0" size={11} />
                  <span className="w-1.5 h-1.5 rounded-full bg-rose-500 shrink-0" />
                  <span>Holiday Special · Pune Winter Laundry</span>
                </>
              ) : (
                <>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>No laundry load with Andes on board</span>
                </>
              )}
              <span className="text-white/35">·</span>
              <span className="inline-flex items-center gap-1 font-semibold text-white">
                <FaStar className="text-amber-400 -mt-0.5" size={10} />
                4.8 (10,000+ orders)
              </span>
            </div>

            {/* Bold Confident Display Headline */}
            <div className="space-y-2.5 sm:space-y-4">
              <h1 className="font-display text-[2.1rem] sm:text-[3.75rem] lg:text-[4.45rem] font-extrabold text-white leading-[1.06] sm:leading-[1.02] tracking-[-0.035em] sm:tracking-[-0.04em]">
                The smartest way to do laundry&nbsp;{" "}
                <span className="text-[#7CC4FF]">
                  {isInstant ? "in 4 hours." : "in Pune."}
                </span>
              </h1>

              <p className="text-[14px] sm:text-[18px] text-slate-200/90 leading-[1.55] max-w-xl font-normal">
                Collected at your door, washed in your own RO drum, and returned folded or steam-pressed{" "}
                {isInstant ? "within 4 hours." : `within ${stdHours} hours.`}
              </p>
            </div>

            {/* Floating White Rinse-Style Booking Dock */}
            <div className="space-y-3 pt-2 max-w-xl">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="inline-flex p-1 rounded-full bg-white/12 backdrop-blur-md border border-white/15">
                  <button
                    type="button"
                    onClick={() => setMode("regular")}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      !isInstant
                        ? "bg-white text-[#081B33] shadow-sm"
                        : "text-white/80 hover:text-white"
                    }`}
                  >
                    <FaClock size={10} className={!isInstant ? "text-[#0A6FD8]" : ""} />
                    <span>Standard · {stdHours}h</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (!instantEnabled) {
                        toast.info(instantPausedMessage);
                        return;
                      }
                      setMode("instant");
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all ${
                      isInstant
                        ? "bg-[#0A6FD8] text-white shadow-sm"
                        : "text-white/80 hover:text-white"
                    } ${!instantEnabled ? "opacity-75" : ""}`}
                  >
                    <FaBolt size={10} className={isInstant ? "text-amber-300" : ""} />
                    <span>{instantEnabled ? "Instant · 4h" : "Instant · Paused"}</span>
                  </button>
                </div>

                <span className="text-xs text-slate-200/85">
                  Next pickup:{" "}
                  <strong className="text-white font-semibold">{nextPickupSummary}</strong>
                </span>
              </div>

              {/* Elevated Single Pill Bar */}
              <form
                onSubmit={handleHeroSubmit}
                data-snow-pile
                className="relative bg-white rounded-2xl sm:rounded-full p-1.5 flex flex-col sm:flex-row items-stretch sm:items-center gap-1.5 shadow-[0_24px_60px_rgba(4,16,32,0.42)]"
              >
                <SnowCap variant="pill" />
                <div ref={inputWrapRef} className="relative flex-1">
                  <FaMapMarkerAlt className="absolute left-4 top-1/2 -translate-y-1/2 text-[#0A6FD8] text-sm pointer-events-none" />
                  <label htmlFor="hero-area-search" className="sr-only">Enter Pune area or pincode</label>
                  <input
                    id="hero-area-search"
                    type="text"
                    value={areaQuery}
                    onFocus={(e) => {
                      setShowSuggestions(true);
                      if (showSnow) {
                        const r = e.currentTarget.getBoundingClientRect();
                        emitSnowPuff(r.left + r.width * 0.35, r.top, 8);
                      }
                    }}
                    onChange={(e) => {
                      setAreaQuery(e.target.value);
                      setCoverageResult(null);
                      setShowSuggestions(true);
                    }}
                    placeholder={
                      detectingLoc
                        ? "Detecting your Pune location..."
                        : "Area or pincode (411038)"
                    }
                    className="w-full pl-10 pr-24 py-3 sm:py-3.5 rounded-full bg-transparent text-[16px] sm:text-sm font-medium text-[#081B33] placeholder:text-slate-500 outline-none"
                  />

                  <button
                    type="button"
                    onClick={handleManualDetectLocation}
                    disabled={detectingLoc}
                    title="Detect my current location"
                    className="absolute right-2 top-1/2 -translate-y-1/2 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[#0A6FD8] hover:bg-[#EDF5FD] text-xs font-semibold transition-colors disabled:opacity-60"
                  >
                    {detectingLoc ? (
                      <FaSpinner className="animate-spin" size={11} />
                    ) : (
                      <FaCrosshairs size={11} />
                    )}
                    <span>{detectingLoc ? "..." : "Locate"}</span>
                  </button>

                  {/* Pune Locality Autocomplete Dropdown */}
                  {showSuggestions && filteredSuggestions.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-2.5 bg-white rounded-2xl border border-slate-200 shadow-2xl py-1.5 z-40 max-h-56 overflow-y-auto text-[#081B33]">
                      {filteredSuggestions.map((area) => (
                        <button
                          key={`${area.name}-${area.pincode}`}
                          type="button"
                          onClick={() => selectPuneArea(area)}
                          className="w-full px-4 py-2.5 text-left text-sm hover:bg-slate-50 flex items-center justify-between transition-colors"
                        >
                          <span className="font-semibold text-[#081B33] flex items-center gap-2">
                            <FaMapMarkerAlt className="text-slate-400 text-xs" />
                            {area.name}, Pune
                          </span>
                          <span className="text-xs font-mono text-slate-500">
                            {area.pincode}
                          </span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <button
                  type="submit"
                  onClick={() => window.fbq && window.fbq("track", "Schedule")}
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl sm:rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white text-sm font-semibold transition-colors shrink-0 shadow-sm"
                >
                  <span>{coverageResult?.ok ? "Choose services" : "Book pickup"}</span>
                  <FaArrowRight size={11} />
                </button>
              </form>

              {coverageResult && (
                coverageResult.ok ? (
                  <div className="rounded-2xl px-4 py-2.5 text-xs font-medium flex flex-wrap items-center justify-between gap-2 backdrop-blur-md bg-emerald-500/20 text-emerald-100 border border-emerald-400/30">
                    <span className="inline-flex items-center gap-1.5">
                      <FaCheckCircle className="text-emerald-300 shrink-0" />
                      Pickup available in {coverageResult.area}
                    </span>
                    <Link
                      to={isInstant ? "/services?mode=instant" : "/services"}
                      data-amp-event="CTA Clicked"
                      data-amp-section="hero"
                      data-amp-tag="hero_coverage_start_order"
                      className="text-white font-semibold underline underline-offset-2 hover:text-[#7CC4FF] shrink-0"
                    >
                      Start order &rarr;
                    </Link>
                  </div>
                ) : (
                  <div className="rounded-2xl px-4 py-3 text-xs backdrop-blur-md bg-white/10 border border-white/15 text-slate-100 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <p className="font-display font-semibold text-white text-[13px]">
                          Not available in your area yet
                        </p>
                        <p className="text-slate-300 text-[11.5px] mt-0.5">
                          Try a nearby Pune area below, or check out our services.
                        </p>
                      </div>
                      <Link
                        to={isInstant ? "/services?mode=instant" : "/services"}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white text-[#081B33] hover:bg-[#EDF5FD] font-semibold text-[11px] transition-colors shrink-0"
                      >
                        <span>Explore services</span>
                        <FaArrowRight size={9} />
                      </Link>
                    </div>
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pt-0.5">
                      {QUICK_PUNE_AREAS.map((area) => (
                        <button
                          key={`suggest-${area.name}`}
                          type="button"
                          onClick={() => selectPuneArea(area)}
                          className="px-2.5 py-1 rounded-full bg-white/10 hover:bg-white text-white/90 hover:text-[#081B33] border border-white/15 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors"
                        >
                          {area.name}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              )}

              {/* Quick Pune Area Pills */}
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar flex-nowrap pt-1 -mx-4 px-4 sm:mx-0 sm:px-0" data-amp-section="hero_area_pills">
                <span className="text-[11px] font-medium text-white/60 shrink-0">
                  Popular:
                </span>
                {QUICK_PUNE_AREAS.map((area) => {
                  const selected =
                    coverageResult?.pincode === area.pincode &&
                    areaQuery.startsWith(area.name);
                  return (
                    <button
                      key={area.name}
                      type="button"
                      onClick={() => {
                        trackEvent("Area Chip Clicked", { area: area.name, pincode: area.pincode });
                        selectPuneArea(area);
                      }}
                      className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap shrink-0 transition-all ${
                        selected
                          ? "bg-white text-[#081B33] font-semibold"
                          : "bg-white/10 text-white/85 hover:bg-white/20 border border-white/10"
                      }`}
                    >
                      {area.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Crisp High-Contrast Live Rate Bar Anchored at Hero Base */}
        <div
          className={`relative z-10 border-t bg-[#061426]/70 backdrop-blur-xl ${
            isNewYear
              ? "border-amber-200/35 shadow-[inset_0_1px_0_rgba(253,230,138,0.4)]"
              : isWinter
              ? "border-sky-200/25 shadow-[inset_0_1px_0_rgba(224,242,254,0.35)]"
              : "border-white/15"
          }`}
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-3 lg:grid-cols-4 divide-x divide-white/10 py-3.5 sm:py-4">
              <Link
                to="/services?category=general&search=Wash%20%26%20Fold"
                className="pr-3 sm:px-4 first:pl-0 group flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5"
              >
                <span className="text-[11px] sm:text-xs text-slate-300 group-hover:text-white transition-colors">
                  Wash &amp; Fold
                </span>
                <span className="font-display text-sm sm:text-base font-bold text-white tabular-nums">
                  ₹{washFoldRate}
                  <span className="text-[11px] font-normal text-slate-400">/kg</span>
                </span>
              </Link>
              <Link
                to="/services?category=general&search=Wash%20%26%20Iron"
                className="px-3 sm:px-5 group flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5"
              >
                <span className="text-[11px] sm:text-xs text-slate-300 group-hover:text-white transition-colors">
                  Wash &amp; Iron
                </span>
                <span className="font-display text-sm sm:text-base font-bold text-white tabular-nums">
                  ₹{washIronRate}
                  <span className="text-[11px] font-normal text-slate-400">/kg</span>
                </span>
              </Link>
              <Link
                to="/services?category=dry%20cleaning"
                className="pl-3 sm:px-5 group flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-0.5"
              >
                <span className="text-[11px] sm:text-xs text-slate-300 group-hover:text-white transition-colors">
                  Dry Cleaning
                </span>
                <span className="font-display text-sm sm:text-base font-bold text-white tabular-nums">
                  ₹{dryCleanRate}
                  <span className="text-[11px] font-normal text-slate-400">+</span>
                </span>
              </Link>
              <div className="hidden lg:flex items-baseline justify-between pl-5 pr-16">
                <span className="text-xs text-slate-300">Pickup &amp; Drop</span>
                <span className="font-display text-base font-bold text-emerald-300">
                  Free <span className="text-[11px] font-normal text-slate-400">on ₹300+</span>
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          2. SERVICES — Editorial Split Cards (Desktop) + Compact List (Mobile)
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-10 sm:py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-3 sm:gap-4 mb-5 sm:mb-9">
            <div className="space-y-1.5 sm:space-y-2 max-w-xl">
              {showNewYearAccents ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FDF8EC] border border-[#E8D59E] text-[#8A6612] text-[11px] font-semibold">
                  <FaStar size={10} className="text-[#D4AF37]" />
                  <span>New Year Party &amp; Evening Wear Care</span>
                </div>
              ) : showAccents ? (
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sky-50 border border-sky-200 text-[#0A6FD8] text-[11px] font-semibold">
                  <FaSnowflake size={10} className="text-sky-500" />
                  <span>Winter Wardrobe &amp; Blanket Care</span>
                </div>
              ) : null}
              <h2 className="font-display text-[1.65rem] sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.08]">
                Care for everything in your closet.
              </h2>
              <p className="text-xs sm:text-base text-[#526071]">
                Live Pune store pricing, synced across web and the Andes app.
              </p>
            </div>

            <Link
              to="/services"
              className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#0A6FD8] hover:text-[#0859B0] transition-colors shrink-0 group"
            >
              <span>Full rate card</span>
              <FaArrowRight
                size={11}
                className="group-hover:translate-x-0.5 transition-transform"
              />
            </Link>
          </div>

          {/* Tactile Pill Filter Tabs */}
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 mb-5 sm:mb-9 -mx-4 px-4 sm:mx-0 sm:px-0">
            {SERVICE_TABS.map((t) => {
              const active = activeServiceTab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setActiveServiceTab(t.id)}
                  className={`px-4 py-2 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 transition-all ${
                    active
                      ? "bg-[#081B33] text-white shadow-sm"
                      : "bg-[#F3F6FA] text-[#526071] hover:bg-[#E7EEF6] hover:text-[#081B33]"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          {/* Responsive Editorial Cards: Compact Horizontal Rows on Mobile, Spacious 2-Col Editorial Cards on Desktop */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-6">
            {displayedServices.map((svc) => {
              const cartItem = svc.catalogItem
                ? cart.find((i) => i.id === svc.catalogItem.id)
                : null;
              const qty = cartItem ? Number(cartItem.quantity || 0) : 0;

              return (
                <div
                  key={svc.id}
                  data-snow-pile
                  className={`relative group rounded-2xl sm:rounded-3xl bg-[#F7F8FA] hover:bg-[#F1F5FA] border p-3 sm:p-4 flex items-stretch gap-3.5 sm:gap-5 transition-all duration-300 ${
                    isNewYear
                      ? "border-[#E8DFC8] hover:border-[#D4AF37]"
                      : isWinter
                      ? "border-sky-200/70 hover:border-sky-300"
                      : "border-slate-200/75 hover:border-[#0A6FD8]/30"
                  }`}
                >
                  <SnowCap variant="ledge" />
                  {/* Square Photo Thumbnail (Compact 88px on mobile, generous 176px on desktop) */}
                  <Link
                    to={svc.to}
                    className="relative w-[88px] h-[88px] sm:w-44 sm:h-44 rounded-xl sm:rounded-2xl overflow-hidden bg-[#EAE5DB] shrink-0 block"
                  >
                    <img
                      src={svc.image}
                      alt={svc.title}
                      className="w-full h-full object-cover scale-[1.02] group-hover:scale-[1.07] transition-transform duration-700 ease-out"
                      loading="eager"
                    />
                  </Link>

                  {/* Right Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5 sm:py-1">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <Link
                            to={svc.to}
                            className="font-display text-[15px] sm:text-xl font-bold text-[#081B33] group-hover:text-[#0A6FD8] transition-colors block truncate"
                          >
                            {svc.title}
                          </Link>
                          <span className="inline-block text-[11px] font-medium text-[#64748B] mt-0.5">
                            {svc.turnaround}
                          </span>
                        </div>
                        <span className="font-display text-[15px] sm:text-lg font-extrabold text-[#081B33] whitespace-nowrap tabular-nums">
                          {svc.pricePrefix}₹{svc.price}
                          <span className="text-[11px] font-medium text-[#64748B]">
                            /{svc.unit}
                          </span>
                        </span>
                      </div>

                      <p className="hidden sm:block text-[13px] text-[#526071] mt-2.5 leading-relaxed line-clamp-2">
                        {svc.description}
                      </p>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-2.5 sm:pt-4">
                      {svc.catalogItem ? (
                        qty > 0 ? (
                          <div className="inline-flex items-center justify-between h-8 sm:h-9 min-w-[104px] rounded-full bg-[#081B33] text-white px-2">
                            <button
                              type="button"
                              onClick={() => updateQuantity(svc.catalogItem.id, qty - 1)}
                              aria-label="Decrease quantity"
                              className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center"
                            >
                              <FaMinus size={9} />
                            </button>
                            <span className="text-xs font-bold tabular-nums px-2">
                              {qty} {svc.unit === "kg" ? "kg" : ""}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(svc.catalogItem.id, qty + 1)}
                              aria-label="Increase quantity"
                              className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center"
                            >
                              <FaPlus size={9} />
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => handleQuickAdd(svc)}
                            className="inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-3.5 sm:px-4 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-xs font-semibold transition-colors"
                          >
                            <FaPlus size={9} />
                            <span>Add</span>
                          </button>
                        )
                      ) : (
                        <Link
                          to={svc.to}
                          className="inline-flex items-center justify-center gap-1.5 h-8 sm:h-9 px-3.5 sm:px-4 rounded-full bg-[#081B33] hover:bg-[#0A6FD8] text-white text-xs font-semibold transition-colors"
                        >
                          <span>Browse</span>
                          <FaArrowRight size={9} />
                        </Link>
                      )}

                      <Link
                        to={svc.to}
                        className="text-xs font-semibold text-[#526071] hover:text-[#0A6FD8] transition-colors"
                      >
                        See rates &rarr;
                      </Link>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <AndesPassSpotlight />

      {/* ═══════════════════════════════════════════════════════════════════════
          3. HOW ANDES WORKS — Deep Ink Interactive Film Stage
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="relative overflow-hidden py-12 sm:py-22 lg:py-28 bg-[#07172C] text-white">
        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-9 lg:mb-14">
            <div className="space-y-2 max-w-xl">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-extrabold text-white tracking-[-0.035em] leading-[1.06]">
                How laundry day disappears.
              </h2>
              <p className="text-sm sm:text-base text-slate-300">
                Three effortless steps from doorstep pickup to crisp, ready-to-wear clothes.
              </p>
            </div>

            <Link
              to="/how-it-works"
              className="inline-flex items-center gap-2 text-sm font-semibold text-[#7CC4FF] hover:text-white transition-colors shrink-0"
            >
              <span>Process &amp; cost calculator</span>
              <FaArrowRight size={11} />
            </Link>
          </div>

          {/* Mobile Tabs (<lg) */}
          <div className="lg:hidden grid grid-cols-3 gap-2 mb-5">
            {howItWorks.map((item, idx) => {
              const active = idx === activeStepIndex;
              return (
                <button
                  key={item.step}
                  type="button"
                  onClick={() => setActiveStepIndex(idx)}
                  className={`py-2.5 px-3 rounded-xl text-left border transition-all ${
                    active
                      ? "bg-[#0A6FD8] border-[#0A6FD8] text-white"
                      : "bg-white/[0.05] border-white/10 text-slate-300"
                  }`}
                >
                  <span
                    className={`block font-mono text-[10px] ${
                      active ? "text-white/80" : "text-slate-400"
                    }`}
                  >
                    {item.step}
                  </span>
                  <span className="block text-xs font-bold mt-0.5 truncate">{item.tabLabel}</span>
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
            {/* Desktop Interactive Chapter List (Left 5 cols) */}
            <div className="hidden lg:flex lg:col-span-5 flex-col gap-3">
              {howItWorks.map((item, idx) => {
                const active = idx === activeStepIndex;
                return (
                  <button
                    key={item.step}
                    type="button"
                    data-snow-pile
                    onClick={() => handleStepClick(idx)}
                    onMouseEnter={() => handleStepHover(idx)}
                    onMouseLeave={handleStepLeave}
                    className={`w-full text-left p-5 rounded-2xl border transition-all duration-500 ease-out ${
                      active
                        ? "bg-white/[0.08] border-white/20 shadow-lg"
                        : "bg-transparent border-white/[0.07] hover:bg-white/[0.04]"
                    }`}
                  >
                    <div className="flex items-start gap-4">
                      <span
                        className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-mono text-xs font-bold shrink-0 transition-colors duration-500 ${
                          active
                            ? "bg-[#0A6FD8] text-white"
                            : "bg-white/10 text-slate-400"
                        }`}
                      >
                        {item.step}
                      </span>
                      <div className="flex-1 min-w-0">
                        <h3
                          className={`font-display text-lg font-bold tracking-[-0.02em] transition-colors duration-500 ${
                            active ? "text-white" : "text-slate-300"
                          }`}
                        >
                          {item.title}
                        </h3>

                        {/* Smooth CSS Grid accordion height & opacity transition */}
                        <div
                          className={`grid transition-[grid-template-rows,opacity,margin] duration-500 ease-out ${
                            active
                              ? "grid-rows-[1fr] opacity-100 mt-2.5"
                              : "grid-rows-[0fr] opacity-0 mt-0"
                          }`}
                        >
                          <div className="overflow-hidden">
                            <div className="space-y-3">
                              <p className="text-sm text-slate-300 leading-relaxed">
                                {item.description}
                              </p>
                              <ul className="space-y-1.5 text-xs font-medium text-slate-200">
                                {item.points.map((pt) => (
                                  <li key={pt} className="flex items-center gap-2">
                                    <FaCheckCircle
                                      className="text-emerald-400 shrink-0"
                                      size={11}
                                    />
                                    <span>{pt}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Live Editorial Media Stage (Right 7 cols) — All 3 slides mounted for gradual 700ms crossfade */}
            <div className="lg:col-span-7">
              <div className="relative" data-snow-pile>
                <SnowCap variant="ledge" className="left-7 right-7" />
                <div className="relative rounded-[1.5rem] sm:rounded-[2rem] overflow-hidden bg-[#0E2340] ring-1 ring-white/15 aspect-[16/10] shadow-[0_28px_70px_-20px_rgba(0,0,0,0.55)]">
                {howItWorks.map((item, idx) => {
                  const isCurrent = idx === activeStepIndex;
                  return (
                    <div
                      key={item.step}
                      aria-hidden={!isCurrent}
                      className={`absolute inset-0 transition-all duration-700 ease-out will-change-[opacity,transform] ${
                        isCurrent
                          ? "opacity-100 scale-[1.02] z-10"
                          : "opacity-0 scale-[1.06] z-0 pointer-events-none"
                      }`}
                    >
                      {item.video ? (
                        <video
                          ref={(el) => {
                            stepVideoRefs.current[idx] = el;
                          }}
                          autoPlay={isCurrent}
                          loop
                          muted
                          playsInline
                          preload="auto"
                          poster={item.image}
                          className="w-full h-full object-cover"
                        >
                          <source src={item.video} type="video/mp4" />
                        </video>
                      ) : (
                        <img
                          src={item.image}
                          alt={item.alt}
                          className="w-full h-full object-cover"
                          loading="eager"
                        />
                      )}
                    </div>
                  );
                })}

                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 z-20 bg-gradient-to-t from-[#061426]/85 via-[#061426]/25 to-transparent" />

                <div className="absolute bottom-4 left-4 right-4 sm:bottom-6 sm:left-6 sm:right-6 z-20 text-white min-h-[44px]">
                  {howItWorks.map((item, idx) => {
                    const isCurrent = idx === activeStepIndex;
                    return (
                      <div
                        key={item.step}
                        aria-hidden={!isCurrent}
                        className={`transition-all duration-500 ease-out ${
                          isCurrent
                            ? "opacity-100 translate-y-0 relative"
                            : "opacity-0 translate-y-1.5 absolute inset-x-0 bottom-0 pointer-events-none"
                        }`}
                      >
                        <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-[#7CC4FF]">
                          Step {item.step} of 03
                        </span>
                        <p className="font-display text-sm sm:text-base font-semibold text-white mt-0.5">
                          {item.caption}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
              </div>

              {/* Mobile Active Step Copy (<lg) */}
              <div className="lg:hidden mt-4 space-y-1.5">
                <h3 className="font-display text-lg font-bold text-white">
                  {activeStep.title}
                </h3>
                <p className="text-sm text-slate-300 leading-relaxed">{activeStep.description}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          4. THE ANDES STANDARD — Airy Warm Stone Trust, Coverage & Stays
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="holiday-winter-section py-16 sm:py-22 lg:py-26 bg-[#F6F4EF]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12 lg:space-y-14">
          {/* Top Split: Statement + Bold Stats */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-end">
            <div className="lg:col-span-6 space-y-3.5">
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.06]">
                Built for garments you actually care about.
              </h2>
              <p className="text-sm sm:text-base text-[#526071] leading-relaxed max-w-lg">
                Whether it&apos;s a weekly hostel bag or a tailored blazer, every order passes through the same Pune store checklist and Andes Assured guarantee.
              </p>
              <Link
                to="/andes-assured"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A6FD8] hover:text-[#0859B0] transition-colors pt-1"
              >
                <span>Read Andes Assured guarantee</span>
                <FaArrowRight size={11} />
              </Link>
            </div>

            <div className="lg:col-span-6 grid grid-cols-3 gap-3 sm:gap-4">
              <div data-snow-pile className="relative rounded-2xl bg-white border border-[#E5E1D8] p-4 sm:p-5">
                <SnowCap variant="mini" />
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#081B33] tabular-nums tracking-tight">
                  10,000+
                </p>
                <p className="text-[11px] sm:text-xs text-[#526071] mt-1">Pune households</p>
              </div>
              <div data-snow-pile className="relative rounded-2xl bg-white border border-[#E5E1D8] p-4 sm:p-5">
                <SnowCap variant="mini" />
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#081B33] tabular-nums tracking-tight">
                  1L+
                </p>
                <p className="text-[11px] sm:text-xs text-[#526071] mt-1">Garments cared for</p>
              </div>
              <div data-snow-pile className="relative rounded-2xl bg-white border border-[#E5E1D8] p-4 sm:p-5">
                <SnowCap variant="mini" />
                <p className="font-display text-2xl sm:text-3xl font-extrabold text-[#081B33] tabular-nums tracking-tight">
                  4.8★
                </p>
                <p className="text-[11px] sm:text-xs text-[#526071] mt-1">App Store &amp; Play</p>
              </div>
            </div>
          </div>

          {/* 4-Column Tactile Guarantee Cards — Native Horizontal Snap Carousel on Mobile */}
          <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 -mx-4 px-4 pt-3 -mt-3 pb-1 sm:mx-0 sm:px-0 sm:pb-0 sm:grid sm:grid-cols-2 lg:grid-cols-4 sm:gap-4 no-scrollbar">
            {GUARANTEES.map((g) => {
              const Icon = g.icon;
              return (
                <div
                  key={g.title}
                  data-snow-pile
                  className="relative w-[78vw] max-w-[290px] shrink-0 snap-start sm:w-auto sm:max-w-none rounded-2xl bg-white border border-[#E5E1D8] p-5 sm:p-6 space-y-2.5 sm:space-y-3"
                >
                  <SnowCap variant="ledge" />
                  <div className="w-10 h-10 rounded-xl bg-[#EDF5FD] text-[#0A6FD8] flex items-center justify-center">
                    <Icon size={16} />
                  </div>
                  <h3 className="font-display text-base font-bold text-[#081B33]">
                    {g.title}
                  </h3>
                  <p className="text-[13px] text-[#526071] leading-relaxed">{g.body}</p>
                </div>
              );
            })}
          </div>

          {/* Unified Coverage + Trusted Pune Stays Card */}
          <div
            data-snow-pile
            className="relative rounded-3xl bg-white border border-[#E5E1D8] p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
          >
            <SnowCap variant="ledge" />
            {/* Left: Pune Areas */}
            <div className="lg:col-span-7 space-y-3.5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Active doorstep pickup across Pune
              </p>
              <div className="flex flex-nowrap overflow-x-auto no-scrollbar -mx-2 px-2 sm:mx-0 sm:px-0 sm:flex-wrap gap-2">
                {ALL_PUNE_AREAS.slice(0, 14).map((area) => (
                  <button
                    key={area.name}
                    type="button"
                    onClick={() => {
                      selectPuneArea(area);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="shrink-0 whitespace-nowrap px-3 py-1.5 rounded-full bg-[#F6F4EF] hover:bg-[#081B33] text-xs font-medium text-[#081B33] hover:text-white transition-colors"
                  >
                    {area.name}{" "}
                    <span className="font-mono text-[10px] opacity-60">{area.pincode}</span>
                  </button>
                ))}
              </div>
              <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1.5 text-xs">
                <span className="font-semibold text-[#64748B]">Dedicated Pune guides:</span>
                {LOCAL_SEO_LINKS.map((item) => (
                  <Link
                    key={item.path}
                    to={item.path}
                    className="font-semibold text-[#0A6FD8] hover:underline"
                  >
                    {item.shortLabel}
                  </Link>
                ))}
              </div>
            </div>

            {/* Right: Partner Stays */}
            <div className="lg:col-span-5 space-y-3.5 lg:border-l lg:border-[#EDE9E0] lg:pl-8">
              <p className="text-xs font-bold uppercase tracking-wider text-[#64748B]">
                Trusted by Pune hotels &amp; stays
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-2.5">
                {PARTNERS.map((p) => (
                  <div
                    key={p.name}
                    title={p.name}
                    className="h-11 rounded-xl bg-[#F7F8FA] border border-slate-200/70 px-3 flex items-center gap-2.5"
                  >
                    <div
                      className={`w-6 h-6 rounded-md shrink-0 flex items-center justify-center overflow-hidden p-0.5 ${
                        p.darkTile ? "bg-[#0099D8]" : "bg-white border border-slate-100"
                      }`}
                    >
                      <img
                        src={p.logo}
                        alt={p.name}
                        loading="eager"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <span className="text-xs font-semibold text-[#081B33] truncate">{p.name}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          5. LIVE PUNE OFFERS & STEAL DEALS
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-14 sm:py-20 lg:py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-7">
              <div className="space-y-1.5">
                <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#081B33] tracking-[-0.035em]">
                  Offers &amp; steal deals.
                </h2>
                <p className="text-sm text-[#526071]">
                  Tap any code to copy and apply at checkout.
                </p>
              </div>
              <Link
                to="/dashboard/offers"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0A6FD8] hover:text-[#0859B0] transition-colors shrink-0"
              >
                <span>All offers &amp; referrals</span>
                <FaArrowRight size={11} />
              </Link>
            </div>

            {/* Perforated Voucher Ticket Strip — Swipeable Snap Carousel on Mobile */}
            <div className="flex overflow-x-auto snap-x snap-mandatory gap-3 -mx-4 px-4 pt-3 -mt-3 sm:mx-0 sm:px-0 sm:grid sm:grid-cols-3 sm:gap-4 no-scrollbar">
              {coupons.slice(0, 3).map((c) => {
                const code = String(c.code || c.id || "").toUpperCase();
                const isCopied = copiedCode === code;
                return (
                  <button
                    key={code}
                    type="button"
                    data-snow-pile
                    onClick={() => handleCopyCoupon(code, c.description)}
                    className="w-[82vw] max-w-[300px] shrink-0 snap-start sm:w-auto sm:max-w-none relative flex items-center justify-between gap-3.5 px-4 sm:px-5 py-3.5 sm:py-4 rounded-2xl bg-[#F7F8FA] border border-slate-200/80 hover:border-[#0A6FD8]/50 text-left transition-all group"
                  >
                    <SnowCap variant="mini" />
                    <div className="min-w-0">
                      <p className="font-display text-base sm:text-lg font-extrabold text-[#081B33]">
                        {c.label}
                      </p>
                      <p className="text-xs text-[#526071] mt-0.5 truncate">
                        Use{" "}
                        <span className="font-mono font-semibold text-[#0A6FD8]">{code}</span>
                        {c.minOrder ? ` · Min ₹${c.minOrder}` : ""}
                      </p>
                    </div>
                    <div className="pl-4 border-l border-dashed border-slate-300 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                          isCopied
                            ? "bg-emerald-600 text-white"
                            : "bg-white border border-slate-200 text-[#081B33] group-hover:bg-[#081B33] group-hover:text-white group-hover:border-[#081B33]"
                        }`}
                      >
                        {isCopied ? <FaCheck size={10} /> : <FaCopy size={10} />}
                        <span>{isCopied ? "Copied" : "Copy"}</span>
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <HomeStealDeals />

          <div className="pt-12 sm:pt-16 mt-12 sm:mt-16 border-t border-[#E5E1D8]">
            <MonthlyPassesSpotlight />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          6. CUSTOMER STORIES & COMMON QUESTIONS
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="holiday-winter-section py-14 sm:py-20 lg:py-24 bg-[#F6F4EF] border-t border-[#E5E1D8]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16 sm:space-y-20">
          <CustomerReviews />
          <div className="pt-12 sm:pt-16 border-t border-[#E5E1D8]">
            <FAQ />
          </div>
        </div>
      </section>

      {/* ═══════════════════════════════════════════════════════════════════════
          7. LIGHT ALPINE APP & PICKUP BAND (Clean Contrast Above Dark Footer)
         ═══════════════════════════════════════════════════════════════════════ */}
      <section className="py-14 sm:py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div
            className={`relative rounded-[1.75rem] sm:rounded-[2rem] text-[#081B33] p-5 sm:p-12 lg:p-14 grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center overflow-hidden border ${
              showNewYearAccents
                ? "bg-[#FAF6EA] border-[#E8D8AC]"
                : "bg-[#EDF5FD] border-[#D4E6FA]"
            }`}
          >
            {showNewYearAccents && (
              <svg
                aria-hidden="true"
                viewBox="0 0 420 180"
                className="pointer-events-none select-none absolute bottom-0 right-0 w-[340px] sm:w-[440px] h-auto opacity-55 z-0"
              >
                <defs>
                  <radialGradient id="ny-sunburst" cx="78%" cy="62%" r="55%">
                    <stop offset="0%" stopColor="#FDE68A" stopOpacity="0.65" />
                    <stop offset="55%" stopColor="#F59E0B" stopOpacity="0.16" />
                    <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
                  </radialGradient>
                </defs>
                <rect x="0" y="0" width="420" height="180" fill="url(#ny-sunburst)" />
                <path
                  d="M60,180 L60,136 L98,136 L98,116 L132,116 L132,144 L172,144 L172,102 L212,102 L212,138 L248,138 L248,88 L286,88 L286,126 L326,126 L326,74 L366,74 L366,132 L420,132 L420,180 Z"
                  fill="#E8D8AC"
                />
                <path d="M332,34 L335,44 L345,47 L335,50 L332,60 L329,50 L319,47 L329,44 Z" fill="#D4AF37" className="holiday-ny-shimmer" />
                <path d="M270,48 L272,54 L278,56 L272,58 L270,64 L268,58 L262,56 L268,54 Z" fill="#EAB308" className="holiday-ny-shimmer" />
              </svg>
            )}
            {showAccents && (
              <svg
                aria-hidden="true"
                viewBox="0 0 420 180"
                className="pointer-events-none select-none absolute bottom-0 right-0 w-[340px] sm:w-[440px] h-auto opacity-45 z-0"
              >
                <path d="M40,180 L155,48 L268,180 Z" fill="#CFE5FA" />
                <path d="M155,48 L122,87 C134,94 146,84 156,92 C168,84 178,94 188,87 Z" fill="#FFFFFF" />
                <path d="M175,180 L295,22 L420,180 Z" fill="#BDD9F7" />
                <path d="M295,22 L253,77 C269,86 283,72 296,83 C310,72 324,86 338,77 Z" fill="#FFFFFF" />
                <g transform="translate(342, 134)">
                  <path d="M0,-28 L-14,0 L14,0 Z" fill="#9BC4E8" />
                  <path d="M0,-12 L-18,16 L18,16 Z" fill="#88B5DF" />
                  <path d="M0,-28 L-8,-11 C-4,-8 0,-12 4,-9 L8,-11 Z" fill="#FFFFFF" />
                </g>
                <g transform="translate(382, 146) scale(0.8)">
                  <path d="M0,-28 L-14,0 L14,0 Z" fill="#A5CCE9" />
                  <path d="M0,-12 L-18,16 L18,16 Z" fill="#92BFE3" />
                  <path d="M0,-28 L-8,-11 C-4,-8 0,-12 4,-9 L8,-11 Z" fill="#FFFFFF" />
                </g>
              </svg>
            )}
            <div className="relative z-10 lg:col-span-7 space-y-5">
              <span
                className={`inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-xs font-semibold border ${
                  showNewYearAccents
                    ? "text-[#8A6612] border-[#E8D59E]"
                    : "text-[#0A6FD8] border-[#D4E6FA]"
                }`}
              >
                {showNewYearAccents ? (
                  <FaStar size={10} className="text-[#D4AF37]" />
                ) : showAccents ? (
                  <FaSnowflake size={10} className="text-sky-500" />
                ) : null}
                <span>
                  {showNewYearAccents
                    ? "New Year 2027 Ready · iOS · Android · Web"
                    : showAccents
                    ? "Winter Ready · iOS · Android · Web"
                    : "iOS · Android · Web"}
                </span>
              </span>
              <h2 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-extrabold text-[#081B33] tracking-[-0.035em] leading-[1.06]">
                Ready to cross laundry off your week?
              </h2>
              <p className="text-[#475569] text-sm sm:text-base max-w-lg leading-relaxed">
                Book online in 60 seconds, or grab the Andes app to track riders live, view 6-digit OTPs, and reorder in one tap.
              </p>

              {/* Primary CTA + Official Store Badges */}
              <div className="flex flex-wrap items-center gap-3 pt-1" data-amp-section="landing_bottom_cta">
                <Link
                  to="/services"
                  data-amp-event="CTA Clicked"
                  data-amp-tag="landing_bottom_schedule"
                  className="inline-flex items-center gap-2 h-11 px-6 rounded-full bg-[#0A6FD8] hover:bg-[#0859B0] text-white font-semibold text-sm transition-colors shadow-sm"
                >
                  <span>Schedule a pickup</span>
                  <FaArrowRight size={11} />
                </Link>

                <a
                  href="https://apps.apple.com/in/app/andes/id6747010488"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-amp-event="App Download Clicked"
                  data-amp-tag="landing_app_store"
                  data-amp-value="ios"
                  className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-[#081B33] hover:bg-black text-white transition-all hover:-translate-y-0.5"
                >
                  <img src={appStoreIcon} alt="Apple App Store" className="w-6 h-6 rounded-md shrink-0" />
                  <span className="flex flex-col text-left leading-none">
                    <span className="text-[9px] text-slate-300 font-medium">Download on the</span>
                    <span className="text-[13px] font-bold tracking-tight mt-0.5">App Store</span>
                  </span>
                </a>

                <a
                  href="https://play.google.com/store/apps/details?id=com.andes.laundry"
                  target="_blank"
                  rel="noopener noreferrer"
                  data-amp-event="App Download Clicked"
                  data-amp-tag="landing_play_store"
                  data-amp-value="android"
                  className="inline-flex items-center gap-2.5 h-11 px-3.5 rounded-xl bg-[#081B33] hover:bg-black text-white transition-all hover:-translate-y-0.5"
                >
                  <img src={playStoreIcon} alt="Google Play Store" className="w-6 h-6 shrink-0" />
                  <span className="flex flex-col text-left leading-none">
                    <span className="text-[9px] text-slate-300 font-medium uppercase">
                      Get it on
                    </span>
                    <span className="text-[13px] font-bold tracking-tight mt-0.5">
                      Google Play
                    </span>
                  </span>
                </a>
              </div>

              {/* Desktop Scannable QR */}
              <div className="hidden lg:inline-flex items-center gap-3.5 pt-2">
                <div className="p-1.5 rounded-xl bg-white border border-[#D4E6FA] shrink-0 shadow-xs">
                  <img
                    src={appQr}
                    alt="QR code to download the Andes mobile app"
                    className="w-14 h-14 rounded-lg object-contain"
                  />
                </div>
                <div className="text-xs text-[#475569] leading-snug">
                  <p className="font-bold text-[#081B33]">Scan for iOS &amp; Android</p>
                  <p className="mt-0.5">Synced with your andes.co.in account</p>
                </div>
              </div>
            </div>

            {/* Crisp Floating Live Order Card */}
            <div className="relative z-10 lg:col-span-5 flex justify-center lg:justify-end">
              <div
                data-snow-pile
                className="relative w-full max-w-[330px] rounded-3xl bg-white text-[#081B33] p-5 border border-[#D4E6FA] shadow-[0_24px_60px_-20px_rgba(10,111,216,0.2)] space-y-4"
              >
                <SnowCap variant="ledge" />
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <div>
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[#64748B]">
                      Andes · Pune
                    </p>
                    <p className="font-display text-base font-bold text-[#081B33] mt-0.5">
                      Live Doorstep Care
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-mono font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    ACTIVE
                  </span>
                </div>

                <div className="rounded-2xl bg-[#F4F8FD] p-3.5 space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="font-mono text-[#0A6FD8] font-semibold">{stdHours}H STANDARD</span>
                    <span className="text-[#526071]">Free pickup</span>
                  </div>
                  <p className="font-display text-xs font-bold text-[#081B33]">
                    Next slot: {nextPickupSummary}
                  </p>
                </div>

                <div className="divide-y divide-slate-100 text-xs">
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-[#526071]">Wash &amp; Fold</span>
                    <span className="font-bold text-[#081B33] tabular-nums">
                      ₹{washFoldRate}/kg
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-[#526071]">Wash &amp; Iron</span>
                    <span className="font-bold text-[#081B33] tabular-nums">
                      ₹{washIronRate}/kg
                    </span>
                  </div>
                  <div className="py-2 flex items-center justify-between">
                    <span className="text-[#526071]">Dry Cleaning</span>
                    <span className="font-bold text-[#081B33] tabular-nums">
                      ₹{dryCleanRate}+
                    </span>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-[#526071]">
                  <span className="inline-flex items-center gap-1.5 text-[#081B33] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                    Picked up
                  </span>
                  <span className="text-slate-300">&rarr;</span>
                  <span className="inline-flex items-center gap-1.5 text-[#0A6FD8] font-semibold">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0A6FD8]" />
                    RO Wash
                  </span>
                  <span className="text-slate-300">&rarr;</span>
                  <span>OTP Drop</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default LandingPage;

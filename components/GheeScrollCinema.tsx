"use client";

import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { MessageCircle, ShoppingBag } from "lucide-react";
import type { Lang } from "@/lib/i18n";
import JarIllustration from "./JarIllustration";

interface Stage {
  id: number;
  badgeBn: string;
  badgeEn: string;
  titleBn: string;
  titleEn: string;
  descBn: string;
  descEn: string;
  darkTheme: boolean;
}

const STAGES: Stage[] = [
  {
    id: 1,
    badgeBn: "০১ • উৎস",
    badgeEn: "01 • RAW SOURCE",
    titleBn: "ধীরে তৈরি। খাঁটি গ্রামীণ স্বাদ।",
    titleEn: "MADE TO FLOW SLOWLY.",
    descBn:
      "বাথানের সবুজ মাঠ ও স্থানীয় খামারিদের কাছ থেকে প্রতিদিন ভোরে সংগৃহীত খাঁটি গরুর দুধ।",
    descEn:
      "Pure raw cow’s milk collected every dawn from local village farmers and lush Bathan pastures.",
    darkTheme: false,
  },
  {
    id: 2,
    badgeBn: "০২ • মাটির চুলা",
    badgeEn: "02 • MATIR CHULA",
    titleBn: "মাটির চুলার ধীর আঁচে জ্বাল।",
    titleEn: "CLAY STOVE SIMMERING.",
    descBn:
      "কাঠের মৃদু আঁচে মাটির চুলায় দুধ ধীরে ধীরে জ্বাল দিয়ে স্বাভাবিক তাপমাত্রায় ঠান্ডা করা হয়।",
    descEn:
      "Slowly boiled over earthen clay stoves to awaken deep richness, then cooled gently.",
    darkTheme: false,
  },
  {
    id: 3,
    badgeBn: "০৩ • ঘন সর",
    badgeEn: "03 • THICK CREAM",
    titleBn: "মাটির হাঁড়িতে জমে ওঠা পুরু সর।",
    titleEn: "SKIMMED IN CLAY POTS.",
    descBn:
      "দুধের ওপর ভেসে ওঠা ঘন সর (ননি) যত্নসহকারে তুলে এনে রাখা হয় মাটির হাঁড়িতে।",
    descEn:
      "Rich golden cream (Shor / Noni) rising on top is hand-skimmed and gathered in earthen pots.",
    darkTheme: false,
  },
  {
    id: 4,
    badgeBn: "০৪ • গাঁজন",
    badgeEn: "04 • FERMENTATION",
    titleBn: "টক দইয়ে ১২–২৪ ঘণ্টার প্রাকৃতিক গাঁজন।",
    titleEn: "CULTURED FOR 24 HOURS.",
    descBn:
      "প্রাকৃতিক টক দইয়ের সাথে মিশিয়ে ১২ থেকে ২৪ ঘণ্টা রাখা হয়, যা এনে দেয় আসল গ্রামীণ ঘ্রাণ।",
    descEn:
      "Mixed with traditional Tok Doi starter and rested 12–24 hours for authentic cultured depth.",
    darkTheme: false,
  },
  {
    id: 5,
    badgeBn: "০৫ • মন্থন",
    badgeEn: "05 • HAND CHURNING",
    titleBn: "কাঠের ঘুঁটনি ও ঠান্ডা পানিতে মন্থন।",
    titleEn: "CHURNED WITH GHUTNI.",
    descBn:
      "ঠান্ডা পানি ও কাঠের ঘুঁটনির ছন্দময় মন্থনে ভেসে ওঠে খাঁটি সাদা ননি, আলাদা হয় ঘোল।",
    descEn:
      "Hand-churned with a wooden Ghutni and cool water — separating pure white butter from fresh Ghol.",
    darkTheme: false,
  },
  {
    id: 6,
    badgeBn: "০৬ • ধৌতকরণ",
    badgeEn: "06 • PURE WASH",
    titleBn: "ঠান্ডা পানিতে ধুয়ে নেওয়া সাদা ননি।",
    titleEn: "WASHED IN COLD WATER.",
    descBn:
      "অবশিষ্ট ঘোল দূর করতে সাদা ননিকে পরিষ্কার ঠান্ডা পানিতে ২–৩ বার ধুয়ে বিশুদ্ধ করা হয়।",
    descEn:
      "Fresh white butter (Noni) is gently rinsed 2–3 times in crystal-clear cold water.",
    darkTheme: false,
  },
  {
    id: 7,
    badgeBn: "০৭ • উত্তাপ ও পরিশোধন",
    badgeEn: "07 • HEAT CHANGES EVERYTHING",
    titleBn: "উত্তাপেই বদলে যায় সব।",
    titleEn: "HEAT CHANGES EVERYTHING.",
    descBn:
      "ভারী কড়াইয়ে ধীর আঁচে জ্বাল দিয়ে সম্পূর্ণ পানি বাষ্পীভূত করে তৈরি হয় সোনালি ঘি।",
    descEn:
      "Clarified slowly in a heavy Korai until every drop of moisture evaporates and milk solids toast golden.",
    darkTheme: true,
  },
  {
    id: 8,
    badgeBn: "০৮ • মার্কিন ছাঁকন",
    badgeEn: "08 • MUSLIN FILTERED",
    titleBn: "পরিষ্কার মার্কিন কাপড়ে নিখুঁত ছাঁকন।",
    titleEn: "STRAINED THROUGH MUSLIN.",
    descBn:
      "গরম সোনালি ঘি মার্কিন/মসলিন কাপড়ে ছেঁকে নেওয়া হয় যাতে থাকে না কোনো তলানি।",
    descEn:
      "Poured carefully through clean Markin muslin cloth for luminous, sediment-free clarity.",
    darkTheme: true,
  },
  {
    id: 9,
    badgeBn: "০৯ • দানাদার রূপ",
    badgeEn: "09 • DANEDAR TEXTURE",
    titleBn: "ধীরে ঠান্ডা হয়ে দানা বাঁধা।",
    titleEn: "GRAINY DANEDAR SOUL.",
    descBn:
      "স্বাভাবিক তাপমাত্রায় ধীরে ঠান্ডা হয়ে তৈরি হয় খাঁটি গাওয়া ঘিয়ের মুক্তোদানার মতো দানা।",
    descEn:
      "Cooled patiently at room temperature to crystallize into rich, melt-in-mouth Danedar pearls.",
    darkTheme: false,
  },
  {
    id: 10,
    badgeBn: "১০ • গাওয়াঘর জার",
    badgeEn: "10 • SEALED PURE",
    titleBn: "খাঁটি গাওয়া ঘি। নিরাপদ জারে।",
    titleEn: "PURE INSIDE. SEALED FRESH.",
    descBn:
      "ফুড-গ্রেড স্বচ্ছ জারে সিল করে সরাসরি আপনার ঘরে — কোনো অগ্রিম টাকা ছাড়াই ক্যাশ অন ডেলিভারি।",
    descEn:
      "Sealed fresh in wide-mouth food-grade clear jars with the Gawaghor mark — delivered Cash on Delivery.",
    darkTheme: false,
  },
];

function BackgroundVisual({ stage, smoothProgress }: { stage: number; smoothProgress: ReturnType<typeof useSpring> }) {
  const slowSpin = useTransform(smoothProgress, [0, 1], [0, 360]);
  const gentleDrift = useTransform(smoothProgress, [0, 1], [-24, 24]);

  return (
    <div className="pointer-events-none absolute inset-0 flex items-center justify-end overflow-hidden pr-0 md:pr-10 lg:pr-20">
      <AnimatePresence mode="wait">
        <motion.div
          key={stage}
          initial={{ opacity: 0, scale: 0.92, y: 24 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 1.05, y: -24 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="relative flex h-[78vh] w-full items-center justify-center opacity-35 md:w-[58%] md:opacity-95"
        >
          {/* Ambient glow behind every stage */}
          <div
            className={`absolute h-96 w-96 rounded-full blur-3xl transition-colors duration-700 ${
              stage === 7 || stage === 8
                ? "bg-[#E59A15]/30"
                : stage === 5 || stage === 6
                ? "bg-[#BAE6FD]/50"
                : "bg-[#FDE68A]/55"
            }`}
          />

          {/* Stage 1: Pouring Raw Milk Ribbon */}
          {stage === 1 && (
            <svg viewBox="0 0 460 460" className="relative h-[420px] w-[420px] sm:h-[480px] sm:w-[480px]">
              <defs>
                <linearGradient id="milkStream" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#FFFFFF" />
                  <stop offset="55%" stopColor="#FFF8EA" />
                  <stop offset="100%" stopColor="#F3E5CC" />
                </linearGradient>
              </defs>
              {/* Earthen bowl */}
              <path d="M90 295 Q230 410 370 295 Z" fill="#8C4E2B" stroke="#4A2511" strokeWidth="4" />
              <ellipse cx="230" cy="295" rx="140" ry="26" fill="#FFFBF2" stroke="#4A2511" strokeWidth="3.5" />
              {/* Flowing continuous milk ribbon (Casa Brulee style) */}
              <motion.path
                d="M275 10 C268 110 218 165 228 292"
                fill="none"
                stroke="url(#milkStream)"
                strokeWidth="44"
                strokeLinecap="round"
                animate={{ d: ["M275 10 C268 110 218 165 228 292", "M282 10 C258 115 234 170 228 292", "M275 10 C268 110 218 165 228 292"] }}
                transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
              />
              {/* Ripple rings */}
              <motion.ellipse
                cx="228"
                cy="294"
                rx="60"
                ry="12"
                fill="none"
                stroke="#E8D8BE"
                strokeWidth="3"
                animate={{ rx: [35, 110], ry: [7, 20], opacity: [0.9, 0] }}
                transition={{ duration: 1.8, repeat: Infinity }}
              />
            </svg>
          )}

          {/* Stage 2: Matir Chula & Simmering Milk */}
          {stage === 2 && (
            <svg viewBox="0 0 460 460" className="relative h-[420px] w-[420px] sm:h-[480px] sm:w-[480px]">
              <path d="M105 280 L355 280 L375 390 L85 390 Z" fill="#9A5833" stroke="#4A2511" strokeWidth="4" />
              <ellipse cx="230" cy="348" rx="56" ry="30" fill="#2A1206" />
              <motion.path
                d="M195 375 Q230 300 265 375 Z"
                fill="#F97316"
                animate={{ scaleY: [0.9, 1.25, 0.9] }}
                transition={{ duration: 0.7, repeat: Infinity }}
              />
              <path d="M125 180 Q115 285 230 285 Q345 285 335 180 Z" fill="#B45309" stroke="#4A2511" strokeWidth="4" />
              <ellipse cx="230" cy="180" rx="105" ry="22" fill="#FFFDF6" stroke="#4A2511" strokeWidth="3.5" />
              {[175, 230, 285].map((x, i) => (
                <motion.path
                  key={x}
                  d={`M${x} 145 Q${x + 14} 105 ${x - 8} 65`}
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="6"
                  strokeLinecap="round"
                  animate={{ y: [0, -28], opacity: [0.75, 0] }}
                  transition={{ duration: 1.8, delay: i * 0.4, repeat: Infinity }}
                />
              ))}
            </svg>
          )}

          {/* Stage 3: Skimming Shor into Clay Pot */}
          {stage === 3 && (
            <svg viewBox="0 0 460 460" className="relative h-[420px] w-[420px] sm:h-[480px] sm:w-[480px]">
              <path d="M115 205 Q90 365 230 375 Q370 365 345 205 Z" fill="#B0653B" stroke="#4A2511" strokeWidth="4" />
              <ellipse cx="230" cy="205" rx="115" ry="25" fill="#FDE68A" stroke="#4A2511" strokeWidth="3.5" />
              <motion.g
                animate={{ y: [0, -20, 0], rotate: [0, -8, 0] }}
                transition={{ duration: 2.6, repeat: Infinity, ease: "easeInOut" }}
              >
                <line x1="250" y1="190" x2="395" y2="65" stroke="#4A2511" strokeWidth="10" strokeLinecap="round" />
                <ellipse cx="235" cy="198" rx="42" ry="14" fill="#FEF3C7" stroke="#4A2511" strokeWidth="3.5" />
              </motion.g>
            </svg>
          )}

          {/* Stage 4: Culturing with Tok Doi */}
          {stage === 4 && (
            <svg viewBox="0 0 460 460" className="relative h-[420px] w-[420px] sm:h-[480px] sm:w-[480px]">
              <motion.circle
                cx="230"
                cy="230"
                r="175"
                fill="none"
                stroke="#E59A15"
                strokeWidth="5"
                strokeDasharray="18 14"
                style={{ rotate: slowSpin }}
              />
              <path d="M125 200 Q110 350 230 355 Q350 350 335 200 Z" fill="#9A5833" stroke="#4A2511" strokeWidth="4" />
              <ellipse cx="230" cy="200" rx="105" ry="22" fill="#FFFBEB" stroke="#4A2511" strokeWidth="3.5" />
              <text x="230" y="102" textAnchor="middle" fill="#4A2511" fontSize="18" fontWeight="800" letterSpacing="3">
                12 – 24 HOURS
              </text>
            </svg>
          )}

          {/* Stage 5: Manual Churning with Wooden Ghutni */}
          {stage === 5 && (
            <svg viewBox="0 0 460 460" className="relative h-[420px] w-[420px] sm:h-[480px] sm:w-[480px]">
              <path d="M120 215 Q105 365 230 375 Q355 365 340 215 Z" fill="#B0653B" stroke="#4A2511" strokeWidth="4" />
              <ellipse cx="230" cy="215" rx="110" ry="24" fill="#FFFFFF" stroke="#4A2511" strokeWidth="3.5" />
              <motion.g
                animate={{ rotate: [-14, 14, -14] }}
                transition={{ duration: 0.7, repeat: Infinity }}
                style={{ transformOrigin: "230px 215px" }}
              >
                <line x1="230" y1="45" x2="230" y2="235" stroke="#5C2E14" strokeWidth="13" strokeLinecap="round" />
                <rect x="195" y="210" width="70" height="20" rx="6" fill="#4A2511" />
              </motion.g>
              {[155, 305].map((cx, i) => (
                <motion.circle
                  key={cx}
                  cx={cx}
                  cy="170"
                  r="9"
                  fill="#FFFFFF"
                  animate={{ y: [0, -32, 0], opacity: [0, 1, 0] }}
                  transition={{ duration: 1.2, delay: i * 0.4, repeat: Infinity }}
                />
              ))}
            </svg>
          )}

          {/* Stage 6: Washing White Butter (Noni) */}
          {stage === 6 && (
            <svg viewBox="0 0 460 460" className="relative h-[420px] w-[420px] sm:h-[480px] sm:w-[480px]">
              <path d="M90 230 Q230 390 370 230 Z" fill="#38BDF8" fillOpacity="0.35" stroke="#0284C7" strokeWidth="4" />
              <motion.path
                d="M145 232 Q185 130 230 140 Q275 130 315 232 Z"
                fill="#FFFDF9"
                stroke="#E5E0D5"
                strokeWidth="4"
                animate={{ y: [0, -8, 0] }}
                transition={{ duration: 2.2, repeat: Infinity }}
              />
              <motion.ellipse
                cx="230"
                cy="232"
                rx="115"
                ry="18"
                fill="none"
                stroke="#FFFFFF"
                strokeWidth="4"
                animate={{ scale: [0.9, 1.1, 0.9] }}
                transition={{ duration: 2, repeat: Infinity }}
              />
            </svg>
          )}

          {/* Stage 7: Heavy Korai Boiling (Dark Dramatic Scene) */}
          {stage === 7 && (
            <svg viewBox="0 0 460 460" className="relative h-[420px] w-[420px] sm:h-[480px] sm:w-[480px]">
              <path d="M80 205 Q230 385 380 205 Z" fill="#2A2420" stroke="#574E46" strokeWidth="4" />
              <circle cx="72" cy="206" r="14" fill="none" stroke="#574E46" strokeWidth="5" />
              <circle cx="388" cy="206" r="14" fill="none" stroke="#574E46" strokeWidth="5" />
              <ellipse cx="230" cy="208" rx="142" ry="26" fill="#F59E0B" />
              {[170, 215, 255, 295].map((x, i) => (
                <motion.circle
                  key={x}
                  cx={x}
                  cy="205"
                  r="8"
                  fill="#FDE68A"
                  animate={{ scale: [0.5, 1.4, 0.5], opacity: [0.4, 1, 0.4] }}
                  transition={{ duration: 0.9, delay: i * 0.22, repeat: Infinity }}
                />
              ))}
              <motion.path
                d="M175 360 Q230 290 285 360 Z"
                fill="#EA580C"
                animate={{ scaleY: [0.85, 1.25, 0.85] }}
                transition={{ duration: 0.55, repeat: Infinity }}
              />
            </svg>
          )}

          {/* Stage 8: Cloth Straining (Markin / Muslin) */}
          {stage === 8 && (
            <svg viewBox="0 0 460 460" className="relative h-[420px] w-[420px] sm:h-[480px] sm:w-[480px]">
              <path
                d="M105 110 Q230 215 355 110 L325 165 Q230 235 135 165 Z"
                fill="#FFFDF7"
                stroke="#D6CFC2"
                strokeWidth="4"
              />
              <motion.line
                x1="230"
                y1="205"
                x2="230"
                y2="320"
                stroke="#F59E0B"
                strokeWidth="12"
                strokeLinecap="round"
                animate={{ opacity: [0.55, 1, 0.55] }}
                transition={{ duration: 0.9, repeat: Infinity }}
              />
              <rect x="145" y="295" width="170" height="80" rx="18" fill="#E59A15" stroke="#FDE68A" strokeWidth="3" />
            </svg>
          )}

          {/* Stage 9: Slow Cooling Danedar Pearls */}
          {stage === 9 && (
            <motion.svg
              viewBox="0 0 460 460"
              style={{ y: gentleDrift }}
              className="relative h-[420px] w-[420px] sm:h-[480px] sm:w-[480px]"
            >
              <rect x="105" y="105" width="250" height="230" rx="40" fill="#E59A15" stroke="#4A2511" strokeWidth="4" />
              {[
                [155, 155],
                [205, 185],
                [265, 150],
                [305, 200],
                [175, 245],
                [235, 265],
                [295, 275],
                [225, 215],
              ].map(([cx, cy], idx) => (
                <motion.circle
                  key={idx}
                  cx={cx}
                  cy={cy}
                  r="13"
                  fill="#FEF08A"
                  animate={{ scale: [0.85, 1.25, 0.85] }}
                  transition={{ duration: 2, delay: idx * 0.16, repeat: Infinity }}
                />
              ))}
            </motion.svg>
          )}

          {/* Stage 10: Final Clear Plastic Jar */}
          {stage === 10 && (
            <motion.div
              animate={{ y: [0, -10, 0] }}
              transition={{ duration: 3.6, repeat: Infinity, ease: "easeInOut" }}
            >
              <JarIllustration className="h-[340px] w-[340px] sm:h-[420px] sm:w-[420px]" />
            </motion.div>
          )}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

export default function GheeScrollCinema({
  lang,
  brandTagBn,
  brandTagEn,
  whatsappNumber,
  orderBtnText,
}: {
  lang: Lang;
  brandTagBn: string;
  brandTagEn: string;
  whatsappNumber: string;
  orderBtnText: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIdx, setActiveIdx] = useState(0);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 90,
    damping: 26,
    restDelta: 0.001,
  });

  // Update active stage seamlessly as user scrolls
  useMotionValueEvent(smoothProgress, "change", (latest) => {
    const idx = Math.min(STAGES.length - 1, Math.max(0, Math.floor(latest * STAGES.length)));
    if (idx !== activeIdx) setActiveIdx(idx);
  });

  // Continuous Casa-Brulee-style background color morphing
  const bgColor = useTransform(
    smoothProgress,
    [0, 0.25, 0.55, 0.68, 0.82, 0.92, 1],
    ["#FAF2E4", "#F5E4C8", "#EFE7D6", "#1D1008", "#2B170B", "#F6E2B3", "#FDF7E7"]
  );

  const current = STAGES[activeIdx];
  const isDark = current.darkTheme;
  const cleanWa = whatsappNumber.replace(/[^0-9]/g, "");

  return (
    <section ref={containerRef} id="process" className="relative h-[650vh]">
      {/* Sticky Full-Screen Viewport */}
      <motion.div
        style={{ backgroundColor: bgColor }}
        className="sticky top-0 flex h-screen w-full items-center overflow-hidden transition-colors"
      >
        {/* Background Full-Bleed Animated Ghee Process */}
        <BackgroundVisual stage={current.id} smoothProgress={smoothProgress} />

        {/* Subtle Left Gradient for Crystal-Clear Typography */}
        <div
          className={`pointer-events-none absolute inset-y-0 left-0 w-full md:w-3/5 ${
            isDark
              ? "bg-gradient-to-r from-[#1D1008]/90 via-[#1D1008]/60 to-transparent"
              : "bg-gradient-to-r from-[#FAF2E4]/90 via-[#FAF2E4]/55 to-transparent"
          }`}
        />

        {/* Foreground Content (No Boxes — Clean Luxury Editorial Overlay) */}
        <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
          <div className="max-w-xl">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 24 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -18 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="space-y-5"
              >
                <span
                  className={`inline-block rounded-full px-3.5 py-1 text-[11px] font-extrabold tracking-[0.18em] uppercase ${
                    isDark
                      ? "bg-[#E59A15]/25 text-[#FDE68A]"
                      : "bg-[#4A2511]/10 text-[#9A5B04]"
                  }`}
                >
                  {lang === "bn" ? `${brandTagBn} • ${current.badgeBn}` : `${brandTagEn} • ${current.badgeEn}`}
                </span>

                <h1
                  className={`text-4xl font-extrabold leading-[1.1] tracking-tight sm:text-6xl ${
                    isDark ? "text-[#FDF7E7]" : "text-[#3B1D0C]"
                  }`}
                >
                  {lang === "bn" ? current.titleBn : current.titleEn}
                </h1>

                <p
                  className={`max-w-md text-base leading-relaxed sm:text-lg ${
                    isDark ? "text-[#FDF7E7]/80" : "text-[#5C371E]"
                  }`}
                >
                  {lang === "bn" ? current.descBn : current.descEn}
                </p>
              </motion.div>
            </AnimatePresence>

            {/* Primary Actions */}
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#order-ghee"
                className={`inline-flex items-center gap-2 rounded-full px-7 py-3.5 text-sm font-extrabold shadow-lg transition hover:scale-[1.02] ${
                  isDark
                    ? "bg-[#E59A15] text-white hover:bg-[#C9820B]"
                    : "bg-[#3B1D0C] text-[#FDF7E7] hover:bg-[#241005]"
                }`}
              >
                <ShoppingBag className="h-4 w-4 text-[#F5B427]" />
                {orderBtnText}
              </a>
              <a
                href={`https://wa.me/${cleanWa}`}
                target="_blank"
                rel="noreferrer"
                className={`inline-flex items-center gap-2 rounded-full border px-5 py-3.5 text-sm font-bold transition ${
                  isDark
                    ? "border-white/25 text-white hover:bg-white/10"
                    : "border-[#3B1D0C]/25 text-[#3B1D0C] hover:bg-[#3B1D0C]/5"
                }`}
              >
                <MessageCircle className="h-4 w-4 text-[#16A34A]" />
                {whatsappNumber}
              </a>
            </div>
          </div>
        </div>

        {/* Right-edge Vertical 10-Stage Progress Dots */}
        <div className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 flex-col items-center gap-2.5 sm:flex md:right-8">
          {STAGES.map((st, idx) => (
            <div
              key={st.id}
              title={lang === "bn" ? st.titleBn : st.titleEn}
              className={`rounded-full transition-all duration-300 ${
                idx === activeIdx
                  ? "h-6 w-2 bg-[#E59A15]"
                  : isDark
                  ? "h-2 w-2 bg-white/30"
                  : "h-2 w-2 bg-[#4A2511]/25"
              }`}
            />
          ))}
        </div>

        {/* Bottom Scroll Indicator */}
        <div
          className={`absolute bottom-6 left-1/2 z-20 -translate-x-1/2 text-[11px] font-bold tracking-widest uppercase ${
            isDark ? "text-white/60" : "text-[#6B4226]/75"
          }`}
        >
          {activeIdx < 9
            ? lang === "bn"
              ? `নিচে স্ক্রল করুন (${activeIdx + 1}/১০)`
              : `SCROLL TO CONTINUE (${activeIdx + 1}/10)`
            : lang === "bn"
            ? "↓ অর্ডার সেকশনে যান"
            : "↓ ORDER YOUR JAR BELOW"}
        </div>
      </motion.div>
    </section>
  );
}
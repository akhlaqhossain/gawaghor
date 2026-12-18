"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import type { Lang } from "@/lib/i18n";
import JarIllustration from "./JarIllustration";

interface ProcessStep {
  id: number;
  titleBn: string;
  titleEn: string;
  subtitleBn: string;
  subtitleEn: string;
  badgeBn: string;
  badgeEn: string;
}

const STEPS: ProcessStep[] = [
  {
    id: 1,
    badgeBn: "উৎস ও সংগ্রহ",
    badgeEn: "RAW SOURCE",
    titleBn: "বাথানের খাঁটি গরুর দুধ",
    titleEn: "Raw Cow's Milk from Village Bathan",
    subtitleBn:
      "স্থানীয় খামারি ও বাথান থেকে প্রতিদিন সকালে সংগৃহীত ভেজালমুক্ত তাজা গরুর দুধ।",
    subtitleEn:
      "Collected fresh every morning directly from local village farmers and open green pastures.",
  },
  {
    id: 2,
    badgeBn: "মাটির চুলা",
    badgeEn: "MATIR CHULA",
    titleBn: "মাটির চুলায় ধীর আঁচে জ্বাল ও ঠান্ডা করা",
    titleEn: "Slow Boiling over Clay Stove & Cooling",
    subtitleBn:
      "গ্যাস বা যন্ত্র নয় — মাটির চুলায় কাঠের মৃদু আঁচে ধীরে ধীরে দুধ জ্বাল দিয়ে স্বাভাবিক তাপমাত্রায় ঠান্ডা করা হয়।",
    subtitleEn:
      "Gently simmered over traditional earthen clay stoves until rich aroma develops, then cooled slowly.",
  },
  {
    id: 3,
    badgeBn: "সর সংগ্রহ",
    badgeEn: "SKIMMING CREAM",
    titleBn: "মাটির হাঁড়িতে ঘন সর (ননি) সংগ্রহ",
    titleEn: "Skimming Thick Cream into Clay Pots",
    subtitleBn:
      "জ্বাল দেওয়া দুধের উপর জমে ওঠা পুরু ঘন সর যত্নসহকারে আলাদা করে মাটির হাঁড়িতে জমা করা হয়।",
    subtitleEn:
      "Thick golden cream (Shor / Noni) rising on top is carefully skimmed and stored in breathable clay pots.",
  },
  {
    id: 4,
    badgeBn: "১২–২৪ ঘণ্টা গাঁজন",
    badgeEn: "CULTURING",
    titleBn: "টক দই মিশিয়ে প্রাকৃতিক গাঁজন",
    titleEn: "Fermentation with Tok Doi (12–24 hrs)",
    subtitleBn:
      "জমানো সরে সামান্য টক দই মিশিয়ে ১২ থেকে ২৪ ঘণ্টা রেখে দেওয়া হয়, যা ঘিতে নিয়ে আসে অনন্য স্বাদ ও সুঘ্রাণ।",
    subtitleEn:
      "Cultured naturally with traditional yogurt starter for 12–24 hours to unlock deep nutty aroma.",
  },
  {
    id: 5,
    badgeBn: "কাঠের ঘুঁটনি",
    badgeEn: "MANUAL CHURNING",
    titleBn: "ঘুঁটনি ও ঠান্ডা পানিতে মন্থন (ঘোল আলাদা)",
    titleEn: "Hand-Churning with Wooden Ghutni",
    subtitleBn:
      "ঠান্ডা পানি ও কাঠের ঘুঁটনির ছন্দময় মন্থনে ভেসে ওঠে খাঁটি সাদা ননি, আর নিচে আলাদা হয় বিশুদ্ধ ঘোল।",
    subtitleEn:
      "Rhythmic churning with a traditional wooden Ghutni and cool water separates rich butter from fresh buttermilk (Ghol).",
  },
  {
    id: 6,
    badgeBn: "ননি ধৌতকরণ",
    badgeEn: "PURIFYING BUTTER",
    titleBn: "ঠান্ডা পানিতে ২–৩ বার সাদা ননি ধোয়া",
    titleEn: "Washing White Butter in Cold Water",
    subtitleBn:
      "অবশিষ্ট ঘোল দূর করতে সংগৃহীত সাদা ননিকে পরিষ্কার ঠান্ডা পানিতে ২ থেকে ৩ বার ভালোভাবে ধুয়ে নেওয়া হয়।",
    subtitleEn:
      "Freshly churned white butter (Noni) is washed 2–3 times in clean cold water for spotless purity.",
  },
  {
    id: 7,
    badgeBn: "ধীর পরিশোধন",
    badgeEn: "CLARIFICATION",
    titleBn: "ভারী কড়াইয়ে জ্বাল দিয়ে বিশুদ্ধ ঘি তৈরি",
    titleEn: "Slow Clarification in Heavy Korai",
    subtitleBn:
      "ভারী লোহার কড়াইয়ে ধীর আঁচে জ্বাল দিয়ে সম্পূর্ণ জলীয় অংশ বাষ্পীভূত করা হয়, যতক্ষণ না সোনালি রঙ ও ঘ্রাণ ছড়ায়।",
    subtitleEn:
      "Simmered patiently in a heavy Korai until all moisture evaporates and milk solids toast golden-brown.",
  },
  {
    id: 8,
    badgeBn: "মার্কিন ছাঁকন",
    badgeEn: "MUSLIN FILTERING",
    titleBn: "পরিষ্কার মার্কিন / মসলিন কাপড়ে ছাঁকন",
    titleEn: "Straining Through Fine Muslin Cloth",
    subtitleBn:
      "গরম সোনালি ঘি পরিষ্কার মার্কিন কাপড়ের ভেতর দিয়ে ছেঁকে নেওয়া হয় যাতে কোনো তলানি না থাকে।",
    subtitleEn:
      "Filtered gently through clean Markin / muslin cloth so only crystal-clear golden butterfat passes through.",
  },
  {
    id: 9,
    badgeBn: "দানাদার গঠন",
    badgeEn: "DANEDAR COOLING",
    titleBn: "স্বাভাবিক ঠান্ডা হয়ে দানা বাঁধা",
    titleEn: "Slow Cooling for Grainy Danedar Texture",
    subtitleBn:
      "কোনো ফ্রিজিং ছাড়াই স্বাভাবিক তাপমাত্রায় ধীরে ধীরে ঠান্ডা হয়ে তৈরি হয় আসল খাঁটি ঘিয়ের দানাদার রূপ।",
    subtitleEn:
      "Cooled naturally at room temperature to form the unmistakable, melt-in-mouth Danedar granules.",
  },
  {
    id: 10,
    badgeBn: "নিরাপদ জার",
    badgeEn: "SEALED FRESHNESS",
    titleBn: "ফুড-গ্রেড জারে যত্নে প্যাকেজিং",
    titleEn: "Packed Fresh in Gawaghor Clear Jars",
    subtitleBn:
      "প্রতিটি জার সম্পূর্ণ হাইজিনিক ও এয়ার-টাইট ঢাকনায় সিল করে ক্যাশ অন ডেলিভারিতে পৌঁছে দেওয়া হয় আপনার হাতে।",
    subtitleEn:
      "Sealed in clear wide-mouth food-grade jars with our Gawaghor mark — ready for doorstep Cash on Delivery.",
  },
];

function StageVisual({ step }: { step: number }) {
  return (
    <div className="relative flex h-full w-full items-center justify-center p-6">
      {step === 1 && (
        <svg viewBox="0 0 300 260" className="h-64 w-64">
          <circle cx="150" cy="130" r="105" fill="#FDE8BA" />
          {/* Rolling green bathan hills */}
          <path d="M45 190 Q110 150 180 185 T255 180 L255 215 Q150 245 45 215 Z" fill="#6D9B45" />
          {/* Milk bucket */}
          <path d="M115 110 L185 110 L175 195 L125 195 Z" fill="#E5E7EB" stroke="#4A2511" strokeWidth="4" />
          <path d="M110 110 Q150 65 190 110" fill="none" stroke="#4A2511" strokeWidth="4" />
          {/* Fresh milk stream */}
          <motion.path
            d="M150 45 Q152 80 150 112"
            stroke="#FFFFFF"
            strokeWidth="12"
            strokeLinecap="round"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: 1 }}
            transition={{ duration: 0.9, repeat: Infinity, repeatType: "reverse" }}
          />
          <ellipse cx="150" cy="112" rx="30" ry="7" fill="#FFFFFF" />
        </svg>
      )}

      {step === 2 && (
        <svg viewBox="0 0 300 260" className="h-64 w-64">
          <circle cx="150" cy="130" r="105" fill="#FBE4C2" />
          {/* Clay stove (Matir Chula) */}
          <path d="M85 170 L215 170 L225 225 L75 225 Z" fill="#9A5833" stroke="#4A2511" strokeWidth="4" />
          <ellipse cx="150" cy="205" rx="32" ry="18" fill="#3B1A0A" />
          {/* Glowing fire */}
          <motion.path
            d="M135 218 Q150 175 165 218 Z"
            fill="#F97316"
            animate={{ scale: [1, 1.15, 0.95, 1] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
          {/* Boiling pot */}
          <path d="M100 115 Q95 175 150 175 Q205 175 200 115 Z" fill="#B45309" stroke="#4A2511" strokeWidth="4" />
          <ellipse cx="150" cy="115" rx="50" ry="10" fill="#FFFDF7" stroke="#4A2511" strokeWidth="3" />
          {/* Rising steam */}
          {[125, 150, 175].map((x, i) => (
            <motion.path
              key={x}
              d={`M${x} 95 Q${x + 8} 75 ${x - 4} 55`}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="4"
              strokeLinecap="round"
              animate={{ y: [0, -14], opacity: [0.8, 0] }}
              transition={{ duration: 1.4, delay: i * 0.3, repeat: Infinity }}
            />
          ))}
        </svg>
      )}

      {step === 3 && (
        <svg viewBox="0 0 300 260" className="h-64 w-64">
          <circle cx="150" cy="130" r="105" fill="#FDE8BA" />
          {/* Clay pot (Matir Hari) */}
          <path d="M90 130 Q75 215 150 220 Q225 215 210 130 Z" fill="#B0653B" stroke="#4A2511" strokeWidth="4" />
          <ellipse cx="150" cy="130" rx="60" ry="14" fill="#FFF3D1" stroke="#4A2511" strokeWidth="3.5" />
          {/* Ladle skimming thick Shor */}
          <motion.g
            animate={{ y: [0, -12, 0], rotate: [0, -6, 0] }}
            transition={{ duration: 2, repeat: Infinity }}
          >
            <line x1="160" y1="125" x2="235" y2="55" stroke="#4A2511" strokeWidth="6" strokeLinecap="round" />
            <ellipse cx="152" cy="128" rx="22" ry="8" fill="#FDE68A" stroke="#4A2511" strokeWidth="3" />
          </motion.g>
        </svg>
      )}

      {step === 4 && (
        <svg viewBox="0 0 300 260" className="h-64 w-64">
          <circle cx="150" cy="130" r="105" fill="#F9E5C0" />
          {/* Fermentation pot */}
          <path d="M95 125 Q85 210 150 215 Q215 210 205 125 Z" fill="#9A5833" stroke="#4A2511" strokeWidth="4" />
          <ellipse cx="150" cy="125" rx="55" ry="12" fill="#FFFBEB" stroke="#4A2511" strokeWidth="3" />
          {/* 12-24h dashed clock ring */}
          <motion.circle
            cx="150"
            cy="130"
            r="92"
            fill="none"
            stroke="#E59A15"
            strokeWidth="4"
            strokeDasharray="12 10"
            animate={{ rotate: 360 }}
            transition={{ duration: 14, repeat: Infinity, ease: "linear" }}
          />
          <text x="150" y="72" textAnchor="middle" fill="#4A2511" fontSize="14" fontWeight="800">
            12–24 HRS
          </text>
        </svg>
      )}

      {step === 5 && (
        <svg viewBox="0 0 300 260" className="h-64 w-64">
          <circle cx="150" cy="130" r="105" fill="#E8F4F8" />
          {/* Churning pot */}
          <path d="M95 135 Q85 215 150 220 Q215 215 205 135 Z" fill="#B0653B" stroke="#4A2511" strokeWidth="4" />
          <ellipse cx="150" cy="135" rx="55" ry="12" fill="#FFFFFF" stroke="#4A2511" strokeWidth="3" />
          {/* Wooden Ghutni rotating */}
          <motion.g
            animate={{ rotate: [-12, 12, -12] }}
            transition={{ duration: 0.6, repeat: Infinity }}
            style={{ transformOrigin: "150px 135px" }}
          >
            <line x1="150" y1="35" x2="150" y2="150" stroke="#5C2E14" strokeWidth="8" strokeLinecap="round" />
            <rect x="132" y="132" width="36" height="12" rx="4" fill="#4A2511" />
          </motion.g>
          {/* Buttermilk / Ghol drops */}
          <motion.circle
            cx="112"
            cy="108"
            r="5"
            fill="#FFFFFF"
            animate={{ y: [0, -18, 0], opacity: [0, 1, 0] }}
            transition={{ duration: 1.1, repeat: Infinity }}
          />
          <motion.circle
            cx="188"
            cy="108"
            r="5"
            fill="#FFFFFF"
            animate={{ y: [0, -18, 0], opacity: [0, 1, 0] }}
            transition={{ duration: 1.1, delay: 0.4, repeat: Infinity }}
          />
        </svg>
      )}

      {step === 6 && (
        <svg viewBox="0 0 300 260" className="h-64 w-64">
          <circle cx="150" cy="130" r="105" fill="#E0F2FE" />
          {/* Cool water bowl */}
          <path d="M75 140 Q150 230 225 140 Z" fill="#38BDF8" fillOpacity="0.45" stroke="#0284C7" strokeWidth="3.5" />
          {/* Pure white butter (Noni) mound */}
          <motion.path
            d="M105 142 Q125 90 150 95 Q175 90 195 142 Z"
            fill="#FFFDF9"
            stroke="#E5E0D5"
            strokeWidth="3"
            animate={{ y: [0, -4, 0] }}
            transition={{ duration: 1.8, repeat: Infinity }}
          />
          {/* Water ripples */}
          <motion.ellipse
            cx="150"
            cy="142"
            rx="65"
            ry="10"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="3"
            animate={{ scale: [0.9, 1.08, 0.9] }}
            transition={{ duration: 1.6, repeat: Infinity }}
          />
        </svg>
      )}

      {step === 7 && (
        <svg viewBox="0 0 300 260" className="h-64 w-64">
          <circle cx="150" cy="130" r="105" fill="#FEF0C7" />
          {/* Heavy Korai */}
          <path d="M70 125 Q150 225 230 125 Z" fill="#374151" stroke="#1F2937" strokeWidth="4" />
          <circle cx="66" cy="126" r="9" fill="none" stroke="#1F2937" strokeWidth="4" />
          <circle cx="234" cy="126" r="9" fill="none" stroke="#1F2937" strokeWidth="4" />
          {/* Golden bubbling ghee inside Korai */}
          <ellipse cx="150" cy="128" rx="74" ry="15" fill="#F59E0B" />
          {[120, 150, 178].map((x, i) => (
            <motion.circle
              key={x}
              cx={x}
              cy="126"
              r="5"
              fill="#FDE68A"
              animate={{ scale: [0.6, 1.3, 0.6], opacity: [0.5, 1, 0.5] }}
              transition={{ duration: 0.9, delay: i * 0.25, repeat: Infinity }}
            />
          ))}
          {/* Flame underneath */}
          <motion.path
            d="M125 210 Q150 180 175 210 Z"
            fill="#EA580C"
            animate={{ scaleY: [0.9, 1.2, 0.9] }}
            transition={{ duration: 0.6, repeat: Infinity }}
          />
        </svg>
      )}

      {step === 8 && (
        <svg viewBox="0 0 300 260" className="h-64 w-64">
          <circle cx="150" cy="130" r="105" fill="#FDE8BA" />
          {/* Muslin / Markin cloth */}
          <path d="M85 75 Q150 135 215 75 L195 110 Q150 148 105 110 Z" fill="#FFFDF7" stroke="#D6CFC2" strokeWidth="3" />
          {/* Pure golden stream dripping */}
          <motion.line
            x1="150"
            y1="130"
            x2="150"
            y2="195"
            stroke="#E59A15"
            strokeWidth="7"
            strokeLinecap="round"
            animate={{ opacity: [0.6, 1, 0.6] }}
            transition={{ duration: 0.8, repeat: Infinity }}
          />
          {/* Receiving vessel */}
          <rect x="105" y="185" width="90" height="45" rx="10" fill="#F5B427" stroke="#4A2511" strokeWidth="3.5" />
        </svg>
      )}

      {step === 9 && (
        <svg viewBox="0 0 300 260" className="h-64 w-64">
          <circle cx="150" cy="130" r="105" fill="#FEF3C7" />
          {/* Golden Danedar texture */}
          <rect x="85" y="85" width="130" height="115" rx="20" fill="#E59A15" stroke="#4A2511" strokeWidth="4" />
          {[
            [110, 115],
            [135, 130],
            [165, 115],
            [185, 140],
            [125, 165],
            [155, 170],
            [180, 175],
            [148, 148],
          ].map(([cx, cy], idx) => (
            <motion.circle
              key={idx}
              cx={cx}
              cy={cy}
              r="7"
              fill="#FDE047"
              animate={{ scale: [0.85, 1.15, 0.85] }}
              transition={{ duration: 1.8, delay: idx * 0.15, repeat: Infinity }}
            />
          ))}
        </svg>
      )}

      {step === 10 && <JarIllustration className="h-64 w-64" />}
    </div>
  );
}

export default function VillageProcessStory({
  lang,
  eyebrow,
  heading,
}: {
  lang: Lang;
  eyebrow: string;
  heading: string;
}) {
  const [activeStep, setActiveStep] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = Number(entry.target.getAttribute("data-step-index"));
            if (!Number.isNaN(idx)) setActiveStep(idx);
          }
        });
      },
      { rootMargin: "-38% 0px -38% 0px", threshold: 0.1 }
    );

    stepRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, []);

  const current = STEPS[activeStep] || STEPS[0];

  return (
    <section
      id="process"
      className="relative border-y border-[#4A2511]/10 bg-[#FAF0D7]/55 py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <span className="text-xs font-extrabold uppercase tracking-[0.22em] text-[#C9820B]">
            {eyebrow}
          </span>
          <h2 className="mt-2 text-3xl font-extrabold text-[#4A2511] sm:text-4xl">
            {heading}
          </h2>
        </div>

        {/* Casa Brulee style Sticky Split Scroll Story */}
        <div className="grid gap-10 lg:grid-cols-12">
          {/* Left Column: Scrolling 10 Village Steps */}
          <div className="space-y-6 lg:col-span-6 lg:space-y-16 lg:py-8">
            {STEPS.map((step, idx) => {
              const isActive = activeStep === idx;
              return (
                <div
                  key={step.id}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                  data-step-index={idx}
                  onClick={() => setActiveStep(idx)}
                  className={`cursor-pointer rounded-3xl border p-6 transition-all duration-300 ${
                    isActive
                      ? "border-[#E59A15] bg-[#FFFDF7] shadow-lg lg:scale-[1.02]"
                      : "border-[#4A2511]/10 bg-[#FFFDF7]/60 opacity-75 hover:opacity-100"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-[#4A2511] px-3 py-1 text-[11px] font-bold text-[#FDF7E7]">
                      {lang === "bn" ? `ধাপ ${step.id} / ১০` : `STEP ${step.id} / 10`}
                    </span>
                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#C9820B]">
                      {lang === "bn" ? step.badgeBn : step.badgeEn}
                    </span>
                  </div>

                  <h3 className="mt-3 text-xl font-extrabold text-[#4A2511] sm:text-2xl">
                    {lang === "bn" ? step.titleBn : step.titleEn}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#6B4226] sm:text-base">
                    {lang === "bn" ? step.subtitleBn : step.subtitleEn}
                  </p>

                  {/* Mobile inline visual */}
                  <div className="mt-4 flex justify-center rounded-2xl bg-[#FDF7E7] lg:hidden">
                    <StageVisual step={step.id} />
                  </div>
                </div>
              );
            })}
          </div>

          {/* Right Column: Sticky Animated Visual Frame (Desktop) */}
          <div className="hidden lg:col-span-6 lg:block">
            <div className="sticky top-28 rounded-3xl border border-[#4A2511]/15 bg-[#1E130C] p-6 text-[#FDF7E7] shadow-2xl">
              {/* Top progress bar */}
              <div className="mb-4 flex items-center justify-between text-xs font-bold text-[#F5B427]">
                <span>
                  {lang === "bn"
                    ? `ধাপ ${current.id} — ${current.badgeBn}`
                    : `STAGE ${current.id} — ${current.badgeEn}`}
                </span>
                <span>{current.id} / 10</span>
              </div>
              <div className="mb-6 h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                <motion.div
                  className="h-full bg-[#E59A15]"
                  animate={{ width: `${(current.id / 10) * 100}%` }}
                  transition={{ duration: 0.35 }}
                />
              </div>

              {/* Animated Stage Artwork */}
              <div className="flex h-80 items-center justify-center rounded-2xl bg-[#FDF7E7]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={current.id}
                    initial={{ opacity: 0, scale: 0.92, y: 12 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95, y: -12 }}
                    transition={{ duration: 0.35 }}
                  >
                    <StageVisual step={current.id} />
                  </motion.div>
                </AnimatePresence>
              </div>

              <div className="mt-5">
                <h4 className="text-xl font-extrabold text-white">
                  {lang === "bn" ? current.titleBn : current.titleEn}
                </h4>
                <p className="mt-1.5 text-sm text-[#FDF7E7]/80">
                  {lang === "bn" ? current.subtitleBn : current.subtitleEn}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

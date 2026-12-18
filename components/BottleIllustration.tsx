"use client";

interface BottleProps {
  variant: "half-litre" | "one-litre";
  className?: string;
}

export default function BottleIllustration({ variant, className = "" }: BottleProps) {
  const isOneLitre = variant === "one-litre";

  return (
    <svg
      viewBox="0 0 260 360"
      className={className}
      role="img"
      aria-label={isOneLitre ? "Gawaghor 1 Litre Plastic Bottle" : "Gawaghor 500ml Plastic Bottle"}
    >
      <defs>
        {/* Golden butter gradient */}
        <linearGradient id={`butter-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#D68708" />
          <stop offset="35%" stopColor="#F5B427" />
          <stop offset="70%" stopColor="#E59A15" />
          <stop offset="100%" stopColor="#BA7006" />
        </linearGradient>

        {/* Plastic bottle sheen */}
        <linearGradient id={`plastic-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.45" />
          <stop offset="18%" stopColor="#FFFFFF" stopOpacity="0.1" />
          <stop offset="85%" stopColor="#FFFFFF" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.35" />
        </linearGradient>

        {/* Brown cap gradient */}
        <linearGradient id={`cap-${variant}`} x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#3B1C0B" />
          <stop offset="40%" stopColor="#5C2E14" />
          <stop offset="100%" stopColor="#2F1508" />
        </linearGradient>
      </defs>

      {/* Soft ground shadow */}
      <ellipse
        cx="130"
        cy={isOneLitre ? 342 : 332}
        rx={isOneLitre ? 74 : 64}
        ry="10"
        fill="#4A2511"
        opacity="0.14"
      />

      {/* Bottle scaling: 500ml slightly shorter/slimmer, 1L taller/wider */}
      <g transform={isOneLitre ? "translate(0, 0) scale(1)" : "translate(21, 34) scale(0.84)"}>
        {/* Plastic Screw Cap */}
        <rect x="97" y="14" width="66" height="24" rx="5" fill={`url(#cap-${variant})`} />
        {/* Cap ridges */}
        <line x1="106" y1="16" x2="106" y2="36" stroke="#7A4424" strokeWidth="2" />
        <line x1="116" y1="16" x2="116" y2="36" stroke="#7A4424" strokeWidth="2" />
        <line x1="126" y1="16" x2="126" y2="36" stroke="#7A4424" strokeWidth="2" />
        <line x1="136" y1="16" x2="136" y2="36" stroke="#7A4424" strokeWidth="2" />
        <line x1="146" y1="16" x2="146" y2="36" stroke="#7A4424" strokeWidth="2" />
        <line x1="154" y1="16" x2="154" y2="36" stroke="#7A4424" strokeWidth="2" />

        {/* Tamper-evident neck ring */}
        <rect x="93" y="38" width="74" height="8" rx="3" fill="#4A2511" />

        {/* Clear plastic neck */}
        <path
          d="M100 46 L160 46 L164 62 Q196 76 198 112 L198 312 Q198 334 176 334 L84 334 Q62 334 62 312 L62 112 Q64 76 96 62 Z"
          fill="#FFF8E8"
          stroke="#D7C39B"
          strokeWidth="2.5"
        />

        {/* Golden Butter Fill inside the plastic bottle */}
        <path
          d="M66 116 Q66 95 88 86 L172 86 Q194 95 194 116 L194 310 Q194 328 176 328 L84 328 Q66 328 66 310 Z"
          fill={`url(#butter-${variant})`}
        />

        {/* Top buttery wave highlight */}
        <ellipse cx="130" cy="88" rx="52" ry="7" fill="#FFD15C" opacity="0.7" />

        {/* Plastic bottle rib lines */}
        <line x1="65" y1="126" x2="195" y2="126" stroke="#B86B00" strokeOpacity="0.25" strokeWidth="2" />
        <line x1="65" y1="300" x2="195" y2="300" stroke="#B86B00" strokeOpacity="0.25" strokeWidth="2" />

        {/* Bottle Front Label (Cream Sticker matching logo) */}
        <rect
          x="74"
          y="138"
          width="112"
          height="148"
          rx="10"
          fill="#FDF6E3"
          stroke="#4A2511"
          strokeOpacity="0.22"
          strokeWidth="1.5"
        />

        {/* Label Top Golden Accent Bar */}
        <path
          d="M74 148 Q74 138 84 138 L176 138 Q186 138 186 148 L186 151 L74 151 Z"
          fill="#E59A15"
        />

        {/* GAWAGHOR Roof + Drop Logo on Bottle Label */}
        <g transform="translate(130, 178)">
          {/* Brown roof */}
          <path
            d="M-22 -2 L0 -20 L22 -2"
            fill="none"
            stroke="#4A2511"
            strokeWidth="4.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {/* Golden butter drop */}
          <path
            d="M0 -11 C7 -2 13 6 13 13 C13 20.5 7.2 26 0 26 C-7.2 26 -13 20.5 -13 13 C-13 6 -7 -2 0 -11 Z"
            fill="#E59A15"
          />
          {/* White drop highlight */}
          <path
            d="M-7.5 13 C-7.5 18 -4.5 21 0 21.5"
            fill="none"
            stroke="#FDF6E3"
            strokeWidth="2.5"
            strokeLinecap="round"
          />
        </g>

        {/* Bengali Brand Name */}
        <text
          x="130"
          y="227"
          textAnchor="middle"
          fill="#4A2511"
          fontSize="19"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          গাওয়াঘর
        </text>

        {/* English Brand Name */}
        <text
          x="130"
          y="243"
          textAnchor="middle"
          fill="#C27803"
          fontSize="9"
          fontWeight="700"
          letterSpacing="2.4"
          fontFamily="sans-serif"
        >
          GAWAGHOR
        </text>

        {/* Size Badge on Label */}
        <rect x="88" y="253" width="84" height="22" rx="11" fill="#4A2511" />
        <text
          x="130"
          y="268"
          textAnchor="middle"
          fill="#FDF6E3"
          fontSize="10.5"
          fontWeight="700"
          fontFamily="sans-serif"
        >
          {isOneLitre ? "1 LITRE • 1000ml" : "HALF LITRE • 500ml"}
        </text>

        {/* Vertical glossy plastic highlight */}
        <rect x="76" y="75" width="16" height="245" rx="8" fill="#FFFFFF" opacity="0.28" />
        <path
          d="M62 112 Q64 76 96 62 L164 62 Q196 76 198 112 L198 312 Q198 334 176 334 L84 334 Q62 334 62 312 Z"
          fill={`url(#plastic-${variant})`}
          pointerEvents="none"
        />
      </g>
    </svg>
  );
}
"use client";

export default function JarIllustration({ className = "w-72 h-72" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 300"
      className={className}
      role="img"
      aria-label="Gawaghor Pure Ghee Clear Plastic Jar"
    >
      <defs>
        {/* Golden Danedar Ghee gradient */}
        <linearGradient id="gheeFill" x1="0" y1="0" x2="1" y2="0.2">
          <stop offset="0%" stopColor="#CC7A00" />
          <stop offset="30%" stopColor="#F5B427" />
          <stop offset="68%" stopColor="#E59A15" />
          <stop offset="100%" stopColor="#B86B00" />
        </linearGradient>

        {/* Clear plastic sheen */}
        <linearGradient id="jarGlass" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.6" />
          <stop offset="15%" stopColor="#FFFFFF" stopOpacity="0.12" />
          <stop offset="85%" stopColor="#FFFFFF" stopOpacity="0.08" />
          <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.5" />
        </linearGradient>

        {/* Translucent screw lid matching your photo */}
        <linearGradient id="clearLid" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor="#E7E5E0" stopOpacity="0.92" />
          <stop offset="35%" stopColor="#FAF9F6" stopOpacity="0.96" />
          <stop offset="75%" stopColor="#DFDDD6" stopOpacity="0.9" />
          <stop offset="100%" stopColor="#C8C4BA" stopOpacity="0.94" />
        </linearGradient>
      </defs>

      {/* Soft table shadow */}
      <ellipse cx="160" cy="274" rx="108" ry="15" fill="#4A2511" opacity="0.16" />

      {/* Clear Wide-Mouth Plastic Jar Body */}
      <path
        d="M54 92 L266 92 L266 232 Q266 266 230 266 L90 266 Q54 266 54 232 Z"
        fill="#FFF9EB"
        stroke="#C9C3B8"
        strokeWidth="2.5"
      />

      {/* Golden Grainy Gawa Ghee inside the jar */}
      <path
        d="M60 102 L260 102 L260 228 Q260 258 228 258 L92 258 Q60 258 60 228 Z"
        fill="url(#gheeFill)"
      />

      {/* Subtle Danedar (grainy) ghee texture dots */}
      <g fill="#FFE17D" opacity="0.35">
        <circle cx="82" cy="126" r="2.2" />
        <circle cx="96" cy="238" r="2.5" />
        <circle cx="236" cy="134" r="2.4" />
        <circle cx="242" cy="224" r="2" />
        <circle cx="76" cy="198" r="2" />
        <circle cx="222" cy="242" r="2.5" />
      </g>

      {/* Jar bottom plastic thick base reflection */}
      <path
        d="M64 244 Q160 256 256 244 L252 256 Q160 266 68 256 Z"
        fill="#FFFFFF"
        opacity="0.35"
      />

      {/* Jar neck screw threads */}
      <rect x="58" y="83" width="204" height="10" rx="4" fill="#EAE6DD" stroke="#C5BFB3" />
      <line x1="60" y1="88" x2="260" y2="88" stroke="#FFFFFF" strokeOpacity="0.8" strokeWidth="1.5" />

      {/* Translucent Flat Wide Screw Lid (matching photo) */}
      <rect
        x="48"
        y="44"
        width="224"
        height="40"
        rx="10"
        fill="url(#clearLid)"
        stroke="#B8B3A8"
        strokeWidth="2"
      />
      {/* Top recessed rim on translucent lid */}
      <ellipse
        cx="160"
        cy="47"
        rx="100"
        ry="9"
        fill="#F4F2ED"
        stroke="#C5C0B5"
        strokeWidth="1.5"
      />
      <ellipse cx="160" cy="47" rx="84" ry="5.5" fill="#E3E0D8" opacity="0.7" />
      {/* Subtle lid screw ribs */}
      <line x1="50" y1="64" x2="270" y2="64" stroke="#BDB8AD" strokeWidth="1" opacity="0.6" />
      <line x1="50" y1="73" x2="270" y2="73" stroke="#FFFFFF" strokeWidth="1" opacity="0.7" />

      {/* Front Sticker with Gawaghor Logo ONLY (No Weight Printed) */}
      <g>
        <rect
          x="96"
          y="118"
          width="128"
          height="122"
          rx="14"
          fill="#FDF6E3"
          stroke="#4A2511"
          strokeOpacity="0.22"
          strokeWidth="2"
        />
        {/* Golden top stripe */}
        <path
          d="M96 130 Q96 118 108 118 L212 118 Q224 118 224 130 L224 132 L96 132 Z"
          fill="#E59A15"
        />

        {/* Roof + Butter Drop Logo */}
        <g transform="translate(160, 162)">
          <path
            d="M-24 -2 L0 -22 L24 -2"
            fill="none"
            stroke="#4A2511"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M0 -12 C8 -2 14 7 14 14 C14 22 7.8 28 0 28 C-7.8 28 -14 22 -14 14 C-14 7 -8 -2 0 -12 Z"
            fill="#E59A15"
          />
          <path
            d="M-8 14 C-8 19.5 -4.5 22.5 0 23"
            fill="none"
            stroke="#FDF6E3"
            strokeWidth="2.8"
            strokeLinecap="round"
          />
        </g>

        {/* Brand Text */}
        <text
          x="160"
          y="214"
          textAnchor="middle"
          fill="#4A2511"
          fontSize="22"
          fontWeight="800"
          fontFamily="sans-serif"
        >
          গাওয়াঘর
        </text>
        <text
          x="160"
          y="230"
          textAnchor="middle"
          fill="#C27803"
          fontSize="9.5"
          fontWeight="700"
          letterSpacing="2.8"
          fontFamily="sans-serif"
        >
          GAWAGHOR
        </text>
      </g>

      {/* Glossy clear plastic vertical reflection */}
      <rect x="66" y="98" width="18" height="150" rx="9" fill="#FFFFFF" opacity="0.28" />
      <path
        d="M54 92 L266 92 L266 232 Q266 266 230 266 L90 266 Q54 266 54 232 Z"
        fill="url(#jarGlass)"
        pointerEvents="none"
      />
    </svg>
  );
}

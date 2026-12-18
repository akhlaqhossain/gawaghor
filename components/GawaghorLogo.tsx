export default function GawaghorLogo({ className = "h-11 w-11" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 100 100"
      className={className}
      role="img"
      aria-label="Gawaghor Logo"
    >
      {/* Cream background */}
      <rect width="100" height="100" rx="22" fill="#FDF6E3" />

      {/* Dark brown roof */}
      <path
        d="M22 44 L50 20 L78 44"
        fill="none"
        stroke="#4A2511"
        strokeWidth="8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />

      {/* Golden butter drop */}
      <path
        d="M50 32 C61 46 69 57 69 66 C69 76.5 60.5 84 50 84 C39.5 84 31 76.5 31 66 C31 57 39 46 50 32 Z"
        fill="#E59A15"
      />

      {/* Inner shine */}
      <path
        d="M40 66 C40 72.5 44 76.5 50 77.5"
        fill="none"
        stroke="#FDF6E3"
        strokeWidth="4"
        strokeLinecap="round"
      />
    </svg>
  );
}
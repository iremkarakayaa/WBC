interface WBCLogoProps {
  className?: string;
  size?: number;
}

export function WBCLogo({ className = "", size = 40 }: WBCLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Arka plan daire — gradient */}
      <defs>
        <radialGradient id="cellGrad" cx="40%" cy="35%" r="65%">
          <stop offset="0%" stopColor="#60a5fa" />
          <stop offset="100%" stopColor="#1d4ed8" />
        </radialGradient>
        <radialGradient id="nucleusGrad" cx="45%" cy="40%" r="60%">
          <stop offset="0%" stopColor="#a78bfa" />
          <stop offset="100%" stopColor="#4c1d95" />
        </radialGradient>
        <radialGradient id="glowGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="white" stopOpacity="0.25" />
          <stop offset="100%" stopColor="white" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Hücre gövdesi */}
      <circle cx="20" cy="20" r="18" fill="url(#cellGrad)" />

      {/* Işık yansıması */}
      <ellipse cx="15" cy="14" rx="6" ry="4" fill="url(#glowGrad)" />

      {/* Çok loblu çekirdek — Neutrophil/WBC karakteristik */}
      <ellipse cx="17" cy="19" rx="5.5" ry="4.5" fill="url(#nucleusGrad)" opacity="0.92" />
      <ellipse cx="24" cy="18" rx="4" ry="3.5" fill="url(#nucleusGrad)" opacity="0.88" />
      <ellipse cx="21" cy="23" rx="3.5" ry="3" fill="url(#nucleusGrad)" opacity="0.82" />

      {/* Çekirdekler arası bağlantı */}
      <path
        d="M21.5 19 Q22.5 18.5 23 18"
        stroke="#7c3aed"
        strokeWidth="1.5"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M19 22 Q20 21 21 22"
        stroke="#7c3aed"
        strokeWidth="1.2"
        strokeLinecap="round"
        opacity="0.7"
      />

      {/* Granül noktaları */}
      <circle cx="13" cy="24" r="1.2" fill="white" opacity="0.5" />
      <circle cx="27" cy="22" r="1" fill="white" opacity="0.4" />
      <circle cx="25" cy="26" r="0.9" fill="white" opacity="0.45" />
      <circle cx="14" cy="27" r="0.8" fill="white" opacity="0.35" />

      {/* Hücre membranı kenarlık */}
      <circle cx="20" cy="20" r="18" stroke="white" strokeWidth="0.8" strokeOpacity="0.25" fill="none" />

      {/* Küçük artı işareti — sağlık simgesi */}
      <rect x="30" y="6" width="2" height="6" rx="1" fill="white" opacity="0.9" />
      <rect x="28" y="8" width="6" height="2" rx="1" fill="white" opacity="0.9" />
    </svg>
  );
}

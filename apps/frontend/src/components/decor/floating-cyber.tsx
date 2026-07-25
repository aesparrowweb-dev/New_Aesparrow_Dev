/**
 * Self-hosted, flat-vector "illustrator style" cyber decoration with gentle SMIL
 * motion — used to fill otherwise-empty dark areas without hotlinking external
 * images (no licensing risk, no broken links on production). Purely decorative.
 */
export function FloatingCyber({ className = '' }: { className?: string }) {
  return (
    <svg
      className={`pointer-events-none select-none ${className}`}
      viewBox="0 0 400 400"
      fill="none"
      aria-hidden="true"
    >
      {/* soft radial glow */}
      <defs>
        <radialGradient id="fc-glow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor="#3b82f6" stopOpacity="0.25" />
          <stop offset="100%" stopColor="#3b82f6" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="180" fill="url(#fc-glow)" />

      {/* orbiting ring */}
      <g opacity="0.35">
        <circle cx="200" cy="200" r="120" stroke="#3b82f6" strokeWidth="1.2" strokeDasharray="4 8" />
        <g>
          <animateTransform attributeName="transform" type="rotate" from="0 200 200" to="360 200 200" dur="24s" repeatCount="indefinite" />
          <circle cx="320" cy="200" r="5" fill="#60a5fa" />
          <circle cx="80" cy="200" r="4" fill="#a5b4fc" />
        </g>
      </g>

      {/* floating hexagon (drifts up/down) */}
      <g opacity="0.8">
        <animateTransform attributeName="transform" type="translate" values="0 0; 0 -14; 0 0" dur="6s" repeatCount="indefinite" />
        <polygon points="200,110 236,131 236,173 200,194 164,173 164,131" fill="#0d2a55" stroke="#3b82f6" strokeWidth="1.5" />
        {/* shield check inside */}
        <path d="M200 132 l18 7 v14 c0 12 -8 19 -18 24 c-10 -5 -18 -12 -18 -24 v-14 z" fill="#1256d4" opacity="0.9" />
        <path d="M192 158 l6 6 l12 -13" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" fill="none" />
      </g>

      {/* small lock node (drifts, delayed) */}
      <g opacity="0.7">
        <animateTransform attributeName="transform" type="translate" values="0 0; 0 12; 0 0" dur="7s" repeatCount="indefinite" />
        <rect x="96" y="250" width="40" height="30" rx="5" fill="#0d2a55" stroke="#60a5fa" strokeWidth="1.4" />
        <path d="M104 250 v-6 a12 12 0 0 1 24 0 v6" stroke="#60a5fa" strokeWidth="1.4" fill="none" />
        <circle cx="116" cy="264" r="3.5" fill="#93c5fd" />
      </g>

      {/* document/report node */}
      <g opacity="0.7">
        <animateTransform attributeName="transform" type="translate" values="0 0; 0 -10; 0 0" dur="8s" repeatCount="indefinite" />
        <rect x="270" y="248" width="36" height="46" rx="4" fill="#0d2a55" stroke="#a5b4fc" strokeWidth="1.4" />
        <line x1="278" y1="260" x2="298" y2="260" stroke="#a5b4fc" strokeWidth="2" />
        <line x1="278" y1="270" x2="298" y2="270" stroke="#7c93f0" strokeWidth="2" />
        <line x1="278" y1="280" x2="292" y2="280" stroke="#7c93f0" strokeWidth="2" />
      </g>

      {/* pulsing accent dots */}
      <circle cx="150" cy="120" r="3" fill="#60a5fa">
        <animate attributeName="opacity" values="0.2;1;0.2" dur="3s" repeatCount="indefinite" />
      </circle>
      <circle cx="300" cy="150" r="3" fill="#a5b4fc">
        <animate attributeName="opacity" values="1;0.2;1" dur="4s" repeatCount="indefinite" />
      </circle>
    </svg>
  );
}

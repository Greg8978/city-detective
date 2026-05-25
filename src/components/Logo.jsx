import { C, FONT } from "../design.js";

// ─── Logo City Detective ───────────────────────────────────────────────
// SVG inline — utilise Special Elite (chargée via Google Fonts).
// variant: "full" (catalogue) | "compact" (header en jeu)
export default function Logo({ variant = "full" }) {
  if (variant === "compact") {
    return (
      <div style={{ fontFamily: FONT, lineHeight: 1 }}>
        <span style={{ fontSize: 13, color: C.yellow, letterSpacing: 3 }}>🔍 </span>
        <span style={{ fontSize: 16, color: C.white, letterSpacing: 1 }}>CITY </span>
        <span style={{ fontSize: 16, color: C.yellow }}>DETECTIVE</span>
      </div>
    );
  }

  return (
    <div style={{ textAlign: "center", userSelect: "none" }}>
      <svg
        width="300" height="114"
        viewBox="0 0 300 114"
        style={{ overflow: "visible", maxWidth: "100%" }}
        aria-label="City Detective"
      >
        <defs>
          <filter id="cd-shadow" x="-10%" y="-10%" width="120%" height="130%">
            <feDropShadow dx="3" dy="3" stdDeviation="0" floodColor="#000" floodOpacity="0.7" />
          </filter>
          <filter id="cd-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge>
          </filter>
        </defs>

        {/* ── Loupe ── */}
        <text x="150" y="30" textAnchor="middle"
          fontSize="28" filter="url(#cd-shadow)">
          🔍
        </text>

        {/* ── Ligne déco haute ── */}
        <line x1="20"  y1="38" x2="115" y2="38" stroke={C.yellow} strokeWidth="1" opacity="0.5" />
        <line x1="185" y1="38" x2="280" y2="38" stroke={C.yellow} strokeWidth="1" opacity="0.5" />

        {/* ── CITY ── */}
        <text x="150" y="68"
          textAnchor="middle"
          fontFamily="Special Elite, serif"
          fontSize="36"
          letterSpacing="10"
          fill={C.yellow}
          filter="url(#cd-shadow)">
          CITY
        </text>

        {/* ── Ligne séparatrice ── */}
        <line x1="10" y1="76" x2="290" y2="76" stroke={C.yellow} strokeWidth="1.5" />

        {/* ── DETECTIVE ── */}
        <text x="150" y="106"
          textAnchor="middle"
          fontFamily="Special Elite, serif"
          fontSize="26"
          letterSpacing="6"
          fill={C.white}
          filter="url(#cd-shadow)">
          DETECTIVE
        </text>

        {/* ── Ligne déco basse ── */}
        <line x1="10" y1="112" x2="290" y2="112" stroke={C.yellow} strokeWidth="0.5" opacity="0.4" />
      </svg>

      {/* Tagline sous le SVG */}
      <div style={{ fontFamily: FONT, fontSize: "11px", color: C.gray,
        letterSpacing: 3, marginTop: 6, textTransform: "uppercase" }}>
        La ville est votre terrain de jeu
      </div>
    </div>
  );
}

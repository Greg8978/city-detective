import { C, FONT, btn } from "../design.js";

const DIFFICULTY_COLOR = { facile: C.green, moyen: C.coin, difficile: C.red };

// ─── StoryDetail ──────────────────────────────────────────────────────
// Fiche Netflix plein écran pour une histoire.
// story     : objet du catalog
// onBack    : retour au catalog
// onLaunch  : lancer l'histoire
export default function StoryDetail({ story, onBack, onLaunch }) {
  const accent    = story.color ?? C.yellow;
  const diffColor = DIFFICULTY_COLOR[story.difficulty] ?? C.gray;
  const available = story.available !== false;

  return (
    <div style={{ minHeight: "100dvh", background: C.black,
      animation: "slideUp 0.28s ease", paddingBottom: 100 }}>

      {/* ── Bandeau hero ── */}
      <div style={{ background: `${accent}22`, borderBottom: `3px solid ${accent}`,
        padding: "36px 20px 28px", textAlign: "center", position: "relative" }}>
        <button onClick={onBack}
          style={{ position: "absolute", top: 14, left: 14,
            fontFamily: FONT, fontSize: 8, background: "none",
            color: C.gray, border: "none", cursor: "pointer", padding: 4 }}>
          ← RETOUR
        </button>

        {!available && (
          <div style={{ position: "absolute", top: 14, right: 14,
            fontFamily: FONT, fontSize: 7, padding: "5px 10px",
            background: C.darkGray, color: C.gray,
            border: `2px solid ${C.gray}` }}>
            BIENTÔT
          </div>
        )}

        <div style={{ fontSize: 88, lineHeight: 1, marginBottom: 16,
          filter: "drop-shadow(3px 3px 0 rgba(0,0,0,0.7))" }}>
          {story.emoji}
        </div>

        <div style={{ fontFamily: FONT, fontSize: 13, color: C.white,
          lineHeight: 1.6, marginBottom: 8, letterSpacing: 1 }}>
          {story.title}
        </div>

        <div style={{ fontFamily: FONT, fontSize: 8, color: accent,
          lineHeight: 1.8, letterSpacing: 0.5 }}>
          {story.tagline}
        </div>
      </div>

      {/* ── Badges metadata ── */}
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.darkGray}`,
        display: "flex", gap: 8, flexWrap: "wrap" }}>
        <MetaBadge icon="📍" label={story.city}           color={C.white} />
        <MetaBadge icon="⏱" label={`${story.duration_minutes} min`} color={C.white} />
        <MetaBadge icon="🚶" label={`${story.distance_km} km`}       color={C.white} />
        <MetaBadge icon="👥" label={story.players}        color={C.white} />
        <MetaBadge icon="🎮" label={story.mode}           color={C.white} />
        <MetaBadge icon="⭐" label={story.difficulty}     color={diffColor} />
        <MetaBadge icon="🏷" label={story.type}           color={accent} />
      </div>

      {/* ── Description ── */}
      <div style={{ padding: "20px 20px 0" }}>
        <SectionTitle>SYNOPSIS</SectionTitle>
        <div style={{ fontFamily: FONT, fontSize: 8, color: C.gray,
          lineHeight: 2.4, marginTop: 10 }}>
          {story.description}
        </div>
      </div>

      {/* ── Tags ── */}
      {story.tags?.length > 0 && (
        <div style={{ padding: "20px 20px 0" }}>
          <SectionTitle>THÈMES</SectionTitle>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 10 }}>
            {story.tags.map(tag => (
              <span key={tag}
                style={{ fontFamily: FONT, fontSize: 6, padding: "5px 10px",
                  background: `${accent}18`, color: accent,
                  border: `1px solid ${accent}22`, letterSpacing: 1 }}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* ── Note si indisponible ── */}
      {!available && (
        <div style={{ margin: "20px 20px 0", padding: "14px 16px",
          background: `${C.darkGray}`, border: `2px dashed ${C.gray}`,
          fontFamily: FONT, fontSize: 8, color: C.gray, lineHeight: 2 }}>
          Cette enquête est en cours de préparation.<br/>
          Elle sera bientôt disponible.
        </div>
      )}

      {/* ── Bouton LANCER — sticky en bas ── */}
      <div style={{ position: "fixed", bottom: 0, left: "50%",
        transform: "translateX(-50%)", width: "100%", maxWidth: 480,
        padding: "12px 20px 20px", background: "rgba(0,0,0,0.95)",
        borderTop: `2px solid ${C.darkGray}`, zIndex: 300 }}>
        {available ? (
          <button onClick={onLaunch}
            style={{ ...btn(accent, C.black, C.black), marginTop: 0, fontSize: "10px",
              padding: "18px 12px", letterSpacing: 2 }}>
            ▶ COMMENCER L'ENQUÊTE
          </button>
        ) : (
          <button disabled
            style={{ ...btn(C.darkGray, C.gray, C.gray), marginTop: 0,
              cursor: "not-allowed", fontSize: "8px" }}>
            BIENTÔT DISPONIBLE
          </button>
        )}
        <button onClick={onBack}
          style={{ ...btn(C.darkGray, C.gray, C.gray), marginTop: 8, fontSize: "7px" }}>
          ← RETOUR AU CATALOGUE
        </button>
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{ fontFamily: FONT, fontSize: 8, color: C.yellow,
      letterSpacing: 2, paddingBottom: 6,
      borderBottom: `2px solid ${C.darkGray}` }}>
      {children}
    </div>
  );
}

function MetaBadge({ icon, label, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5,
      padding: "6px 10px", background: C.darkGray,
      border: `1px solid ${C.gray}`, fontFamily: FONT }}>
      <span style={{ fontSize: 12 }}>{icon}</span>
      <span style={{ fontSize: 7, color, letterSpacing: 0.5 }}>{label}</span>
    </div>
  );
}

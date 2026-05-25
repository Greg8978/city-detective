import { C, FONT, FS, btn } from "../design.js";

const DIFFICULTY_COLOR = { facile: C.green, moyen: C.coin, difficile: C.red };

export default function StoryDetail({ story, onBack, onLaunch }) {
  const accent    = story.color ?? C.yellow;
  const diffColor = DIFFICULTY_COLOR[story.difficulty] ?? C.gray;
  const available = story.available !== false;

  return (
    <div style={{ minHeight: "100dvh", background: C.black,
      animation: "slideUp 0.28s ease", paddingBottom: 130 }}>

      {/* ── Bandeau hero ── */}
      <div style={{ background: `${accent}22`, borderBottom: `3px solid ${accent}`,
        padding: "44px 20px 32px", textAlign: "center", position: "relative" }}>
        <button onClick={onBack}
          style={{ position: "absolute", top: 14, left: 14,
            fontFamily: FONT, fontSize: FS.md, background: "none",
            color: C.gray, border: "none", cursor: "pointer", padding: 4 }}>
          ← RETOUR
        </button>

        {!available && (
          <div style={{ position: "absolute", top: 14, right: 14,
            fontFamily: FONT, fontSize: FS.sm, padding: "6px 12px",
            background: C.darkGray, color: C.gray,
            border: `2px solid ${C.gray}` }}>
            BIENTÔT
          </div>
        )}

        <div style={{ fontSize: 96, lineHeight: 1, marginBottom: 20,
          filter: "drop-shadow(3px 3px 0 rgba(0,0,0,0.7))" }}>
          {story.emoji}
        </div>

        <div style={{ fontFamily: FONT, fontSize: FS.xxl, color: C.white,
          lineHeight: 1.4, marginBottom: 10 }}>
          {story.title}
        </div>

        <div style={{ fontFamily: FONT, fontSize: FS.md, color: accent, lineHeight: 1.6 }}>
          {story.tagline}
        </div>
      </div>

      {/* ── Badges metadata ── */}
      <div style={{ padding: "16px 20px", borderBottom: `1px solid ${C.darkGray}`,
        display: "flex", gap: 8, flexWrap: "wrap" }}>
        <MetaBadge icon="📍" label={story.city}                       color={C.white} />
        <MetaBadge icon="⏱" label={`${story.duration_minutes} min`}  color={C.white} />
        <MetaBadge icon="🚶" label={`${story.distance_km} km`}        color={C.white} />
        <MetaBadge icon="👥" label={story.players}                    color={C.white} />
        <MetaBadge icon="🎮" label={story.mode}                       color={C.white} />
        <MetaBadge icon="⭐" label={story.difficulty}                 color={diffColor} />
        <MetaBadge icon="🏷" label={story.type}                       color={accent} />
      </div>

      {/* ── Description ── */}
      <div style={{ padding: "20px 20px 0" }}>
        <SectionTitle>SYNOPSIS</SectionTitle>
        <div style={{ fontFamily: FONT, fontSize: FS.md, color: C.gray,
          lineHeight: 1.8, marginTop: 12 }}>
          {story.description}
        </div>
      </div>

      {/* ── Tags ── */}
      {story.tags?.length > 0 && (
        <div style={{ padding: "20px 20px 0" }}>
          <SectionTitle>THÈMES</SectionTitle>
          <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginTop: 12 }}>
            {story.tags.map(tag => (
              <span key={tag}
                style={{ fontFamily: FONT, fontSize: FS.sm, padding: "6px 12px",
                  background: `${accent}18`, color: accent,
                  border: `1px solid ${accent}44` }}>
                {tag}
              </span>
            ))}
          </div>
        </div>
      )}

      {!available && (
        <div style={{ margin: "20px 20px 0", padding: "16px 18px",
          background: C.darkGray, border: `2px dashed ${C.gray}`,
          fontFamily: FONT, fontSize: FS.sm, color: C.gray, lineHeight: 1.8 }}>
          Cette enquête est en cours de préparation.<br/>
          Elle sera bientôt disponible.
        </div>
      )}

      {/* ── Bouton LANCER — sticky en bas ── */}
      <div style={{ position: "fixed", bottom: 0, left: "50%",
        transform: "translateX(-50%)", width: "100%", maxWidth: 480,
        padding: "14px 20px 22px", background: "rgba(0,0,0,0.95)",
        borderTop: `2px solid ${C.darkGray}`, zIndex: 300 }}>
        {available ? (
          <button onClick={onLaunch}
            style={{ ...btn(accent, C.black, C.black), marginTop: 0,
              fontSize: FS.lg, padding: "20px 14px" }}>
            ▶ COMMENCER L'ENQUÊTE
          </button>
        ) : (
          <button disabled
            style={{ ...btn(C.darkGray, C.gray, C.gray), marginTop: 0,
              cursor: "not-allowed" }}>
            BIENTÔT DISPONIBLE
          </button>
        )}
        <button onClick={onBack}
          style={{ ...btn(C.darkGray, C.gray, C.gray), marginTop: 8, fontSize: FS.sm }}>
          ← RETOUR AU CATALOGUE
        </button>
      </div>
    </div>
  );
}

function SectionTitle({ children }) {
  return (
    <div style={{ fontFamily: FONT, fontSize: FS.md, color: C.yellow,
      paddingBottom: 8, borderBottom: `2px solid ${C.darkGray}` }}>
      {children}
    </div>
  );
}

function MetaBadge({ icon, label, color }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6,
      padding: "8px 12px", background: C.darkGray,
      border: `1px solid ${C.gray}`, fontFamily: FONT }}>
      <span style={{ fontSize: 16 }}>{icon}</span>
      <span style={{ fontSize: FS.sm, color }}>{label}</span>
    </div>
  );
}

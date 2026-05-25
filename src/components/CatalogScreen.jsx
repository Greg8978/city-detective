import { useState, useMemo } from "react";
import { C, FONT } from "../design.js";

const DURATION_BUCKETS = [
  { label: "< 1h",  min: 0,   max: 60  },
  { label: "1-2h",  min: 60,  max: 120 },
  { label: "> 2h",  min: 120, max: Infinity },
];

const DISTANCE_BUCKETS = [
  { label: "< 2 km", min: 0, max: 2 },
  { label: "2-5 km", min: 2, max: 5 },
  { label: "> 5 km", min: 5, max: Infinity },
];

const DIFFICULTY_COLOR = { facile: C.green, moyen: C.coin, difficile: C.red };

// ─── CatalogScreen ────────────────────────────────────────────────────
export default function CatalogScreen({ stories = [], onDetails, onLaunch }) {
  const [showFilters, setShowFilters] = useState(false);
  const [filterCity,     setFilterCity]     = useState(null);
  const [filterType,     setFilterType]     = useState(null);
  const [filterMode,     setFilterMode]     = useState(null);
  const [filterDuration, setFilterDuration] = useState(null);
  const [filterDistance, setFilterDistance] = useState(null);

  const cities = useMemo(() => [...new Set(stories.map(s => s.city))].sort(), [stories]);
  const types  = useMemo(() => [...new Set(stories.map(s => s.type))].sort(), [stories]);
  const modes  = useMemo(() => [...new Set(stories.map(s => s.mode))].sort(), [stories]);

  const filtered = useMemo(() => {
    return stories.filter(s => {
      if (filterCity && s.city !== filterCity) return false;
      if (filterType && s.type !== filterType) return false;
      if (filterMode && s.mode !== filterMode) return false;
      if (filterDuration) {
        const b = DURATION_BUCKETS.find(b => b.label === filterDuration);
        if (b && (s.duration_minutes < b.min || s.duration_minutes >= b.max)) return false;
      }
      if (filterDistance) {
        const b = DISTANCE_BUCKETS.find(b => b.label === filterDistance);
        if (b && (s.distance_km < b.min || s.distance_km >= b.max)) return false;
      }
      return true;
    });
  }, [stories, filterCity, filterType, filterMode, filterDuration, filterDistance]);

  const activeCount = [filterCity, filterType, filterMode, filterDuration, filterDistance].filter(Boolean).length;

  const clearAll = () => {
    setFilterCity(null); setFilterType(null); setFilterMode(null);
    setFilterDuration(null); setFilterDistance(null);
  };

  return (
    <div style={{ minHeight: "100dvh", background: C.black, paddingBottom: 40 }}>

      {/* ── Header ── */}
      <div style={{ padding: "24px 16px 14px", background: C.black,
        borderBottom: `2px solid ${C.darkGray}`,
        position: "sticky", top: 0, zIndex: 200 }}>
        <div style={{ fontFamily: FONT, fontSize: 13, color: C.yellow,
          letterSpacing: 2, marginBottom: 4 }}>🔍 CITY DETECTIVE</div>
        <div style={{ fontFamily: FONT, fontSize: 7, color: C.gray, letterSpacing: 1 }}>
          Choisissez votre enquête
        </div>
      </div>

      {/* ── Barre de filtres ── */}
      <div style={{ padding: "10px 16px",
        borderBottom: `1px solid ${C.darkGray}`,
        position: "sticky", top: 72, zIndex: 199, background: C.black }}>
        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
          <button
            onClick={() => setShowFilters(f => !f)}
            style={{ fontFamily: FONT, fontSize: 7, padding: "8px 10px", flexShrink: 0,
              background: showFilters || activeCount > 0 ? C.yellow : C.darkGray,
              color:      showFilters || activeCount > 0 ? C.black  : C.white,
              border: `2px solid ${showFilters || activeCount > 0 ? C.yellow : C.gray}`,
              cursor: "pointer", letterSpacing: 1 }}>
            ⚙ FILTRES{activeCount > 0 ? ` (${activeCount})` : ""}
          </button>

          {activeCount > 0 && (
            <button onClick={clearAll}
              style={{ fontFamily: FONT, fontSize: 7, padding: "8px 10px",
                background: "none", color: C.gray,
                border: `2px solid ${C.gray}`, cursor: "pointer" }}>
              ✕ EFFACER
            </button>
          )}

          <div style={{ fontFamily: FONT, fontSize: 7, color: C.gray, marginLeft: "auto" }}>
            {filtered.length} enquête{filtered.length !== 1 ? "s" : ""}
          </div>
        </div>

        {showFilters && (
          <div style={{ marginTop: 12, display: "flex", flexDirection: "column", gap: 8 }}>
            <FilterRow label="VILLE"  options={cities}                          value={filterCity}     onChange={v => { setFilterCity(v);     setShowFilters(true); }} />
            <FilterRow label="TYPE"   options={types}                           value={filterType}     onChange={v => { setFilterType(v);     setShowFilters(true); }} />
            <FilterRow label="MODE"   options={modes}                           value={filterMode}     onChange={v => { setFilterMode(v);     setShowFilters(true); }} />
            <FilterRow label="DURÉE"  options={DURATION_BUCKETS.map(b => b.label)} value={filterDuration} onChange={v => { setFilterDuration(v); setShowFilters(true); }} />
            <FilterRow label="DIST."  options={DISTANCE_BUCKETS.map(b => b.label)} value={filterDistance} onChange={v => { setFilterDistance(v); setShowFilters(true); }} />
          </div>
        )}
      </div>

      {/* ── Liste des histoires ── */}
      <div style={{ padding: "14px 16px" }}>
        {filtered.length === 0 ? (
          <div style={{ textAlign: "center", padding: "40px 0",
            fontFamily: FONT, fontSize: 8, color: C.gray, lineHeight: 2.5 }}>
            Aucune enquête ne correspond<br />à vos critères.
          </div>
        ) : (
          filtered.map(story => (
            <StoryCard
              key={story.id}
              story={story}
              onDetails={() => onDetails(story)}
              onLaunch={() => onLaunch(story)}
            />
          ))
        )}
      </div>
    </div>
  );
}

// ─── FilterRow ────────────────────────────────────────────────────────
function FilterRow({ label, options, value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
      <div style={{ fontFamily: FONT, fontSize: 6, color: C.gray,
        letterSpacing: 1, width: 36, flexShrink: 0 }}>{label}</div>
      <div style={{ display: "flex", gap: 5, overflowX: "auto",
        scrollbarWidth: "none", flex: 1 }}>
        {options.map(opt => (
          <button key={opt}
            onClick={() => onChange(value === opt ? null : opt)}
            style={{ fontFamily: FONT, fontSize: 6, padding: "5px 8px", flexShrink: 0,
              background: value === opt ? C.yellow : C.darkGray,
              color:      value === opt ? C.black  : C.white,
              border: `2px solid ${value === opt ? C.yellow : C.gray}`,
              cursor: "pointer", letterSpacing: 1, whiteSpace: "nowrap" }}>
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── StoryCard ────────────────────────────────────────────────────────
function StoryCard({ story, onDetails, onLaunch }) {
  const accent = story.color ?? C.yellow;
  const diffColor = DIFFICULTY_COLOR[story.difficulty] ?? C.gray;

  return (
    <div style={{ marginBottom: 14, border: `2px solid ${C.darkGray}`,
      background: "#111", boxShadow: `4px 4px 0 ${C.darkGray}`,
      opacity: story.available === false ? 0.6 : 1 }}>

      {/* ── Bandeau haut ── */}
      <div style={{ background: `${accent}18`, borderBottom: `2px solid ${C.darkGray}`,
        padding: "14px 14px 12px", display: "flex", gap: 14, alignItems: "flex-start" }}>

        {/* Emoji-thumbnail */}
        <div style={{ fontSize: 52, lineHeight: 1, flexShrink: 0,
          filter: "drop-shadow(2px 2px 0 rgba(0,0,0,0.6))" }}>
          {story.emoji}
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          {/* Badges statut + difficulté */}
          <div style={{ display: "flex", gap: 6, marginBottom: 6, flexWrap: "wrap" }}>
            {story.available === false && (
              <Badge label="BIENTÔT" color={C.gray} />
            )}
            <Badge label={story.type?.toUpperCase()} color={accent} />
            <Badge label={story.difficulty?.toUpperCase()} color={diffColor} />
          </div>

          {/* Titre */}
          <div style={{ fontFamily: FONT, fontSize: 10, color: C.white,
            lineHeight: 1.5, marginBottom: 4, wordBreak: "break-word" }}>
            {story.title}
          </div>

          {/* Tagline */}
          <div style={{ fontFamily: FONT, fontSize: 7, color: C.gray,
            lineHeight: 1.8, letterSpacing: 0.5 }}>
            {story.tagline}
          </div>
        </div>
      </div>

      {/* ── Méta-infos ── */}
      <div style={{ padding: "10px 14px", display: "flex", gap: 16, flexWrap: "wrap",
        borderBottom: `1px solid ${C.darkGray}` }}>
        <MetaItem icon="📍" value={story.city} />
        <MetaItem icon="⏱" value={`${story.duration_minutes} min`} />
        <MetaItem icon="🚶" value={`${story.distance_km} km`} />
        <MetaItem icon="👥" value={story.players} />
      </div>

      {/* ── Description courte ── */}
      <div style={{ padding: "10px 14px",
        fontFamily: FONT, fontSize: 7, color: C.gray,
        lineHeight: 2, borderBottom: `1px solid ${C.darkGray}` }}>
        {story.description?.slice(0, 120)}{story.description?.length > 120 ? "…" : ""}
      </div>

      {/* ── Actions ── */}
      <div style={{ padding: "10px 14px", display: "flex", gap: 10 }}>
        <button onClick={onDetails}
          style={{ fontFamily: FONT, fontSize: 7, padding: "10px 0", flex: 1,
            background: C.darkGray, color: C.white,
            border: `2px solid ${C.gray}`, cursor: "pointer", letterSpacing: 1 }}>
          ℹ DÉTAILS
        </button>
        <button onClick={onLaunch}
          disabled={story.available === false}
          style={{ fontFamily: FONT, fontSize: 7, padding: "10px 0", flex: 2,
            background: story.available === false ? C.darkGray : accent,
            color:      story.available === false ? C.gray     : C.black,
            border: `2px solid ${story.available === false ? C.gray : accent}`,
            cursor: story.available === false ? "not-allowed" : "pointer",
            letterSpacing: 1 }}>
          {story.available === false ? "BIENTÔT DISPONIBLE" : "▶ LANCER"}
        </button>
      </div>
    </div>
  );
}

function Badge({ label, color }) {
  return (
    <span style={{ fontFamily: FONT, fontSize: 6, padding: "3px 6px",
      background: `${color}22`, color, border: `1px solid ${color}`,
      letterSpacing: 1, whiteSpace: "nowrap" }}>
      {label}
    </span>
  );
}

function MetaItem({ icon, value }) {
  return (
    <div style={{ fontFamily: FONT, fontSize: 7, color: C.gray,
      display: "flex", alignItems: "center", gap: 5 }}>
      <span>{icon}</span>
      <span>{value}</span>
    </div>
  );
}

import { useState } from "react";
import { C, FONT, FS, btn, dialogStyle } from "../design.js";

// ─── DossierPanel ─────────────────────────────────────────────────────
// Overlay plein écran accessible à tout moment pendant le jeu.
// Onglets : Personnages | Lieux
// onClose → "REPRENDRE L'ENQUÊTE"
export default function DossierPanel({ characters = [], locations = [], stepIdx = 0, onClose }) {
  const hasChars = characters.length > 0;
  const hasLocs  = locations.length  > 0;
  const [tab,      setTab]      = useState(hasChars ? "chars" : "locs");
  const [selected, setSelected] = useState(null);

  if (selected) {
    return selected._type === "char"
      ? <CharacterDetail char={selected}     stepIdx={stepIdx} onBack={() => setSelected(null)} onClose={onClose} />
      : <LocationDetail  location={selected} stepIdx={stepIdx} onBack={() => setSelected(null)} onClose={onClose} />;
  }

  return (
    <div style={{ position: "fixed", inset: 0, background: C.black,
      zIndex: 1000, display: "flex", flexDirection: "column",
      animation: "slideUp 0.22s ease" }}>

      {/* ── En-tête ── */}
      <div style={{ padding: "20px 16px 14px", borderBottom: `2px solid ${C.midGray}`,
        flexShrink: 0 }}>
        <div style={{ fontFamily: FONT, fontSize: FS.xl, color: C.yellow, marginBottom: 4 }}>
          📋 DOSSIER
        </div>
        <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray }}>
          Éléments découverts au fil de l'enquête
        </div>
      </div>

      {/* ── Onglets ── */}
      {(hasChars && hasLocs) && (
        <div style={{ display: "flex", borderBottom: `2px solid ${C.midGray}`, flexShrink: 0 }}>
          <TabBtn active={tab === "chars"} onClick={() => setTab("chars")}>
            🕵️ PERSONNAGES ({characters.length})
          </TabBtn>
          <TabBtn active={tab === "locs"} onClick={() => setTab("locs")}>
            📍 LIEUX ({locations.length})
          </TabBtn>
        </div>
      )}

      {/* ── Liste ── */}
      <div style={{ flex: 1, overflowY: "auto", padding: "14px 16px" }}>

        {tab === "chars" && (
          characters.length === 0
            ? <Empty>Aucun personnage rencontré pour l'instant.</Empty>
            : characters.map(c => (
                <ItemRow key={c.id}
                  emoji={c.portrait} name={c.name} sub={c.role}
                  color={c.color ?? C.yellow}
                  onClick={() => setSelected({ ...c, _type: "char" })} />
              ))
        )}

        {tab === "locs" && (
          locations.length === 0
            ? <Empty>Aucun lieu découvert pour l'instant.</Empty>
            : locations.map(l => (
                <ItemRow key={l.id}
                  emoji={l.emoji} name={l.name} sub={l.address}
                  color={l.color ?? C.blue}
                  onClick={() => setSelected({ ...l, _type: "loc" })} />
              ))
        )}
      </div>

      {/* ── Pied ── */}
      <div style={{ padding: "12px 16px 28px", borderTop: `2px solid ${C.midGray}`, flexShrink: 0 }}>
        <button style={btn(C.yellow, C.black, C.black)} onClick={onClose}>
          ↩ REPRENDRE L'ENQUÊTE
        </button>
      </div>
    </div>
  );
}

// ─── TabBtn ───────────────────────────────────────────────────────────
function TabBtn({ active, onClick, children }) {
  return (
    <button onClick={onClick}
      style={{ flex: 1, fontFamily: FONT, fontSize: FS.sm, padding: "12px 8px",
        background: active ? C.darkGray : "transparent",
        color: active ? C.yellow : C.gray,
        border: "none", borderBottom: active ? `2px solid ${C.yellow}` : "2px solid transparent",
        cursor: "pointer" }}>
      {children}
    </button>
  );
}

// ─── ItemRow ──────────────────────────────────────────────────────────
function ItemRow({ emoji, name, sub, color, onClick }) {
  const isEmoji = emoji && !emoji.startsWith("./") && !emoji.startsWith("http") && !emoji.startsWith("/");
  return (
    <div onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: 16,
        border: `2px solid ${color}`, background: C.darkGray,
        padding: "14px 16px", marginBottom: 10, cursor: "pointer",
        boxShadow: `3px 3px 0 rgba(0,0,0,0.4)`, transition: "transform 0.08s" }}
      onTouchStart={e => e.currentTarget.style.transform = "scale(0.97)"}
      onTouchEnd={e => e.currentTarget.style.transform = "scale(1)"}
      onMouseDown={e => e.currentTarget.style.transform = "scale(0.97)"}
      onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}>
      {isEmoji
        ? <div style={{ fontSize: 44, lineHeight: 1, flexShrink: 0 }}>{emoji}</div>
        : <img src={emoji} alt={name}
            style={{ width: 52, height: 52, objectFit: "contain", flexShrink: 0,
              filter: "drop-shadow(1px 1px 0 #000)" }} />}
      <div style={{ flex: 1 }}>
        <div style={{ fontFamily: FONT, fontSize: FS.lg, color, marginBottom: 5 }}>{name}</div>
        <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray }}>{sub}</div>
      </div>
      <div style={{ fontFamily: FONT, fontSize: FS.lg, color: C.gray }}>▶</div>
    </div>
  );
}

// ─── Empty ────────────────────────────────────────────────────────────
function Empty({ children }) {
  return (
    <div style={{ ...dialogStyle, textAlign: "center", color: C.gray }}>
      {children}
    </div>
  );
}

// ─── Traits partagés ─────────────────────────────────────────────────
function TraitList({ traits, stepIdx }) {
  return traits.map((t, i) => {
    const revealed = stepIdx >= (t.revealed_at_step ?? 0);
    return (
      <div key={i} style={{ display: "flex", justifyContent: "space-between",
        borderBottom: `1px solid ${C.midGray}`, padding: "10px 0", fontFamily: FONT }}>
        <span style={{ fontSize: FS.sm, color: C.gray }}>{t.label}</span>
        <span style={{ fontSize: FS.sm,
          color: revealed ? C.white : C.gray, fontStyle: revealed ? "normal" : "italic" }}>
          {revealed ? t.value : "???"}
        </span>
      </div>
    );
  });
}

function SectionTitle({ children, color }) {
  return (
    <div style={{ fontFamily: FONT, fontSize: FS.md, color: color ?? C.yellow,
      marginBottom: 12, paddingBottom: 8, borderBottom: `2px solid ${C.midGray}` }}>
      {children}
    </div>
  );
}

// ─── Détail personnage ────────────────────────────────────────────────
function CharacterDetail({ char, stepIdx, onBack, onClose }) {
  const isEmoji = char.portrait && !char.portrait.startsWith("./") && !char.portrait.startsWith("http") && !char.portrait.startsWith("/");
  const color = char.color ?? C.yellow;
  return (
    <DetailShell onBack={onBack} onClose={onClose}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        {isEmoji
          ? <div style={{ fontSize: 88, lineHeight: 1, marginBottom: 12 }}>{char.portrait}</div>
          : <img src={char.portrait} alt={char.name}
              style={{ width: 120, height: "auto", marginBottom: 12,
                filter: "drop-shadow(2px 2px 0 #000)" }} />}
        <div style={{ fontFamily: FONT, fontSize: FS.xl, color, marginBottom: 8 }}>{char.name}</div>
        <div style={{ fontFamily: FONT, fontSize: FS.md, color: C.gray }}>{char.role}</div>
      </div>

      {char.description && (
        <div style={{ ...dialogStyle, marginBottom: 18, borderColor: color }}>
          {char.description}
        </div>
      )}

      {char.traits?.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <SectionTitle color={color}>PROFIL</SectionTitle>
          <TraitList traits={char.traits} stepIdx={stepIdx} />
        </div>
      )}

      {char.notes && (
        <div style={{ ...dialogStyle, marginBottom: 18, borderColor: C.gray, borderStyle: "dashed" }}>
          <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray, marginBottom: 8 }}>📝 NOTES</div>
          {char.notes}
        </div>
      )}
    </DetailShell>
  );
}

// ─── Détail lieu ──────────────────────────────────────────────────────
function LocationDetail({ location: loc, stepIdx, onBack, onClose }) {
  const color = loc.color ?? C.blue;
  return (
    <DetailShell onBack={onBack} onClose={onClose}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        <div style={{ fontSize: 88, lineHeight: 1, marginBottom: 12 }}>{loc.emoji}</div>
        <div style={{ fontFamily: FONT, fontSize: FS.xl, color, marginBottom: 8 }}>{loc.name}</div>
        {loc.address && (
          <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray }}>{loc.address}</div>
        )}
      </div>

      {loc.description && (
        <div style={{ ...dialogStyle, marginBottom: 18, borderColor: color }}>
          {loc.description}
        </div>
      )}

      {loc.traits?.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <SectionTitle color={color}>INFOS</SectionTitle>
          <TraitList traits={loc.traits} stepIdx={stepIdx} />
        </div>
      )}

      {loc.notes && (
        <div style={{ ...dialogStyle, marginBottom: 18, borderColor: C.gray, borderStyle: "dashed" }}>
          <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray, marginBottom: 8 }}>📝 NOTES</div>
          {loc.notes}
        </div>
      )}
    </DetailShell>
  );
}

// ─── Shell commun détail ──────────────────────────────────────────────
function DetailShell({ children, onBack, onClose }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: C.black,
      zIndex: 1001, display: "flex", flexDirection: "column",
      animation: "fadeIn 0.18s ease" }}>
      <div style={{ padding: "14px 16px", borderBottom: `2px solid ${C.midGray}`,
        flexShrink: 0, display: "flex", alignItems: "center", gap: 12 }}>
        <button onClick={onBack}
          style={{ fontFamily: FONT, fontSize: FS.md, background: "none",
            color: C.gray, border: "none", cursor: "pointer" }}>
          ←
        </button>
        <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray }}>DOSSIER</div>
      </div>
      <div style={{ flex: 1, overflowY: "auto", padding: "20px 16px 100px" }}>
        {children}
      </div>
      <div style={{ position: "fixed", bottom: 0, left: "50%", transform: "translateX(-50%)",
        width: "100%", maxWidth: 480, padding: "12px 16px 24px",
        background: "rgba(15,17,23,0.97)", borderTop: `2px solid ${C.midGray}`, zIndex: 1002 }}>
        <button style={btn(C.yellow, C.black, C.black)} onClick={onClose}>
          ↩ REPRENDRE L'ENQUÊTE
        </button>
      </div>
    </div>
  );
}

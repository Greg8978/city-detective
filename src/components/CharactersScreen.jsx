import { useState } from "react";
import { C, FONT, btn, dialogStyle } from "../design.js";

// ─── CharactersScreen ─────────────────────────────────────────────────
// Liste des personnages + consultation de fiche détaillée.
// characters   : tableau depuis event.config.json
// stepIdx      : étape courante (pour révéler les traits progressifs)
// onBack       : retour à l'écran précédent
export default function CharactersScreen({ characters = [], stepIdx = 0, onBack }) {
  const [selected, setSelected] = useState(null);

  if (selected) {
    return <CharacterCard
      character={selected}
      stepIdx={stepIdx}
      onBack={() => setSelected(null)}
    />;
  }

  return (
    <div style={{ padding: 16, paddingTop: 24, animation: "fadeIn 0.3s ease" }}>
      <div style={{ fontFamily: FONT, fontSize: 10, color: C.yellow,
        letterSpacing: 2, marginBottom: 4, textAlign: "center" }}>
        PERSONNAGES
      </div>
      <div style={{ fontFamily: FONT, fontSize: 7, color: C.gray,
        textAlign: "center", marginBottom: 24, letterSpacing: 1 }}>
        {characters.length} dans cette enquête
      </div>

      {characters.length === 0 && (
        <div style={{ ...dialogStyle, textAlign: "center", fontSize: 8, lineHeight: 2 }}>
          Aucun personnage défini.
        </div>
      )}

      {characters.map(char => (
        <CharacterRow key={char.id} character={char} onClick={() => setSelected(char)} />
      ))}

      <button style={{ ...btn(C.darkGray, C.gray, C.gray), marginTop: 16 }} onClick={onBack}>
        ↩ RETOUR
      </button>
    </div>
  );
}

// ─── Ligne de liste ───────────────────────────────────────────────────
function CharacterRow({ character, onClick }) {
  const isEmoji = character.portrait && !character.portrait.startsWith("./") && !character.portrait.startsWith("http") && !character.portrait.startsWith("/");
  const charColor = character.color ?? C.yellow;

  return (
    <div onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: 16,
        border: `2px solid ${charColor}`, background: C.darkGray,
        padding: "12px 14px", marginBottom: 10, cursor: "pointer",
        boxShadow: `3px 3px 0 ${C.gray}`, transition: "transform 0.08s",
        fontFamily: FONT }}
      onMouseDown={e => e.currentTarget.style.transform = "scale(0.97)"}
      onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
      onTouchStart={e => e.currentTarget.style.transform = "scale(0.97)"}
      onTouchEnd={e => e.currentTarget.style.transform = "scale(1)"}
    >
      {isEmoji ? (
        <div style={{ fontSize: 40, lineHeight: 1, flexShrink: 0 }}>{character.portrait}</div>
      ) : (
        <img src={character.portrait} alt={character.name}
          style={{ width: 48, height: 48, objectFit: "contain",
            filter: "drop-shadow(1px 1px 0 #000)", flexShrink: 0 }} />
      )}
      <div style={{ flex: 1, textAlign: "left" }}>
        <div style={{ fontSize: 9, color: charColor, marginBottom: 4 }}>
          {character.name}
        </div>
        <div style={{ fontSize: 7, color: C.gray, letterSpacing: 1 }}>
          {character.role ?? "Personnage"}
        </div>
      </div>
      <div style={{ fontSize: 10, color: C.gray }}>▶</div>
    </div>
  );
}

// ─── Fiche détaillée ──────────────────────────────────────────────────
function CharacterCard({ character, stepIdx, onBack }) {
  const isEmoji = character.portrait && !character.portrait.startsWith("./") && !character.portrait.startsWith("http") && !character.portrait.startsWith("/");
  const charColor = character.color ?? C.yellow;
  const traits = character.traits ?? [];

  return (
    <div style={{ padding: 16, paddingTop: 24, animation: "fadeIn 0.3s ease" }}>
      {/* En-tête */}
      <div style={{ textAlign: "center", marginBottom: 20 }}>
        {isEmoji ? (
          <div style={{ fontSize: 80, lineHeight: 1, marginBottom: 8 }}>
            {character.portrait}
          </div>
        ) : (
          <img src={character.portrait} alt={character.name}
            style={{ width: 120, height: "auto", display: "inline-block",
              filter: "drop-shadow(2px 2px 0 #000)", marginBottom: 8 }} />
        )}
        <div style={{ fontFamily: FONT, fontSize: 11, color: charColor,
          letterSpacing: 2, marginBottom: 6 }}>
          {character.name}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 8, color: C.gray, letterSpacing: 1 }}>
          {character.role ?? "Personnage"}
        </div>
      </div>

      {/* Description */}
      {character.description && (
        <div style={{ ...dialogStyle, marginBottom: 16, fontSize: 8,
          lineHeight: 2, borderColor: charColor }}>
          {character.description}
        </div>
      )}

      {/* Traits */}
      {traits.length > 0 && (
        <div style={{ marginBottom: 16 }}>
          <div style={{ fontFamily: FONT, fontSize: 8, color: C.yellow,
            letterSpacing: 2, marginBottom: 10 }}>
            PROFIL
          </div>
          {traits.map((trait, i) => {
            const revealedAt = trait.revealed_at_step ?? 0;
            const isRevealed = stepIdx >= revealedAt;
            return (
              <div key={i} style={{ display: "flex", justifyContent: "space-between",
                borderBottom: `1px solid ${C.darkGray}`,
                padding: "8px 0", fontFamily: FONT }}>
                <span style={{ fontSize: 7, color: C.gray }}>{trait.label}</span>
                <span style={{ fontSize: 7,
                  color: isRevealed ? C.white : C.gray,
                  fontStyle: isRevealed ? "normal" : "italic" }}>
                  {isRevealed ? trait.value : "???"}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {/* Notes de l'enquêteur */}
      {character.notes && (
        <div style={{ ...dialogStyle, marginBottom: 16, fontSize: 8, lineHeight: 2,
          borderColor: C.gray, borderStyle: "dashed" }}>
          <div style={{ fontFamily: FONT, fontSize: 7, color: C.gray,
            marginBottom: 8, letterSpacing: 1 }}>📝 NOTES</div>
          {character.notes}
        </div>
      )}

      <button style={{ ...btn(C.darkGray, C.gray, C.gray) }} onClick={onBack}>
        ↩ RETOUR
      </button>
    </div>
  );
}

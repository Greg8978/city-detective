import { useState } from "react";
import { C, FONT, FS, btn, dialogStyle } from "../design.js";

export default function CharactersScreen({ characters = [], stepIdx = 0, onBack }) {
  const [selected, setSelected] = useState(null);

  if (selected) {
    return <CharacterCard character={selected} stepIdx={stepIdx} onBack={() => setSelected(null)} />;
  }

  return (
    <div style={{ padding: 16, paddingTop: 24, animation: "fadeIn 0.3s ease" }}>
      <div style={{ fontFamily: FONT, fontSize: FS.xl, color: C.yellow,
        marginBottom: 6, textAlign: "center" }}>
        PERSONNAGES
      </div>
      <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray,
        textAlign: "center", marginBottom: 24 }}>
        {characters.length} dans cette enquête
      </div>

      {characters.length === 0 && (
        <div style={{ ...dialogStyle, textAlign: "center" }}>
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

function CharacterRow({ character, onClick }) {
  const isEmoji = character.portrait && !character.portrait.startsWith("./") && !character.portrait.startsWith("http") && !character.portrait.startsWith("/");
  const charColor = character.color ?? C.yellow;

  return (
    <div onClick={onClick}
      style={{ display: "flex", alignItems: "center", gap: 16,
        border: `2px solid ${charColor}`, background: C.darkGray,
        padding: "14px 16px", marginBottom: 10, cursor: "pointer",
        boxShadow: `3px 3px 0 ${C.gray}`, transition: "transform 0.08s",
        fontFamily: FONT }}
      onMouseDown={e => e.currentTarget.style.transform = "scale(0.97)"}
      onMouseUp={e => e.currentTarget.style.transform = "scale(1)"}
      onTouchStart={e => e.currentTarget.style.transform = "scale(0.97)"}
      onTouchEnd={e => e.currentTarget.style.transform = "scale(1)"}
    >
      {isEmoji ? (
        <div style={{ fontSize: 48, lineHeight: 1, flexShrink: 0 }}>{character.portrait}</div>
      ) : (
        <img src={character.portrait} alt={character.name}
          style={{ width: 56, height: 56, objectFit: "contain",
            filter: "drop-shadow(1px 1px 0 #000)", flexShrink: 0 }} />
      )}
      <div style={{ flex: 1, textAlign: "left" }}>
        <div style={{ fontSize: FS.lg, color: charColor, marginBottom: 5 }}>
          {character.name}
        </div>
        <div style={{ fontSize: FS.sm, color: C.gray }}>
          {character.role ?? "Personnage"}
        </div>
      </div>
      <div style={{ fontSize: FS.lg, color: C.gray }}>▶</div>
    </div>
  );
}

function CharacterCard({ character, stepIdx, onBack }) {
  const isEmoji = character.portrait && !character.portrait.startsWith("./") && !character.portrait.startsWith("http") && !character.portrait.startsWith("/");
  const charColor = character.color ?? C.yellow;
  const traits = character.traits ?? [];

  return (
    <div style={{ padding: 16, paddingTop: 24, animation: "fadeIn 0.3s ease" }}>
      <div style={{ textAlign: "center", marginBottom: 24 }}>
        {isEmoji ? (
          <div style={{ fontSize: 88, lineHeight: 1, marginBottom: 12 }}>
            {character.portrait}
          </div>
        ) : (
          <img src={character.portrait} alt={character.name}
            style={{ width: 130, height: "auto", display: "inline-block",
              filter: "drop-shadow(2px 2px 0 #000)", marginBottom: 12 }} />
        )}
        <div style={{ fontFamily: FONT, fontSize: FS.xl, color: charColor, marginBottom: 8 }}>
          {character.name}
        </div>
        <div style={{ fontFamily: FONT, fontSize: FS.md, color: C.gray }}>
          {character.role ?? "Personnage"}
        </div>
      </div>

      {character.description && (
        <div style={{ ...dialogStyle, marginBottom: 18, borderColor: charColor }}>
          {character.description}
        </div>
      )}

      {traits.length > 0 && (
        <div style={{ marginBottom: 18 }}>
          <div style={{ fontFamily: FONT, fontSize: FS.md, color: C.yellow, marginBottom: 12,
            paddingBottom: 8, borderBottom: `2px solid ${C.darkGray}` }}>
            PROFIL
          </div>
          {traits.map((trait, i) => {
            const isRevealed = stepIdx >= (trait.revealed_at_step ?? 0);
            return (
              <div key={i} style={{ display: "flex", justifyContent: "space-between",
                borderBottom: `1px solid ${C.darkGray}`,
                padding: "10px 0", fontFamily: FONT }}>
                <span style={{ fontSize: FS.sm, color: C.gray }}>{trait.label}</span>
                <span style={{ fontSize: FS.sm,
                  color: isRevealed ? C.white : C.gray,
                  fontStyle: isRevealed ? "normal" : "italic" }}>
                  {isRevealed ? trait.value : "???"}
                </span>
              </div>
            );
          })}
        </div>
      )}

      {character.notes && (
        <div style={{ ...dialogStyle, marginBottom: 18,
          borderColor: C.gray, borderStyle: "dashed" }}>
          <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray, marginBottom: 10 }}>
            📝 NOTES
          </div>
          {character.notes}
        </div>
      )}

      <button style={{ ...btn(C.darkGray, C.gray, C.gray) }} onClick={onBack}>
        ↩ RETOUR
      </button>
    </div>
  );
}

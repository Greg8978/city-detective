import { C, FONT, btn, dialogStyle } from "../design.js";
import useTypewriter from "../utils/useTypewriter.js";

// ─── CharacterDialog ──────────────────────────────────────────────────
// Bulle de dialogue RPG générique avec effet typewriter.
// character : { name, portrait (emoji ou url), color }
// text      : string (supporte \n)
// onNext    : callback quand le joueur continue
export default function CharacterDialog({ character, text, nextLabel = "▶ CONTINUER", onNext }) {
  const { shown, done, skip, textOpacity } = useTypewriter(text);
  const isEmoji = character.portrait && !character.portrait.startsWith("./") && !character.portrait.startsWith("http") && !character.portrait.startsWith("/");
  const charColor = character.color ?? C.yellow;

  return (
    <div style={{ padding: 16, textAlign: "center" }}>
      {/* Portrait */}
      <div style={{ marginBottom: 8 }}>
        {isEmoji ? (
          <div style={{ fontSize: 72, lineHeight: 1, marginBottom: 4,
            display: "inline-block",
            animation: shown.length > 0 && !done ? "charBob 0.35s ease-in-out" : "none" }}>
            {character.portrait}
          </div>
        ) : (
          <img src={character.portrait} alt={character.name}
            style={{ width: 96, height: "auto", display: "inline-block",
              filter: "drop-shadow(2px 2px 0 #000)",
              animation: shown.length > 0 && !done ? "charBob 0.35s ease-in-out" : "none" }} />
        )}
      </div>

      {/* Nom du personnage */}
      <div style={{ fontFamily: FONT, fontSize: 9, color: charColor,
        letterSpacing: 2, marginBottom: 12 }}>
        {character.name.toUpperCase()} :
      </div>

      {/* Texte avec typewriter */}
      <div
        style={{ ...dialogStyle, marginBottom: 16, textAlign: "left",
          borderColor: charColor,
          cursor: !done ? "pointer" : "default",
          opacity: textOpacity, transition: "opacity 0.4s ease",
          position: "relative" }}
        onClick={!done ? skip : undefined}
      >
        <span style={{ whiteSpace: "pre-line" }}>{shown}</span>
        {!done && (
          <span style={{ position: "absolute", bottom: 8, right: 10,
            animation: "blink 0.5s infinite", color: C.gray, fontSize: 10 }}>▮</span>
        )}
      </div>

      {!done && (
        <div style={{ fontFamily: FONT, fontSize: 7, color: C.gray,
          marginBottom: 8, letterSpacing: 1 }}>
          Appuyez sur le texte pour passer
        </div>
      )}

      {done && (
        <button style={btn(charColor, C.black, C.black)} onClick={onNext}>
          {nextLabel}
        </button>
      )}
    </div>
  );
}

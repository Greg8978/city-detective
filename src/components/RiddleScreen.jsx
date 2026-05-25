import { useState, useEffect } from "react";
import { C, FONT, FS, btn, dialogStyle } from "../design.js";

// ─── RiddleScreen ──────────────────────────────────────────────────────
// Props :
//   step         : objet step avec step.riddles[] et step.transition_sms
//   groupProfile : { junior, explorer, detective }
//   onDone       : callback après la dernière énigme (et le SMS de transition)
//   onBack       : retour à la boussole
export default function RiddleScreen({ step, groupProfile, onDone, onBack }) {
  const riddles  = step.riddles ?? [];
  const filtered = riddles.filter(r => r.level === "all" || (groupProfile ?? {})[r.level]);

  const [idx,      setIdx]      = useState(0);
  const [phase,    setPhase]    = useState(filtered.length > 0 ? "riddle" : "transition");
  const [input,    setInput]    = useState("");
  const [shake,    setShake]    = useState(false);
  const [solved,   setSolved]   = useState(false);
  const [revealed, setRevealed] = useState(false);

  useEffect(() => {
    setInput(""); setShake(false); setSolved(false); setRevealed(false);
  }, [idx]);

  const norm = s => String(s).trim().toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "");

  const current = filtered[idx];

  const handleNext = () => {
    if (idx + 1 < filtered.length) {
      setIdx(i => i + 1);
    } else if (step.transition_sms) {
      setPhase("transition");
    } else {
      onDone();
    }
  };

  const check = () => {
    if (current.type === "validation") { setRevealed(true); setSolved(true); return; }
    if (norm(input) === norm(String(current.answer ?? ""))) {
      setSolved(true);
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  // ── SMS de transition ──────────────────────────────────────────────
  if (phase === "transition") {
    const sms = step.transition_sms ?? {};
    return (
      <div style={{ padding: "60px 16px 100px", animation: "fadeIn 0.4s ease" }}>
        <div style={{ textAlign: "center", marginBottom: 20 }}>
          <div style={{ fontSize: 48, marginBottom: 8 }}>📱</div>
          <div style={{ fontFamily: FONT, fontSize: FS.xs, color: C.gray, letterSpacing: 1 }}>
            MESSAGE DE {String(sms.from ?? "").toUpperCase()}
          </div>
        </div>
        <div style={{ ...dialogStyle, marginBottom: 24, borderColor: C.yellow }}>
          <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.yellow, marginBottom: 10 }}>
            {sms.emoji ?? "🕵️"} {sms.from}
          </div>
          <div style={{ lineHeight: 1.8, whiteSpace: "pre-line" }}>{sms.message}</div>
        </div>
        <button style={btn(C.yellow, C.black, C.black)} onClick={onDone}>
          🧭 Démarrer la navigation
        </button>
      </div>
    );
  }

  if (!current) { onDone(); return null; }

  const isYoung = current.level === "junior" || current.level === "explorer";
  const youngColor = current.level === "junior" ? C.green : C.blue;
  const isLast = idx + 1 >= filtered.length;

  return (
    <div style={{ padding: "60px 16px 100px", animation: "fadeIn 0.3s ease" }}>

      {/* En-tête progression */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
        marginBottom: 16 }}>
        <div style={{ fontFamily: FONT, fontSize: FS.xs, color: C.gray, letterSpacing: 1 }}>
          ÉNIGME {idx + 1} / {filtered.length}
        </div>
        <button onClick={onBack}
          style={{ fontFamily: FONT, fontSize: FS.md, background: "none",
            border: "none", color: C.gray, cursor: "pointer" }}>✕</button>
      </div>

      {/* Badge profil jeune */}
      {isYoung && (
        <div style={{ fontFamily: FONT, fontSize: FS.xs, color: youngColor,
          border: `1px solid ${youngColor}`, padding: "5px 12px",
          marginBottom: 14, display: "inline-block", letterSpacing: 0.5 }}>
          {current.badge ?? "Adapté aux jeunes enquêteurs !"}
        </div>
      )}

      {/* Label de l'énigme */}
      <div style={{ fontFamily: FONT, fontSize: FS.md, color: C.yellow,
        marginBottom: 12, letterSpacing: 0.5 }}>
        {current.label}
      </div>

      {/* Texte de l'énigme */}
      <div style={{ ...dialogStyle, marginBottom: 20, whiteSpace: "pre-line" }}>
        {current.question}
      </div>

      {/* Indice optionnel */}
      {current.hint && !solved && (
        <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray,
          marginBottom: 16, fontStyle: "italic", lineHeight: 1.6 }}>
          💡 {current.hint}
        </div>
      )}

      {/* ── Zone de réponse ── */}
      {!solved && (current.type === "number" || current.type === "text") && (
        <>
          <input
            type={current.type === "number" ? "tel" : "text"}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && check()}
            placeholder={current.type === "number" ? "Entrez un nombre…" : "Votre réponse…"}
            style={{ fontFamily: FONT, fontSize: FS.lg, padding: "14px 12px",
              background: C.black, color: C.white,
              border: `3px solid ${shake ? C.red : C.white}`,
              width: "100%", boxSizing: "border-box", marginBottom: 8,
              textAlign: "center", letterSpacing: 2, outline: "none", borderRadius: 0,
              animation: shake ? "shake 0.4s ease" : "none" }} />
          {shake && (
            <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.red, marginBottom: 8 }}>
              ❌ Mauvaise réponse, cherchez encore…
            </div>
          )}
          <button style={btn(C.green, C.white, C.black)} onClick={check}>
            ▶ VALIDER
          </button>
        </>
      )}

      {!solved && current.type === "choice" && (
        <ChoiceInput
          options={current.options ?? []}
          answer={current.answer}
          norm={norm}
          onSolve={() => setSolved(true)}
        />
      )}

      {!solved && current.type === "validation" && (
        <button style={btn(C.green, C.white, C.black)}
          onClick={() => { setRevealed(true); setSolved(true); }}>
          ✅ Nous avons trouvé !
        </button>
      )}

      {/* Révélation (type validation) */}
      {revealed && current.reveal?.map((item, i) => (
        <div key={i} style={{ ...dialogStyle, marginBottom: 10, borderColor: C.blue }}>
          <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.blue, marginBottom: 6 }}>
            {item.name}
          </div>
          <div style={{ fontFamily: FONT, fontSize: FS.sm, lineHeight: 1.7, color: C.white }}>
            {item.fact}
          </div>
        </div>
      ))}

      {/* Succès + bouton suivant */}
      {solved && (
        <>
          <div style={{ fontFamily: FONT, fontSize: FS.md, color: C.green,
            textAlign: "center", padding: "14px 0", marginBottom: 8 }}>
            ✅ Bien trouvé !
          </div>
          <button
            style={btn(isLast ? C.yellow : C.blue, isLast ? C.black : C.white, C.black)}
            onClick={handleNext}>
            {isLast ? "✓ TERMINER" : "▶ ÉNIGME SUIVANTE"}
          </button>
        </>
      )}
    </div>
  );
}

// ─── ChoiceInput ──────────────────────────────────────────────────────
function ChoiceInput({ options, answer, norm, onSolve }) {
  const [selected, setSelected] = useState(null);
  const [wrong,    setWrong]    = useState(null);

  const pick = (opt) => {
    if (selected !== null) return;
    if (norm(opt) === norm(answer)) {
      setSelected(opt);
      setTimeout(onSolve, 600);
    } else {
      setWrong(opt);
      setTimeout(() => setWrong(null), 800);
    }
  };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10, marginBottom: 16 }}>
      {options.map((opt, i) => {
        const isOk  = selected === opt;
        const isKo  = wrong   === opt;
        return (
          <button key={i} onClick={() => pick(opt)}
            style={{ fontFamily: FONT, fontSize: FS.md, padding: "14px 16px",
              textAlign: "left", cursor: selected ? "default" : "pointer",
              background: isOk ? `${C.green}22` : isKo ? `${C.red}22` : C.darkGray,
              color: isOk ? C.green : isKo ? C.red : C.white,
              border: `2px solid ${isOk ? C.green : isKo ? C.red : C.midGray}`,
              transition: "all 0.15s" }}>
            {opt}
          </button>
        );
      })}
    </div>
  );
}

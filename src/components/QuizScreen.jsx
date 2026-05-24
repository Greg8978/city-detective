import { useState, useRef } from "react";
import { C, FONT, btn, dialogStyle } from "../design.js";

export default function QuizScreen({ questions = [], onDone, onLog, onBack }) {
  const [phase,     setPhase]     = useState("intro");
  const [idx,       setIdx]       = useState(0);
  const [points,    setPoints]    = useState(0);
  const [mode,      setMode]      = useState("cash");
  const [cashTries, setCashTries] = useState(0);
  const [selected,  setSelected]  = useState(null);
  const [cashInput, setCashInput] = useState("");
  const [shake,     setShake]     = useState(false);
  const [laughing,  setLaughing]  = useState(false);

  const answersRef   = useRef([]);
  const startTimeRef = useRef(Date.now());

  const MAX_PTS = questions.length * 5;
  const q       = questions[idx];

  const normStr     = s => s.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
  const stripArt    = s => s.replace(/^(le |la |les |l'|un |une |des |du )/i, "").trim();
  const levenshtein = (a, b) => {
    const m = a.length, n = b.length;
    const dp = Array.from({length:m+1},(_,i)=>Array.from({length:n+1},(_,j)=>i===0?j:j===0?i:0));
    for (let i=1;i<=m;i++) for (let j=1;j<=n;j++)
      dp[i][j]=a[i-1]===b[j-1]?dp[i-1][j-1]:1+Math.min(dp[i-1][j],dp[i][j-1],dp[i-1][j-1]);
    return dp[m][n];
  };
  const isGoodMatch = (input, answer) => {
    const n = stripArt(normStr(input)), a = stripArt(normStr(answer));
    if (!n) return false;
    if (n === a) return true;
    return levenshtein(n, a) <= Math.max(1, Math.floor(a.length / 5));
  };

  const checkCashAnswer = (input) => {
    const correct = q.strictMatch
      ? normStr(input.trim()) === normStr(q.options[q.answer])
      : isGoodMatch(input, q.options[q.answer]);
    if (correct) return true;
    if (q.cashAlt) {
      const n = stripArt(normStr(input));
      return q.cashAlt.some(alt => {
        const a = stripArt(normStr(alt));
        return q.strictMatch ? n === normStr(alt) : (n === a || isGoodMatch(input, alt));
      });
    }
    return false;
  };

  const checkCash = () => {
    if (!cashInput.trim()) return;
    if (checkCashAnswer(cashInput)) {
      const pts = cashTries === 0 ? 5 : 4;
      setSelected(cashInput);
      setPoints(p => p + pts);
      answersRef.current.push({ questionIdx: idx, mode: "cash", correct: true, pointsEarned: pts });
    } else {
      const newTries = cashTries + 1;
      setCashTries(newTries);
      if (newTries >= 3) {
        setLaughing(true);
        setCashInput("");
        setTimeout(() => { setLaughing(false); setMode("carre"); }, 1400);
      } else {
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setCashInput("");
      }
    }
  };

  const chooseOption = (i) => {
    if (selected !== null) return;
    const correct = i === q.answer || (q.answersAlt && q.answersAlt.includes(i));
    const pts = correct ? 2 : 0;
    setSelected(i);
    setPoints(p => p + pts);
    answersRef.current.push({ questionIdx: idx, mode: "carre", correct, pointsEarned: pts });
  };

  const next = () => {
    setMode("cash"); setSelected(null); setCashInput("");
    setCashTries(0); setShake(false);
    if (idx + 1 >= questions.length) setPhase("done");
    else setIdx(n => n + 1);
  };

  const answered        = selected !== null;
  const isCorrectAnswer = answered && (
    mode === "cash"
      ? checkCashAnswer(selected)
      : (selected === q.answer || (q.answersAlt && q.answersAlt.includes(selected)))
  );
  const earnedPts = isCorrectAnswer ? (mode === "cash" ? (cashTries === 0 ? 5 : 4) : 2) : 0;

  if (phase === "intro") return (
    <div style={{ padding: 16, textAlign: "center" }}>
      <div style={{ fontSize: 64, marginBottom: 16 }}>🕵️</div>
      <div style={{ ...dialogStyle, marginBottom: 16 }}>
        <div style={{ color: C.yellow, fontSize: 9, marginBottom: 10 }}>QUIZ</div>
        <div style={{ fontSize: 9, lineHeight: 2.2, whiteSpace: "pre-line" }}>
          {`Chaque question commence en mode CASH :\n\n💰 1er coup — 5 pts\n💰 2e ou 3e essai — 4 pts\n\n3 erreurs → mode CARRÉ :\n\n🟦 Bonne réponse parmi 4 — 2 pts`}
        </div>
      </div>
      <button style={btn(C.yellow, C.black, C.black)} onClick={() => setPhase("answer")}>▶ COMMENCER</button>
      {onBack && <button style={btn(C.darkGray, C.white, C.gray)} onClick={onBack}>↩ RETOUR</button>}
    </div>
  );

  if (phase === "done") {
    const pct = MAX_PTS > 0 ? Math.round(points / MAX_PTS * 100) : 0;
    const msg = pct >= 80 ? "Excellent détective ! 🏆"
              : pct >= 50 ? "Pas mal… continuez l'enquête !"
              : "L'enquête reste ouverte 🔍";
    return (
      <div style={{ padding: 16, textAlign: "center" }}>
        <div style={{ fontSize: 56, marginBottom: 8 }}>🏆</div>
        <div style={{ ...dialogStyle, marginBottom: 16 }}>
          <div style={{ color: C.yellow, fontSize: 10, marginBottom: 10 }}>RÉSULTAT</div>
          <div style={{ fontSize: 20, marginBottom: 4, color: C.coin }}>{points} pts</div>
          <div style={{ fontSize: 9, color: C.gray, marginBottom: 10 }}>/ {MAX_PTS} pts max</div>
          <div style={{ fontSize: 9, lineHeight: 2,
            color: pct>=80 ? C.green : pct>=50 ? C.yellow : C.red }}>{msg}</div>
        </div>
        <button style={btn(C.green, C.white, C.black)} onClick={() => {
          onLog?.({ type: "quiz_complete", score: points, maxScore: MAX_PTS,
            durationSec: Math.round((Date.now() - startTimeRef.current) / 1000) });
          onDone?.({ score: points, max: MAX_PTS });
        }}>CONTINUER ▶</button>
      </div>
    );
  }

  if (laughing) return (
    <div style={{ position: "fixed", inset: 0, background: "#000", zIndex: 999,
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 16 }}>
      <div style={{ fontSize: 72 }}>😈</div>
      <div style={{ fontFamily: FONT, fontSize: 9, color: C.red, textAlign: "center" }}>
        3 ERREURS !<br/>MODE CARRÉ…
      </div>
    </div>
  );

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontFamily: FONT, fontSize: 9, marginBottom: 12,
        display: "flex", justifyContent: "space-between", alignItems: "center",
        background: "rgba(0,0,0,0.5)", padding: "8px 12px", margin: "0 -16px 12px" }}>
        <span>
          {onBack && (
            <button onClick={onBack} style={{ fontFamily: FONT, fontSize: 9,
              background: "none", border: "none", color: C.white, cursor: "pointer",
              padding: 0, display: "block", marginBottom: 3 }}>↩ MENU</button>
          )}
          <span style={{ color: C.coin }}>Q. {idx+1}/{questions.length}</span>
        </span>
        <span style={{ color: mode==="cash" ? C.green : C.coin }}>
          {mode==="cash" ? "💰 CASH" : "🟦 CARRÉ"}
        </span>
        <span style={{ fontSize: 16 }}>
          {Array.from({length:3}).map((_,i) =>
            <span key={i}>{mode==="cash" && i < (3-cashTries) ? "❤️" : "🖤"}</span>)}
        </span>
      </div>

      <div style={{ textAlign: "center", fontSize: 48, marginBottom: 12 }}>🕵️</div>

      <div style={{ ...dialogStyle, marginBottom: 16, fontSize: 9, lineHeight: 1.8 }}>
        {q.question}
      </div>

      {mode === "cash" && !answered && (
        <div>
          {q.cashHint && (
            <div style={{ fontFamily: FONT, fontSize: 8, color: C.gray,
              textAlign: "center", marginBottom: 6 }}>{q.cashHint}</div>
          )}
          <input type="text" value={cashInput}
            onChange={e => setCashInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && checkCash()}
            placeholder="Votre réponse..."
            style={{ fontFamily: FONT, fontSize: "9px", padding: "14px 12px",
              background: C.black, color: C.white,
              border: `3px solid ${shake ? C.red : C.green}`,
              width: "100%", boxSizing: "border-box", marginBottom: 8,
              textAlign: "center", letterSpacing: 1, outline: "none", borderRadius: 0,
              animation: shake ? "shake 0.4s ease" : "none" }} />
          <button style={btn(C.green, C.white, C.black)} onClick={checkCash}>✓ VALIDER</button>
        </div>
      )}

      {mode === "cash" && answered && (
        <div style={{ background: C.green, border: `3px solid ${C.black}`,
          padding: "14px 12px", textAlign: "center",
          fontFamily: FONT, fontSize: 9, color: C.white }}>✓ {selected}</div>
      )}

      {mode === "carre" && (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {q.options.map((label, i) => {
            let bg = C.white, color = C.black, border = C.black;
            if (answered) {
              const ok = i === q.answer || (q.answersAlt && q.answersAlt.includes(i));
              if (ok)          { bg = C.green;    color = C.white; }
              else if (i===selected) { bg = C.red; color = C.white; }
              else             { bg = C.darkGray; color = C.gray; border = C.gray; }
            }
            return (
              <button key={i} style={{ ...btn(bg, color, border), marginTop: 0, fontSize: 9 }}
                onClick={() => chooseOption(i)}>{label}</button>
            );
          })}
        </div>
      )}

      {answered && (
        <div style={{ marginTop: 16 }}>
          <div style={{ fontFamily: FONT, fontSize: 9, textAlign: "center", marginBottom: 8,
            color: isCorrectAnswer ? C.green : C.gray }}>
            {isCorrectAnswer ? `+${earnedPts} pts 💰` : "+0 pt"}
          </div>
          <button style={{ ...btn(C.yellow, C.black, C.black), marginTop: 8 }} onClick={next}>
            {idx + 1 >= questions.length ? "RÉSULTATS →" : "SUIVANT →"}
          </button>
        </div>
      )}
    </div>
  );
}

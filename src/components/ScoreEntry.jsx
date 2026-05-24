import { useState } from "react";
import { C, FONT, btn } from "../design.js";

export default function ScoreEntry({ activity, players, current, onSave, onBack }) {
  const [scoreA, setScoreA] = useState(current?.a ?? 0);
  const [scoreB, setScoreB] = useState(current?.b ?? 0);

  const playerA = players?.main      ?? "Joueur 1";
  const playerB = players?.organizer ?? "Joueur 2";

  const Counter = ({ value, onChange }) => (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 12 }}>
      <button style={{ ...btn(C.green, C.white, C.black), marginTop: 0,
        fontSize: 20, padding: "10px 22px", width: "auto" }}
        onClick={() => onChange(v => v + 1)}>＋</button>
      <div style={{ fontFamily: FONT, fontSize: 32, color: C.yellow,
        minWidth: 56, textAlign: "center", lineHeight: 1 }}>{value}</div>
      <button style={{ ...btn(C.red, C.white, C.black), marginTop: 0,
        fontSize: 20, padding: "10px 22px", width: "auto" }}
        onClick={() => onChange(v => Math.max(0, v - 1))}>－</button>
    </div>
  );

  return (
    <div style={{ padding: 16, textAlign: "center" }}>
      <div style={{ fontFamily: FONT, fontSize: 12, color: C.yellow,
        marginBottom: 4, letterSpacing: 2 }}>
        {activity.emoji} {activity.label}
      </div>
      <div style={{ fontFamily: FONT, fontSize: 10, color: C.gray, marginBottom: 24 }}>
        {activity.unit ?? "Score"}
      </div>

      <div style={{ display: "flex", justifyContent: "space-around",
        alignItems: "flex-start", marginBottom: 40 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>
            {scoreA > scoreB ? "😄" : scoreA < scoreB ? "😔" : "😐"}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 9, color: C.coin, marginBottom: 16 }}>
            {playerA.toUpperCase()}
          </div>
          <Counter value={scoreA} onChange={setScoreA} />
        </div>
        <div style={{ fontFamily: FONT, fontSize: 16, color: C.gray, marginTop: 70 }}>VS</div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 40, marginBottom: 8 }}>
            {scoreB > scoreA ? "😄" : scoreB < scoreA ? "😔" : "😐"}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 9, color: C.green, marginBottom: 16 }}>
            {playerB.toUpperCase()}
          </div>
          <Counter value={scoreB} onChange={setScoreB} />
        </div>
      </div>

      <button style={btn(C.green, C.white, C.black)}
        onClick={() => onSave({ a: scoreA, b: scoreB })}>✓ VALIDER</button>
      <button style={btn(C.darkGray, C.white, C.gray)} onClick={onBack}>↩ RETOUR</button>
    </div>
  );
}

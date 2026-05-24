import { C, FONT, btn, dialogStyle } from "../design.js";

export default function Scoreboard({ activities = [], scores = {}, players, onBack }) {
  const playerA = players?.main      ?? "Joueur 1";
  const playerB = players?.organizer ?? "Joueur 2";

  const played = activities.filter(a => scores[a.id]);
  let totalA = 0, totalB = 0;
  played.forEach(a => {
    if (a.isQuiz) return;
    const s = scores[a.id];
    totalA += s.a ?? 0;
    totalB += s.b ?? 0;
  });

  const winner = totalA > totalB ? playerA.toUpperCase()
               : totalB > totalA ? playerB.toUpperCase()
               : "ÉGALITÉ";

  return (
    <div style={{ padding: 16 }}>
      <div style={{ fontFamily: FONT, fontSize: 10, color: C.yellow,
        textAlign: "center", marginBottom: 12, letterSpacing: 2 }}>SCOREBOARD</div>

      <div style={{ textAlign: "center", marginBottom: 16 }}>
        <div style={{ fontSize: 48, lineHeight: 1, marginBottom: 8 }}>
          {totalA === totalB ? "🤝" : "🏆"}
        </div>
        <div style={{ fontFamily: FONT, fontSize: 14, color: C.yellow, letterSpacing: 2 }}>
          {winner}
        </div>
      </div>

      <div style={{ display: "flex", justifyContent: "space-around",
        alignItems: "center", marginBottom: 20 }}>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 36, marginBottom: 6 }}>
            {totalA > totalB ? "😄" : totalA < totalB ? "😔" : "😐"}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 9,
            color: totalA > totalB ? C.green : totalA < totalB ? C.red : C.coin }}>
            {playerA.toUpperCase()}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 14, marginTop: 4,
            color: totalA > totalB ? C.green : totalA < totalB ? C.red : C.white }}>
            {totalA}
          </div>
        </div>
        <div style={{ fontFamily: FONT, fontSize: 14, color: C.gray }}>VS</div>
        <div style={{ textAlign: "center" }}>
          <div style={{ fontSize: 36, marginBottom: 6 }}>
            {totalB > totalA ? "😄" : totalB < totalA ? "😔" : "😐"}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 9,
            color: totalB > totalA ? C.green : totalB < totalA ? C.red : C.green }}>
            {playerB.toUpperCase()}
          </div>
          <div style={{ fontFamily: FONT, fontSize: 14, marginTop: 4,
            color: totalB > totalA ? C.green : totalB < totalA ? C.red : C.white }}>
            {totalB}
          </div>
        </div>
      </div>

      {played.length === 0 ? (
        <div style={{ ...dialogStyle, textAlign: "center", fontSize: 9, lineHeight: 2 }}>
          Aucun score encore enregistré
        </div>
      ) : (
        <>
          {played.map(act => {
            const s = scores[act.id];
            const aWin = (s.a ?? 0) > (s.b ?? 0);
            const bWin = (s.b ?? 0) > (s.a ?? 0);
            return (
              <div key={act.id} style={{ ...dialogStyle, marginBottom: 8,
                display: "flex", justifyContent: "space-between",
                alignItems: "center", gap: 12, padding: "12px 16px" }}>
                <span style={{ fontSize: 9, flex: 1 }}>{act.emoji} {act.label}</span>
                <span style={{ fontSize: 10, flexShrink: 0, whiteSpace: "nowrap" }}>
                  <span style={{ color: aWin ? C.green : bWin ? C.red : C.white }}>{s.a ?? 0}</span>
                  <span style={{ color: C.gray }}> – </span>
                  <span style={{ color: bWin ? C.green : aWin ? C.red : C.white }}>{s.b ?? 0}</span>
                </span>
              </div>
            );
          })}

          <div style={{ ...dialogStyle, marginTop: 16, borderColor: C.yellow,
            display: "flex", justifyContent: "space-between", padding: "12px 16px" }}>
            <span style={{ fontFamily: FONT, fontSize: 9, color: C.coin }}>TOTAL</span>
            <span style={{ fontFamily: FONT, fontSize: 10 }}>
              <span style={{ color: totalA >= totalB ? C.green : C.white }}>{totalA}</span>
              <span style={{ color: C.gray }}> – </span>
              <span style={{ color: totalB >= totalA ? C.green : C.white }}>{totalB}</span>
            </span>
          </div>
        </>
      )}

      <button style={{ ...btn(C.darkGray, C.white, C.gray), marginTop: 16 }}
        onClick={onBack}>↩ RETOUR</button>
    </div>
  );
}

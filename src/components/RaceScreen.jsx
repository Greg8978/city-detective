import { useState, useEffect, useRef } from "react";
import { C, FONT, btn, dialogStyle } from "../design.js";
import { fmtSec } from "../utils/gps.js";
import CompassScreen from "./CompassScreen.jsx";

export default function RaceScreen({ checkpoints = [], player = "a", players, onDone, onLog, logUrl = null, readLogUrl = null }) {
  const [cpIdx,          setCpIdx]          = useState(0);
  const [checkpointLogs, setCheckpointLogs] = useState([]);
  const [finished,       setFinished]       = useState(false);
  const [totalSec,       setTotalSec]       = useState(0);
  const [otherCp,        setOtherCp]        = useState(0);
  const [otherSec,       setOtherSec]       = useState(null);
  const [otherCheckpoints, setOtherCheckpoints] = useState([]);
  const [revealed,       setReveal]         = useState(false);
  const [simOpen,        setSimOpen]        = useState(false);
  const [simInput,       setSimInput]       = useState("25:00");
  const [dots,           setDots]           = useState("");

  const raceStartRef = useRef(Date.now());
  const cpLogsRef    = useRef([]);

  const playerALabel = players?.main?.toUpperCase()      ?? "JOUEUR A";
  const playerBLabel = players?.organizer?.toUpperCase() ?? "JOUEUR B";
  const myLabel      = player === "a" ? playerALabel : playerBLabel;
  const otherLabel   = player === "a" ? playerBLabel : playerALabel;
  const myColor      = player === "a" ? C.coin : C.green;
  const otherColor   = player === "a" ? C.green : C.coin;

  useEffect(() => {
    const id = setInterval(() => {
      setTotalSec(Math.floor((Date.now() - raceStartRef.current) / 1000));
    }, 1000);
    return () => clearInterval(id);
  }, []);

  // Polling adversaire (optionnel)
  useEffect(() => {
    if (!readLogUrl) return;
    const otherKey = player === "a" ? "b" : "a";
    const poll = () => {
      fetch(`${readLogUrl}?player=${otherKey}`)
        .then(r => r.json())
        .then(d => {
          const evts = d?.events || [];
          const cp = evts.filter(e => e.type === "race_checkpoint" || e.type === "race_finish").length;
          setOtherCp(Math.min(cp, checkpoints.length));
          const fin = evts.find(e => e.type === "race_finish");
          if (fin?.totalDurationSec != null) {
            setOtherSec(fin.totalDurationSec);
            if (fin.checkpoints) setOtherCheckpoints(fin.checkpoints);
            setReveal(true);
          }
        })
        .catch(() => {});
    };
    poll();
    const id = setInterval(poll, 5000);
    return () => clearInterval(id);
  }, [readLogUrl, player, checkpoints.length]); // eslint-disable-line

  useEffect(() => {
    if (!finished || revealed) return;
    const id = setInterval(() => setDots(d => d.length >= 3 ? "" : d + "."), 500);
    return () => clearInterval(id);
  }, [finished, revealed]);

  const handleLog = (event) => {
    if (event.type !== "compass_arrived") return;
    const totalElapsed = Math.round((Date.now() - raceStartRef.current) / 1000);
    const cpEvent = {
      type: "race_checkpoint",
      checkpointId: cpIdx + 1,
      checkpointName: event.stepName,
      durationSec: event.durationSec,
      distanceWalkedM: event.distanceWalkedM,
      totalElapsedSec: totalElapsed,
    };
    cpLogsRef.current = [...cpLogsRef.current, cpEvent];
    setCheckpointLogs([...cpLogsRef.current]);
    onLog?.(cpEvent);

    const isLastCp = cpIdx >= checkpoints.length - 1;
    if (isLastCp) {
      const totalDist = cpLogsRef.current.reduce((s, c) => s + (c.distanceWalkedM || 0), 0);
      onLog?.({ type: "race_finish", player, totalDurationSec: totalElapsed,
        totalDistanceM: totalDist, checkpoints: cpLogsRef.current });
      setFinished(true);
    }
  };

  if (!checkpoints.length) return (
    <div style={{ padding: 16, textAlign: "center" }}>
      <div style={{ fontFamily: FONT, fontSize: 9, color: C.red, marginBottom: 16, lineHeight: 2 }}>
        Aucun checkpoint configuré dans event.config.json
      </div>
      <button style={btn(C.gray, C.white, C.black)} onClick={onDone}>← RETOUR</button>
    </div>
  );

  if (finished) {
    const totalDist = cpLogsRef.current.reduce((s, c) => s + (c.distanceWalkedM || 0), 0);
    const mySec     = cpLogsRef.current.length > 0
      ? cpLogsRef.current[cpLogsRef.current.length - 1].totalElapsedSec : 0;

    // ── Podium ──
    if (revealed) {
      const me    = { label: myLabel,    sec: mySec,         color: myColor };
      const other = { label: otherLabel, sec: otherSec ?? 0, color: otherColor };
      const sorted  = [me, other].sort((a, b) => a.sec - b.sec);
      const meCps   = cpLogsRef.current;
      const oCps    = otherCheckpoints;
      const maxCp   = Math.max(meCps.length, oCps.length);
      return (
        <div style={{ padding: 16, textAlign: "center" }}>
          <div style={{ fontFamily: FONT, fontSize: 10, color: C.yellow,
            letterSpacing: 2, marginBottom: 20 }}>🏆 RÉSULTATS</div>
          {sorted.map((p, i) => (
            <div key={p.label} style={{ ...dialogStyle, marginBottom: 12,
              display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 24, flexShrink: 0 }}>{i === 0 ? "🥇" : "🥈"}</span>
              <span style={{ fontFamily: FONT, fontSize: 9, color: p.color, flex: 1, textAlign: "left" }}>{p.label}</span>
              <span style={{ fontFamily: FONT, fontSize: 9, color: C.white, flexShrink: 0 }}>{fmtSec(p.sec)}</span>
            </div>
          ))}
          {maxCp > 0 && (
            <div style={{ ...dialogStyle, marginTop: 8, textAlign: "left" }}>
              <div style={{ fontFamily: FONT, fontSize: 8, color: C.gray,
                display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ flex: 1 }}>CP</span>
                <span style={{ color: myColor,    width: 52, textAlign: "right" }}>{myLabel}</span>
                <span style={{ color: otherColor, width: 52, textAlign: "right" }}>{otherLabel}</span>
              </div>
              {Array.from({ length: maxCp }).map((_, i) => {
                const myCp  = meCps[i];
                const oCp   = oCps[i];
                const ms    = myCp?.totalElapsedSec ?? null;
                const os    = oCp?.totalElapsedSec  ?? null;
                const myWin = ms != null && os != null && ms < os;
                const oWin  = ms != null && os != null && os < ms;
                return (
                  <div key={i} style={{ fontFamily: FONT, fontSize: 8, lineHeight: 2.2,
                    display: "flex", justifyContent: "space-between" }}>
                    <span style={{ flex: 1, color: C.gray }}>CP {i+1}</span>
                    <span style={{ color: myWin ? C.green : C.white, width: 52, textAlign: "right" }}>
                      {ms != null ? fmtSec(ms) : "--:--"}
                    </span>
                    <span style={{ color: oWin ? C.green : C.white, width: 52, textAlign: "right" }}>
                      {os != null ? fmtSec(os) : "--:--"}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
          <button style={{ ...btn(C.green, C.white, C.black), marginTop: 16 }} onClick={onDone}>
            ▶ CONTINUER
          </button>
        </div>
      );
    }

    // ── Attente de l'adversaire ──
    return (
      <div style={{ padding: 16, textAlign: "center" }}>
        <div style={{ fontSize: 48, marginBottom: 8 }}>🏆</div>
        <div style={{ fontFamily: FONT, fontSize: 9, color: C.yellow,
          letterSpacing: 2, marginBottom: 12 }}>{myLabel} TERMINE !</div>
        <div style={{ ...dialogStyle, marginBottom: 12, textAlign: "left" }}>
          <div style={{ fontSize: 9, lineHeight: 2.4 }}>
            <span style={{ color: C.gray }}>⏱ Temps</span>{"  "}
            <span style={{ color: C.green }}>✓ {fmtSec(mySec)}</span><br/>
            <span style={{ color: C.gray }}>🗺 Distance</span>{"  "}{totalDist} m
          </div>
          {cpLogsRef.current.map((cp, i) => (
            <div key={i} style={{ fontSize: 8, color: C.gray, lineHeight: 2, marginTop: 4 }}>
              CP{i+1} {cp.checkpointName} : {fmtSec(cp.totalElapsedSec)}
            </div>
          ))}
        </div>
        <div style={{ ...dialogStyle, marginBottom: 16, textAlign: "left" }}>
          <div style={{ fontFamily: FONT, fontSize: 9, color: C.yellow, lineHeight: 2.4 }}>
            En attente de {otherLabel}{dots.padEnd(3, " ")}<br/>
            <span style={{ color: C.gray }}>Checkpoint actuel </span>
            <span style={{ color: otherColor }}>{otherCp}/{checkpoints.length}</span>
          </div>
        </div>
        {!simOpen && (
          <button style={{ ...btn(C.gray, C.white, C.black), fontSize: 8, marginBottom: 8 }}
            onClick={() => setSimOpen(true)}>🎮 Simuler l'arrivée de {otherLabel}</button>
        )}
        {simOpen && (
          <div style={{ ...dialogStyle, marginBottom: 12, textAlign: "center" }}>
            <div style={{ fontFamily: FONT, fontSize: 8, color: C.gray, marginBottom: 6 }}>
              Temps de {otherLabel} (MM:SS)
            </div>
            <input value={simInput} onChange={e => setSimInput(e.target.value)}
              style={{ background: C.black, border: `1px solid ${C.gray}`, color: C.white,
                fontFamily: FONT, fontSize: 9, width: 90, textAlign: "center", padding: 4 }} />
            <button style={{ ...btn(C.green, C.white, C.black), marginTop: 8 }}
              onClick={() => {
                const [mm, ss] = simInput.split(":").map(Number);
                setOtherSec((mm||0)*60 + (ss||0));
                setReveal(true);
              }}>✓ VALIDER</button>
          </div>
        )}
        <button style={{ ...btn(C.darkGray, C.gray, C.gray), fontSize: 8, marginTop: 4 }}
          onClick={() => setReveal(true)}>Afficher les résultats →</button>
      </div>
    );
  }

  const cp     = checkpoints[cpIdx];
  const isLast = cpIdx >= checkpoints.length - 1;
  const totalStr = `${String(Math.floor(totalSec/60)).padStart(2,"0")}:${String(totalSec%60).padStart(2,"0")}`;

  return (
    <div style={{ position: "relative", paddingBottom: 100 }}>
      {/* Timer HUD */}
      <div style={{ position: "fixed", top: 0, left: 0, right: 0, zIndex: 300,
        background: "rgba(0,0,0,0.85)", display: "flex", justifyContent: "space-between",
        alignItems: "center", padding: "6px 16px", fontFamily: FONT, fontSize: 9 }}>
        <div style={{ lineHeight: 1.8 }}>
          <div style={{ color: myColor    }}>🏃 {myLabel}{"  "}CP {cpIdx+1}/{checkpoints.length}</div>
          <div style={{ color: otherColor }}>🏃 {otherLabel}{"  "}CP {otherCp}/{checkpoints.length}</div>
        </div>
        <span style={{ color: C.white, fontSize: 11 }}>⏱ {totalStr}</span>
      </div>

      <CompassScreen
        key={cpIdx}
        step={{
          id: cp.id,
          name: cp.name,
          coords: cp.coords ?? cp.target,
          radius: 40,
          narrative: isLast
            ? "Suis la boussole vers l'arrivée !"
            : `Suis la boussole vers le checkpoint ${cp.name} !`,
        }}
        onArrived={() => { if (!isLast) setCpIdx(i => i + 1); }}
        onLog={handleLog}
        arrivedTitle={isLast ? "ARRIVÉE !" : "CHECKPOINT !"}
        arrivedIcon="🏁"
        arrivedLabel="🏆 TERMINER LA COURSE !"
        autoNextDelay={isLast ? null : 3000}
        showTest={true}
        vehicleEmoji="🏃"
      />

      {/* Simulateur de course complète (test) */}
      <div style={{ textAlign: "center", padding: "8px 0 16px" }}>
        <button style={{ ...btn(C.darkGray, C.gray, C.gray), fontSize: 8 }}
          onClick={() => {
            const fakeLogs = checkpoints.map((c, i) => ({
              type: "race_checkpoint", checkpointId: i+1,
              checkpointName: c.name,
              durationSec: 120 + i*30, distanceWalkedM: 500 + i*200,
              totalElapsedSec: 120 + i*150,
            }));
            cpLogsRef.current = fakeLogs;
            setCheckpointLogs(fakeLogs);
            const totalElapsed = fakeLogs[fakeLogs.length-1].totalElapsedSec;
            const totalDist = fakeLogs.reduce((s, c) => s + c.distanceWalkedM, 0);
            onLog?.({ type: "race_finish", player, totalDurationSec: totalElapsed,
              totalDistanceM: totalDist, checkpoints: fakeLogs });
            setCpIdx(checkpoints.length - 1);
            setFinished(true);
          }}>🎮 FINIR LA COURSE (TEST)</button>
      </div>
    </div>
  );
}

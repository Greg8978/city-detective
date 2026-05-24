import { useState, useEffect, useRef, useCallback } from "react";
import { C, FONT, btn, dialogStyle } from "../design.js";
import { calcBearing, calcDistance, formatTime } from "../utils/gps.js";

export default function CompassScreen({
  step,
  onArrived,
  arrivedLabel = "✉️ J'AI TROUVÉ L'INDICE !",
  arrivedTitle = "VOUS ÊTES ARRIVÉS !",
  arrivedIcon = "📍",
  onLog,
  showTest = false,
  autoNextDelay = null,
  vehicleEmoji = "🚶",
}) {
  const [position,    setPosition]    = useState(null);
  const [heading,     setHeading]     = useState(0);
  const [gpsErr,      setGpsErr]      = useState(null);
  const [permNeeded,  setPermNeeded]  = useState(false);
  const [arrived,     setArrived]     = useState(false);
  const [elapsed,     setElapsed]     = useState(0);
  const [arrivedTime, setArrivedTime] = useState("");
  const [countdown,   setCountdown]   = useState(null);
  const [distM,       setDistM]       = useState(0);
  const [showPin,     setShowPin]     = useState(false);

  const hasAbsolute      = useRef(false);
  const startTimeRef     = useRef(Date.now());
  const totalDistRef     = useRef(0);
  const prevPosRef       = useRef(null);
  const arrivedLoggedRef = useRef(false);

  const target = step.coords ?? step.target;

  const handleOrientation = useCallback((e) => {
    if (!e.absolute && hasAbsolute.current) return;
    if (e.absolute) hasAbsolute.current = true;
    let h = 0;
    if (e.webkitCompassHeading != null) h = e.webkitCompassHeading;
    else if (e.alpha != null) h = (360 - e.alpha + 360) % 360;
    setHeading(h);
  }, []);

  const addOrientationListeners = useCallback(() => {
    window.addEventListener("deviceorientationabsolute", handleOrientation, true);
    window.addEventListener("deviceorientation",         handleOrientation, true);
  }, [handleOrientation]);

  useEffect(() => {
    if (!navigator.geolocation) { setGpsErr("GPS non disponible"); return; }

    const watchId = navigator.geolocation.watchPosition(
      pos => {
        const newPos = { lat: pos.coords.latitude, lng: pos.coords.longitude };
        if (prevPosRef.current) {
          const d = calcDistance(prevPosRef.current, newPos);
          if (d >= 10) { totalDistRef.current += d; prevPosRef.current = newPos; }
        } else {
          prevPosRef.current = newPos;
        }
        setPosition(newPos);
      },
      err => setGpsErr("GPS: " + err.message),
      { enableHighAccuracy: true, maximumAge: 2000, timeout: 15000 }
    );

    if (typeof DeviceOrientationEvent !== "undefined" &&
        typeof DeviceOrientationEvent.requestPermission === "function") {
      setPermNeeded(true);
    } else {
      addOrientationListeners();
    }

    const tickId = setInterval(() => {
      setElapsed(Date.now() - startTimeRef.current);
      setDistM(Math.round(totalDistRef.current));
    }, 1000);

    return () => {
      navigator.geolocation.clearWatch(watchId);
      window.removeEventListener("deviceorientation",         handleOrientation, true);
      window.removeEventListener("deviceorientationabsolute", handleOrientation, true);
      clearInterval(tickId);
    };
  }, [addOrientationListeners, handleOrientation]);

  useEffect(() => {
    onLog?.({ type: "compass_start", stepId: step.id, stepName: step.name });
  }, []); // eslint-disable-line

  const requestCompassPerm = async () => {
    try {
      const perm = await DeviceOrientationEvent.requestPermission();
      if (perm === "granted") { addOrientationListeners(); setPermNeeded(false); }
    } catch(e) { setPermNeeded(false); }
  };

  const distance   = position ? calcDistance(position, target) : null;
  const bearing    = position ? calcBearing(position, target) : 0;
  const arrowAngle = bearing - heading;
  const radius     = step.radius ?? 30;
  const isClose    = distance !== null && distance < radius;

  useEffect(() => {
    if (isClose && !arrivedLoggedRef.current) {
      arrivedLoggedRef.current = true;
      const t = formatTime(Date.now() - startTimeRef.current);
      onLog?.({
        type: "compass_arrived",
        stepId: step.id,
        stepName: step.name,
        durationSec: Math.round((Date.now() - startTimeRef.current) / 1000),
        distanceWalkedM: totalDistRef.current,
      });
      setArrivedTime(t);
      setArrived(true);
    }
  }, [isClose]); // eslint-disable-line

  useEffect(() => {
    if (!arrived || autoNextDelay == null) return;
    const secs = Math.ceil(autoNextDelay / 1000);
    setCountdown(secs);
    const t = setTimeout(onArrived, autoNextDelay);
    return () => clearTimeout(t);
  }, [arrived, autoNextDelay]); // eslint-disable-line

  useEffect(() => {
    if (countdown == null || countdown <= 0) return;
    const id = setInterval(() => setCountdown(c => Math.max(0, c - 1)), 1000);
    return () => clearInterval(id);
  }, [countdown]);

  useEffect(() => {
    if (!arrived) return;
    if (arrivedIcon === "📍") setTimeout(() => setShowPin(true), 800);
  }, [arrived]); // eslint-disable-line

  // ── ARRIVÉE ──
  if (arrived) {
    return (
      <div style={{ padding: 16, paddingTop: 80, textAlign: "center" }}>
        {arrivedIcon === "📍" ? (
          showPin && (
            <div style={{ fontSize: 64, marginBottom: 40, display: "inline-block",
              transformOrigin: "bottom center",
              animation: "pinDrop 0.7s cubic-bezier(0.22,1,0.36,1) forwards" }}>📍</div>
          )
        ) : (
          <div style={{ fontSize: 64, marginBottom: 24, display: "inline-block",
            transformOrigin: "bottom center",
            animation: autoNextDelay != null
              ? "flagWave 1.4s ease-in-out infinite"
              : "pinDrop 0.7s cubic-bezier(0.22,1,0.36,1) forwards" }}>
            {arrivedIcon}
          </div>
        )}

        <div style={{ fontFamily: FONT, fontSize: 11, color: C.white,
          marginBottom: 8, letterSpacing: 2 }}>{arrivedTitle}</div>

        {arrivedTime && (
          <div style={{ fontFamily: FONT, fontSize: 9, color: C.coin,
            marginBottom: 16, letterSpacing: 1 }}>⏱ {arrivedTime}</div>
        )}

        {autoNextDelay != null && countdown != null && (
          <div style={{ fontFamily: FONT, fontSize: 9, color: C.blue,
            marginBottom: 16, letterSpacing: 1 }}>
            Suite dans {countdown}…
          </div>
        )}

        {autoNextDelay == null && (
          <>
            {step.clue_hint && (
              <div style={{ ...dialogStyle, marginBottom: 16, fontSize: 9 }}>
                {step.clue_hint}
              </div>
            )}
            <button style={btn(C.green, C.white, C.black)} onClick={onArrived}>
              {arrivedLabel}
            </button>
          </>
        )}
      </div>
    );
  }

  // ── BOUSSOLE ──
  const distColor = distance == null ? C.gray
    : distance < 50  ? C.green
    : distance < 200 ? C.yellow
    : C.white;

  return (
    <div style={{ padding: 16, paddingTop: 80, textAlign: "center" }}>

      {permNeeded && (
        <button style={{ ...btn(C.blue, C.white, C.black), marginBottom: 12 }}
          onClick={requestCompassPerm}>🧭 ACTIVER LA BOUSSOLE</button>
      )}

      {gpsErr && (
        <div style={{ fontFamily: FONT, fontSize: 8, color: C.red,
          marginBottom: 12, lineHeight: 1.8 }}>{gpsErr}</div>
      )}

      {/* Boussole */}
      <div style={{
        width: 220, height: 220, borderRadius: "50%",
        background: "radial-gradient(circle, #1a0a5c 50%, #000833 100%)",
        border: `6px solid ${C.yellow}`,
        boxShadow: `0 0 0 3px ${C.red}, 0 0 28px rgba(252,224,0,0.4), 5px 5px 0 ${C.gray}`,
        margin: "0 auto 16px", position: "relative",
        display: "flex", alignItems: "center", justifyContent: "center",
      }}>
        {/* Points cardinaux */}
        {[{ deg: 0, lbl: "N" }, { deg: 90, lbl: "E" }, { deg: 180, lbl: "S" }, { deg: 270, lbl: "O" }]
          .map(({ deg, lbl }) => {
            const rad = (deg - 90) * Math.PI / 180;
            const r2 = 85;
            return (
              <div key={deg} style={{
                position: "absolute",
                left: 110 + r2 * Math.cos(rad) - 9,
                top:  110 + r2 * Math.sin(rad) - 9,
                fontFamily: FONT, fontSize: 8, color: C.yellow,
                width: 18, textAlign: "center",
              }}>{lbl}</div>
            );
          })}

        {/* Flèche */}
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          transform: `rotate(${arrowAngle}deg)`,
          transition: "transform 0.25s ease-out",
        }}>
          <div style={{ width: 0, height: 0, marginBottom: 30,
            borderLeft: "10px solid transparent",
            borderRight: "10px solid transparent",
            borderBottom: "70px solid #ff2222",
          }} />
        </div>
        <div style={{
          position: "absolute", inset: 0,
          display: "flex", alignItems: "center", justifyContent: "center",
          transform: `rotate(${arrowAngle + 180}deg)`,
          transition: "transform 0.25s ease-out",
        }}>
          <div style={{ width: 0, height: 0, marginBottom: 30,
            borderLeft: "10px solid transparent",
            borderRight: "10px solid transparent",
            borderBottom: "70px solid #aaaaaa",
          }} />
        </div>

        {/* Centre */}
        <div style={{ width: 18, height: 18, borderRadius: "50%",
          background: C.yellow, border: `3px solid ${C.black}`,
          position: "absolute", zIndex: 2 }} />
      </div>

      {/* Distance */}
      <div style={{ fontFamily: FONT, fontSize: 14, color: distColor,
        letterSpacing: 2, marginBottom: 4 }}>
        {distance != null ? `${distance} m` : "—"}
      </div>

      <div style={{ fontFamily: FONT, fontSize: 9, color: C.gray,
        marginBottom: 16, letterSpacing: 1 }}>
        {step.name}
      </div>

      {/* Chrono + distance parcourue */}
      <div style={{ fontFamily: FONT, fontSize: 8, color: C.gray,
        display: "flex", justifyContent: "center", gap: 24, marginBottom: 16 }}>
        <span>⏱ {formatTime(elapsed)}</span>
        <span>{vehicleEmoji} {distM} m</span>
      </div>

      {step.narrative && (
        <div style={{ ...dialogStyle, fontSize: 9, lineHeight: 2, marginBottom: 16 }}>
          {step.narrative}
        </div>
      )}

      {showTest && (
        <button style={{ ...btn(C.darkGray, C.gray, C.gray), fontSize: 8 }}
          onClick={() => { setArrived(true); setArrivedTime("00:00"); }}>
          ⏭ TEST — simuler arrivée
        </button>
      )}
    </div>
  );
}
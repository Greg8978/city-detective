export function calcBearing(from, to) {
  const r = d => d * Math.PI / 180;
  const φ1 = r(from.lat), φ2 = r(to.lat);
  const Δλ = r(to.lng - from.lng);
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}

export function calcDistance(from, to) {
  const R = 6371000;
  const r = d => d * Math.PI / 180;
  const Δφ = r(to.lat - from.lat), Δλ = r(to.lng - from.lng);
  const a = Math.sin(Δφ/2)**2 + Math.cos(r(from.lat)) * Math.cos(r(to.lat)) * Math.sin(Δλ/2)**2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a)));
}

export function formatTime(ms) {
  const s = Math.floor(ms / 1000);
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  return `${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}:${String(sec).padStart(2,"0")}`;
}

export function fmtSec(sec) {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;
}
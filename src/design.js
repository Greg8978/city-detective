export const C = {
  black:    "#0f1117",   // fond principal — gris ardoise profond
  darkGray: "#1e2130",   // cartes, surfaces secondaires
  midGray:  "#2e3248",   // bordures, séparateurs
  white:    "#eae8e2",   // texte principal — ivoire chaud
  gray:     "#7a7a9a",   // texte secondaire — légèrement bleuté
  yellow:   "#c9a84c",   // or/ambre — accent principal
  coin:     "#d4a53a",   // récompenses
  star:     "#e8c860",   // étoiles
  red:      "#c84040",   // danger / erreur
  green:    "#3a9a60",   // succès
  blue:     "#4a7bc7",   // info
  sky:      "#4a7bc7",
  skyDark:  "#2a4a8c",
};

export const FONT = "'Special Elite', serif";

export const FS = {
  xs:   "11px",
  sm:   "13px",
  md:   "15px",
  lg:   "18px",
  xl:   "22px",
  xxl:  "28px",
  hero: "36px",
};

export const dialogStyle = {
  background: C.darkGray,
  border: `2px solid ${C.midGray}`,
  boxShadow: `4px 4px 0 rgba(0,0,0,0.4)`,
  padding: "20px 18px",
  fontFamily: FONT,
  color: C.white,
  fontSize: FS.md,
  lineHeight: 1.7,
  borderRadius: 0,
};

export const btn = (bg = C.white, color = C.black, border = C.black) => ({
  fontFamily: FONT,
  fontSize: FS.md,
  padding: "16px 14px",
  background: bg,
  color,
  border: `2px solid ${border}`,
  boxShadow: `3px 3px 0 rgba(0,0,0,0.4)`,
  cursor: "pointer",
  borderRadius: 0,
  letterSpacing: "0.5px",
  width: "100%",
  textAlign: "center",
  display: "block",
  marginTop: "10px",
  transition: "transform 0.08s",
  lineHeight: 1.4,
});

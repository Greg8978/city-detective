export const C = {
  sky:      "#5c94fc",
  skyDark:  "#2038a8",
  black:    "#000000",
  white:    "#ffffff",
  yellow:   "#fce000",
  red:      "#e40000",
  green:    "#00a800",
  gray:     "#747474",
  darkGray: "#2c2c2c",
  coin:     "#f8b800",
  star:     "#f8f800",
  blue:     "#3860f8",
};

export const FONT = "'Press Start 2P', monospace";

export const dialogStyle = {
  background: C.black,
  border: `3px solid ${C.white}`,
  boxShadow: `4px 4px 0 ${C.gray}`,
  padding: "18px 16px",
  fontFamily: FONT,
  color: C.white,
  fontSize: "9px",
  lineHeight: 2,
  borderRadius: 0,
};

export const btn = (bg = C.white, color = C.black, border = C.black) => ({
  fontFamily: FONT,
  fontSize: "8px",
  padding: "14px 12px",
  background: bg,
  color,
  border: `3px solid ${border}`,
  boxShadow: `3px 3px 0 ${C.gray}`,
  cursor: "pointer",
  borderRadius: 0,
  letterSpacing: "1px",
  width: "100%",
  textAlign: "center",
  display: "block",
  marginTop: "10px",
  transition: "transform 0.08s",
  lineHeight: 1.6,
});
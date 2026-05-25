import { useState } from "react";
import { C, FONT, FS, btn } from "../design.js";

const PROFILES = [
  { key: "junior",    emoji: "🧒", label: "Enfants de moins de 8 ans", color: C.green  },
  { key: "explorer",  emoji: "🧩", label: "Enfants de 8 à 12 ans",     color: C.blue   },
  { key: "detective", emoji: "🔍", label: "Adultes",                    color: C.yellow },
];

export default function GroupSelectScreen({ onDone }) {
  const [profile, setProfile] = useState({ junior: false, explorer: false, detective: false });

  const toggle = (key) => setProfile(p => ({ ...p, [key]: !p[key] }));
  const anySelected = profile.junior || profile.explorer || profile.detective;

  const handleStart = () => {
    localStorage.setItem("cd_groupProfile", JSON.stringify(profile));
    onDone(profile);
  };

  return (
    <div style={{ padding: "48px 20px 32px", animation: "fadeIn 0.4s ease" }}>

      <div style={{ textAlign: "center", marginBottom: 32 }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>👥</div>
        <div style={{ fontFamily: FONT, fontSize: FS.xl, color: C.yellow, marginBottom: 12 }}>
          QUI ENQUÊTE ?
        </div>
        <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray, lineHeight: 1.8 }}>
          Sélectionnez les profils présents<br />pour adapter les énigmes au groupe.
        </div>
      </div>

      {PROFILES.map(({ key, emoji, label, color }) => {
        const active = profile[key];
        return (
          <div key={key} onClick={() => toggle(key)}
            style={{ display: "flex", alignItems: "center", gap: 16,
              border: `2px solid ${active ? color : C.midGray}`,
              background: active ? `${color}18` : C.darkGray,
              padding: "18px", marginBottom: 12, cursor: "pointer",
              boxShadow: active ? `2px 2px 0 ${color}44` : "none",
              transition: "all 0.15s" }}>
            <div style={{ fontSize: 32 }}>{emoji}</div>
            <div style={{ flex: 1, fontFamily: FONT, fontSize: FS.md,
              color: active ? color : C.white }}>
              {label}
            </div>
            <div style={{ width: 24, height: 24, flexShrink: 0,
              border: `2px solid ${active ? color : C.midGray}`,
              background: active ? color : "transparent",
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 14, color: C.black, fontWeight: "bold" }}>
              {active ? "✓" : ""}
            </div>
          </div>
        );
      })}

      <button
        style={{ ...btn(anySelected ? C.yellow : C.midGray, C.black, C.black),
          marginTop: 16, opacity: anySelected ? 1 : 0.45 }}
        onClick={anySelected ? handleStart : undefined}>
        ▶ COMMENCER L'ENQUÊTE
      </button>
    </div>
  );
}

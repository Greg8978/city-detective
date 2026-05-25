import { useState, useEffect, useRef } from "react";

const SYS = "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Segoe UI', sans-serif";

// ─── SmsIntroScreen ───────────────────────────────────────────────────
// Intro style iPhone : écran verrouillé → notification → conversation SMS.
//
// sender   : { name, emoji, role }
// messages : [{ from: "sender"|"self", text: string }]
// ctaLabel : texte du bouton de fin
// onDone   : callback quand le joueur clique le CTA
export default function SmsIntroScreen({ sender, messages, ctaLabel = "▶ CONTINUER", onDone }) {
  const [phase,        setPhase]        = useState("notif");
  const [showNotif,    setShowNotif]    = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);
  const [now,          setNow]          = useState(new Date());
  const bottomRef = useRef(null);

  // Horloge
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  // Notification qui tombe après 2 s
  useEffect(() => {
    if (phase !== "notif") return;
    const t = setTimeout(() => {
      setShowNotif(true);
      new Audio("./NotifIOS.wav").play().catch(() => {});
    }, 2000);
    return () => clearTimeout(t);
  }, [phase]);

  // Messages qui apparaissent un par un, délai proportionnel à la longueur du suivant
  useEffect(() => {
    if (phase !== "sms") return;
    setVisibleCount(0);
    let i = 0;
    const reveal = () => {
      i++;
      setVisibleCount(i);
      if (i < messages.length) {
        const nextLen = messages[i].text.replace(/\n/g, " ").length;
        const delay = Math.min(Math.max(nextLen * 40, 700), 4000) * 1.3;
        setTimeout(reveal, delay);
      }
    };
    setTimeout(reveal, 400);
  }, [phase, messages.length]);

  // Scroll auto vers le bas quand un nouveau message apparaît
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [visibleCount]);

  const timeStr = now.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" });
  const dateStr = now.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  const preview = messages.find(m => m.from === "sender")?.text?.split("\n")[0] ?? "";

  return (
    <div style={{ position: "fixed", inset: 0, background: "#000",
      display: "flex", alignItems: "center", justifyContent: "center",
      fontFamily: SYS, userSelect: "none", zIndex: 9999 }}>

      {/* Conteneur ratio iPhone (9:19.5) */}
      <div style={{ position: "relative", height: "100dvh",
        width: "min(100vw, calc(100dvh * 9 / 19.5))",
        overflow: "hidden", display: "flex", flexDirection: "column" }}>

        {phase === "notif"
          ? <LockScreen
              timeStr={timeStr} dateStr={dateStr}
              sender={sender} preview={preview}
              showNotif={showNotif}
              onNotifTap={() => setPhase("sms")}
            />
          : <SmsConversation
              timeStr={timeStr}
              sender={sender} messages={messages}
              visibleCount={visibleCount}
              ctaLabel={ctaLabel} onDone={onDone}
              bottomRef={bottomRef}
            />
        }
      </div>

      <style>{`
        @keyframes notifFall {
          from { opacity: 0; transform: translateY(-40px) scale(0.95); }
          to   { opacity: 1; transform: translateY(0)    scale(1);    }
        }
        @keyframes bubblePop {
          from { opacity: 0; transform: scale(0.88) translateY(8px); }
          to   { opacity: 1; transform: scale(1)    translateY(0);   }
        }
      `}</style>
    </div>
  );
}

// ─── Écran verrouillé ─────────────────────────────────────────────────
function LockScreen({ timeStr, dateStr, sender, preview, showNotif, onNotifTap }) {
  return (
    <div style={{ flex: 1, position: "relative", overflow: "hidden",
      background: "linear-gradient(170deg, #0d1b2a 0%, #132237 50%, #0a1520 100%)" }}>

      {/* Barre statut */}
      <StatusBar timeStr={timeStr} />

      {/* Heure + date */}
      <div style={{ textAlign: "center", marginTop: 48, position: "relative", zIndex: 1 }}>
        <div style={{ color: "#fff", fontSize: "clamp(68px, 20vw, 92px)",
          fontWeight: 100, letterSpacing: -2, lineHeight: 1 }}>{timeStr}</div>
        <div style={{ color: "rgba(255,255,255,0.7)", fontSize: 18,
          marginTop: 12, fontWeight: 300, textTransform: "capitalize" }}>{dateStr}</div>
      </div>

      {/* Notification */}
      {showNotif && (
        <div style={{ position: "absolute", top: "38%", left: 0, right: 0, zIndex: 10,
          display: "flex", justifyContent: "center", padding: "0 18px" }}>
          <div onClick={onNotifTap}
            style={{ width: "min(360px, 92vw)", cursor: "pointer",
              background: "rgba(44,44,60,0.88)",
              backdropFilter: "blur(30px)", WebkitBackdropFilter: "blur(30px)",
              borderRadius: 16, padding: "13px 16px 15px",
              boxShadow: "0 12px 48px rgba(0,0,0,0.6)",
              animation: "notifFall 0.55s cubic-bezier(0.22,1,0.36,1) both" }}>

            {/* App row */}
            <div style={{ display: "flex", alignItems: "center", marginBottom: 9, gap: 7 }}>
              <div style={{ width: 22, height: 22, borderRadius: 6,
                background: "linear-gradient(135deg,#34c759,#28a745)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13 }}>
                💬
              </div>
              <span style={{ color: "rgba(255,255,255,0.5)", fontSize: 11,
                fontWeight: 600, letterSpacing: 0.8, flex: 1 }}>MESSAGES</span>
              <span style={{ color: "rgba(255,255,255,0.35)", fontSize: 11 }}>maintenant</span>
            </div>

            {/* Contenu */}
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: "50%", flexShrink: 0,
                background: "rgba(255,255,255,0.12)",
                border: "2px solid rgba(255,255,255,0.15)",
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 24 }}>
                {sender.emoji}
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ color: "#fff", fontSize: 15, fontWeight: 600, marginBottom: 3 }}>
                  {sender.name}
                </div>
                <div style={{ color: "rgba(255,255,255,0.55)", fontSize: 13,
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {preview}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div style={{ position: "absolute", bottom: 34, left: 0, right: 0, zIndex: 5,
        textAlign: "center", color: "rgba(255,255,255,0.28)", fontSize: 13, fontWeight: 300 }}>
        {showNotif ? "Appuyez sur la notification pour lire" : ""}
      </div>
    </div>
  );
}

// ─── Conversation SMS ─────────────────────────────────────────────────
function SmsConversation({ timeStr, sender, messages, visibleCount, ctaLabel, onDone, bottomRef }) {
  const allDone = visibleCount >= messages.length;

  return (
    <div style={{ flex: 1, background: "#000", display: "flex", flexDirection: "column" }}>

      {/* Barre statut */}
      <StatusBar timeStr={timeStr} />

      {/* En-tête */}
      <div style={{ display: "flex", alignItems: "center", gap: 10,
        padding: "12px 16px 10px",
        borderBottom: "1px solid rgba(255,255,255,0.08)", flexShrink: 0 }}>
        <div style={{ width: 40, height: 40, borderRadius: "50%",
          background: "rgba(255,255,255,0.08)",
          border: "2px solid rgba(255,255,255,0.15)",
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>
          {sender.emoji}
        </div>
        <div>
          <div style={{ color: "#fff", fontSize: 16, fontWeight: 600 }}>{sender.name}</div>
          <div style={{ color: "rgba(255,255,255,0.38)", fontSize: 12 }}>{sender.role}</div>
        </div>
      </div>

      {/* Messages */}
      <div style={{ flex: 1, overflowY: "auto", padding: "16px 14px", scrollbarWidth: "none" }}>
        {messages.slice(0, visibleCount).map((msg, i) => (
          <Bubble key={i} text={msg.text} from={msg.from} />
        ))}
        {visibleCount < messages.length && (
          <TypingIndicator />
        )}
        <div ref={bottomRef} />
      </div>

      {/* CTA */}
      {allDone && (
        <div style={{ padding: "12px 16px 28px", flexShrink: 0,
          borderTop: "1px solid rgba(255,255,255,0.08)" }}>
          <button onClick={onDone}
            style={{ width: "100%", background: "#0a84ff", color: "#fff",
              border: "none", borderRadius: 12, padding: "16px",
              fontFamily: SYS, fontSize: 17, fontWeight: 600,
              cursor: "pointer", letterSpacing: 0.3 }}>
            {ctaLabel}
          </button>
        </div>
      )}
    </div>
  );
}

// ─── Bulle de message ─────────────────────────────────────────────────
function Bubble({ text, from }) {
  const isSelf = from === "self";
  return (
    <div style={{ display: "flex", flexDirection: "column",
      alignItems: isSelf ? "flex-end" : "flex-start",
      marginBottom: 10, animation: "bubblePop 0.3s ease both" }}>
      <div style={{ maxWidth: "80%" }}>
        <div style={{
          background: isSelf ? "#0a84ff" : "rgba(58,58,62,1)",
          borderRadius: isSelf ? "18px 4px 18px 18px" : "4px 18px 18px 18px",
          padding: "11px 15px" }}>
          <div style={{ color: "#fff", fontSize: 15, lineHeight: 1.55,
            whiteSpace: "pre-line" }}>{text}</div>
        </div>
      </div>
    </div>
  );
}

// ─── Indicateur "en train d'écrire" ──────────────────────────────────
function TypingIndicator() {
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4,
      marginBottom: 10, padding: "10px 14px",
      background: "rgba(58,58,62,1)", borderRadius: "4px 18px 18px 18px",
      width: "fit-content" }}>
      {[0, 1, 2].map(i => (
        <div key={i} style={{ width: 7, height: 7, borderRadius: "50%",
          background: "rgba(255,255,255,0.5)",
          animation: `bounce 1s ${i * 0.2}s infinite ease-in-out` }} />
      ))}
      <style>{`
        @keyframes bounce {
          0%,80%,100% { transform: translateY(0); }
          40%          { transform: translateY(-6px); }
        }
      `}</style>
    </div>
  );
}

// ─── Barre de statut iPhone ───────────────────────────────────────────
function StatusBar({ timeStr }) {
  return (
    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: "14px 24px 0", color: "#fff", fontSize: 14, fontWeight: 600, flexShrink: 0 }}>
      <span>{timeStr}</span>
      <div style={{ display: "flex", gap: 5, alignItems: "center", fontSize: 12 }}>
        <span style={{ letterSpacing: 1 }}>●●●●</span>
        <span style={{ fontWeight: 500 }}>Wi-Fi</span>
        <span>🔋</span>
      </div>
    </div>
  );
}

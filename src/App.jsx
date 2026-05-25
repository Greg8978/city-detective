import { useState, useEffect } from "react";
import { C, FONT, FS, btn, dialogStyle } from "./design.js";
import CompassScreen     from "./components/CompassScreen.jsx";
import QuizScreen        from "./components/QuizScreen.jsx";
import ScoreEntry        from "./components/ScoreEntry.jsx";
import Scoreboard        from "./components/Scoreboard.jsx";
import RaceScreen        from "./components/RaceScreen.jsx";
import CharacterDialog   from "./components/CharacterDialog.jsx";
import CharactersScreen  from "./components/CharactersScreen.jsx";
import CatalogScreen     from "./components/CatalogScreen.jsx";
import StoryDetail       from "./components/StoryDetail.jsx";
import Logo              from "./components/Logo.jsx";
import SmsIntroScreen    from "./components/SmsIntroScreen.jsx";
import DossierPanel      from "./components/DossierPanel.jsx";
import GroupSelectScreen from "./components/GroupSelectScreen.jsx";
import RiddleScreen      from "./components/RiddleScreen.jsx";

// ─── CSS global ─────────────────────────────────────────────────────
const globalCss = `
  @import url('https://fonts.googleapis.com/css2?family=Special+Elite&display=swap');
  *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
  html, body, #root {
    height: 100%; background: #0f1117; color: #eae8e2;
    font-family: 'Special Elite', serif;
    -webkit-tap-highlight-color: transparent;
    overscroll-behavior: none;
  }
  #root { max-width: 480px; margin: 0 auto; min-height: 100dvh; }
  @keyframes pinDrop {
    0%   { transform: translateY(-60px) scaleY(0.6); opacity: 0; }
    70%  { transform: translateY(8px)   scaleY(1.1); opacity: 1; }
    100% { transform: translateY(0)     scaleY(1);   opacity: 1; }
  }
  @keyframes flagWave {
    0%,100% { transform: rotate(-8deg); }
    50%     { transform: rotate(8deg);  }
  }
  @keyframes shake {
    0%,100% { transform: translateX(0); }
    20%,60% { transform: translateX(-8px); }
    40%,80% { transform: translateX(8px);  }
  }
  @keyframes starPop {
    0%   { transform: scale(0); opacity: 0; }
    70%  { transform: scale(1.2); }
    100% { transform: scale(1);   opacity: 1; }
  }
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(12px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes charBob {
    0%,100% { transform: translateY(0); }
    40%     { transform: translateY(-6px); }
  }
  @keyframes slideUp {
    from { opacity: 0; transform: translateY(40px); }
    to   { opacity: 1; transform: translateY(0); }
  }
  @keyframes blink {
    0%,100% { opacity: 1; }
    50%     { opacity: 0; }
  }
  button:active { transform: scale(0.96); }
`;

function GlobalStyle() {
  useEffect(() => {
    const style = document.createElement("style");
    style.textContent = globalCss;
    document.head.appendChild(style);
    return () => document.head.removeChild(style);
  }, []);
  return null;
}

// ─── Logger local ────────────────────────────────────────────────────
function useGameLog(config) {
  const logRef = useState(() => [])[0];

  const addEvent = (event) => {
    logRef.push({ ...event, ts: Date.now(), time: new Date().toLocaleTimeString("fr-FR") });
    try { localStorage.setItem("cd_log", JSON.stringify(logRef)); } catch(e) {}
  };

  return { addEvent };
}

// ─── APP ─────────────────────────────────────────────────────────────
export default function App() {
  // Catalog
  const [catalog,        setCatalog]        = useState(null);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [selectedStory,  setSelectedStory]  = useState(null);

  // Story config (chargé au lancement d'une histoire)
  const [config,        setConfig]        = useState(null);
  const [configLoading, setConfigLoading] = useState(false);

  const [error,       setError]       = useState(null);
  const [screen,      setScreen]      = useState("catalog");
  const [stepIdx,     setStepIdx]     = useState(0);
  const [scores,      setScores]      = useState({});
  const [scoreAct,    setScoreAct]    = useState(null);
  const [playerName,  setPlayerName]  = useState("");
  const [sceneNext,           setSceneNext]           = useState(null);
  const [sceneChar,           setSceneChar]           = useState(null);
  const [encounteredChars,    setEncounteredChars]    = useState([]);
  const [encounteredLocations,setEncounteredLocations]= useState([]);
  const [dossierOpen,         setDossierOpen]         = useState(false);
  const [groupProfile,        setGroupProfile]        = useState({});

  // Auto-déverrouillage du lieu quand on arrive à l'écran boussole
  useEffect(() => {
    if (screen !== "compass" || !config) return;
    const step = config.steps?.[stepIdx];
    if (step?.location_id) {
      setEncounteredLocations(prev =>
        prev.includes(step.location_id) ? prev : [...prev, step.location_id]
      );
    }
  }, [screen, stepIdx, config]);

  // Chargement du catalogue au démarrage
  useEffect(() => {
    fetch("./catalog.json")
      .then(r => { if (!r.ok) throw new Error("Catalogue introuvable"); return r.json(); })
      .then(data => { setCatalog(data); setCatalogLoading(false); })
      .catch(e => { setError(e.message); setCatalogLoading(false); });
  }, []);

  // Lancement d'une histoire : fetch de son event.config.json
  const launchStory = (story) => {
    if (!story.available) return;
    setConfigLoading(true);
    setError(null);
    fetch(story.config)
      .then(r => { if (!r.ok) throw new Error("Config introuvable"); return r.json(); })
      .then(data => {
        setConfig(data);
        setStepIdx(0);
        setScores({});
        setPlayerName("");
        setEncounteredChars([]);
        setEncounteredLocations([]);
        setDossierOpen(false);
        setGroupProfile({});
        setConfigLoading(false);
        setScreen("splash");
      })
      .catch(e => { setError(e.message); setConfigLoading(false); });
  };

  const { addEvent } = useGameLog(config);

  // ── Chargement catalogue ──
  if (catalogLoading) return (
    <>
      <GlobalStyle />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center",
        height: "100dvh", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 48 }}>🔍</div>
        <div style={{ fontFamily: FONT, fontSize: FS.lg, color: C.gray }}>Chargement…</div>
      </div>
    </>
  );

  // ── Chargement config histoire ──
  if (configLoading) return (
    <>
      <GlobalStyle />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center",
        height: "100dvh", flexDirection: "column", gap: 16 }}>
        <div style={{ fontSize: 48 }}>{selectedStory?.emoji ?? "🔍"}</div>
        <div style={{ fontFamily: FONT, fontSize: FS.lg, color: C.gray, textAlign: "center",
          lineHeight: 1.7 }}>Préparation de<br/>l'enquête…</div>
      </div>
    </>
  );

  // ── Erreur ──
  if (error) return (
    <>
      <GlobalStyle />
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center",
        height: "100dvh", flexDirection: "column", gap: 16, padding: 24 }}>
        <div style={{ fontSize: 48 }}>❌</div>
        <div style={{ fontFamily: FONT, fontSize: FS.md, color: C.red, textAlign: "center",
          lineHeight: 1.7 }}>Erreur : {error}</div>
        <button style={btn(C.darkGray, C.gray, C.gray)} onClick={() => {
          setError(null); setScreen("catalog");
        }}>← RETOUR</button>
      </div>
    </>
  );

  // ── CATALOGUE ──
  if (screen === "catalog") return (
    <>
      <GlobalStyle />
      <CatalogScreen
        stories={catalog?.stories ?? []}
        onDetails={story => { setSelectedStory(story); setScreen("story_detail"); }}
        onLaunch={story  => { setSelectedStory(story); launchStory(story); }}
      />
    </>
  );

  // ── DÉTAIL HISTOIRE ──
  if (screen === "story_detail" && selectedStory) return (
    <>
      <GlobalStyle />
      <StoryDetail
        story={selectedStory}
        onBack={() => setScreen("catalog")}
        onLaunch={() => launchStory(selectedStory)}
      />
    </>
  );

  const steps      = config.steps      ?? [];
  const quiz       = config.quiz       ?? {};
  const activities = config.activities ?? [];
  const players    = config.players    ?? { main: "Détective", organizer: "Inspecteur" };
  const characters = config.characters ?? [];
  const locations  = config.locations  ?? [];
  const checkpoints = (config.race?.checkpoints ?? []).map(cp => ({
    ...cp, coords: cp.coords, target: cp.coords,
  }));
  const currentStep = steps[stepIdx];

  const go = (s) => setScreen(s);

  const addEncountered = (charId) =>
    setEncounteredChars(prev => prev.includes(charId) ? prev : [...prev, charId]);

  const addEncounteredLocation = (locId) =>
    setEncounteredLocations(prev => prev.includes(locId) ? prev : [...prev, locId]);

  const dossierProps = {
    open:      dossierOpen,
    onOpen:    () => setDossierOpen(true),
    onClose:   () => setDossierOpen(false),
    characters: characters.filter(c => encounteredChars.includes(c.id)),
    locations:  locations.filter(l => encounteredLocations.includes(l.id)),
    stepIdx,
  };

  // Lance une scène de dialogue si le step en a une, sinon va directement à nextScreen
  const goWithScene = (sceneKey, nextScreen) => {
    const scene = currentStep?.[sceneKey];
    if (scene?.character_id) {
      const char = characters.find(c => c.id === scene.character_id);
      if (char) {
        addEncountered(char.id);
        setSceneChar({ character: char, text: scene.text ?? "" });
        setSceneNext(nextScreen);
        setScreen("scene");
        return;
      }
    }
    go(nextScreen);
  };

  // ── SPLASH ──
  if (screen === "splash") return (
    <>
      <GlobalStyle />
      <div style={{ padding: 24, paddingTop: 60, textAlign: "center", animation: "fadeIn 0.5s ease" }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🔍</div>
        <div style={{ fontFamily: FONT, fontSize: FS.xxl, color: C.yellow,
          letterSpacing: 1, marginBottom: 8, lineHeight: 1.4 }}>
          {config.meta?.title ?? "CITY DETECTIVE"}
        </div>
        <div style={{ fontFamily: FONT, fontSize: FS.md, color: C.gray,
          marginBottom: 40 }}>
          {config.meta?.city ?? ""} — {config.meta?.duration_minutes ?? "??"} min
        </div>

        <div style={{ ...dialogStyle, marginBottom: 24, textAlign: "left" }}>
          <div style={{ fontSize: FS.md, lineHeight: 1.8 }}>
            🗺 {steps.length} étapes à résoudre<br/>
            🧭 Navigation GPS<br/>
            🕵️ {config.meta?.mode ?? "Mission"}
          </div>
        </div>

        <input
          type="text"
          value={playerName}
          onChange={e => setPlayerName(e.target.value)}
          placeholder={`Votre nom…`}
          style={{ fontFamily: FONT, fontSize: FS.md, padding: "16px 14px",
            background: C.black, color: C.white, border: `2px solid ${C.white}`,
            width: "100%", boxSizing: "border-box", marginBottom: 4,
            textAlign: "center", outline: "none", borderRadius: 0 }}
        />

        <button style={btn(C.yellow, C.black, C.black)} onClick={() => {
          addEvent({ type: "game_start", playerName });
          setStepIdx(0);
          go("group_select");
        }}>▶ COMMENCER L'ENQUÊTE</button>

        {(encounteredChars.length > 0 || encounteredLocations.length > 0) && (
          <button style={{ ...btn(C.darkGray, C.yellow, C.yellow), marginTop: 20 }}
            onClick={() => setDossierOpen(true)}>
            📋 DOSSIER ({encounteredChars.length + encounteredLocations.length})
          </button>
        )}
        {dossierOpen && (
          <DossierPanel {...dossierProps} />
        )}

        <button style={{ ...btn(C.darkGray, C.gray, C.gray), fontSize: FS.sm }}
          onClick={() => { setConfig(null); go("catalog"); }}>
          ← CHANGER D'ENQUÊTE
        </button>

        {activities.length > 0 && (
          <button style={{ ...btn(C.darkGray, C.white, C.gray) }}
            onClick={() => go("scoreboard")}>🏆 SCOREBOARD</button>
        )}

        {checkpoints.length > 0 && (
          <button style={{ ...btn(C.darkGray, C.white, C.gray) }}
            onClick={() => go("race")}>🏃 COURSE</button>
        )}

        {quiz.questions?.length > 0 && (
          <button style={{ ...btn(C.darkGray, C.white, C.gray) }}
            onClick={() => go("quiz")}>❓ QUIZ</button>
        )}
      </div>
    </>
  );

  // ── SÉLECTION DU GROUPE ──
  if (screen === "group_select") return (
    <>
      <GlobalStyle />
      <GroupSelectScreen
        onDone={(profile) => {
          setGroupProfile(profile);
          go(config.intro ? "intro" : "compass");
        }}
      />
    </>
  );

  // ── BOUSSOLE ──
  if (screen === "compass" && currentStep) return (
    <>
      <GlobalStyle />
      <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray,
        position: "fixed", top: 0, left: 0, right: 0, zIndex: 400,
        background: "rgba(0,0,0,0.9)", padding: "10px 14px",
        display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ color: C.yellow }}>ÉTAPE {stepIdx + 1}/{steps.length}</span>
        <span>{currentStep.name}</span>
        <button onClick={() => go("splash")} style={{ fontFamily: FONT, fontSize: FS.md,
          background: "none", border: "none", color: C.gray, cursor: "pointer" }}>✕</button>
      </div>
      <CompassScreen
        step={currentStep}
        onArrived={() => goWithScene("scene_arrive", "clue")}
        onLog={addEvent}
        showTest={true}
        arrivedTitle="VOUS ÊTES ARRIVÉS !"
        arrivedLabel="✉️ J'AI TROUVÉ L'INDICE !"
      />
      <InGameDossier {...dossierProps} />
    </>
  );

  // ── INDICE / RÉPONSE ──
  if (screen === "clue" && currentStep) {
    if (currentStep.riddles?.length > 0) {
      return (
        <>
          <GlobalStyle />
          <RiddleScreen
            step={currentStep}
            groupProfile={groupProfile}
            onDone={() => {
              addEvent({ type: "enigma_solved", stepId: currentStep.id });
              if (stepIdx + 1 < steps.length) {
                setStepIdx(i => i + 1);
                go("compass");
              } else {
                go("finale");
              }
            }}
            onBack={() => go("compass")}
          />
          <InGameDossier {...dossierProps} />
        </>
      );
    }
    return (
      <>
        <GlobalStyle />
        <ClueScreen
          step={currentStep}
          onSolved={() => {
            addEvent({ type: "enigma_solved", stepId: currentStep.id });
            goWithScene("scene_solve", "step_win");
          }}
          onBack={() => go("compass")}
        />
        <InGameDossier {...dossierProps} />
      </>
    );
  }

  // ── VICTOIRE D'ÉTAPE ──
  if (screen === "step_win" && currentStep) return (
    <>
      <GlobalStyle />
      <div style={{ padding: 24, textAlign: "center", animation: "fadeIn 0.4s ease" }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>⭐</div>
        <div style={{ fontFamily: FONT, fontSize: FS.xl, color: C.yellow,
          letterSpacing: 1, marginBottom: 12 }}>ÉNIGME RÉSOLUE !</div>
        <div style={{ ...dialogStyle, marginBottom: 24 }}>
          {currentStep.success_message ?? "Bravo ! Vous avancez dans l'enquête !"}
        </div>
        {stepIdx + 1 < steps.length ? (
          <button style={btn(C.green, C.white, C.black)} onClick={() => {
            addEvent({ type: "step_complete", stepId: currentStep.id });
            setStepIdx(i => i + 1);
            go("compass");
          }}>▶ ÉTAPE SUIVANTE</button>
        ) : (
          <button style={btn(C.yellow, C.black, C.black)} onClick={() => {
            addEvent({ type: "game_complete" });
            go("finale");
          }}>🏆 TERMINER L'AVENTURE</button>
        )}
        <button style={{ ...btn(C.darkGray, C.gray, C.gray) }}
          onClick={() => go("splash")}>↩ ACCUEIL</button>
      </div>
      <InGameDossier {...dossierProps} />
    </>
  );

  // ── FINALE ──
  if (screen === "finale") return (
    <>
      <GlobalStyle />
      <div style={{ padding: 24, paddingTop: 60, textAlign: "center", animation: "fadeIn 0.5s ease" }}>
        <div style={{ fontSize: 72, marginBottom: 16 }}>🏆</div>
        <div style={{ fontFamily: FONT, fontSize: FS.xl, color: C.yellow,
          letterSpacing: 1, marginBottom: 20, lineHeight: 1.4 }}>
          MISSION ACCOMPLIE !
        </div>
        <div style={{ ...dialogStyle, marginBottom: 24 }}>
          Bravo ! Vous avez résolu toutes les énigmes de l'enquête.
        </div>
        <button style={btn(C.yellow, C.black, C.black)} onClick={() => go("splash")}>
          ↩ ACCUEIL
        </button>
      </div>
      <InGameDossier {...dossierProps} />
    </>
  );

  // ── QUIZ ──
  if (screen === "quiz") return (
    <>
      <GlobalStyle />
      <QuizScreen
        questions={quiz.questions ?? []}
        onDone={result => {
          setScores(s => ({ ...s, quiz: { a: result.score, b: 0, max: result.max } }));
          go("splash");
        }}
        onLog={addEvent}
        onBack={() => go("splash")}
      />
    </>
  );

  // ── COURSE ──
  if (screen === "race") return (
    <>
      <GlobalStyle />
      <RaceScreen
        checkpoints={checkpoints}
        player="a"
        players={players}
        onDone={() => go("splash")}
        onLog={addEvent}
      />
    </>
  );

  // ── SAISIE SCORE ──
  if (screen === "score_entry" && scoreAct) return (
    <>
      <GlobalStyle />
      <ScoreEntry
        activity={scoreAct}
        players={players}
        current={scores[scoreAct.id]}
        onSave={s => {
          setScores(prev => ({ ...prev, [scoreAct.id]: s }));
          setScoreAct(null);
          go("scoreboard");
        }}
        onBack={() => go("scoreboard")}
      />
    </>
  );

  // ── SCOREBOARD ──
  if (screen === "scoreboard") return (
    <>
      <GlobalStyle />
      <div style={{ paddingBottom: 16 }}>
        <Scoreboard
          activities={activities}
          scores={scores}
          players={players}
          onBack={() => go("splash")}
        />
        <div style={{ padding: "0 16px" }}>
          <div style={{ fontFamily: FONT, fontSize: FS.sm, color: C.gray,
            marginBottom: 8, marginTop: 8 }}>SAISIR UN SCORE :</div>
          {activities.filter(a => !a.isQuiz).map(act => (
            <button key={act.id}
              style={{ ...btn(C.darkGray, C.white, C.gray), marginTop: 6 }}
              onClick={() => { setScoreAct(act); go("score_entry"); }}>
              {act.emoji} {act.label}
            </button>
          ))}
        </div>
      </div>
    </>
  );

  // ── INTRO SMS ──
  if (screen === "intro" && config.intro?.type === "sms") return (
    <SmsIntroScreen
      sender={config.intro.sender}
      messages={config.intro.messages}
      ctaLabel={config.intro.cta_label ?? "🧭 Démarrer la navigation"}
      onDone={() => {
        const cid = config.intro.sender?.character_id;
        if (cid) addEncountered(cid);
        go("compass");
      }}
    />
  );

  // ── SCÈNE DIALOGUE ──
  if (screen === "scene" && sceneChar) return (
    <>
      <GlobalStyle />
      <div style={{ padding: 16, paddingTop: 48 }}>
        <CharacterDialog
          character={sceneChar.character}
          text={sceneChar.text}
          onNext={() => {
            const next = sceneNext ?? "splash";
            setSceneChar(null);
            setSceneNext(null);
            go(next);
          }}
        />
      </div>
    </>
  );

  // ── PERSONNAGES ──
  if (screen === "characters") return (
    <>
      <GlobalStyle />
      <CharactersScreen
        characters={characters.filter(c => encounteredChars.includes(c.id))}
        stepIdx={stepIdx}
        onBack={() => go("splash")}
      />
    </>
  );

  // fallback
  return (
    <>
      <GlobalStyle />
      <div style={{ padding: 24, textAlign: "center" }}>
        <button style={btn(C.yellow, C.black, C.black)} onClick={() => go("splash")}>
          ↩ ACCUEIL
        </button>
      </div>
    </>
  );
}

// ─── InGameDossier ────────────────────────────────────────────────────
// Bouton flottant + overlay DossierPanel pour les écrans en jeu
function InGameDossier({ open, onOpen, onClose, characters, locations, stepIdx }) {
  const hasDossier = characters.length > 0 || locations.length > 0;
  if (!hasDossier) return null;
  return (
    <>
      {!open && (
        <button onClick={onOpen}
          style={{ position: "fixed", bottom: 24, right: 16, zIndex: 500,
            fontFamily: FONT, fontSize: FS.sm, padding: "10px 14px",
            background: C.darkGray, color: C.yellow,
            border: `2px solid ${C.yellow}`, cursor: "pointer",
            boxShadow: "2px 2px 0 rgba(0,0,0,0.5)" }}>
          📋 DOSSIER
        </button>
      )}
      {open && (
        <DossierPanel
          characters={characters}
          locations={locations}
          stepIdx={stepIdx}
          onClose={onClose}
        />
      )}
    </>
  );
}

// ─── Écran indice / saisie réponse ────────────────────────────────
function ClueScreen({ step, onSolved, onBack }) {
  const [input, setInput] = useState("");
  const [shake, setShake] = useState(false);
  const [hint,  setHint]  = useState(false);

  const check = () => {
    const norm = s => s.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    if (norm(input) === norm(step.answer ?? "")) {
      onSolved();
    } else {
      setShake(true);
      setTimeout(() => setShake(false), 500);
    }
  };

  return (
    <div style={{ padding: 16, paddingTop: 60, textAlign: "center" }}>
      <div style={{ fontSize: 48, marginBottom: 16 }}>🔑</div>
      <div style={{ fontFamily: FONT, fontSize: 10, color: C.yellow,
        letterSpacing: 2, marginBottom: 16 }}>INDICE TROUVÉ</div>

      {step.clue_hint && !hint && (
        <div style={{ ...dialogStyle, marginBottom: 16, fontSize: 9, lineHeight: 2 }}>
          {step.clue_hint}
        </div>
      )}

      <input
        type="text"
        value={input}
        onChange={e => setInput(e.target.value)}
        onKeyDown={e => e.key === "Enter" && check()}
        placeholder="Le mot-clé…"
        style={{ fontFamily: FONT, fontSize: "9px", padding: "14px 12px",
          background: C.black, color: C.white,
          border: `3px solid ${shake ? C.red : C.white}`,
          width: "100%", boxSizing: "border-box", marginBottom: 8,
          textAlign: "center", letterSpacing: 3, outline: "none", borderRadius: 0,
          animation: shake ? "shake 0.4s ease" : "none" }}
      />
      {shake && (
        <div style={{ fontFamily: FONT, fontSize: 8, color: C.red, marginBottom: 8 }}>
          ❌ Mauvaise réponse
        </div>
      )}

      <button style={btn(C.green, C.white, C.black)} onClick={check}>▶ VALIDER</button>
      <button style={{ ...btn(C.darkGray, C.gray, C.gray), fontSize: 8 }}
        onClick={onBack}>↩ RETOUR</button>
    </div>
  );
}
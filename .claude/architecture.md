# Architecture — City Detective

## Vue d'ensemble

Application React/Vite PWA générique pour des chasses au trésor / enquêtes urbaines GPS.
Le contenu (histoires, personnages, étapes GPS) est 100 % piloté par des fichiers JSON dans `public/`.

---

## Structure des fichiers

```
public/
  catalog.json                          ← liste de toutes les histoires disponibles
  events/
    bordeaux-detective/
      event.config.json                 ← config complète d'une histoire
    {id}/
      event.config.json

src/
  App.jsx                               ← machine à états principale, routing par screen
  design.js                             ← palette (C), FONT, btn(), dialogStyle
  components/
    CatalogScreen.jsx                   ← grille d'histoires avec filtres (ville/type/durée/distance)
    StoryDetail.jsx                     ← fiche Netflix plein écran (bouton LANCER sticky)
    CompassScreen.jsx                   ← boussole GPS + détection d'arrivée
    QuizScreen.jsx                      ← quiz avec vies (cœurs) et score
    ScoreEntry.jsx                      ← saisie de score d'activité
    Scoreboard.jsx                      ← tableau des scores
    RaceScreen.jsx                      ← course avec checkpoints GPS
    CharacterDialog.jsx                 ← bulle dialogue RPG générique (typewriter)
    CharactersScreen.jsx                ← liste + fiche détaillée des personnages
  utils/
    gps.js                              ← calcBearing, calcDistance, formatTime
    useTypewriter.js                    ← hook effet machine à écrire
```

---

## Flux de navigation (screens)

```
catalog → story_detail → [launchStory()] → splash
                                              ↓
                         characters ←────── splash ───→ quiz / race / scoreboard
                                              ↓
                                           compass
                                              ↓ (scene_arrive?)
                                           scene (CharacterDialog)
                                              ↓
                                            clue
                                              ↓ (scene_solve?)
                                           scene (CharacterDialog)
                                              ↓
                                          step_win
                                              ↓
                                    (next step) compass | finale
```

---

## Structure catalog.json

```json
{
  "stories": [{
    "id":               "bordeaux-detective",
    "title":            "L'Affaire du Miroir",
    "tagline":          "...",
    "emoji":            "🔍",
    "color":            "#F5C542",
    "city":             "Bordeaux",
    "type":             "enquête",
    "duration_minutes": 120,
    "distance_km":      3,
    "difficulty":       "moyen",        // facile | moyen | difficile
    "players":          "2 à 6",
    "mode":             "coopératif",   // coopératif | compétitif | solo
    "available":        true,           // false = affiché grisé "bientôt"
    "description":      "...",
    "tags":             ["enquête", "outdoor"],
    "config":           "./events/bordeaux-detective/event.config.json"
  }]
}
```

---

## Structure event.config.json

```json
{
  "meta":       { "title", "theme", "city", "duration_minutes", "mobility", "mode" },
  "players":    { "main": "Détective", "organizer": "Inspecteur" },
  "unlock_code": "MOT",
  "characters": [{
    "id", "name", "role", "portrait" (emoji ou url), "color",
    "description", "notes",
    "traits": [{ "label", "value", "revealed_at_step" }]
  }],
  "steps": [{
    "id", "name",
    "coords":          { "lat", "lng" },
    "radius":          30,
    "clue_hint":       "...",
    "answer":          "mot-clé",
    "success_message": "...",
    "scene_arrive":    { "character_id": "...", "text": "..." },
    "scene_solve":     { "character_id": "...", "text": "..." }
  }],
  "quiz":       { "unlock_code", "questions": [{ "question", "options", "answer" }] },
  "activities": [{ "id", "label", "emoji", "isQuiz", "unit" }],
  "race":       { "checkpoints": [{ "id", "name", "coords" }] }
}
```

---

## Personnages — comportement

- `portrait` : emoji → rendu en texte agrandi ; URL `./` ou `http` → rendu `<img>`
- `traits[].revealed_at_step` : le trait s'affiche `???` tant que `stepIdx < revealed_at_step`
- `scene_arrive` / `scene_solve` sur une étape → déclenche `CharacterDialog` avec typewriter
  - Clic sur le texte = skip de l'animation
  - La couleur de la bulle = `character.color`

---

## Décisions techniques

| Sujet | Choix |
|---|---|
| Node requis | **22** via nvm (Vite 8 incompatible Node 12 système) |
| Routing | State machine `screen` dans App.jsx (pas React Router) |
| Style | CSS-in-JS inline + globalCss injecté via `useEffect` |
| Police | Press Start 2P (Google Fonts) |
| Contenu | 100 % JSON externe, zéro hardcode dans le code |
| PWA | vite-plugin-pwa + manifest.json |

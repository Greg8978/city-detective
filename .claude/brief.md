# Brief — Création du repo city-detective

## Objectif

Créer un projet React/Vite PWA `city-detective` en extrayant uniquement le **moteur générique** de l'app EVG (Enterrement de Vie de Garçon), sans aucun contenu spécifique à Chris/Julie/Greg.

---

## Étape 1 — Initialiser le projet

```bash
npm create vite@latest city-detective -- --template react
cd city-detective
npm install
```

Configurer la PWA comme dans le repo EVG :
- Copier `vite.config.js` (plugin PWA)
- Copier `public/manifest.json` en adaptant le nom → **City Detective**
- Copier `public/sw.js` si présent

---

## Étape 2 — Composants moteur à extraire de l'EVG

Créer un fichier par composant dans `src/components/` :

| Fichier | Composant à extraire |
|---|---|
| `CompassScreen.jsx` | Boussole GPS + détection d'arrivée |
| `QuizScreen.jsx` | Quiz avec vies (cœurs) et score |
| `ScoreEntry.jsx` | Saisie de score d'activité |
| `Scoreboard.jsx` | Tableau des scores du soir |
| `RaceScreen.jsx` | Course avec checkpoints GPS |

**Règle stricte :** si un composant contient une référence à `GROOM`, `FIANCEE`, `Greg`, `Chris`, `Julie` ou un nom propre → le remplacer par une prop générique (`playerName`, `organizerName`, etc.)

---

## Étape 3 — Créer `public/event.config.json`

Structure générique pour une chasse familiale à Bordeaux :

```json
{
  "meta": {
    "title": "City Detective — Bordeaux",
    "theme": "detective",
    "city": "Bordeaux",
    "targets": ["famille"],
    "duration_minutes": 120,
    "mobility": "marche",
    "mode": "cooperatif"
  },
  "players": {
    "main": "Détective",
    "organizer": "Inspecteur"
  },
  "unlock_code": "BORDEAUX",
  "steps": [
    {
      "id": 1,
      "name": "Point de départ",
      "coords": { "lat": 44.841, "lng": -0.5698 },
      "radius": 30,
      "narrative": "Votre mission commence ici...",
      "clue_hint": "Cherchez l'indice caché près de...",
      "answer": "exemple",
      "success_message": "Bravo, vous avancez dans l'enquête !"
    }
  ],
  "quiz": {
    "unlock_code": "DETECTIVE",
    "questions": []
  },
  "activities": []
}
```

---

## Étape 4 — `App.jsx` générique

- Au démarrage : `fetch("./event.config.json")` dans un `useEffect`
- État `config` injecté en props dans tous les composants
- Écran de chargement simple pendant le fetch
- Écran d'accueil avec : titre de l'événement, bouton Jouer, champ pseudo
- Navigation par `screen` (comme l'EVG) : `splash → compass → clue → quiz → scoreboard`
- Pas d'écrans narratifs spécifiques pour l'instant — juste le moteur

---

## Ce qu'on ne recopie PAS

- `JulieSmsScreen`, `JulieSmsNotif`, `VillenaveRiddle`, `GregBox`
- `QUIZ_QUESTIONS` hardcodées
- `STEPS` et coordonnées GPS de l'EVG
- `LOG_SERVER_URL` / `READ_LOG_URL` (milliez.fr)
- Toute variable `GROOM` / `FIANCEE`

---

## Résultat attendu

- App qui démarre, charge `event.config.json`, affiche un écran d'accueil
- Navigation fonctionnelle jusqu'à la boussole GPS (même sans vraies coordonnées)
- Zéro contenu EVG dans le code

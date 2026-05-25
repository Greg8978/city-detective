# Setup développement

## Prérequis

Node.js **22** est requis (Vite 8 incompatible avec Node 12 système).
Node 22 est installé via nvm sur la machine de Greg.

## Lancer le serveur de dev

```bash
# Depuis le dossier du projet
export NVM_DIR="$HOME/.nvm" && . "$NVM_DIR/nvm.sh" && nvm use 22
npm install          # si node_modules absent ou mauvaise version Node
npm run dev -- --host
```

→ http://localhost:5173 (aussi accessible réseau local : http://192.168.21.12:5173)

## Raccourci : ajouter .nvmrc

```bash
echo "22" > .nvmrc
# ensuite : nvm use (sans numéro) suffira dans ce dossier
```

## Ajouter une nouvelle histoire

1. Créer `public/events/{id}/event.config.json` (copier la structure de bordeaux-detective)
2. Ajouter une entrée dans `public/catalog.json` avec `"available": true`
3. Les fichiers images/assets de l'histoire vont dans `public/events/{id}/`

## Build production

```bash
npm run build
# Sortie dans dist/
```

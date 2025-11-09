# Task Sync Application

Application web progressive (PWA) pour la gestion de tâches et de notes avec synchronisation cloud.

## Architecture

Le projet est structuré en deux parties principales :

- **Client** : Application Angular PWA avec service worker pour le mode hors-ligne
- **Serveur** : API REST Deno avec Hono et base de données Deno KV

## Client (Angular)

Le frontend est une application Angular 20 avec PWA capabilities.

### Installation

```bash
cd client/angular
npm install
```

### Démarrage

```bash
# Développement
deno task dev:client
# ou
cd client/angular && npm start

# Tests
deno task test:client

# Build production
deno task build:client
```

L'application sera accessible sur http://localhost:4200

## Serveur (Deno)

Le backend utilise Deno avec le framework Hono pour l'API REST.

### Démarrage

```bash
# Développement avec hot reload
deno task dev:server

# Production
deno task start

# Tests
deno task test:server
```

Le serveur sera accessible sur http://localhost:8000

## Commandes utiles

Toutes les commandes sont définies dans `deno.json` :

```bash
# Serveur
deno task dev:server    # Démarrer le serveur en développement
deno task test:server   # Lancer les tests du serveur
deno task start          # Démarrer le serveur en production

# Client
deno task dev:client     # Démarrer le client Angular
deno task test:client    # Lancer les tests du client
deno task build:client   # Builder le client pour la production
```

## Technologies

- **Frontend** : Angular 20, TypeScript, SCSS, PWA
- **Backend** : Deno, Hono, Deno KV
- **Tests** : Jest
- **Sync** : CalDAV (Nextcloud, Google Drive, etc.)

## Structure du projet

```
├── client/angular/    # Application Angular
├── server/           # API Deno/Hono
├── shared/           # Modèles TypeScript partagés
└── deno.json         # Configuration et scripts
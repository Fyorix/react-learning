# 5 — Covoiturage

Un conducteur publie un trajet, les passagers réservent une place. Impossible de réserver son propre trajet ou un trajet passé ; une seule place par passager et par trajet.

Application React (TypeScript strict, Vite, React Router, Sass modules, Storybook, Playwright). Elle parle à l'API Spring Boot (`../backend`) ; un bouchon en mémoire (`src/mocks/`) reproduit la même API pour travailler sans backend.

## Démarrer

Version de Node : **26.13.1** (fichier `.nvmrc`), avec npm 11.20 ; Vite 8.3, React 19.3 et React Router 8.5.

```bash
# 1. Backend (API, http://localhost:8080/swagger-ui.html)
cd ../backend && cp .env.example .env && docker compose up --build -d

# 2. Frontend
cd ../frontend
nvm use            # lit .nvmrc (nvm install si la version manque)
npm install
npm run dev        # http://localhost:5105
```

Compte administrateur : `ADMIN_EMAIL` / `ADMIN_PASSWORD` du `.env` du backend. Les autres comptes se créent depuis la page **Utilisateurs**.

| Variable (`.env`) | Défaut | Rôle |
|---|---|---|
| `VITE_API_URL` | `http://localhost:8080` | URL de l'API |
| `VITE_USE_MOCKS` | `false` | `true` : bouchon en mémoire, sans backend (données réinitialisées à chaque rechargement) |

| Commande | Effet |
|---|---|
| `npm run dev` | Serveur de développement sur le port 5105 |
| `npm run build` | Vérification TypeScript (strict) puis build Vite dans `dist/` |
| `npm run preview` | Sert le build de `dist/` sur le port 5105 |
| `npm run lint:styles` | Vérifie que la feuille Sass `src/styles/main.scss` compile |
| `npm run storybook` | Catalogue des composants, http://localhost:6006 |
| `npm run test:e2e` | Tests Playwright (lancent eux-mêmes les serveurs de développement) |

Avec Docker, depuis ce dossier : `docker compose up --build -d` (même port), `docker compose down` pour arrêter.

## Comptes de démonstration (bouchon uniquement)

Rappelés sur la page de connexion (bouton « Utiliser ») quand `VITE_USE_MOCKS=true`.

| E-mail | Mot de passe | Rôle |
|---|---|---|
| admin@example.com | admin123 | ADMIN |
| alice@example.com | alice123 | USER |
| bob@example.com | bob123 | USER |
| chloe@example.com | chloe123 | USER |

## Routes

Toutes les routes, sauf `/login`, exigent d'être connecté. Les routes **ADMIN** redirigent un utilisateur simple vers l'accueil.

| Route | Page | Accès | Description |
|---|---|---|---|
| `/login` | `LoginPage` | Public | Connexion |
| `/` | `SearchPage` | Connecté | Recherche de trajets par date et par ville |
| `/new` | `TripFormPage` | Connecté | Publication d'un trajet |
| `/trips/:id` | `TripDetailPage` | Connecté | Détail d'un trajet : réservation, annulation |
| `/trips/:id/edit` | `TripFormPage` | Connecté | Modification de son trajet |
| `/me` | `MyTripsPage` | Connecté | Mes trajets (conducteur et passager) |
| `/admin` | `CarpoolAdminPage` | ADMIN | Trajets du mois, suppression (modération) |
| `/admin/users` | `UsersPage` | ADMIN | Liste des utilisateurs, suppression |
| `/admin/users/new` | `UserFormPage` | ADMIN | Création d'un utilisateur |
| `/admin/users/:id/edit` | `UserFormPage` | ADMIN | Modification d'un utilisateur |

## Authentification

- Connexion : `POST /api/auth/login` renvoie un jeton d'accès (15 min) et un jeton de rafraîchissement (7 j).
- Le **jeton d'accès** reste en mémoire (`src/auth/session.ts`) ; le **jeton de rafraîchissement** est dans `sessionStorage` : il survit à un rechargement mais pas à la fermeture de l'onglet. Un cookie httpOnly serait plus sûr, mais le backend renvoie les jetons dans le corps de la réponse.
- Le client HTTP (`src/api/http.ts`) renouvelle le jeton avant son expiration, ou sur un 401 puis rejoue la requête. Les renouvellements simultanés partagent une seule requête.
- Si le renouvellement est refusé, la session est fermée et la page de connexion affiche « Votre session a expiré ». Une simple panne réseau ne déconnecte pas.
- Au chargement, `AuthProvider` restaure la session avec le jeton de rafraîchissement.

## Organisation

```
src/
├── main.tsx, App.tsx      # point d'entrée, routes
├── pages/                 # une page par route : assemble des composants, aucun CSS
├── components/
│   ├── ui/                # bibliothèque générique (Button, TextField, Table, ConfirmDialog…)
│   ├── carpool/           # composants métier (TripCard, SeatMap, RouteLine…)
│   └── layout/            # AppShell, AuthLayout
├── api/                   # types (contrat), client HTTP, sélecteur api/mock
├── auth/                  # AuthContext et stockage des jetons
├── hooks/                 # useAsyncData, useDocumentTitle
├── mocks/                 # bouchon en mémoire (même interface Api)
├── styles/                # _tokens.scss (variables) et main.scss (reset)
└── utils/                 # formats de date, libellés
```

Chaque composant est **autoporteur** : `Composant.tsx`, `Composant.module.scss` et `Composant.stories.tsx` (un état par story). Les pages n'ont aucune classe CSS ; leurs besoins de mise en page passent par des composants (`Stack`, `Row`, `Section`, `FormGrid`…).

## Tests E2E (Playwright)

Deux projets, deux serveurs de développement :

- `mocks` (port 5105) : parcours métier sur le bouchon (réservation, publication, utilisateurs) ;
- `http` (port 5106) : vrai client HTTP avec un backend simulé par `page.route`, pour l'authentification (expiration, rafraîchissement, restauration, déconnexion) ;
- `backend` (port 5107) : contre le vrai backend, ignoré par défaut. Démarrer l'API avec un jeton d'accès court pour tester le rafraîchissement, puis :

```bash
cd ../backend && JWT_ACCESS_TTL=PT20S docker compose up --build -d
cd ../frontend && E2E_REAL_BACKEND=1 E2E_ADMIN_PASSWORD=<ADMIN_PASSWORD du .env> npx playwright test --project=backend
```

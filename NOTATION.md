# prérequis
- installer nvm / docker / docker compose
- un projet back en Java/Swagger => ATTENTION NE PAS TOUCHER
- un projet frontend vous est attribué, c'est votre terrain de jeu

# chaque projet frontend a les mêmes capacités de départ
- les appels au back sont bouchonnés => à vous de faire les appels back
- il n'y a pas de composants UI, tout est dans les pages.tsx
- la stack est en react/react router/vite/sass => ne pas changer la stack mais vous pouvez ajouter vos librairies

# ce qu'il faut faire (pas forcément dans cet ordre)
- brancher les appels backs
- mettre en place les bonnes pratiques UX/UI
- ne pas changer le visuel des composants actuels
- faire une librairie de composants ui
- mettre en place un storybook avec les composants ui et les différents cas
- mettre en place au moins un test E2E avec playwright
- gérer auth / expiration de token / refresh token
- Création d'une page pour la gestion des utilisateurs (CRUD)

# ce qui sera évalué
- la démarche de refactoring (ordre, test, mise en place ou sécurité, etc ...)
- la qualité du code (pertinence des composants, contrat d'utilisation des composants)
- finesse et réutilisation/spécialisation du code notamment les composants
- pas de responsabilité de CSS dans les pages
- composant autoporteur : un composant avec son CSS et ses stories (storybook)

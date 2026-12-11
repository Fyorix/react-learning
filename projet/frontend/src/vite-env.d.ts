/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** URL de base de l'API Spring Boot. */
  readonly VITE_API_URL?: string
  /** `true` pour utiliser le bouchon en mémoire au lieu du backend. */
  readonly VITE_USE_MOCKS?: string
}

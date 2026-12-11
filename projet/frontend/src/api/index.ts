// Point d'entrée unique pour les appels à l'API : les pages importent `api`, jamais une implémentation.
// `VITE_USE_MOCKS=true` bascule sur le bouchon en mémoire (démonstration, tests rapides).
import { mockApi } from '../mocks/api'
import { httpApi } from './httpApi'
import type { Api } from './types'

export const api: Api = import.meta.env.VITE_USE_MOCKS === 'true' ? mockApi : httpApi
export type { Api } from './types'

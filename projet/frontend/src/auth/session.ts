// Stockage des jetons.
// - Jeton d'accès : en mémoire seulement (jamais écrit sur disque, durée de vie courte).
// - Jeton de rafraîchissement : sessionStorage, pour survivre à un rechargement de page mais
//   pas à la fermeture de l'onglet. Compromis assumé : un cookie httpOnly serait plus sûr, mais
//   le backend renvoie les jetons dans le corps de la réponse.
import type { TokenResponse } from '../api/types'

const REFRESH_KEY = 'carpool.refreshToken'
/** On renouvelle un peu avant l'expiration réelle pour éviter une requête vouée au 401. */
const EXPIRY_MARGIN_MS = 10_000

let accessToken: string | null = null
let accessExpiresAt = 0
const expiredListeners = new Set<() => void>()

export const session = {
  setTokens(tokens: Pick<TokenResponse, 'accessToken' | 'refreshToken' | 'expiresIn'>): void {
    accessToken = tokens.accessToken
    accessExpiresAt = Date.now() + tokens.expiresIn * 1000
    sessionStorage.setItem(REFRESH_KEY, tokens.refreshToken)
  },

  clear(): void {
    accessToken = null
    accessExpiresAt = 0
    sessionStorage.removeItem(REFRESH_KEY)
  },

  getAccessToken: (): string | null => accessToken,
  getRefreshToken: (): string | null => sessionStorage.getItem(REFRESH_KEY),

  /** Vrai si le jeton d'accès est absent ou sur le point d'expirer. */
  accessTokenIsStale: (): boolean => accessToken === null || Date.now() >= accessExpiresAt - EXPIRY_MARGIN_MS,

  /** Appelé quand le rafraîchissement échoue : la session est perdue, il faut se reconnecter. */
  expire(): void {
    session.clear()
    expiredListeners.forEach((listener) => listener())
  },

  onExpired(listener: () => void): () => void {
    expiredListeners.add(listener)
    return () => expiredListeners.delete(listener)
  },
}

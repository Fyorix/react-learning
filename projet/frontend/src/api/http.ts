// Client HTTP : ajoute le jeton, renouvelle la session sur 401, normalise les erreurs.
import { session } from '../auth/session'
import type { ApiError, TokenResponse } from './types'

const BASE_URL = (import.meta.env.VITE_API_URL ?? 'http://localhost:8080').replace(/\/$/, '')

type Query = Record<string, string | number | undefined>

interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE'
  query?: Query
  body?: unknown
  /** `false` pour les routes publiques (connexion, rafraîchissement). */
  authenticated?: boolean
}

function networkError(path: string): ApiError {
  return {
    timestamp: new Date().toISOString(),
    status: 0,
    code: 'NETWORK_ERROR',
    message: 'Le serveur est injoignable. Vérifiez votre connexion et réessayez.',
    path,
  }
}

async function toApiError(response: Response, path: string): Promise<ApiError> {
  try {
    return (await response.json()) as ApiError
  } catch {
    return {
      timestamp: new Date().toISOString(),
      status: response.status,
      code: 'UNKNOWN_ERROR',
      message: `Erreur inattendue (${response.status})`,
      path,
    }
  }
}

function buildUrl(path: string, query?: Query): string {
  const url = new URL(BASE_URL + path)
  Object.entries(query ?? {}).forEach(([key, value]) => {
    if (value !== undefined && value !== '') url.searchParams.set(key, String(value))
  })
  return url.toString()
}

async function send(path: string, options: RequestOptions): Promise<Response> {
  const headers: Record<string, string> = {}
  if (options.body !== undefined) headers['Content-Type'] = 'application/json'
  const token = options.authenticated === false ? null : session.getAccessToken()
  if (token) headers.Authorization = `Bearer ${token}`
  try {
    return await fetch(buildUrl(path, options.query), {
      method: options.method ?? 'GET',
      headers,
      body: options.body === undefined ? undefined : JSON.stringify(options.body),
    })
  } catch {
    throw networkError(path)
  }
}

let refreshing: Promise<TokenResponse> | null = null

/**
 * Échange le jeton de rafraîchissement. Les appels simultanés partagent une seule requête :
 * le backend ne doit pas voir deux renouvellements avec le même jeton.
 */
export function refreshSession(): Promise<TokenResponse> {
  const refreshToken = session.getRefreshToken()
  if (!refreshToken) return Promise.reject(unauthorizedError('/api/auth/refresh'))
  refreshing ??= request<TokenResponse>('/api/auth/refresh', {
    method: 'POST',
    body: { refreshToken },
    authenticated: false,
  })
    .then((tokens) => {
      session.setTokens(tokens)
      return tokens
    })
    .finally(() => {
      refreshing = null
    })
  return refreshing
}

function unauthorizedError(path: string): ApiError {
  return {
    timestamp: new Date().toISOString(),
    status: 401,
    code: 'UNAUTHORIZED',
    message: 'Authentification requise',
    path,
  }
}

/** Renouvelle la session ; si le serveur la refuse, elle est considérée comme expirée. */
async function renewOrExpire(): Promise<void> {
  try {
    await refreshSession()
  } catch (e) {
    // Une panne réseau ne doit pas déconnecter l'utilisateur : seul un refus explicite le fait.
    if ((e as ApiError).status !== 0) session.expire()
    throw e
  }
}

export async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const authenticated = options.authenticated !== false
  if (authenticated && session.getRefreshToken() && session.accessTokenIsStale()) await renewOrExpire()

  let response = await send(path, options)
  if (response.status === 401 && authenticated && session.getRefreshToken()) {
    await renewOrExpire()
    response = await send(path, options)
  }

  if (!response.ok) {
    const error = await toApiError(response, path)
    if (response.status === 401 && authenticated) session.expire()
    throw error
  }
  if (response.status === 204) return undefined as T
  return (await response.json()) as T
}

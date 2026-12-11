import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { api } from '../api'
import type { ApiError, UserDto } from '../api/types'
import { session } from './session'

interface AuthContextValue {
  user: UserDto | null
  /** Message à afficher sur la page de connexion (ex. session expirée). */
  notice: string | null
  login: (email: string, password: string) => Promise<void>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext)
  if (!value) throw new Error('useAuth doit être utilisé dans un AuthProvider')
  return value
}

/** Utilisateur connecté, garanti non nul dans les pages protégées. */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}

/**
 * Porte la session : restaure la connexion au chargement grâce au jeton de rafraîchissement,
 * et déconnecte quand le client HTTP signale que la session a expiré.
 * `fallback` est affiché pendant la restauration.
 */
export function AuthProvider({ children, fallback }: { children: ReactNode; fallback: ReactNode }) {
  const [user, setUser] = useState<UserDto | null>(null)
  const [notice, setNotice] = useState<string | null>(null)
  const [restoring, setRestoring] = useState(() => session.getRefreshToken() !== null)

  useEffect(() => {
    let cancelled = false
    const stopListening = session.onExpired(() => {
      setUser(null)
      setNotice('Votre session a expiré, veuillez vous reconnecter.')
    })

    if (session.getRefreshToken()) {
      api
        .refreshSession()
        .then((tokens) => !cancelled && setUser(tokens.user))
        .catch((e: ApiError) => {
          // Une panne réseau garde le jeton : un rechargement pourra réussir.
          if (e.status !== 0) session.clear()
        })
        .finally(() => !cancelled && setRestoring(false))
    }
    return () => {
      cancelled = true
      stopListening()
    }
  }, [])

  const login = useCallback(async (email: string, password: string) => {
    const tokens = await api.login(email, password)
    setNotice(null)
    setUser(tokens.user)
  }, [])

  const logout = useCallback(() => {
    api.logout()
    setNotice(null)
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, notice, login, logout }), [user, notice, login, logout])
  return <AuthContext.Provider value={value}>{restoring ? fallback : children}</AuthContext.Provider>
}

import { createContext, useContext, useState, type ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AppShell } from './components/layout/AppShell/AppShell'
import { api } from './api'
import { type UserDto } from './api/types'
import LoginPage from './pages/LoginPage'
import CarpoolAdminPage from './pages/CarpoolAdminPage'
import MyTripsPage from './pages/MyTripsPage'
import SearchPage from './pages/SearchPage'
import TripDetailPage from './pages/TripDetailPage'
import TripFormPage from './pages/TripFormPage'

// Utilisateur connecté : gardé en mémoire (état React), jamais dans localStorage.
interface AuthContextValue {
  user: UserDto | null
  login: (user: UserDto) => void
  logout: () => void
}

const AuthContext = createContext<AuthContextValue>({
  user: null,
  login: () => undefined,
  logout: () => undefined,
})

export function useAuth(): AuthContextValue {
  return useContext(AuthContext)
}

/** Utilisateur connecté, garanti non nul dans les pages protégées. */
export function useUser(): UserDto {
  const { user } = useAuth()
  if (!user) throw new Error('Page protégée rendue sans utilisateur connecté')
  return user
}

function RequireAuth({ children, admin = false }: { children: ReactNode; admin?: boolean }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (admin && user.role !== 'ADMIN') return <Navigate to="/" replace />
  return <>{children}</>
}

function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth()
  if (!user) return <>{children}</>
  const links = [
    { to: '/', label: 'Rechercher', end: true },
    { to: '/new', label: 'Proposer un trajet' },
    { to: '/me', label: 'Mes trajets' },
    ...(user.role === 'ADMIN' ? [{ to: '/admin', label: 'Administration' }] : []),
  ]
  return (
    <AppShell brand="Covoiturage" links={links} userName={user.displayName} isAdmin={user.role === 'ADMIN'} onLogout={logout}>
      {children}
    </AppShell>
  )
}

export default function App() {
  const [user, setUser] = useState<UserDto | null>(null)
  const value: AuthContextValue = {
    user,
    login: setUser,
    logout: () => {
      api.logout()
      setUser(null)
    },
  }
  return (
    <AuthContext.Provider value={value}>
      <BrowserRouter>
        <Layout>
          <Routes>
            <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
            <Route path="/" element={<RequireAuth><SearchPage /></RequireAuth>} />
            <Route path="/new" element={<RequireAuth><TripFormPage /></RequireAuth>} />
            <Route path="/trips/:id" element={<RequireAuth><TripDetailPage /></RequireAuth>} />
            <Route path="/trips/:id/edit" element={<RequireAuth><TripFormPage /></RequireAuth>} />
            <Route path="/me" element={<RequireAuth><MyTripsPage /></RequireAuth>} />
            <Route path="/admin" element={<RequireAuth admin><CarpoolAdminPage /></RequireAuth>} />
            <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
          </Routes>
        </Layout>
      </BrowserRouter>
    </AuthContext.Provider>
  )
}

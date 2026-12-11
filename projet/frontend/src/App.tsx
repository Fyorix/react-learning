import type { ReactNode } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router'
import { AuthProvider, useAuth } from './auth/AuthContext'
import { Loader } from './components/ui'
import { AppShell } from './components/layout/AppShell/AppShell'
import LoginPage from './pages/LoginPage'
import CarpoolAdminPage from './pages/CarpoolAdminPage'
import MyTripsPage from './pages/MyTripsPage'
import SearchPage from './pages/SearchPage'
import TripDetailPage from './pages/TripDetailPage'
import TripFormPage from './pages/TripFormPage'
import UserFormPage from './pages/UserFormPage'
import UsersPage from './pages/UsersPage'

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
    ...(user.role === 'ADMIN'
      ? [
          { to: '/admin', label: 'Administration', end: true },
          { to: '/admin/users', label: 'Utilisateurs' },
        ]
      : []),
  ]
  return (
    <AppShell brand="Covoiturage" links={links} userName={user.displayName} isAdmin={user.role === 'ADMIN'} onLogout={logout}>
      {children}
    </AppShell>
  )
}

function AppRoutes() {
  const { user } = useAuth()
  return (
    <Layout>
      <Routes>
        <Route path="/login" element={user ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/" element={<RequireAuth><SearchPage /></RequireAuth>} />
        <Route path="/new" element={<RequireAuth><TripFormPage /></RequireAuth>} />
        <Route path="/trips/:id" element={<RequireAuth><TripDetailPage /></RequireAuth>} />
        <Route path="/trips/:id/edit" element={<RequireAuth><TripFormPage /></RequireAuth>} />
        <Route path="/me" element={<RequireAuth><MyTripsPage /></RequireAuth>} />
        <Route path="/admin" element={<RequireAuth admin><CarpoolAdminPage /></RequireAuth>} />
        <Route path="/admin/users" element={<RequireAuth admin><UsersPage /></RequireAuth>} />
        <Route path="/admin/users/new" element={<RequireAuth admin><UserFormPage /></RequireAuth>} />
        <Route path="/admin/users/:id/edit" element={<RequireAuth admin><UserFormPage /></RequireAuth>} />
        <Route path="*" element={<Navigate to={user ? '/' : '/login'} replace />} />
      </Routes>
    </Layout>
  )
}

export default function App() {
  return (
    <AuthProvider fallback={<Loader label="Chargement de la session…" />}>
      <BrowserRouter>
        <AppRoutes />
      </BrowserRouter>
    </AuthProvider>
  )
}

import { useState, type FormEvent } from 'react'
import { useNavigate } from 'react-router'
import { useAuth } from '../auth/AuthContext'
import { Alert, Button, Stack, TextField } from '../components/ui'
import { DemoAccounts } from '../components/carpool/DemoAccounts/DemoAccounts'
import { AuthLayout } from '../components/layout/AuthLayout/AuthLayout'
import { api } from '../api'
import { type ApiError } from '../api/types'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function LoginPage() {
  useDocumentTitle('Connexion')
  const { login, notice } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const accounts = api.demoAccounts()

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setLoading(true)
    setError(null)
    try {
      await login(email, password)
      navigate('/', { replace: true })
    } catch (e) {
      setError((e as ApiError).message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout title="Covoiturage" subtitle="Trajets et réservation de places">
      {notice && <Alert tone="warning">{notice}</Alert>}
      {error && <Alert tone="error">{error}</Alert>}

      <form onSubmit={onSubmit}>
        <Stack>
          <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} required autoFocus />
          <TextField label="Mot de passe" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
          <Button variant="primary" type="submit" disabled={loading}>
            {loading ? 'Connexion…' : 'Se connecter'}
          </Button>
        </Stack>
      </form>

      {accounts.length > 0 && (
        <DemoAccounts
          accounts={accounts}
          onSelect={(a) => {
            setEmail(a.email)
            setPassword(a.password)
          }}
        />
      )}
    </AuthLayout>
  )
}

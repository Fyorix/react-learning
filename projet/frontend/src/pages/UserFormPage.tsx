import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { api } from '../api'
import type { ApiError, Role } from '../api/types'
import { Alert, BackLink, Button, Card, CheckboxField, FormGrid, Loader, NarrowContainer, PageHeader, Row, SelectField, Stack, TextField } from '../components/ui'
import { roleOptions } from '../utils/labels'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function UserFormPage() {
  const { id } = useParams()
  const editing = Boolean(id)
  useDocumentTitle(editing ? 'Modifier l’utilisateur' : 'Nouvel utilisateur')
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [displayName, setDisplayName] = useState('')
  const [password, setPassword] = useState('')
  const [role, setRole] = useState<Role>('USER')
  const [enabled, setEnabled] = useState(true)
  const [loading, setLoading] = useState(editing)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  useEffect(() => {
    if (!id) return
    let stale = false
    api
      .getUser(id)
      .then((u) => {
        if (stale) return
        setEmail(u.email)
        setDisplayName(u.displayName)
        setRole(u.role)
        setEnabled(u.enabled)
      })
      .catch((e: ApiError) => !stale && setError(e))
      .finally(() => !stale && setLoading(false))
    return () => {
      stale = true
    }
  }, [id])

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      if (id) await api.updateUser(id, { email, displayName, role, enabled })
      else await api.createUser({ email, displayName, password, role })
      navigate('/admin/users')
    } catch (e) {
      setError(e as ApiError)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader />

  return (
    <NarrowContainer>
      <BackLink to="/admin/users" label="Utilisateurs" />
      <PageHeader title={editing ? 'Modifier l’utilisateur' : 'Nouvel utilisateur'} />
      {error && <Alert tone="error">{error.message}</Alert>}
      <Card>
        <form onSubmit={onSubmit}>
          <Stack>
            <FormGrid>
              <TextField label="Nom affiché" value={displayName} onChange={(e) => setDisplayName(e.target.value)} error={error?.fields?.displayName} maxLength={100} required />
              <TextField label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error?.fields?.email} maxLength={255} required />
              {!editing && (
                <TextField label="Mot de passe initial" type="password" value={password} onChange={(e) => setPassword(e.target.value)} error={error?.fields?.password} hint="8 à 100 caractères" minLength={8} maxLength={100} required />
              )}
              <SelectField label="Rôle" options={roleOptions} value={role} onChange={(e) => setRole(e.target.value as Role)} error={error?.fields?.role} />
            </FormGrid>
            {editing && <CheckboxField label="Compte actif" hint="Un compte désactivé ne peut plus se connecter." checked={enabled} onChange={(e) => setEnabled(e.target.checked)} />}
            <Row justify="end">
              <Button variant="ghost" onClick={() => navigate('/admin/users')}>Annuler</Button>
              <Button variant="primary" type="submit" disabled={saving}>{saving ? 'Enregistrement…' : 'Enregistrer'}</Button>
            </Row>
          </Stack>
        </form>
      </Card>
    </NarrowContainer>
  )
}

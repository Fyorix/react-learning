import { useState } from 'react'
import { api } from '../api'
import type { ApiError, UserDto } from '../api/types'
import { useAsyncData } from '../hooks/useAsyncData'
import { Alert, Badge, Button, ButtonLink, Card, ConfirmDialog, EmptyState, Loader, PageHeader, Pagination, Row, Stack, Table, TextField, Toolbar, type TableColumn } from '../components/ui'
import { useUser } from '../auth/AuthContext'
import { roleLabel } from '../utils/labels'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const PAGE_SIZE = 10

export default function UsersPage() {
  useDocumentTitle('Utilisateurs')
  const me = useUser()
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(0)
  const { data, loading, error: loadError, reload } = useAsyncData(() => api.listUsers(search, page, PAGE_SIZE), [search, page])
  const [actionError, setActionError] = useState<string | null>(null)
  const [toDelete, setToDelete] = useState<UserDto | null>(null)
  const [deleting, setDeleting] = useState(false)

  async function confirmDelete() {
    if (!toDelete) return
    setDeleting(true)
    setActionError(null)
    try {
      await api.deleteUser(toDelete.id)
      // Supprimer le dernier élément d'une page revient à la page précédente.
      if (data && data.content.length === 1 && page > 0) setPage(page - 1)
      else reload()
    } catch (e) {
      setActionError((e as ApiError).message)
    } finally {
      setToDelete(null)
      setDeleting(false)
    }
  }

  const columns: TableColumn<UserDto>[] = [
    { key: 'name', header: 'Nom', render: (u) => u.displayName },
    { key: 'email', header: 'Email', render: (u) => u.email },
    { key: 'role', header: 'Rôle', render: (u) => <Badge tone={u.role === 'ADMIN' ? 'accent' : 'neutral'}>{roleLabel(u.role)}</Badge> },
    { key: 'status', header: 'Compte', render: (u) => (u.enabled ? <Badge tone="success">actif</Badge> : <Badge tone="danger">désactivé</Badge>) },
    {
      key: 'actions',
      header: '',
      render: (u) => (
        <Row justify="end">
          <ButtonLink to={`/admin/users/${u.id}/edit`} size="small">Modifier</ButtonLink>
          <Button variant="danger" size="small" disabled={u.id === me.id} onClick={() => setToDelete(u)}>Supprimer</Button>
        </Row>
      ),
    },
  ]

  return (
    <div>
      <PageHeader
        title="Utilisateurs"
        description="Comptes et rôles de la plateforme."
        actions={<ButtonLink to="/admin/users/new" variant="primary">Nouvel utilisateur</ButtonLink>}
      />

      <Toolbar>
        <TextField label="Rechercher" placeholder="Nom ou e-mail" value={search} onChange={(e) => { setSearch(e.target.value); setPage(0) }} />
      </Toolbar>

      {(actionError ?? loadError?.message) && <Alert tone="error">{actionError ?? loadError?.message}</Alert>}
      {loading || !data ? (
        <Loader />
      ) : data.content.length === 0 ? (
        <EmptyState>Aucun utilisateur ne correspond à la recherche.</EmptyState>
      ) : (
        <Stack>
          <Card>
            <Table columns={columns} rows={data.content} rowKey={(u) => u.id} />
          </Card>
          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
        </Stack>
      )}

      <ConfirmDialog
        open={toDelete !== null}
        title="Supprimer l’utilisateur ?"
        confirmLabel="Supprimer"
        tone="danger"
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      >
        {toDelete?.displayName} ({toDelete?.email}) ne pourra plus se connecter. Cette action est définitive.
      </ConfirmDialog>
    </div>
  )
}

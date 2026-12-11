import { useState } from 'react'
import { api } from '../api'
import { Alert, ButtonLink, Button, EmptyState, Loader, PageHeader, Pagination, Stack, TextField, Toolbar } from '../components/ui'
import { TripCard } from '../components/carpool/TripCard/TripCard'
import { useAsyncData } from '../hooks/useAsyncData'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function SearchPage() {
  useDocumentTitle('Trouver un trajet')
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const [page, setPage] = useState(0)
  const { data, loading, error } = useAsyncData(() => api.searchTrips(from, to, date, page, 10), [from, to, date, page])

  return (
    <div>
      <PageHeader
        title="Trouver un trajet"
        description="Partagez la route avec vos collègues."
        actions={<ButtonLink to="/new" variant="primary">Proposer un trajet</ButtonLink>}
      />

      <Toolbar>
        <TextField label="Départ" placeholder="ex. Paris" value={from} onChange={(e) => { setFrom(e.target.value); setPage(0) }} />
        <TextField label="Arrivée" placeholder="ex. campus" value={to} onChange={(e) => { setTo(e.target.value); setPage(0) }} />
        <TextField label="Date" type="date" value={date} onChange={(e) => { setDate(e.target.value); setPage(0) }} />
        {(from || to || date) && (
          <Button variant="ghost" onClick={() => { setFrom(''); setTo(''); setDate('') }}>Effacer</Button>
        )}
      </Toolbar>

      {error && <Alert tone="error">{error.message}</Alert>}
      {loading || !data ? (
        <Loader />
      ) : data.content.length === 0 ? (
        <EmptyState>Aucun trajet à venir ne correspond. Et si vous en proposiez un ?</EmptyState>
      ) : (
        <>
          <Stack>
            {data.content.map((t) => (
              <TripCard key={t.id} trip={t} />
            ))}
          </Stack>
          <Pagination page={page} totalPages={data.totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  )
}

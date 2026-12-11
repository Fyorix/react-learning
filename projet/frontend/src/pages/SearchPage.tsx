import { useEffect, useState } from 'react'
import { Alert, ButtonLink, Button, EmptyState, Loader, PageHeader, Pagination, Stack, TextField, Toolbar } from '../components/ui'
import { TripCard } from '../components/carpool/TripCard/TripCard'
import { api } from '../api'
import { type ApiError, type Page, type TripDto } from '../api/types'

export default function SearchPage() {
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [date, setDate] = useState('')
  const [page, setPage] = useState(0)
  const [data, setData] = useState<Page<TripDto> | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    setLoading(true)
    setError(null)
    api
      .searchTrips(from, to, date, page, 10)
      .then(setData)
      .catch((e: ApiError) => setError(e.message))
      .finally(() => setLoading(false))
  }, [from, to, date, page])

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

      {error && <Alert tone="error">{error}</Alert>}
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

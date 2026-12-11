import { useState } from 'react'
import { Link } from 'react-router'
import { Alert, Button, Card, EmptyState, Loader, PageHeader, Row, Table, type TableColumn } from '../components/ui'
import { TripStatusBadge } from '../components/carpool/TripStatusBadge/TripStatusBadge'
import { api } from '../api'
import { type TripDto } from '../api/types'
import { useAsyncData } from '../hooks/useAsyncData'
import { formatDateTime } from '../utils/date'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function MyTripsPage() {
  useDocumentTitle('Mes trajets')
  const [role, setRole] = useState<'driver' | 'passenger'>('driver')
  const { data, loading, error } = useAsyncData(() => api.myTrips(role), [role])
  const trips = data ?? []

  const columns: TableColumn<TripDto>[] = [
    { key: 'departure', header: 'Départ', nowrap: true, render: (t) => formatDateTime(t.departureAt) },
    { key: 'route', header: 'Trajet', render: (t) => <Link to={`/trips/${t.id}`}>{t.from} → {t.to}</Link> },
    {
      key: 'who',
      header: role === 'driver' ? 'Réservations' : 'Conducteur',
      render: (t) => (role === 'driver' ? `${t.seats - t.remainingSeats} / ${t.seats}` : t.driver.displayName),
    },
    { key: 'status', header: 'État', render: (t) => <TripStatusBadge trip={t} /> },
  ]

  return (
    <div>
      <PageHeader
        title="Mes trajets"
        description="Ceux que vous conduisez et ceux où vous avez une place."
        actions={
          <Row>
            <Button size="small" variant={role === 'driver' ? 'primary' : 'default'} onClick={() => setRole('driver')}>Conducteur</Button>
            <Button size="small" variant={role === 'passenger' ? 'primary' : 'default'} onClick={() => setRole('passenger')}>Passager</Button>
          </Row>
        }
      />
      {error && <Alert tone="error">{error.message}</Alert>}
      {loading ? (
        <Loader />
      ) : trips.length === 0 ? (
        <EmptyState>
          {role === 'driver' ? <>Vous n’avez proposé aucun trajet. <Link to="/new">En proposer un</Link></> : 'Aucune réservation.'}
        </EmptyState>
      ) : (
        <Card>
          <Table columns={columns} rows={trips} rowKey={(t) => t.id} />
        </Card>
      )}
    </div>
  )
}

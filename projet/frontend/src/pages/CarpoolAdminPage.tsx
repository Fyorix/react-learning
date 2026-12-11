import { useState } from 'react'
import { Link } from 'react-router'
import { Alert, Button, Card, EmptyState, Kpi, KpiGrid, Loader, PageHeader, Table, TextField, type TableColumn } from '../components/ui'
import { TripStatusBadge } from '../components/carpool/TripStatusBadge/TripStatusBadge'
import { api } from '../api'
import { type ApiError, type TripDto } from '../api/types'
import { useAsyncData } from '../hooks/useAsyncData'
import { formatDateTime } from '../utils/date'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function CarpoolAdminPage() {
  useDocumentTitle('Administration')
  const [month, setMonth] = useState(new Date().toLocaleDateString('sv').slice(0, 7))
  const { data, loading, error: loadError, reload } = useAsyncData(() => api.adminTrips(month), [month])
  const [actionError, setActionError] = useState<string | null>(null)
  const trips = data ?? []

  async function cancel(trip: TripDto) {
    setActionError(null)
    try {
      await api.cancelTrip(trip.id)
      reload()
    } catch (e) {
      setActionError((e as ApiError).message)
    }
  }

  const active = trips.filter((t) => t.status === 'ACTIVE')
  const seats = active.reduce((s, t) => s + t.seats, 0)
  const booked = active.reduce((s, t) => s + t.seats - t.remainingSeats, 0)

  const columns: TableColumn<TripDto>[] = [
    { key: 'departure', header: 'Départ', nowrap: true, render: (t) => formatDateTime(t.departureAt) },
    { key: 'route', header: 'Trajet', render: (t) => <Link to={`/trips/${t.id}`}>{t.from} → {t.to}</Link> },
    { key: 'driver', header: 'Conducteur', render: (t) => t.driver.displayName },
    { key: 'seats', header: 'Places', render: (t) => `${t.seats - t.remainingSeats} / ${t.seats}` },
    { key: 'status', header: 'État', render: (t) => <TripStatusBadge trip={t} view="moderation" /> },
    {
      key: 'actions',
      header: '',
      render: (t) => t.status === 'ACTIVE' && !t.past && <Button variant="danger" size="small" onClick={() => cancel(t)}>Annuler</Button>,
    },
  ]

  return (
    <div>
      <PageHeader
        title="Administration"
        description="Trajets du mois et modération."
        actions={<TextField label="Mois" type="month" value={month} onChange={(e) => setMonth(e.target.value)} />}
      />
      {(actionError ?? loadError?.message) && <Alert tone="error">{actionError ?? loadError?.message}</Alert>}
      {loading ? (
        <Loader />
      ) : (
        <>
          <KpiGrid>
            <Kpi value={trips.length} label="trajets" />
            <Kpi value={trips.length - active.length} label="annulés" />
            <Kpi value={seats === 0 ? '—' : `${Math.round((booked / seats) * 100)} %`} label="taux de remplissage" />
          </KpiGrid>
          {trips.length === 0 ? (
            <EmptyState>Aucun trajet ce mois-ci.</EmptyState>
          ) : (
            <Card>
              <Table columns={columns} rows={trips} rowKey={(t) => t.id} />
            </Card>
          )}
        </>
      )}
    </div>
  )
}

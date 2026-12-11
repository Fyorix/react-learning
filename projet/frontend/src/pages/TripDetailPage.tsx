import { useState } from 'react'
import { useParams } from 'react-router'
import { Alert, BackLink, Button, ButtonLink, Card, DescriptionList, Loader, NarrowContainer, Row, Section, Stack, Text, type DescriptionItem } from '../components/ui'
import { RouteLine } from '../components/carpool/RouteLine/RouteLine'
import { SeatMap } from '../components/carpool/SeatMap/SeatMap'
import { api } from '../api'
import { type ApiError, type TripDto } from '../api/types'
import { useAsyncData } from '../hooks/useAsyncData'
import { formatLongDay, formatTime } from '../utils/date'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function TripDetailPage() {
  const { id = '' } = useParams()
  const { data: trip, loading, error: loadError, setData: setTrip } = useAsyncData(() => api.getTrip(id), [id])
  useDocumentTitle(trip ? `${trip.from} → ${trip.to}` : 'Trajet')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [info, setInfo] = useState<string | null>(null)

  async function run(action: () => Promise<TripDto>, message: string) {
    setBusy(true)
    setError(null)
    setInfo(null)
    try {
      setTrip(await action())
      setInfo(message)
    } catch (e) {
      setError((e as ApiError).message)
    } finally {
      setBusy(false)
    }
  }

  if (loading) return <Loader />
  if (!trip) return <Alert tone="error">{loadError?.message}</Alert>

  const bookable = trip.status === 'ACTIVE' && !trip.past

  const details: DescriptionItem[] = [
    { term: 'Départ', description: `${formatLongDay(trip.departureAt)} à ${formatTime(trip.departureAt)}`, strong: true },
    { term: 'Conducteur', description: trip.driver.displayName },
    { term: 'Places', description: `${trip.remainingSeats} restante(s) sur ${trip.seats}` },
    ...(trip.comment ? [{ term: 'Commentaire', description: trip.comment }] : []),
  ]

  return (
    <NarrowContainer>
      <BackLink to="/" label="Recherche" />
      {error && <Alert tone="error">{error}</Alert>}
      {info && <Alert tone="success">{info}</Alert>}
      {trip.status === 'CANCELLED' && <Alert tone="warning">Ce trajet a été annulé par son conducteur.</Alert>}

      <Card>
        <Stack>
          <RouteLine from={trip.from} to={trip.to} size="large" />
          <DescriptionList items={details} />
          <SeatMap seats={trip.seats} remainingSeats={trip.remainingSeats} />

          {!trip.isDriver && bookable && (
            <Row justify="end">
              {trip.booked ? (
                <Button variant="danger" disabled={busy} onClick={() => run(() => api.cancelBooking(trip.id), 'Réservation annulée.')}>
                  Annuler ma réservation
                </Button>
              ) : (
                <Button variant="primary" disabled={busy || trip.remainingSeats === 0} onClick={() => run(() => api.book(trip.id), 'Place réservée. Bon voyage !')}>
                  {trip.remainingSeats === 0 ? 'Complet' : 'Réserver une place'}
                </Button>
              )}
            </Row>
          )}
        </Stack>
      </Card>

      {trip.passengers && (
        <Section>
          <Card title="Passagers">
            {trip.passengers.length === 0 ? (
              <Text as="p" tone="muted">Aucune réservation pour l’instant.</Text>
            ) : (
              <ul>
                {trip.passengers.map((p) => <li key={p.id}>{p.displayName}</li>)}
              </ul>
            )}
            {trip.isDriver && bookable && (
              <Section>
                <Row>
                  <ButtonLink to={`/trips/${trip.id}/edit`}>Modifier</ButtonLink>
                  <Button variant="danger" disabled={busy} onClick={() => run(() => api.cancelTrip(trip.id), 'Trajet annulé.')}>
                    Annuler le trajet
                  </Button>
                </Row>
              </Section>
            )}
          </Card>
        </Section>
      )}
    </NarrowContainer>
  )
}

import { useEffect, useState, type FormEvent } from 'react'
import { useNavigate, useParams } from 'react-router'
import { Alert, Button, Card, FormGrid, Loader, NarrowContainer, PageHeader, Row, Stack, TextAreaField, TextField } from '../components/ui'
import { api } from '../api'
import { type ApiError } from '../api/types'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

function toLocalInput(iso: string): string {
  const d = new Date(iso)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

export default function TripFormPage() {
  const { id } = useParams()
  useDocumentTitle(id ? 'Modifier le trajet' : 'Proposer un trajet')
  const navigate = useNavigate()
  const [from, setFrom] = useState('')
  const [to, setTo] = useState('')
  const [departure, setDeparture] = useState('')
  const [seats, setSeats] = useState(3)
  const [comment, setComment] = useState('')
  const [loading, setLoading] = useState(Boolean(id))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  useEffect(() => {
    if (!id) return
    let stale = false
    api
      .getTrip(id)
      .then((t) => {
        if (stale) return
        setFrom(t.from)
        setTo(t.to)
        setDeparture(toLocalInput(t.departureAt))
        setSeats(t.seats)
        setComment(t.comment ?? '')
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
      const req = { from, to, departureAt: departure ? new Date(departure).toISOString() : '', seats, comment }
      const trip = id ? await api.updateTrip(id, req) : await api.createTrip(req)
      navigate(`/trips/${trip.id}`)
    } catch (e) {
      setError(e as ApiError)
    } finally {
      setSaving(false)
    }
  }

  if (loading) return <Loader />

  return (
    <NarrowContainer>
      <PageHeader title={id ? 'Modifier le trajet' : 'Proposer un trajet'} />
      {error && <Alert tone="error">{error.message}</Alert>}
      <Card>
        <form onSubmit={onSubmit}>
          <Stack>
            <FormGrid>
              <TextField label="Départ" value={from} onChange={(e) => setFrom(e.target.value)} error={error?.fields?.from} required />
              <TextField label="Arrivée" value={to} onChange={(e) => setTo(e.target.value)} error={error?.fields?.to} required />
              <TextField label="Date et heure de départ" type="datetime-local" value={departure} onChange={(e) => setDeparture(e.target.value)} error={error?.fields?.departureAt} required />
              <TextField label="Places proposées (1 à 8)" type="number" min={1} max={8} value={seats} onChange={(e) => setSeats(Number(e.target.value))} error={error?.fields?.seats} required />
              <TextAreaField label="Commentaire (facultatif)" fullWidth maxLength={500} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Point de rendez-vous, bagages, musique…" />
            </FormGrid>
            <Row justify="end">
              <Button variant="ghost" onClick={() => navigate(-1)}>Annuler</Button>
              <Button variant="primary" type="submit" disabled={saving}>{saving ? 'Enregistrement…' : 'Publier'}</Button>
            </Row>
          </Stack>
        </form>
      </Card>
    </NarrowContainer>
  )
}

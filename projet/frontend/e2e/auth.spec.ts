import { expect, test, type Page, type Route } from '@playwright/test'

// Backend simulé : le vrai client HTTP (jetons, rafraîchissement) est exercé, pas le bouchon.

const user = {
  id: 'u-1', email: 'alice@example.com', displayName: 'Alice Martin', role: 'USER', enabled: true,
  createdAt: '2026-09-01T08:00:00Z', updatedAt: '2026-09-01T08:00:00Z',
}
const tripsPage = { content: [], page: 0, size: 10, totalElements: 0, totalPages: 0 }
const tokens = (n: number) => ({ accessToken: `access-${n}`, refreshToken: `refresh-${n}`, expiresIn: 900, user })

interface Backend {
  refreshCalls: number
  /** Jetons d'accès acceptés par les routes protégées. */
  validAccess: Set<string>
  refreshSucceeds: boolean
}

async function mockBackend(page: Page): Promise<Backend> {
  const backend: Backend = { refreshCalls: 0, validAccess: new Set(['access-1']), refreshSucceeds: true }
  const json = (route: Route, status: number, body: unknown) => route.fulfill({ status, json: body })
  const error = (route: Route, status: number, code: string) =>
    json(route, status, { timestamp: new Date().toISOString(), status, code, message: code, path: '' })

  await page.route('**/api/auth/login', (route) => json(route, 200, tokens(1)))
  await page.route('**/api/auth/refresh', (route) => {
    backend.refreshCalls += 1
    if (!backend.refreshSucceeds) return error(route, 401, 'INVALID_TOKEN')
    backend.validAccess.add('access-2')
    return json(route, 200, tokens(2))
  })
  await page.route('**/api/carpool/trips?**', (route) => {
    const auth = route.request().headers().authorization
    return backend.validAccess.has(auth?.replace('Bearer ', '') ?? '') ? json(route, 200, tripsPage) : error(route, 401, 'UNAUTHORIZED')
  })
  return backend
}

/** Se connecte et attend la fin du premier chargement, pour ne pas fausser les compteurs d'appels. */
async function login(page: Page) {
  await page.goto('/login')
  await page.getByLabel('Email').fill('alice@example.com')
  await page.getByLabel('Mot de passe').fill('secret-password')
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByText('Aucun trajet à venir ne correspond')).toBeVisible()
}

test('un jeton d’accès expiré est renouvelé de façon transparente', async ({ page }) => {
  const backend = await mockBackend(page)
  await login(page)

  // Le jeton d'accès expire côté serveur : la prochaine requête reçoit un 401.
  backend.validAccess.delete('access-1')
  await page.getByLabel('Départ').fill('Lyon')

  await expect(page.getByText('Aucun trajet à venir ne correspond')).toBeVisible()
  expect(backend.refreshCalls).toBe(1)
  await expect(page).toHaveURL('/')
})

test('la session est restaurée après un rechargement de la page', async ({ page }) => {
  const backend = await mockBackend(page)
  await login(page)

  await page.reload()

  await expect(page.getByRole('heading', { name: 'Trouver un trajet' })).toBeVisible()
  expect(backend.refreshCalls).toBe(1)
})

test('une session dont le rafraîchissement est refusé renvoie à la connexion', async ({ page }) => {
  const backend = await mockBackend(page)
  await login(page)

  backend.validAccess.clear()
  backend.refreshSucceeds = false
  // Une seule frappe : l'expiration déconnecte et démonte la page, un `fill` réessaierait dans le vide.
  await page.getByLabel('Départ').click()
  await page.keyboard.press('L')

  await expect(page).toHaveURL('/login')
  await expect(page.getByText('Votre session a expiré')).toBeVisible()
})

test('la déconnexion oublie les jetons', async ({ page }) => {
  const backend = await mockBackend(page)
  await login(page)
  await page.getByRole('button', { name: 'Déconnexion' }).click()
  await expect(page).toHaveURL('/login')

  await page.reload()

  await expect(page).toHaveURL('/login')
  expect(backend.refreshCalls).toBe(0)
})

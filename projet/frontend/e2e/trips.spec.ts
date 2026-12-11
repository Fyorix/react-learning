import { expect, test, type Page } from '@playwright/test'

async function loginAsAlice(page: Page) {
  await page.goto('/login')
  await page.getByLabel('Email').fill('alice@example.com')
  await page.getByLabel('Mot de passe').fill('alice123')
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByRole('heading', { name: 'Trouver un trajet' })).toBeVisible()
}

/** Date locale dans N jours, au format attendu par <input type="datetime-local">. */
function inDays(days: number): string {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(9, 30, 0, 0)
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
}

test('un conducteur publie un trajet puis le retrouve dans « Mes trajets »', async ({ page }) => {
  await loginAsAlice(page)

  await page.getByRole('link', { name: 'Proposer un trajet' }).first().click()
  await page.getByLabel('Départ', { exact: true }).fill('Orléans')
  await page.getByLabel('Arrivée').fill('Tours')
  await page.getByLabel('Date et heure de départ').fill(inDays(3))
  await page.getByLabel('Places proposées (1 à 8)').fill('2')
  await page.getByRole('button', { name: 'Publier' }).click()

  await expect(page).toHaveURL(/\/trips\//)
  await expect(page.getByText('Orléans')).toBeVisible()
  await expect(page).toHaveTitle(/Orléans → Tours/)

  await page.getByRole('link', { name: 'Mes trajets' }).click()
  await expect(page.getByRole('link', { name: 'Orléans → Tours' })).toBeVisible()
})

test('affiche l’erreur de l’API quand le départ est dans le passé', async ({ page }) => {
  await loginAsAlice(page)

  await page.getByRole('link', { name: 'Proposer un trajet' }).first().click()
  await page.getByLabel('Départ', { exact: true }).fill('Orléans')
  await page.getByLabel('Arrivée').fill('Tours')
  await page.getByLabel('Date et heure de départ').fill(inDays(-2))
  await page.getByRole('button', { name: 'Publier' }).click()

  await expect(page.getByText('Le départ doit être dans le futur')).toBeVisible()
  await expect(page).toHaveURL('/new')
})

test('un conducteur annule son trajet', async ({ page }) => {
  await loginAsAlice(page)

  await page.getByRole('link', { name: 'Mes trajets' }).click()
  await page.getByRole('row', { name: /Réservations|Paris 13e/ }).getByRole('link').first().click()
  await page.getByRole('button', { name: 'Annuler le trajet' }).click()

  await expect(page.getByText('Trajet annulé.')).toBeVisible()
  await expect(page.getByText('Ce trajet a été annulé par son conducteur.')).toBeVisible()
})

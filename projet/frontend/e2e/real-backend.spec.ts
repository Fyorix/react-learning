import { expect, test } from '@playwright/test'

// Exécuté seulement avec un vrai backend : E2E_REAL_BACKEND=1 E2E_ADMIN_PASSWORD=… (voir README).
test.skip(!process.env.E2E_REAL_BACKEND, 'nécessite le backend Spring Boot')

test('connexion, liste des utilisateurs et session maintenue après expiration du jeton', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill(process.env.E2E_ADMIN_EMAIL ?? 'admin@example.com')
  await page.getByLabel('Mot de passe').fill(process.env.E2E_ADMIN_PASSWORD ?? '')
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByRole('heading', { name: 'Trouver un trajet' })).toBeVisible()

  // Laisse expirer le jeton d'accès (JWT_ACCESS_TTL=PT20S côté backend) : la requête suivante doit
  // passer par un rafraîchissement transparent.
  const refreshed = page.waitForResponse((r) => r.url().endsWith('/api/auth/refresh'), { timeout: 45_000 })
  await page.waitForTimeout(25_000)
  await page.getByRole('link', { name: 'Utilisateurs' }).click()
  expect((await refreshed).status()).toBe(200)
  await expect(page.getByRole('row', { name: /admin@example.com/ })).toBeVisible()
})

test('un administrateur crée, détecte un doublon puis supprime un utilisateur', async ({ page }) => {
  const suffix = Date.now()
  await page.goto('/login')
  await page.getByLabel('Email').fill(process.env.E2E_ADMIN_EMAIL ?? 'admin@example.com')
  await page.getByLabel('Mot de passe').fill(process.env.E2E_ADMIN_PASSWORD ?? '')
  await page.getByRole('button', { name: 'Se connecter' }).click()

  await page.getByRole('link', { name: 'Utilisateurs' }).click()
  await page.getByRole('link', { name: 'Nouvel utilisateur' }).click()
  await page.getByLabel('Nom affiché').fill(`Testeur ${suffix}`)
  await page.getByLabel('Email').fill(`testeur-${suffix}@example.com`)
  await page.getByLabel('Mot de passe initial').fill('motdepasse1')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await page.getByLabel('Rechercher').fill(String(suffix))
  const row = page.getByRole('row', { name: new RegExp(`Testeur ${suffix}`) })
  await expect(row).toBeVisible()

  // Conflit métier renvoyé par le vrai backend.
  await page.getByRole('link', { name: 'Nouvel utilisateur' }).click()
  await page.getByLabel('Nom affiché').fill('Doublon')
  await page.getByLabel('Email').fill(`testeur-${suffix}@example.com`)
  await page.getByLabel('Mot de passe initial').fill('motdepasse1')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('alert')).toBeVisible()
  await page.getByRole('link', { name: 'Utilisateurs' }).first().click()

  await page.getByLabel('Rechercher').fill(String(suffix))
  await row.getByRole('button', { name: 'Supprimer' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Supprimer' }).click()
  await expect(row).toHaveCount(0)
})

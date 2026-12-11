import { expect, test, type Page } from '@playwright/test'

async function loginAsAdmin(page: Page) {
  await page.goto('/login')
  await page.getByLabel('Email').fill('admin@example.com')
  await page.getByLabel('Mot de passe').fill('admin123')
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await page.getByRole('link', { name: 'Utilisateurs' }).click()
  await expect(page.getByRole('heading', { name: 'Utilisateurs' })).toBeVisible()
}

test('un utilisateur simple n’accède pas à la gestion des utilisateurs', async ({ page }) => {
  await page.goto('/login')
  await page.getByLabel('Email').fill('bob@example.com')
  await page.getByLabel('Mot de passe').fill('bob123')
  await page.getByRole('button', { name: 'Se connecter' }).click()
  await expect(page.getByRole('heading', { name: 'Trouver un trajet' })).toBeVisible()
  await expect(page.getByRole('link', { name: 'Utilisateurs' })).toHaveCount(0)

  await page.goto('/admin/users')
  await expect(page.getByRole('heading', { name: 'Trouver un trajet' })).toBeVisible()
})

test('un administrateur crée, modifie puis supprime un utilisateur', async ({ page }) => {
  await loginAsAdmin(page)

  await page.getByRole('link', { name: 'Nouvel utilisateur' }).click()
  await page.getByLabel('Nom affiché').fill('Diane Roux')
  await page.getByLabel('Email').fill('diane@example.com')
  await page.getByLabel('Mot de passe initial').fill('motdepasse1')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByRole('row', { name: /Diane Roux/ })).toBeVisible()

  await page.getByRole('row', { name: /Diane Roux/ }).getByRole('link', { name: 'Modifier' }).click()
  await page.getByLabel('Rôle').selectOption('ADMIN')
  await page.getByLabel('Compte actif').uncheck()
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  const row = page.getByRole('row', { name: /Diane Roux/ })
  await expect(row.getByText('Administrateur')).toBeVisible()
  await expect(row.getByText('désactivé')).toBeVisible()

  await row.getByRole('button', { name: 'Supprimer' }).click()
  const dialog = page.getByRole('dialog', { name: 'Supprimer l’utilisateur ?' })
  await expect(dialog).toBeVisible()
  await dialog.getByRole('button', { name: 'Annuler' }).click()
  await expect(page.getByRole('row', { name: /Diane Roux/ })).toBeVisible()

  await row.getByRole('button', { name: 'Supprimer' }).click()
  await page.getByRole('dialog').getByRole('button', { name: 'Supprimer' }).click()
  await expect(page.getByRole('row', { name: /Diane Roux/ })).toHaveCount(0)
})

test('affiche les erreurs de validation et de conflit renvoyées par l’API', async ({ page }) => {
  await loginAsAdmin(page)

  await page.getByRole('link', { name: 'Nouvel utilisateur' }).click()
  await page.getByLabel('Nom affiché').fill('Alice bis')
  await page.getByLabel('Email').fill('alice@example.com')
  await page.getByLabel('Mot de passe initial').fill('motdepasse1')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('Cette adresse e-mail est déjà utilisée')).toBeVisible()
})

test('le dernier administrateur actif ne peut pas être rétrogradé', async ({ page }) => {
  await loginAsAdmin(page)

  await page.getByRole('row', { name: /Admin Démo/ }).getByRole('link', { name: 'Modifier' }).click()
  await page.getByLabel('Rôle').selectOption('USER')
  await page.getByRole('button', { name: 'Enregistrer' }).click()
  await expect(page.getByText('au moins un administrateur actif')).toBeVisible()
})

test('la recherche filtre la liste', async ({ page }) => {
  await loginAsAdmin(page)

  await page.getByLabel('Rechercher').fill('chlo')
  await expect(page.getByRole('row', { name: /Chloé Petit/ })).toBeVisible()
  await expect(page.getByRole('row', { name: /Bob Durand/ })).toHaveCount(0)
})

import { defineConfig, devices } from '@playwright/test'

const MOCKS_PORT = 5105
const HTTP_PORT = 5106
const BACKEND_PORT = 5107

// Deux serveurs de développement :
// - « mocks » : bouchon en mémoire, parcours métier rapides ;
// - « http » : vrai client HTTP, dont les réponses sont simulées par page.route (même origine,
//   donc sans CORS). Sert à tester l'authentification (jetons, expiration, rafraîchissement).
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: 'html',
  use: { trace: 'on-first-retry' },
  projects: [
    {
      name: 'mocks',
      testMatch: ['booking.spec.ts', 'users.spec.ts', 'trips.spec.ts'],
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${MOCKS_PORT}` },
    },
    {
      name: 'http',
      testMatch: ['auth.spec.ts'],
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${HTTP_PORT}` },
    },
    {
      // Vrai backend Spring Boot (désactivé sans E2E_REAL_BACKEND=1, voir README).
      name: 'backend',
      testMatch: ['real-backend.spec.ts'],
      use: { ...devices['Desktop Chrome'], baseURL: `http://localhost:${BACKEND_PORT}` },
    },
  ],
  webServer: [
    {
      command: `VITE_USE_MOCKS=true npm run dev -- --port ${MOCKS_PORT}`,
      url: `http://localhost:${MOCKS_PORT}`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `VITE_USE_MOCKS=false VITE_API_URL=http://localhost:${HTTP_PORT} npm run dev -- --port ${HTTP_PORT}`,
      url: `http://localhost:${HTTP_PORT}`,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: `VITE_USE_MOCKS=false VITE_API_URL=http://localhost:8080 npm run dev -- --port ${BACKEND_PORT}`,
      url: `http://localhost:${BACKEND_PORT}`,
      reuseExistingServer: !process.env.CI,
    },
  ],
})

import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // Carpeta donde están los tests E2E (análogo a tests/ en tiendademo)
  testDir: './e2e/tests',
  testMatch: '**/*.spec.ts',

  // Reportes
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    // La app corre en el dev server de Vite
    baseURL: 'http://localhost:5173',
    // Captura screenshot solo cuando falla
    screenshot: 'only-on-failure',
    // Traza para depuración (abre con: npx playwright show-trace)
    trace: 'on-first-retry',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
  ],

  // Levanta el dev server automáticamente si no está corriendo
  webServer: {
    command: 'npm run dev',
    url: 'http://localhost:5173',
    reuseExistingServer: true,
    timeout: 30_000,
  },
});

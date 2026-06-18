import { test, expect } from '@playwright/test';
import { ListadoPage } from '../pages/ListadoPage';

/**
 * HU001 — Navegación por bandejas
 * HU002 — Listar solicitudes
 * Fuente: ChecklistQA.md §HU001 y §HU002
 */

const PAGE_RESPONSE = {
  content: [
    {
      id: 1,
      title: 'Acceso a servidor de producción',
      description: 'Necesito permisos para el servidor de producción.',
      requester: 'María Gómez',
      category: 'infraestructura',
      priority: 'alta',
      status: 'pendiente',
      creationDate: '2026-06-14T09:00:00Z',
      lastChangeDate: '2026-06-14T09:00:00Z',
    },
  ],
  totalElements: 1,
  totalPages: 1,
  number: 0,
  size: 20,
};

test.describe('HU001 — Navegación por bandejas', () => {
  let listado: ListadoPage;

  test.beforeEach(async ({ page }) => {
    listado = new ListadoPage(page);

    await page.route('**/api/v1/solicitudes**', route =>
      route.fulfill({ json: PAGE_RESPONSE }),
    );
  });

  // HU001-01
  test('El sidebar muestra las 5 bandejas de estado', async ({ page }) => {
    await listado.goto();

    // El sidebar debe listar cada estado
    await expect(page.getByRole('link', { name: /pendiente/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /en revisión|en_revision/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /aprobada/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /rechazada/i })).toBeVisible();
    await expect(page.getByRole('link', { name: /cerrada/i })).toBeVisible();
  });

  // HU001-02
  test('Seleccionar una bandeja actualiza el ?status= de la URL', async ({ page }) => {
    await listado.goto();
    await listado.navegarBandeja('aprobada');

    await expect(page).toHaveURL(/status=aprobada/);
  });
});

test.describe('HU002 — Listar solicitudes', () => {
  let listado: ListadoPage;

  test.beforeEach(async ({ page }) => {
    listado = new ListadoPage(page);

    await page.route('**/api/v1/solicitudes**', route =>
      route.fulfill({ json: PAGE_RESPONSE }),
    );
  });

  // HU002-01
  test('La tabla muestra código, título, solicitante, prioridad, estado y botón Ver', async ({ page }) => {
    await listado.goto();

    // Cabeceras
    await expect(page.getByText('Código')).toBeVisible();
    await expect(page.getByText('Título')).toBeVisible();
    await expect(page.getByText('Solicitante')).toBeVisible();

    // Datos de la fila
    await expect(page.getByText('Acceso a servidor de producción')).toBeVisible();
    await expect(page.getByText('María Gómez')).toBeVisible();
    await expect(page.getByText('Pendiente')).toBeVisible();
    await expect(page.getByRole('link', { name: 'Ver' })).toBeVisible();
  });

  // HU002-02
  test('Lista vacía muestra estado vacío', async ({ page }) => {
    await page.route('**/api/v1/solicitudes**', route =>
      route.fulfill({ json: { ...PAGE_RESPONSE, content: [], totalElements: 0 } }),
    );

    await listado.goto();

    await expect(listado.emptyMessage()).toBeVisible();
  });

  // HU002-03
  test('Con la API apagada muestra error y el botón Reintentar', async ({ page }) => {
    await page.route('**/api/v1/solicitudes**', route =>
      route.fulfill({ status: 500, json: { message: 'Error interno' } }),
    );

    await listado.goto();

    await expect(listado.errorRetry()).toBeVisible();
  });
});

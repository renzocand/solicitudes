import { test, expect } from '@playwright/test';
import { DetallePage } from '../pages/DetallePage';

/**
 * HU007 — Cambiar estado con acciones guiadas
 * HU008 — Justificación de acciones (modal)
 * Fuente: ChecklistQA.md §HU007 y §HU008
 *
 * Usa page.route() para interceptar la API y devolver un fixture,
 * análogo a cómo tiendademo usa un HTML estático sin backend.
 * Esto permite que los tests corran sin el backend levantado.
 */

const SOLICITUD_PENDIENTE = {
  id: 1,
  title: 'Acceso a servidor de producción',
  description: 'Necesito permisos para el servidor de producción.',
  requester: 'María Gómez',
  category: 'infraestructura',
  priority: 'alta',
  status: 'pendiente',
  creationDate: '2026-06-14T09:00:00Z',
  lastChangeDate: '2026-06-14T09:00:00Z',
  accionesDisponibles: [
    { destino: 'en_revision', accion: 'enviar_a_revision', requiereComentario: false },
    { destino: 'rechazada',   accion: 'rechazar',          requiereComentario: true  },
  ],
  history: [
    { id: 1, tipo: 'creacion', estadoDestino: 'pendiente', autor: 'María Gómez', fecha: '2026-06-14T09:00:00Z' },
  ],
};

test.describe('HU007 — Acciones de estado (desde Pendiente)', () => {
  let detalle: DetallePage;

  test.beforeEach(async ({ page }) => {
    detalle = new DetallePage(page);

    // Interceptamos la API para no necesitar el backend
    await page.route('**/api/v1/solicitudes/1', route =>
      route.fulfill({ json: SOLICITUD_PENDIENTE }),
    );
  });

  // HU007-01
  test('Desde "Pendiente" solo aparecen "Enviar A Revision" y "Rechazar"', async ({ page }) => {
    await detalle.goto(1);

    await expect(page.getByRole('button', { name: /enviar a revision/i })).toBeVisible();
    await expect(page.getByRole('button', { name: /rechazar/i })).toBeVisible();

    // No debe aparecer "Aprobar" ni "Cerrar"
    await expect(page.getByRole('button', { name: /aprobar/i })).not.toBeVisible();
    await expect(page.getByRole('button', { name: /cerrar/i })).not.toBeVisible();
  });

  // HU007-02
  test('Acción directa (Enviar a revisión) aplica el PATCH sin abrir modal', async ({ page }) => {
    await page.route('**/api/v1/solicitudes/1', async (route, request) => {
      if (request.method() === 'PATCH') {
        return route.fulfill({
          json: { ...SOLICITUD_PENDIENTE, status: 'en_revision', accionesDisponibles: [] },
        });
      }
      return route.fulfill({ json: SOLICITUD_PENDIENTE });
    });

    await detalle.goto(1);
    await detalle.clickAccion(/enviar a revision/i);

    // El modal NO debe aparecer
    await expect(page.getByPlaceholder(/motivo/i)).not.toBeVisible();
    // El badge de estado se actualiza
    await expect(page.getByText('En revisión')).toBeVisible({ timeout: 5000 });
  });
});

test.describe('HU008 — Justificación de acciones (modal)', () => {
  let detalle: DetallePage;

  test.beforeEach(async ({ page }) => {
    detalle = new DetallePage(page);

    await page.route('**/api/v1/solicitudes/1', route =>
      route.fulfill({ json: SOLICITUD_PENDIENTE }),
    );
  });

  // HU008-01
  test('"Rechazar" abre el modal de justificación (RN-06)', async ({ page }) => {
    await detalle.goto(1);
    await detalle.clickAccion(/rechazar/i);

    await expect(page.getByPlaceholder(/motivo/i)).toBeVisible();
    await expect(page.getByRole('button', { name: /confirmar/i })).toBeVisible();
  });

  // HU008-02
  test('Confirmar con comentario vacío muestra error y no aplica el cambio', async ({ page }) => {
    let patchLlamado = false;
    await page.route('**/api/v1/solicitudes/1', async (route, request) => {
      if (request.method() === 'PATCH') patchLlamado = true;
      return route.fulfill({ json: SOLICITUD_PENDIENTE });
    });

    await detalle.goto(1);
    await detalle.clickAccion(/rechazar/i);
    await detalle.intentarConfirmarSinComentario();

    await expect(page.getByText(/comentario es obligatorio/i)).toBeVisible();
    expect(patchLlamado).toBe(false);
  });

  // HU008-03
  test('Confirmar con comentario llama PATCH y cierra el modal', async ({ page }) => {
    await page.route('**/api/v1/solicitudes/1', async (route, request) => {
      if (request.method() === 'PATCH') {
        return route.fulfill({
          json: { ...SOLICITUD_PENDIENTE, status: 'rechazada', accionesDisponibles: [] },
        });
      }
      return route.fulfill({ json: SOLICITUD_PENDIENTE });
    });

    await detalle.goto(1);
    await detalle.clickAccion(/rechazar/i);
    await detalle.confirmarConComentario('No cumple con los requisitos mínimos.');

    // El modal se cierra y el estado se actualiza
    await expect(page.getByPlaceholder(/motivo/i)).not.toBeVisible();
    await expect(page.getByText('Rechazada')).toBeVisible({ timeout: 5000 });
  });
});

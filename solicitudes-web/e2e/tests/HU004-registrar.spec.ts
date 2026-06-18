import { test, expect } from '@playwright/test';
import { ListadoPage } from '../pages/ListadoPage';
import { FormPage } from '../pages/FormPage';
import { DetallePage } from '../pages/DetallePage';

/**
 * HU004 — Registrar solicitud
 * Fuente: ChecklistQA.md §HU004
 *
 * Patrón POM: los tests hablan solo con Page Objects,
 * no tocan selectores CSS ni la API directamente.
 */
test.describe('HU004 — Registrar solicitud', () => {
  let listado: ListadoPage;
  let form: FormPage;
  let detalle: DetallePage;

  test.beforeEach(async ({ page }) => {
    // Equivale al setUpClass del tiendademo: instanciamos los PO con el mismo page
    listado = new ListadoPage(page);
    form    = new FormPage(page);
    detalle = new DetallePage(page);

    await listado.goto();
  });

  // HU004-01
  test('Registrar con datos válidos guarda y muestra el código SOL-', async ({ page }) => {
    await listado.clickNuevaSolicitud();

    await form.llenarFormulario({
      titulo:      'Solicitud de acceso VPN',
      descripcion: 'Necesito acceso VPN para trabajar de forma segura desde casa.',
      solicitante: 'Carlos Mendoza',
      categoria:   'infraestructura',
      prioridad:   'alta',
    });

    await form.enviar();

    // El detalle muestra el código generado por el backend
    await expect(page.getByText(/SOL-/)).toBeVisible({ timeout: 5000 });
  });

  // HU004-02 (RN-01)
  test('La nueva solicitud queda en estado Pendiente (RN-01)', async ({ page }) => {
    await listado.clickNuevaSolicitud();

    await form.llenarFormulario({
      titulo:      'Cambio de equipo',
      descripcion: 'El equipo actual tiene más de 5 años de uso y falla constantemente.',
      solicitante: 'Ana Torres',
      categoria:   'compras',
      prioridad:   'media',
    });

    await form.enviar();

    await expect(page.getByText('Pendiente')).toBeVisible({ timeout: 5000 });
  });

  // HU004-03 (RN-04)
  test('Formulario vacío muestra error en cada campo obligatorio (RN-04)', async ({ page }) => {
    await listado.clickNuevaSolicitud();

    // Enviar sin llenar nada — equivale al test_checkout_form_validation del tiendademo
    await form.enviar();

    await expect(page.getByText(/título es requerido/i)).toBeVisible();
    await expect(page.getByText(/descripción es requerida/i)).toBeVisible();
    await expect(page.getByText(/solicitante es requerido/i)).toBeVisible();
    await expect(page.getByText(/selecciona una categoría válida/i)).toBeVisible();
    await expect(page.getByText(/selecciona una prioridad válida/i)).toBeVisible();
  });

  // HU004-04
  test('Descripción demasiado corta es rechazada', async ({ page }) => {
    await listado.clickNuevaSolicitud();

    await form.llenarTitulo('Solicitud válida');
    await form.llenarDescripcion('corta');    // < 10 caracteres
    await form.enviar();

    await expect(page.getByText(/al menos 10 caracteres/i)).toBeVisible();
  });

  // HU004-05 (RN-05)
  test('El campo Estado no es editable en el formulario (RN-05)', async ({ page }) => {
    await listado.clickNuevaSolicitud();

    const deshabilitado = await form.estadoEstaDeshabilitado();
    expect(deshabilitado).toBe(true);
  });
});

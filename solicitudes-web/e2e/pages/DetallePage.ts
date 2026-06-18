import type { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * DetallePage — Page Object de la pantalla de detalle de una solicitud.
 * Equivale a cart_page.py del tiendademo.
 *
 * Expone acciones como cambiar estado, abrir el modal de justificación
 * y consultar el historial — sin selectores en los tests.
 */
export class DetallePage extends BasePage {
  // ── Localizadores ──────────────────────────────────────────────────────────

  readonly titulo        = () => this.page.locator('h1');
  readonly badgeEstado   = () => this.page.locator('[class*="badge"], span[class*="bg-"]').first();
  readonly codigo        = () => this.page.locator('p.text-xs.text-gray-400').first();
  readonly btnVolver     = () => this.page.getByRole('link', { name: /volver/i });
  readonly btnEditar     = () => this.page.getByRole('link', { name: /editar/i });
  readonly btnCerrar     = () => this.page.getByRole('button', { name: /cerrar solicitud/i });
  readonly errorRetry    = () => this.page.getByRole('button', { name: /reintentar/i });

  // Modal de justificación
  readonly modalTextarea    = () => this.page.getByPlaceholder(/motivo/i);
  readonly modalBtnConfirmar = () => this.page.getByRole('button', { name: /confirmar/i });
  readonly modalBtnCancelar  = () => this.page.getByRole('button', { name: /cancelar/i });
  readonly modalError        = () => this.page.getByText(/comentario es obligatorio/i);

  // Historial
  readonly historialEntradas = () => this.page.locator('ol li');

  constructor(page: Page) {
    super(page);
  }

  // ── Acciones ───────────────────────────────────────────────────────────────

  async goto(id: number) {
    await this.navigate(`/solicitudes/${id}`);
  }

  /** Hace clic en la acción de estado por su nombre (ej. "Rechazar", "Enviar A Revision"). */
  async clickAccion(nombre: RegExp | string) {
    await this.page.getByRole('button', { name: nombre }).click();
  }

  async clickEditar() {
    await this.btnEditar().click();
  }

  async clickVolver() {
    await this.btnVolver().click();
  }

  /** Confirmar acción con justificación en el modal. */
  async confirmarConComentario(comentario: string) {
    await this.modalTextarea().fill(comentario);
    await this.modalBtnConfirmar().click();
  }

  /** Intentar confirmar sin escribir comentario (espera que quede bloqueado). */
  async intentarConfirmarSinComentario() {
    await this.modalBtnConfirmar().click();
  }

  // ── Consultas (getters) ────────────────────────────────────────────────────

  async getTitulo(): Promise<string> {
    return (await this.titulo().textContent()) ?? '';
  }

  async getCodigo(): Promise<string> {
    return (await this.codigo().textContent()) ?? '';
  }

  async getEstado(): Promise<string> {
    return (await this.page.locator('[class*="badge"], span[class*="rounded-full"]').first().textContent()) ?? '';
  }

  async tieneBotonEditar(): Promise<boolean> {
    return this.btnEditar().isVisible();
  }

  async getConteoHistorial(): Promise<number> {
    return this.historialEntradas().count();
  }

  async modalEstaVisible(): Promise<boolean> {
    return this.modalTextarea().isVisible();
  }
}

import type { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * ListadoPage — Page Object de la bandeja de solicitudes.
 *
 * Guarda TODOS los localizadores de esta pantalla como propiedades,
 * y expone métodos que representan acciones del usuario — sin selectores
 * en los tests.
 */
export class ListadoPage extends BasePage {
  // ── Localizadores ──────────────────────────────────────────────────────────
  // (análogo a CART_COUNT = (By.ID, "contador-carrito") en tiendademo)

  readonly searchInput    = () => this.page.getByPlaceholder(/buscar/i);
  readonly prioritySelect = () => this.page.locator('select').first();
  readonly categorySelect = () => this.page.locator('select').nth(1);
  readonly tableRows      = () => this.page.locator('tbody tr');
  readonly emptyMessage   = () => this.page.getByText(/no hay solicitudes/i);
  readonly errorRetry     = () => this.page.getByRole('button', { name: /reintentar/i });
  readonly btnNueva       = () => this.page.getByRole('link', { name: /nueva solicitud/i });
  readonly spinner        = () => this.page.getByTestId('spinner');

  constructor(page: Page) {
    super(page);
  }

  // ── Acciones ───────────────────────────────────────────────────────────────

  async goto() {
    await this.navigate('/solicitudes');
  }

  async buscar(query: string) {
    await this.searchInput().fill(query);
  }

  async filtrarPorPrioridad(valor: string) {
    await this.prioritySelect().selectOption(valor);
  }

  async filtrarPorCategoria(valor: string) {
    await this.categorySelect().selectOption(valor);
  }

  async clickNuevaSolicitud() {
    await this.btnNueva().click();
  }

  /** Hace clic en "Ver" de la fila cuyo título coincide. */
  async verSolicitud(titulo: string) {
    const fila = this.page.locator('tbody tr').filter({ hasText: titulo });
    await fila.getByRole('link', { name: 'Ver' }).click();
  }

  // ── Consultas (getters) ────────────────────────────────────────────────────

  async getContadorBandeja(status: string): Promise<string> {
    const link = this.page.getByRole('link', { name: new RegExp(status, 'i') });
    return link.locator('.badge, span').first().textContent() ?? '';
  }

  async getCantidadFilas(): Promise<number> {
    return this.tableRows().count();
  }

  async getTitulosFila(): Promise<string[]> {
    return this.page.locator('tbody tr td:nth-child(2)').allTextContents();
  }

  /** Navega a la bandeja haciendo clic en el link del sidebar. */
  async navegarBandeja(status: string) {
    await this.page.getByRole('link', { name: new RegExp(status, 'i') }).click();
  }
}

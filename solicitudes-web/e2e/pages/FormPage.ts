import type { Page } from '@playwright/test';
import { BasePage } from './BasePage';

/**
 * FormPage — Page Object del formulario de crear/editar solicitud.
 * Equivale a checkout_page.py del tiendademo.
 *
 * Expone un método por campo + uno de envío, para que el test
 * nunca tenga que conocer IDs o selectores CSS.
 */
export class FormPage extends BasePage {
  // ── Localizadores ──────────────────────────────────────────────────────────

  readonly inputTitulo       = () => this.page.getByLabel(/título/i);
  readonly inputDescripcion  = () => this.page.getByLabel(/descripción/i);
  readonly inputSolicitante  = () => this.page.getByLabel(/solicitante/i);
  readonly selectCategoria   = () => this.page.getByLabel(/categoría/i);
  readonly selectPrioridad   = () => this.page.getByLabel(/prioridad/i);
  readonly inputEstado       = () => this.page.getByLabel(/estado/i);
  readonly btnGuardar        = () => this.page.getByRole('button', { name: /guardar|actualizar/i });
  readonly btnCancelar       = () => this.page.getByRole('button', { name: /cancelar/i });

  constructor(page: Page) {
    super(page);
  }

  // ── Acciones ───────────────────────────────────────────────────────────────

  async llenarTitulo(valor: string) {
    await this.inputTitulo().fill(valor);
  }

  async llenarDescripcion(valor: string) {
    await this.inputDescripcion().fill(valor);
  }

  async llenarSolicitante(valor: string) {
    await this.inputSolicitante().fill(valor);
  }

  async seleccionarCategoria(valor: string) {
    await this.selectCategoria().selectOption(valor);
  }

  async seleccionarPrioridad(valor: string) {
    await this.selectPrioridad().selectOption(valor);
  }

  /** Rellena todos los campos obligatorios de una vez (como fill_shipping_info en tiendademo). */
  async llenarFormulario(datos: {
    titulo:       string;
    descripcion:  string;
    solicitante:  string;
    categoria:    string;
    prioridad:    string;
  }) {
    await this.llenarTitulo(datos.titulo);
    await this.llenarDescripcion(datos.descripcion);
    await this.llenarSolicitante(datos.solicitante);
    await this.seleccionarCategoria(datos.categoria);
    await this.seleccionarPrioridad(datos.prioridad);
  }

  async enviar() {
    await this.btnGuardar().click();
  }

  async cancelar() {
    await this.btnCancelar().click();
  }

  // ── Consultas (getters) ────────────────────────────────────────────────────

  async getErrorCampo(campo: RegExp): Promise<string> {
    return (await this.page.getByText(campo).textContent()) ?? '';
  }

  async estadoEstaDeshabilitado(): Promise<boolean> {
    return this.inputEstado().isDisabled();
  }
}

import type { Page } from '@playwright/test';

/**
 * BasePage — clase padre de todos los Page Objects.
 * Equivale a base_page.py del tiendademo.
 *
 * Centraliza la referencia a `page` (análogo al `driver` de Selenium)
 * y provee helpers de navegación.
 *
 * En Playwright NO necesitamos `WebDriverWait` ni `explicit_wait`
 * porque todas las acciones (click, fill, etc.) tienen auto-espera integrada.
 */
export class BasePage {
  protected readonly page: Page;

  constructor(page: Page) {
    this.page = page;
  }

  async navigate(path: string) {
    await this.page.goto(path);
  }
}

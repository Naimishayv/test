import { expect, type Page } from '@playwright/test';
import { selectors } from './locators';

export class LoginPage {
  constructor(private readonly page: Page) {}

  async login(email: string, password: string): Promise<void> {
    await this.page.goto('/auth/login');
    await this.page.locator(selectors.login.email).fill(email);
    await this.page.locator(selectors.login.password).fill(password);
    await this.page.locator(selectors.login.submit).click();
    await expect(this.page).toHaveURL(/\/account$/);
  }
}

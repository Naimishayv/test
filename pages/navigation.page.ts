import { expect, type Locator, type Page } from '@playwright/test';
import { selectors } from './locators';

export class NavigationPage {
  readonly mainMenu: Locator;
  readonly menuItems: Locator;
  readonly homeLink: Locator;
  readonly categoriesButton: Locator;
  readonly contactLink: Locator;
  readonly accountMenuButton: Locator;
  readonly categoryDropdown: Locator;

  constructor(private readonly page: Page) {
    this.mainMenu = page.locator(selectors.navigation.mainMenu);
    this.menuItems = this.mainMenu.locator(selectors.navigation.menuItems);
    this.homeLink = this.mainMenu.locator(selectors.navigation.home);
    this.categoriesButton = this.mainMenu.locator(selectors.navigation.categories);
    this.contactLink = this.mainMenu.locator(selectors.navigation.contact);
    this.accountMenuButton = this.mainMenu.locator(selectors.navigation.accountMenu);
    this.categoryDropdown = this.mainMenu.locator(selectors.navigation.categoryDropdown);
  }

  async goHome(): Promise<void> {
    await this.homeLink.click();
    await expect(this.page).toHaveURL('/');
  }

  async openCategories(): Promise<void> {
    await this.categoriesButton.click();
    await expect(this.categoriesButton).toHaveAttribute('aria-expanded', 'true');
    await expect(this.categoryDropdown).toBeVisible();
  }

  categoryLink(testId: string): Locator {
    return this.categoryDropdown.locator(selectors.navigation.categoryLink(testId));
  }

  async goToCategory(testId: string): Promise<void> {
    await this.openCategories();
    await this.categoryLink(testId).click();
  }
}

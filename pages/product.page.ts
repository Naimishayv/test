import { type Locator, type Page } from '@playwright/test';
import { selectors } from './locators';

export class ProductPage {
  readonly name: Locator;
  readonly unitPrice: Locator;
  readonly addToCart: Locator;
  readonly addToFavorites: Locator;
  readonly addToCompare: Locator;
  readonly cartQuantity: Locator;
  readonly cartAddedAlert: Locator;
  readonly relatedProductsHeading: Locator;
  readonly relatedProductCards: Locator;
  readonly relatedProductNames: Locator;

  constructor(private readonly page: Page) {
    this.name = page.locator(selectors.product.name);
    this.unitPrice = page.locator(selectors.product.unitPrice);
    this.addToCart = page.locator(selectors.product.addToCart);
    this.addToFavorites = page.locator(selectors.product.addToFavorites);
    this.addToCompare = page.locator(selectors.product.addToCompare);
    this.cartQuantity = page.locator(selectors.product.cartQuantity);
    this.cartAddedAlert = page.locator(selectors.product.cartAddedAlert);
    this.relatedProductsHeading = page.getByRole('heading', {
      name: selectors.product.relatedProductsHeading,
    });
    this.relatedProductCards = this.relatedProductsHeading
      .locator(selectors.product.relatedProductsContainer)
      .locator(selectors.product.relatedProductCards);
    this.relatedProductNames = this.relatedProductCards.locator(selectors.product.relatedProductName);
  }

  async addCurrentProductToCart(): Promise<void> {
    await this.addToCart.click();
  }

  relatedProductCardByName(name: string): Locator {
    return this.relatedProductCards.filter({
      has: this.page.getByRole('heading', { name, exact: true }),
    });
  }
}

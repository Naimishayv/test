import { type Locator, type Page } from '@playwright/test';
import { selectors } from './locators';

export type ProductSortValues = {
  name: string;
  price: number;
  rating: string;
};

export class CatalogPage {
  readonly productCards: Locator;
  readonly sortSelect: Locator;

  constructor(private readonly page: Page) {
    this.productCards = page.locator(selectors.catalog.productCards);
    this.sortSelect = page.locator(selectors.catalog.sort);
  }

  productCardByName(name: string): Locator {
    return this.productCards.filter({
      has: this.page.getByRole('heading', { name, exact: true }),
    });
  }

  async productSortValues(): Promise<ProductSortValues[]> {
    return this.productCards.evaluateAll((cards, cardSelectors) => cards.map(card => ({
      name: card.querySelector(cardSelectors.productName)?.textContent?.trim() ?? '',
      price: Number((card.querySelector(cardSelectors.productPrice)?.textContent ?? '').replace(/[^0-9.]/g, '')),
      rating: card.querySelector(cardSelectors.ratingValue)?.textContent?.trim() ?? '',
    })), {
      productName: selectors.catalog.productName,
      productPrice: selectors.catalog.productPrice,
      ratingValue: selectors.catalog.ratingValue,
    });
  }

  productCardPrice(productCard: Locator): Locator {
    return productCard.locator(selectors.catalog.productPrice);
  }

  productNames(): Locator {
    return this.productCards.locator(selectors.catalog.productCardName);
  }

  categoryFilter(name: string): Locator {
    return this.page.getByRole('checkbox', { name, exact: true });
  }

  categoryFilterByTestId(testId: string): Locator {
    return this.page.locator(selectors.catalog.categoryFilterId(testId));
  }

  get noProductsMessage(): Locator {
    return this.page.getByText(selectors.catalog.noProductsMessage);
  }

  async selectSearchTerm(searchTerm: string): Promise<void> {
    await this.page.locator(selectors.catalog.searchQuery).fill(searchTerm);
    await this.page.locator(selectors.catalog.searchSubmit).click();
  }

  async selectedCategoryFilterTestIds(): Promise<string[]> {
    return this.page.locator(selectors.catalog.selectedCategoryFilters).evaluateAll(inputs =>
      inputs
        .map(input => input.getAttribute('data-test'))
        .filter((testId): testId is string => testId !== null),
    );
  }

  otherCategoryFilters(otherCheckbox: Locator): Locator {
    return otherCheckbox.locator(selectors.catalog.otherCategorySubfilters)
      .locator(selectors.catalog.categoryFilters);
  }

  async availableSortOptionCount(): Promise<number> {
    return this.sortSelect.locator(selectors.catalog.sortOptions).count();
  }
}

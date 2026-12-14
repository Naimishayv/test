import { expect, test } from '@playwright/test';
import { ShopPage } from '../pages/shop.page';

const baseUrl = process.env.BASE_URL ?? 'https://practicesoftwaretesting.com';
const email = process.env.TEST_USER_EMAIL ?? 'customer@practicesoftwaretesting.com';
const password = process.env.TEST_USER_PASSWORD ?? 'welcome01';

test.describe('Practice Software Testing shop', () => {
  let shop: ShopPage;

  test.beforeEach(async ({ page }) => {
    shop = new ShopPage(page);
    await shop.login.login(email, password);
    await page.goto(baseUrl);
  });

  test('global navigation displays the main menu', async ({ page }) => {
    await expect(shop.navigation.menuItems).toHaveCount(4);
    await expect(shop.navigation.homeLink).toBeVisible();
    await expect(shop.navigation.categoriesButton).toBeVisible();
    await expect(shop.navigation.contactLink).toBeVisible();
    await expect(shop.navigation.accountMenuButton).toContainText('Doe');

    await shop.navigation.openCategories();
    await expect(shop.navigation.categoryLink('nav-hand-tools')).toBeVisible();
  });

  test('category dropdown links navigate to their pages', async ({ page }) => {
    const destinations = [
      { testId: 'nav-hand-tools', path: '/category/hand-tools' },
      { testId: 'nav-power-tools', path: '/category/power-tools' },
      { testId: 'nav-other', path: '/category/other' },
      { testId: 'nav-special-tools', path: '/category/special-tools' },
      { testId: 'nav-rentals', path: '/rentals' },
    ];

    for (const { testId, path } of destinations) {
      await shop.navigation.goToCategory(testId);
      await expect(page).toHaveURL(url => url.pathname === path);

      if (path === '/rentals') {
        await expect(page.getByRole('heading', { name: 'Rentals' })).toBeVisible();
      } else {
        const firstProduct = shop.catalog.productCards.first();
        await expect.poll(
          async () => await firstProduct.isVisible() || await shop.catalog.noProductsMessage.isVisible(),
          { timeout: 15000 },
        ).toBe(true);
      }

      await page.goto(baseUrl);
    }
  });

  test('product detail page matches the catalog and supports adding to cart', async ({ page }) => {
    const productName = 'Slip Joint Pliers';
    const productCard = shop.catalog.productCardByName(productName);
    await expect(productCard).toBeVisible();

    const thumbnailPrice = await shop.catalog.productCardPrice(productCard).innerText();
    await productCard.click();

    await expect(page).toHaveURL(/\/product\/[^/]+$/);
    await expect(shop.product.name).toHaveText(productName);
    await expect(shop.product.unitPrice).toHaveText(thumbnailPrice.replace('$', ''));
    await expect(shop.product.addToCart).toBeEnabled();
    await expect(shop.product.addToFavorites).toBeEnabled();
    await expect(shop.product.addToCompare).toBeEnabled();

    const currentCartCount = (await shop.product.cartQuantity.count()) > 0
      ? Number(await shop.product.cartQuantity.innerText())
      : 0;
    expect(Number.isInteger(currentCartCount)).toBe(true);

    await shop.product.addCurrentProductToCart();
    await expect(shop.product.cartAddedAlert).toHaveText('Product added to shopping cart.');
    await expect(shop.product.cartQuantity).toHaveText(String(currentCartCount + 1));
  });

  test('related products are shown on the product detail page', async () => {
    await shop.catalog.productCardByName('Slip Joint Pliers').click();
    await expect(shop.product.name).toHaveText('Slip Joint Pliers');
    await expect(shop.product.relatedProductsHeading).toBeVisible();
    await expect(shop.product.relatedProductCardByName('Combination Pliers')).toBeVisible();
    await expect(shop.product.relatedProductCardByName('Pliers')).toBeVisible();
  });

  test('category filters retain all selected checkboxes', async ({ page }) => {
    await shop.navigation.goHome();
    await expect(shop.catalog.productCards.first()).toBeVisible();
    const initialProductCount = await shop.catalog.productCards.count();

    const screwdriver = shop.catalog.categoryFilter('Screwdriver');
    await screwdriver.check();
    await expect(screwdriver).toBeChecked();
    await expect.poll(() => shop.catalog.productCards.count(), { timeout: 15000 })
      .not.toBe(initialProductCount);
    const screwdriverProductCount = await shop.catalog.productCards.count();
    expect(screwdriverProductCount).toBeGreaterThan(0);

    const sander = shop.catalog.categoryFilter('Sander');
    await sander.check();
    await expect(sander).toBeChecked();
    await expect.poll(() => shop.catalog.productCards.count(), { timeout: 15000 })
      .toBeGreaterThan(screwdriverProductCount);

    const toolBelts = shop.catalog.categoryFilter('Tool Belts');
    const other = shop.catalog.categoryFilter('Other');
    await toolBelts.check();

    const previouslySelectedIds = await shop.catalog.selectedCategoryFilterTestIds();
    await other.check();

    for (const testId of previouslySelectedIds) {
      await expect(shop.catalog.categoryFilterByTestId(testId)).toBeChecked();
    }
    await expect(other).toBeChecked();

    const otherFilters = shop.catalog.otherCategoryFilters(other);
    const otherFilterCount = await otherFilters.count();
    expect(otherFilterCount).toBeGreaterThan(0);
    for (let index = 0; index < otherFilterCount; index++) {
      await expect(otherFilters.nth(index)).toBeChecked();
    }
  });

  test('search results match the search term', async ({ page }) => {
    const searchTerm = 'Pliers';
    await shop.catalog.selectSearchTerm(searchTerm);

    await expect.poll(async () => {
      const names = await shop.catalog.productNames().allInnerTexts();
      return names.length > 0 && names.every(name => name.toLowerCase().includes(searchTerm.toLowerCase()));
    }, { timeout: 15000 }).toBe(true);
  });

  test('all six sort options return products in the selected order', async () => {
    const sortOptions = [
      { value: 'name,asc', key: 'name', direction: 1 },
      { value: 'name,desc', key: 'name', direction: -1 },
      { value: 'price,desc', key: 'price', direction: -1 },
      { value: 'price,asc', key: 'price', direction: 1 },
      { value: 'co2_rating,asc', key: 'rating', direction: 1 },
      { value: 'co2_rating,desc', key: 'rating', direction: -1 },
    ] as const;

    await expect.poll(() => shop.catalog.availableSortOptionCount()).toBe(6);

    for (const { value, key, direction } of sortOptions) {
      await shop.catalog.sortSelect.selectOption(value);
      await expect(shop.catalog.sortSelect).toHaveValue(value);

      await expect.poll(async () => {
        const products = await shop.catalog.productSortValues();
        return products.length > 0 && products.every((product, index) => {
          if (index === 0) return true;

          const previous = products[index - 1];
          const comparison = key === 'name'
            ? previous.name.localeCompare(product.name, undefined, { sensitivity: 'base' })
            : key === 'price'
              ? previous.price - product.price
              : previous.rating.localeCompare(product.rating);

          return comparison * direction <= 0;
        });
      }, { timeout: 15000 }).toBe(true);
    }
  });
});

import { type Page } from '@playwright/test';
import { CatalogPage } from './catalog.page';
import { LoginPage } from './login.page';
import { NavigationPage } from './navigation.page';
import { ProductPage } from './product.page';

export class ShopPage {
  readonly login: LoginPage;
  readonly navigation: NavigationPage;
  readonly catalog: CatalogPage;
  readonly product: ProductPage;

  constructor(page: Page) {
    this.login = new LoginPage(page);
    this.navigation = new NavigationPage(page);
    this.catalog = new CatalogPage(page);
    this.product = new ProductPage(page);
  }
}

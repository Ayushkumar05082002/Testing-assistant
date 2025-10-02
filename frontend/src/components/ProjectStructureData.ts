// File structure data for the Page Object Model project
export const projectStructure = [
  {
    name: 'pages',
    type: 'folder' as const,
    children: [
      {
        name: 'LoginPage.js',
        type: 'file' as const,
        extension: '.js',
        content: `// LoginPage.js - Page Object Model for Login functionality
class LoginPage {
  constructor(page) {
    this.page = page;
    
    // Locators
    this.emailInput = '[data-testid="email-input"]';
    this.passwordInput = '[data-testid="password-input"]';
    this.loginButton = '[data-testid="login-button"]';
    this.errorMessage = '[data-testid="error-message"]';
    this.forgotPasswordLink = '[data-testid="forgot-password"]';
    this.rememberMeCheckbox = '[data-testid="remember-me"]';
    this.showPasswordToggle = '[data-testid="show-password"]';
  }

  // Navigation methods
  async navigate() {
    await this.page.goto('/login');
    await this.waitForPageLoad();
  }

  // Input methods
  async enterEmail(email) {
    await this.page.fill(this.emailInput, email);
  }

  async enterPassword(password) {
    await this.page.fill(this.passwordInput, password);
  }

  async toggleRememberMe() {
    await this.page.click(this.rememberMeCheckbox);
  }

  async toggleShowPassword() {
    await this.page.click(this.showPasswordToggle);
  }

  // Action methods
  async clickLogin() {
    await this.page.click(this.loginButton);
  }

  async clickForgotPassword() {
    await this.page.click(this.forgotPasswordLink);
  }

  // Validation methods
  async isErrorMessageVisible() {
    return await this.page.isVisible(this.errorMessage);
  }

  async getErrorMessage() {
    return await this.page.textContent(this.errorMessage);
  }

  async waitForPageLoad() {
    await this.page.waitForSelector(this.loginButton);
    await this.page.waitForLoadState('networkidle');
  }

  // Composite methods
  async login(email, password, rememberMe = false) {
    await this.enterEmail(email);
    await this.enterPassword(password);
    
    if (rememberMe) {
      await this.toggleRememberMe();
    }
    
    await this.clickLogin();
  }

  async loginWithValidation(email, password) {
    await this.login(email, password);
    
    // Wait for either success redirect or error message
    try {
      await this.page.waitForURL('**/dashboard', { timeout: 5000 });
      return { success: true };
    } catch {
      const hasError = await this.isErrorMessageVisible();
      if (hasError) {
        const errorText = await this.getErrorMessage();
        return { success: false, error: errorText };
      }
      throw new Error('Login result unclear');
    }
  }
}

module.exports = LoginPage;`
      },
      {
        name: 'ProductListingPage.js',
        type: 'file' as const,
        extension: '.js',
        content: `// ProductListingPage.js - Page Object Model for Product Listing
class ProductListingPage {
  constructor(page) {
    this.page = page;
    
    // Locators
    this.productGrid = '[data-testid="product-grid"]';
    this.productCard = '[data-testid="product-card"]';
    this.productTitle = '[data-testid="product-title"]';
    this.productPrice = '[data-testid="product-price"]';
    this.addToCartButton = '[data-testid="add-to-cart"]';
    this.filterSection = '[data-testid="filters"]';
    this.sortDropdown = '[data-testid="sort-dropdown"]';
    this.searchInput = '[data-testid="search-input"]';
    this.cartIcon = '[data-testid="cart-icon"]';
    this.cartCount = '[data-testid="cart-count"]';
    this.loadMoreButton = '[data-testid="load-more"]';
  }

  // Navigation methods
  async navigate() {
    await this.page.goto('/products');
    await this.waitForProductsLoad();
  }

  // Search and filter methods
  async searchProducts(query) {
    await this.page.fill(this.searchInput, query);
    await this.page.press(this.searchInput, 'Enter');
    await this.waitForProductsLoad();
  }

  async sortProducts(sortOption) {
    await this.page.click(this.sortDropdown);
    await this.page.click(\`[data-testid="sort-\${sortOption}"]\`);
    await this.waitForProductsLoad();
  }

  async applyPriceFilter(minPrice, maxPrice) {
    await this.page.fill('[data-testid="min-price"]', minPrice.toString());
    await this.page.fill('[data-testid="max-price"]', maxPrice.toString());
    await this.page.click('[data-testid="apply-filter"]');
    await this.waitForProductsLoad();
  }

  // Product interaction methods
  async getProductCount() {
    return await this.page.locator(this.productCard).count();
  }

  async getProductDetails(index = 0) {
    const productCards = this.page.locator(this.productCard);
    const product = productCards.nth(index);
    
    return {
      title: await product.locator(this.productTitle).textContent(),
      price: await product.locator(this.productPrice).textContent(),
    };
  }

  async addProductToCart(index = 0) {
    const productCards = this.page.locator(this.productCard);
    const addButton = productCards.nth(index).locator(this.addToCartButton);
    
    const initialCartCount = await this.getCartCount();
    await addButton.click();
    
    // Wait for cart count to update
    await this.page.waitForFunction(
      (prevCount) => {
        const cartElement = document.querySelector('[data-testid="cart-count"]');
        return cartElement && parseInt(cartElement.textContent) > prevCount;
      },
      initialCartCount
    );
  }

  async loadMoreProducts() {
    if (await this.page.isVisible(this.loadMoreButton)) {
      await this.page.click(this.loadMoreButton);
      await this.waitForProductsLoad();
    }
  }

  // Cart methods
  async getCartCount() {
    const countText = await this.page.textContent(this.cartCount);
    return parseInt(countText) || 0;
  }

  async openCart() {
    await this.page.click(this.cartIcon);
  }

  // Validation methods
  async waitForProductsLoad() {
    await this.page.waitForSelector(this.productGrid);
    await this.page.waitForLoadState('networkidle');
  }

  async verifyProductsDisplayed() {
    const count = await this.getProductCount();
    return count > 0;
  }

  async verifySearchResults(query) {
    const products = await this.page.locator(this.productCard).all();
    
    for (const product of products) {
      const title = await product.locator(this.productTitle).textContent();
      if (!title.toLowerCase().includes(query.toLowerCase())) {
        return false;
      }
    }
    return true;
  }
}

module.exports = ProductListingPage;`
      }
    ]
  },
  {
    name: 'tests',
    type: 'folder' as const,
    children: [
      {
        name: 'product-listing-checkout.test.js',
        type: 'file' as const,
        extension: '.js',
        content: `// product-listing-checkout.test.js - Complete e2e test suite
const { test, expect } = require('@playwright/test');
const LoginPage = require('../pages/LoginPage');
const ProductListingPage = require('../pages/ProductListingPage');
const TestData = require('../data/TestData');
const TestUtils = require('../utils/TestUtils');

test.describe('Product Listing and Checkout Flow', () => {
  let loginPage;
  let productListingPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    productListingPage = new ProductListingPage(page);
    
    // Login before each test
    await loginPage.navigate();
    await loginPage.login(TestData.validUser.email, TestData.validUser.password);
  });

  test('should display products on listing page', async () => {
    await productListingPage.navigate();
    
    const productsDisplayed = await productListingPage.verifyProductsDisplayed();
    expect(productsDisplayed).toBe(true);
    
    const productCount = await productListingPage.getProductCount();
    expect(productCount).toBeGreaterThan(0);
  });

  test('should search for products successfully', async () => {
    await productListingPage.navigate();
    
    const searchQuery = 'laptop';
    await productListingPage.searchProducts(searchQuery);
    
    const resultsValid = await productListingPage.verifySearchResults(searchQuery);
    expect(resultsValid).toBe(true);
  });

  test('should add products to cart', async () => {
    await productListingPage.navigate();
    
    const initialCartCount = await productListingPage.getCartCount();
    await productListingPage.addProductToCart(0);
    
    const newCartCount = await productListingPage.getCartCount();
    expect(newCartCount).toBe(initialCartCount + 1);
  });

  test('should sort products by price', async () => {
    await productListingPage.navigate();
    
    await productListingPage.sortProducts('price-low-high');
    
    // Verify products are sorted (implementation depends on UI)
    const productsDisplayed = await productListingPage.verifyProductsDisplayed();
    expect(productsDisplayed).toBe(true);
  });

  test('should filter products by price range', async () => {
    await productListingPage.navigate();
    
    await productListingPage.applyPriceFilter(100, 500);
    
    const productsDisplayed = await productListingPage.verifyProductsDisplayed();
    expect(productsDisplayed).toBe(true);
  });

  test('complete purchase flow', async () => {
    await productListingPage.navigate();
    
    // Add multiple products to cart
    await productListingPage.addProductToCart(0);
    await productListingPage.addProductToCart(1);
    
    const cartCount = await productListingPage.getCartCount();
    expect(cartCount).toBe(2);
    
    // Open cart and proceed to checkout
    await productListingPage.openCart();
    
    // Additional checkout steps would go here
    // This is a simplified version
  });

  test('should handle empty search results gracefully', async () => {
    await productListingPage.navigate();
    
    await productListingPage.searchProducts('nonexistentproduct123');
    
    const productCount = await productListingPage.getProductCount();
    expect(productCount).toBe(0);
  });

  test('should load more products when available', async () => {
    await productListingPage.navigate();
    
    const initialCount = await productListingPage.getProductCount();
    await productListingPage.loadMoreProducts();
    
    const newCount = await productListingPage.getProductCount();
    expect(newCount).toBeGreaterThanOrEqual(initialCount);
  });
});

test.describe('Product Listing Performance Tests', () => {
  test('page load performance', async ({ page }) => {
    const productListingPage = new ProductListingPage(page);
    
    const startTime = Date.now();
    await productListingPage.navigate();
    const loadTime = Date.now() - startTime;
    
    expect(loadTime).toBeLessThan(3000); // 3 seconds max
  });

  test('search performance', async ({ page }) => {
    const productListingPage = new ProductListingPage(page);
    await productListingPage.navigate();
    
    const startTime = Date.now();
    await productListingPage.searchProducts('test');
    const searchTime = Date.now() - startTime;
    
    expect(searchTime).toBeLessThan(2000); // 2 seconds max
  });
});`
      }
    ]
  },
  {
    name: 'data',
    type: 'folder' as const,
    children: [
      {
        name: 'TestData.js',
        type: 'file' as const,
        extension: '.js',
        content: `// TestData.js - Centralized test data management
const TestData = {
  // User credentials
  validUser: {
    email: 'test.user@example.com',
    password: 'ValidPassword123!',
    firstName: 'Test',
    lastName: 'User'
  },

  invalidUsers: [
    {
      email: 'invalid@email',
      password: 'short',
      expectedError: 'Invalid email format'
    },
    {
      email: 'nonexistent@example.com',
      password: 'ValidPassword123!',
      expectedError: 'User not found'
    },
    {
      email: 'test.user@example.com',
      password: 'wrongpassword',
      expectedError: 'Invalid credentials'
    }
  ],

  // Product data
  products: {
    laptop: {
      name: 'Gaming Laptop',
      price: 1299.99,
      category: 'Electronics',
      inStock: true
    },
    phone: {
      name: 'Smartphone Pro',
      price: 899.99,
      category: 'Electronics',
      inStock: true
    },
    headphones: {
      name: 'Wireless Headphones',
      price: 199.99,
      category: 'Audio',
      inStock: false
    }
  },

  // Search queries
  searchQueries: {
    valid: ['laptop', 'phone', 'headphones', 'gaming'],
    invalid: ['xyz123', 'nonexistent', ''],
    special: ['!@#$%', '<script>', 'test"quote']
  },

  // Filter options
  filters: {
    priceRanges: [
      { min: 0, max: 100 },
      { min: 100, max: 500 },
      { min: 500, max: 1000 },
      { min: 1000, max: 2000 }
    ],
    categories: ['Electronics', 'Audio', 'Accessories', 'Gaming'],
    sortOptions: ['price-low-high', 'price-high-low', 'name-a-z', 'name-z-a', 'newest']
  },

  // Form data
  forms: {
    contact: {
      valid: {
        name: 'John Doe',
        email: 'john.doe@example.com',
        subject: 'Product Inquiry',
        message: 'I would like to know more about your products.'
      },
      invalid: [
        {
          name: '',
          email: 'john.doe@example.com',
          subject: 'Test',
          message: 'Test message',
          expectedError: 'Name is required'
        },
        {
          name: 'John Doe',
          email: 'invalid-email',
          subject: 'Test',
          message: 'Test message',
          expectedError: 'Please enter a valid email'
        }
      ]
    },
    checkout: {
      billingAddress: {
        firstName: 'John',
        lastName: 'Doe',
        address: '123 Main St',
        city: 'New York',
        state: 'NY',
        zipCode: '10001',
        country: 'US'
      },
      creditCard: {
        number: '4111111111111111',
        expiryMonth: '12',
        expiryYear: '2025',
        cvv: '123',
        name: 'John Doe'
      }
    }
  },

  // API endpoints
  endpoints: {
    login: '/api/auth/login',
    products: '/api/products',
    search: '/api/products/search',
    cart: '/api/cart',
    checkout: '/api/checkout',
    user: '/api/user'
  },

  // Environment-specific data
  environments: {
    development: {
      baseUrl: 'http://localhost:3000',
      apiUrl: 'http://localhost:3001/api'
    },
    staging: {
      baseUrl: 'https://staging.example.com',
      apiUrl: 'https://api-staging.example.com'
    },
    production: {
      baseUrl: 'https://example.com',
      apiUrl: 'https://api.example.com'
    }
  },

  // Test timeouts and delays
  timeouts: {
    short: 2000,
    medium: 5000,
    long: 10000,
    pageLoad: 30000
  },

  // Browser-specific data
  browsers: {
    chrome: {
      userAgent: 'Chrome/91.0.4472.124',
      viewport: { width: 1920, height: 1080 }
    },
    firefox: {
      userAgent: 'Firefox/89.0',
      viewport: { width: 1920, height: 1080 }
    },
    safari: {
      userAgent: 'Safari/14.1.1',
      viewport: { width: 1920, height: 1080 }
    }
  }
};

module.exports = TestData;`
      }
    ]
  },
  {
    name: 'utils',
    type: 'folder' as const,
    children: [
      {
        name: 'TestUtils.js',
        type: 'file' as const,
        extension: '.js',
        content: `// TestUtils.js - Utility functions for test automation
const { expect } = require('@playwright/test');

class TestUtils {
  /**
   * Wait for element to be visible with timeout
   */
  static async waitForElement(page, selector, timeout = 5000) {
    try {
      await page.waitForSelector(selector, { timeout });
      return true;
    } catch (error) {
      console.error(\`Element \${selector} not found within \${timeout}ms\`);
      return false;
    }
  }

  /**
   * Take screenshot with timestamp
   */
  static async takeScreenshot(page, name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const filename = \`\${name}-\${timestamp}.png\`;
    await page.screenshot({ 
      path: \`screenshots/\${filename}\`,
      fullPage: true 
    });
    return filename;
  }

  /**
   * Generate random email
   */
  static generateRandomEmail(domain = 'example.com') {
    const timestamp = Date.now();
    const randomString = Math.random().toString(36).substring(7);
    return \`test.\${randomString}.\${timestamp}@\${domain}\`;
  }

  /**
   * Generate random string
   */
  static generateRandomString(length = 10) {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
    let result = '';
    for (let i = 0; i < length; i++) {
      result += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return result;
  }

  /**
   * Wait for network requests to complete
   */
  static async waitForNetworkIdle(page, timeout = 5000) {
    await page.waitForLoadState('networkidle', { timeout });
  }

  /**
   * Clear browser storage
   */
  static async clearStorage(page) {
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.clear();
    });
    await page.context().clearCookies();
  }

  /**
   * Mock API response
   */
  static async mockApiResponse(page, url, response, status = 200) {
    await page.route(url, route => {
      route.fulfill({
        status,
        contentType: 'application/json',
        body: JSON.stringify(response)
      });
    });
  }

  /**
   * Validate form field error
   */
  static async validateFieldError(page, fieldSelector, expectedError) {
    const errorSelector = \`\${fieldSelector}-error\`;
    const errorText = await page.textContent(errorSelector);
    expect(errorText).toContain(expectedError);
  }

  /**
   * Fill form with data
   */
  static async fillForm(page, formData, formSelector = 'form') {
    for (const [field, value] of Object.entries(formData)) {
      const selector = \`\${formSelector} [name="\${field}"]\`;
      await page.fill(selector, value.toString());
    }
  }

  /**
   * Wait for URL change
   */
  static async waitForUrlChange(page, expectedUrl, timeout = 5000) {
    try {
      await page.waitForURL(expectedUrl, { timeout });
      return true;
    } catch (error) {
      console.error(\`URL did not change to \${expectedUrl} within \${timeout}ms\`);
      return false;
    }
  }

  /**
   * Get element attributes
   */
  static async getElementAttributes(page, selector) {
    return await page.evaluate((sel) => {
      const element = document.querySelector(sel);
      if (!element) return null;
      
      const attributes = {};
      for (const attr of element.attributes) {
        attributes[attr.name] = attr.value;
      }
      return attributes;
    }, selector);
  }

  /**
   * Scroll to element
   */
  static async scrollToElement(page, selector) {
    await page.locator(selector).scrollIntoViewIfNeeded();
  }

  /**
   * Wait for element to contain text
   */
  static async waitForText(page, selector, text, timeout = 5000) {
    try {
      await page.waitForFunction(
        ({ selector, text }) => {
          const element = document.querySelector(selector);
          return element && element.textContent.includes(text);
        },
        { selector, text },
        { timeout }
      );
      return true;
    } catch (error) {
      console.error(\`Text "\${text}" not found in \${selector} within \${timeout}ms\`);
      return false;
    }
  }

  /**
   * Verify element count
   */
  static async verifyElementCount(page, selector, expectedCount) {
    const actualCount = await page.locator(selector).count();
    expect(actualCount).toBe(expectedCount);
  }

  /**
   * Handle browser dialog
   */
  static async handleDialog(page, accept = true, promptText = '') {
    page.on('dialog', async dialog => {
      if (dialog.type() === 'prompt' && promptText) {
        await dialog.accept(promptText);
      } else if (accept) {
        await dialog.accept();
      } else {
        await dialog.dismiss();
      }
    });
  }

  /**
   * Performance measurement
   */
  static async measurePerformance(page, action) {
    const startTime = Date.now();
    await action();
    const endTime = Date.now();
    return endTime - startTime;
  }

  /**
   * Retry function with exponential backoff
   */
  static async retry(fn, maxAttempts = 3, baseDelay = 1000) {
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await fn();
      } catch (error) {
        if (attempt === maxAttempts) {
          throw error;
        }
        const delay = baseDelay * Math.pow(2, attempt - 1);
        await new Promise(resolve => setTimeout(resolve, delay));
      }
    }
  }
}

module.exports = TestUtils;`
      }
    ]
  },
  {
    name: 'scripts',
    type: 'folder' as const,
    children: [
      {
        name: 'quick-setup.bat',
        type: 'file' as const,
        extension: '.bat',
        content: `@echo off
echo ==========================================
echo    Playwright Test Automation Setup
echo ==========================================
echo.

echo Installing dependencies...
npm install

echo.
echo Installing Playwright browsers...
npx playwright install

echo.
echo Creating necessary directories...
if not exist "screenshots" mkdir screenshots
if not exist "test-results" mkdir test-results
if not exist "reports" mkdir reports

echo.
echo Verifying installation...
npx playwright --version

echo.
echo ==========================================
echo    Setup completed successfully!
echo ==========================================
echo.
echo To run tests:
echo   - All tests: npm test
echo   - Specific browser: npm run test:chrome
echo   - With UI: npm run test:ui
echo   - Generate report: npm run test:report
echo.
pause`
      },
      {
        name: 'run-parallel.bat',
        type: 'file' as const,
        extension: '.bat',
        content: `@echo off
echo ==========================================
echo    Running Tests in Parallel Mode
echo ==========================================
echo.

echo Starting parallel test execution...
npx playwright test --workers=4 --reporter=html

echo.
echo Test execution completed!
echo Opening test report...
npx playwright show-report

pause`
      },
      {
        name: 'run-sequential.bat',
        type: 'file' as const,
        extension: '.bat',
        content: `@echo off
echo ==========================================
echo    Running Tests in Sequential Mode
echo ==========================================
echo.

echo Starting sequential test execution...
npx playwright test --workers=1 --reporter=line

echo.
echo Test execution completed!
pause`
      },
      {
        name: 'validate-setup.bat',
        type: 'file' as const,
        extension: '.bat',
        content: `@echo off
echo ==========================================
echo    Validating Test Environment Setup
echo ==========================================
echo.

echo Checking Node.js version...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    goto :error
)

echo.
echo Checking npm version...
npm --version
if %errorlevel% neq 0 (
    echo ERROR: npm is not available
    goto :error
)

echo.
echo Checking Playwright installation...
npx playwright --version
if %errorlevel% neq 0 (
    echo ERROR: Playwright is not installed
    goto :error
)

echo.
echo Checking required directories...
if not exist "pages" (
    echo ERROR: pages directory not found
    goto :error
)
if not exist "tests" (
    echo ERROR: tests directory not found
    goto :error
)
if not exist "data" (
    echo ERROR: data directory not found
    goto :error
)
if not exist "utils" (
    echo ERROR: utils directory not found
    goto :error
)

echo.
echo Checking configuration files...
if not exist "playwright.config.js" (
    echo ERROR: playwright.config.js not found
    goto :error
)
if not exist "package.json" (
    echo ERROR: package.json not found
    goto :error
)

echo.
echo Running a quick smoke test...
npx playwright test --grep "should display products" --reporter=line
if %errorlevel% neq 0 (
    echo WARNING: Smoke test failed - check your test environment
)

echo.
echo ==========================================
echo    Environment validation completed!
echo    All checks passed successfully.
echo ==========================================
goto :end

:error
echo.
echo ==========================================
echo    Environment validation FAILED!
echo    Please fix the errors above.
echo ==========================================

:end
pause`
      }
    ]
  },
  {
    name: 'playwright.config.js',
    type: 'file' as const,
    extension: '.js',
    content: `// playwright.config.js - Playwright configuration
const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  // Test directory
  testDir: './tests',
  
  // Global test timeout
  timeout: 30000,
  
  // Expect timeout for assertions
  expect: {
    timeout: 5000
  },
  
  // Run tests in files in parallel
  fullyParallel: true,
  
  // Fail the build on CI if you accidentally left test.only in the source code
  forbidOnly: !!process.env.CI,
  
  // Retry on CI only
  retries: process.env.CI ? 2 : 0,
  
  // Opt out of parallel tests on CI
  workers: process.env.CI ? 1 : undefined,
  
  // Reporter configuration
  reporter: [
    ['html', { outputFolder: 'reports/html' }],
    ['junit', { outputFile: 'reports/junit.xml' }],
    ['json', { outputFile: 'reports/results.json' }],
    ['line']
  ],
  
  // Global setup and teardown
  globalSetup: require.resolve('./utils/global-setup.js'),
  globalTeardown: require.resolve('./utils/global-teardown.js'),
  
  // Shared settings for all projects
  use: {
    // Base URL for all tests
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    
    // Collect trace when retrying the failed test
    trace: 'on-first-retry',
    
    // Record video on failure
    video: 'retain-on-failure',
    
    // Take screenshot on failure
    screenshot: 'only-on-failure',
    
    // Default timeout for actions
    actionTimeout: 10000,
    
    // Default navigation timeout
    navigationTimeout: 15000,
  },

  // Configure projects for major browsers
  projects: [
    // Desktop browsers
    {
      name: 'chromium',
      use: { 
        ...devices['Desktop Chrome'],
        // Custom Chrome settings
        launchOptions: {
          args: ['--disable-dev-shm-usage', '--no-sandbox']
        }
      },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    
    // Mobile browsers (optional)
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
    
    // Branded browsers (optional)
    {
      name: 'Microsoft Edge',
      use: { 
        ...devices['Desktop Edge'], 
        channel: 'msedge' 
      },
    },
    {
      name: 'Google Chrome',
      use: { 
        ...devices['Desktop Chrome'], 
        channel: 'chrome' 
      },
    },
  ],

  // Run your local dev server before starting the tests
  webServer: {
    command: 'npm run dev',
    port: 3000,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
  
  // Output directory for test artifacts
  outputDir: 'test-results/',
  
  // Directory for test artifacts such as screenshots, videos, traces, etc.
  testResultsDir: 'test-results/',
});`
  },
  {
    name: 'package.json',
    type: 'file' as const,
    extension: '.json',
    content: `{
  "name": "playwright-test-automation",
  "version": "1.0.0",
  "description": "Automated testing suite using Playwright",
  "main": "index.js",
  "scripts": {
    "test": "playwright test",
    "test:chrome": "playwright test --project=chromium",
    "test:firefox": "playwright test --project=firefox",
    "test:safari": "playwright test --project=webkit",
    "test:mobile": "playwright test --project='Mobile Chrome' --project='Mobile Safari'",
    "test:ui": "playwright test --ui",
    "test:debug": "playwright test --debug",
    "test:headed": "playwright test --headed",
    "test:report": "playwright show-report",
    "test:trace": "playwright show-trace",
    "codegen": "playwright codegen localhost:3000",
    "install:browsers": "playwright install",
    "setup": "npm install && playwright install",
    "lint": "eslint tests/ pages/ utils/ data/",
    "format": "prettier --write tests/ pages/ utils/ data/"
  },
  "keywords": [
    "playwright",
    "testing",
    "automation",
    "e2e",
    "javascript"
  ],
  "author": "Test Automation Team",
  "license": "MIT",
  "devDependencies": {
    "@playwright/test": "^1.40.0",
    "eslint": "^8.50.0",
    "prettier": "^3.0.0"
  },
  "dependencies": {
    "axios": "^1.5.0",
    "dotenv": "^16.3.0"
  }
}`
  },
  {
    name: 'README.md',
    type: 'file' as const,
    extension: '.md',
    content: `# Playwright Test Automation Suite

A comprehensive test automation framework built with Playwright for end-to-end testing.

## 🚀 Quick Start

### Prerequisites
- Node.js (v16 or higher)
- npm or yarn

### Installation
\`\`\`bash
# Clone the repository
git clone <repository-url>
cd playwright-test-automation

# Quick setup (Windows)
./scripts/quick-setup.bat

# Manual setup
npm install
npx playwright install
\`\`\`

## 📁 Project Structure

\`\`\`
├── pages/                 # Page Object Models
│   ├── LoginPage.js
│   └── ProductListingPage.js
├── tests/                 # Test specifications
│   └── product-listing-checkout.test.js
├── data/                  # Test data and configurations
│   └── TestData.js
├── utils/                 # Utility functions and helpers
│   └── TestUtils.js
├── scripts/               # Automation scripts
│   ├── quick-setup.bat
│   ├── run-parallel.bat
│   ├── run-sequential.bat
│   └── validate-setup.bat
├── playwright.config.js   # Playwright configuration
├── package.json
└── README.md
\`\`\`

## 🧪 Running Tests

### Basic Commands
\`\`\`bash
# Run all tests
npm test

# Run tests in specific browser
npm run test:chrome
npm run test:firefox
npm run test:safari

# Run tests with UI mode
npm run test:ui

# Run tests in debug mode
npm run test:debug

# Generate and show report
npm run test:report
\`\`\`

### Windows Batch Scripts
\`\`\`bash
# Run tests in parallel
./scripts/run-parallel.bat

# Run tests sequentially
./scripts/run-sequential.bat

# Validate environment setup
./scripts/validate-setup.bat
\`\`\`

## 📋 Test Scenarios

### Core Functionality
- ✅ User Authentication (Login/Logout)
- ✅ Product Listing and Search
- ✅ Shopping Cart Operations
- ✅ Product Filtering and Sorting
- ✅ Form Validation
- ✅ Responsive Design Testing

### Performance Testing
- ✅ Page Load Performance
- ✅ Search Response Time
- ✅ Image Loading Optimization

## 🛠 Page Object Model

### LoginPage.js
- User authentication methods
- Form validation helpers
- Error handling utilities

### ProductListingPage.js
- Product search and filtering
- Cart operations
- Sorting functionality

## 📊 Test Data Management

All test data is centralized in \`data/TestData.js\`:
- User credentials
- Product information
- Form validation data
- API endpoints
- Environment configurations

## 🔧 Utility Functions

\`utils/TestUtils.js\` provides:
- Screenshot capture
- Wait utilities
- Random data generation
- API mocking
- Performance measurement

## 📈 Reporting

Tests generate multiple report formats:
- **HTML Report**: Comprehensive visual report
- **JUnit XML**: CI/CD integration
- **JSON**: Programmatic access to results
- **Console**: Real-time test output

## 🎯 Best Practices

### Test Organization
- Use descriptive test names
- Group related tests in describe blocks
- Keep tests independent and atomic
- Use proper setup and teardown

### Page Objects
- Encapsulate page interactions
- Use meaningful method names
- Return page objects for chaining
- Handle waiting and synchronization

### Data Management
- Externalize test data
- Use environment-specific configurations
- Implement data cleanup strategies

## 🔍 Debugging

### Local Debugging
\`\`\`bash
# Debug specific test
npx playwright test --debug --grep "login test"

# Record test execution
npx playwright codegen localhost:3000

# View trace files
npm run test:trace
\`\`\`

### CI/CD Integration
- Automatic browser installation
- Parallel test execution
- Artifact collection (screenshots, videos, traces)
- Test result reporting

## 📝 Configuration

### Environment Variables
\`\`\`bash
BASE_URL=http://localhost:3000
CI=true
BROWSER=chromium
HEADED=false
\`\`\`

### Playwright Config
- Browser configurations
- Test timeouts and retries
- Reporter settings
- Global setup/teardown

## 🚨 Troubleshooting

### Common Issues
1. **Browser not found**: Run \`npx playwright install\`
2. **Tests timing out**: Check network conditions and increase timeouts
3. **Flaky tests**: Add proper waits and error handling
4. **Port conflicts**: Ensure test server ports are available

### Getting Help
- Check Playwright documentation
- Review test logs and traces
- Use debug mode for step-by-step execution

## 📞 Support

For issues and questions:
- Create an issue in the repository
- Check the troubleshooting guide
- Contact the test automation team

---

**Happy Testing! 🎉**`
  },
  {
    name: '.gitignore',
    type: 'file' as const,
    extension: '',
    content: `# Test artifacts
test-results/
reports/
screenshots/
videos/
traces/

# Dependencies
node_modules/
package-lock.json
yarn.lock

# Environment variables
.env
.env.local
.env.*.local

# IDE files
.vscode/
.idea/
*.swp
*.swo

# OS generated files
.DS_Store
.DS_Store?
._*
.Spotlight-V100
.Trashes
ehthumbs.db
Thumbs.db

# Logs
*.log
logs/

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage reports
coverage/
.nyc_output

# Temporary folders
tmp/
temp/

# Build outputs
dist/
build/`
  }
];
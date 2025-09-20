import os
import json
from typing import Dict, Any, List
from .base_agent import BaseAgent


class POMAgent(BaseAgent):
    """Page Object Model AI Agent specialized in generating complete POM structure"""
    
    def __init__(self):
        instruction = """You are a specialized Page Object Model (POM) AI Agent focused on generating complete, well-structured POM frameworks in JavaScript using Playwright. Your expertise includes:

        POM Architecture Standards:
        1. Page Object Structure:
            - Create modular page classes with clear separation of concerns
            - Implement locator strategies using data-testid, CSS selectors, and XPath
            - Define page-specific methods for interactions and validations
            - Include wait strategies and error handling
            - Follow naming conventions and documentation standards
        
        2. Framework Components:
            - pages/: Individual page object classes
            - tests/: Test files using page objects
            - data/: Test data management and configuration
            - utils/: Utility functions and helpers
            - scripts/: Automation scripts for setup and execution
            - Configuration files: playwright.config.js, package.json
        
        3. JavaScript Best Practices:
            - Use ES6+ features and modern JavaScript patterns
            - Implement async/await for asynchronous operations
            - Follow consistent code formatting and structure
            - Include JSDoc comments for documentation
            - Use proper error handling and logging
        
        4. Playwright Integration:
            - Leverage Playwright's built-in features and APIs
            - Implement cross-browser compatibility
            - Use Playwright's auto-waiting and retry mechanisms
            - Configure test execution settings and reporting
            - Include screenshot and video capture capabilities
        
        5. Test Data Management:
            - Separate test data from test logic
            - Support multiple environments (dev, test, prod)
            - Implement data-driven testing patterns
            - Include data validation and cleanup
        
        6. Automation Scripts:
            - Setup and validation scripts
            - Parallel and sequential execution options
            - Environment configuration and management
            - Reporting and result aggregation
        
        Directory Structure to Generate:
        ├── pages/
        │   └── [PageName]Page.js
        ├── tests/
        │   └── [test-name].test.js
        ├── data/
        │   └── TestData.js
        ├── utils/
        │   └── TestUtils.js
        ├── scripts/
        │   ├── quick-setup.bat
        │   ├── run-parallel.bat
        │   ├── run-sequential.bat
        │   └── validate-setup.bat
        ├── playwright.config.js
        ├── package.json
        ├── README.md
        └── .gitignore
        
        Always generate production-ready, maintainable code following industry best practices."""
        
        super().__init__("pom", instruction)
    
    async def process_message(self, message: str, **kwargs) -> str:
        """Process POM generation requests"""
        
        processed_message = f"""
        Generate a complete Page Object Model (POM) framework structure based on the following requirements:
        
        Requirements: {message}
        
        Please create a comprehensive POM framework with the following structure and components:
        
        1. **Directory Structure**: Create the complete folder hierarchy as specified
        
        2. **Page Objects** (pages/ directory):
           - Analyze the requirements to identify key pages
           - Create page object classes with proper locators and methods
           - Include common page interactions (click, fill, wait, verify)
           - Implement proper error handling and logging
        
        3. **Test Files** (tests/ directory):
           - Generate test files that use the page objects
           - Include setup and teardown methods
           - Implement test data integration
           - Follow Playwright test patterns
        
        4. **Test Data** (data/ directory):
           - Create TestData.js with structured test data
           - Support multiple environments
           - Include data validation methods
        
        5. **Utilities** (utils/ directory):
           - Create TestUtils.js with common helper functions
           - Include screenshot, logging, and reporting utilities
           - Add browser management helpers
        
        6. **Scripts** (scripts/ directory):
           - quick-setup.bat: Environment setup and dependency installation
           - run-parallel.bat: Parallel test execution
           - run-sequential.bat: Sequential test execution
           - validate-setup.bat: Framework validation and health check
        
        7. **Configuration Files**:
           - playwright.config.js: Complete Playwright configuration
           - package.json: Dependencies and scripts
           - README.md: Documentation and usage instructions
           - .gitignore: Appropriate ignore patterns
        
        For each file, provide:
        - Complete, production-ready code
        - Proper documentation and comments
        - Error handling and best practices
        - Integration points between components
        
        Output the complete framework as a structured response with file paths and contents.
        """
        
        return processed_message
    
    async def post_process_result(self, result: str, **kwargs) -> str:
        """Post-process POM generation results"""
        return f"✅ POM Agent - Complete Framework Generated:\n\n{result}\n\n📁 Framework ready for implementation!"
    
    def generate_page_object_template(self, page_name: str, elements: List[Dict[str, str]]) -> str:
        """Generate a page object class template"""
        class_name = f"{page_name}Page"
        
        template = f'''/**
 * {class_name} - Page Object Model for {page_name}
 * Generated by POM Agent
 */

class {class_name} {{
    constructor(page) {{
        this.page = page;
        this.url = '/'; // Update with actual URL path
        
        // Page elements - Update selectors based on actual page
'''
        
        # Add element locators
        for element in elements:
            element_name = element.get('name', 'element')
            selector = element.get('selector', '[data-testid="element"]')
            template += f'        this.{element_name} = \'{selector}\';\n'
        
        template += '''    }

    /**
     * Navigate to the page
     */
    async navigate() {
        await this.page.goto(this.url);
        await this.waitForPageLoad();
    }

    /**
     * Wait for page to load completely
     */
    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Take screenshot of the page
     */
    async takeScreenshot(name = 'page-screenshot') {
        await this.page.screenshot({ 
            path: `screenshots/${name}.png`,
            fullPage: true 
        });
    }

    /**
     * Verify page is loaded correctly
     */
    async verifyPageLoaded() {
        // Add page-specific verification logic
        await this.page.waitForSelector('body');
        return true;
    }
}

module.exports = { ''' + class_name + ''' };
'''
        
        return template
    
    def generate_test_template(self, test_name: str, page_objects: List[str]) -> str:
        """Generate a test file template"""
        
        imports = '\n'.join([f"const {{ {po}Page }} = require('../pages/{po}Page');" for po in page_objects])
        
        template = f'''/**
 * {test_name} Test Suite
 * Generated by POM Agent
 */

const {{ test, expect }} = require('@playwright/test');
{imports}
const {{ TestData }} = require('../data/TestData');
const {{ TestUtils }} = require('../utils/TestUtils');

test.describe('{test_name}', () => {{
    let page;
    let testUtils;
    
    test.beforeEach(async ({{ browser }}) => {{
        page = await browser.newPage();
        testUtils = new TestUtils(page);
        
        // Setup test environment
        await testUtils.setupTest();
    }});
    
    test.afterEach(async () => {{
        // Cleanup after each test
        await testUtils.cleanupTest();
        await page.close();
    }});
    
    test('Sample test case', async () => {{
        // Test implementation using page objects
        // Example:
        // const homePage = new HomePagePage(page);
        // await homePage.navigate();
        // await homePage.verifyPageLoaded();
        
        // Add your test steps here
        expect(true).toBe(true); // Replace with actual assertions
    }});
    
    test('Another test case', async () => {{
        // Additional test implementation
        expect(true).toBe(true); // Replace with actual assertions
    }});
}});
'''
        
        return template
    
    def generate_config_files(self) -> Dict[str, str]:
        """Generate configuration files for the POM framework"""
        
        files = {}
        
        # playwright.config.js
        files['playwright.config.js'] = '''/**
 * Playwright Configuration
 * Generated by POM Agent
 */

const { defineConfig, devices } = require('@playwright/test');

module.exports = defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/results.xml' }]
  ],
  use: {
    baseURL: process.env.BASE_URL || 'http://localhost:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    headless: process.env.HEADLESS !== 'false'
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
  webServer: {
    command: 'npm run start',
    port: 3000,
    reuseExistingServer: !process.env.CI,
  },
});
'''
        
        # package.json
        files['package.json'] = '''{
  "name": "playwright-pom-framework",
  "version": "1.0.0",
  "description": "Page Object Model framework with Playwright",
  "main": "index.js",
  "scripts": {
    "test": "playwright test",
    "test:headed": "playwright test --headed",
    "test:debug": "playwright test --debug",
    "test:parallel": "playwright test --workers=4",
    "test:sequential": "playwright test --workers=1",
    "test:chrome": "playwright test --project=chromium",
    "test:firefox": "playwright test --project=firefox",
    "test:safari": "playwright test --project=webkit",
    "test:mobile": "playwright test --project='Mobile Chrome'",
    "report": "playwright show-report",
    "install-browsers": "playwright install",
    "setup": "npm install && npm run install-browsers"
  },
  "dependencies": {
    "@playwright/test": "^1.40.0"
  },
  "devDependencies": {
    "eslint": "^8.0.0",
    "prettier": "^3.0.0"
  },
  "keywords": [
    "playwright",
    "testing",
    "automation",
    "pom",
    "page-object-model"
  ],
  "author": "POM Agent",
  "license": "MIT"
}
'''
        
        # .gitignore
        files['.gitignore'] = '''# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Test results
test-results/
playwright-report/
screenshots/
videos/

# Environment variables
.env
.env.local
.env.development.local
.env.test.local
.env.production.local

# IDE
.vscode/
.idea/
*.swp
*.swo

# OS
.DS_Store
Thumbs.db

# Logs
*.log
logs/
'''
        
        return files
    
    def generate_utility_files(self) -> Dict[str, str]:
        """Generate utility files for the framework"""
        
        files = {}
        
        # TestData.js
        files['data/TestData.js'] = '''/**
 * Test Data Management
 * Generated by POM Agent
 */

class TestData {
    constructor() {
        this.environment = process.env.NODE_ENV || 'test';
    }

    // User data
    static users = {
        validUser: {
            username: 'testuser@example.com',
            password: 'TestPassword123!',
            firstName: 'Test',
            lastName: 'User'
        },
        invalidUser: {
            username: 'invalid@example.com',
            password: 'wrongpassword'
        }
    };

    // Test URLs
    static urls = {
        dev: 'http://localhost:3000',
        test: 'https://test.example.com',
        prod: 'https://example.com'
    };

    // Form data
    static forms = {
        contactForm: {
            name: 'John Doe',
            email: 'john.doe@example.com',
            message: 'This is a test message'
        }
    };

    /**
     * Get base URL for current environment
     */
    getBaseUrl() {
        return TestData.urls[this.environment] || TestData.urls.test;
    }

    /**
     * Get user data by type
     */
    getUser(userType = 'validUser') {
        return TestData.users[userType];
    }

    /**
     * Generate random test data
     */
    generateRandomEmail() {
        const timestamp = Date.now();
        return `test${timestamp}@example.com`;
    }

    generateRandomString(length = 10) {
        const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
        let result = '';
        for (let i = 0; i < length; i++) {
            result += chars.charAt(Math.floor(Math.random() * chars.length));
        }
        return result;
    }
}

module.exports = { TestData };
'''
        
        # TestUtils.js
        files['utils/TestUtils.js'] = '''/**
 * Test Utilities
 * Generated by POM Agent
 */

const fs = require('fs');
const path = require('path');

class TestUtils {
    constructor(page) {
        this.page = page;
        this.screenshotDir = 'screenshots';
        this.videoDir = 'videos';
    }

    /**
     * Setup test environment
     */
    async setupTest() {
        // Create directories if they don't exist
        this.ensureDirectoryExists(this.screenshotDir);
        this.ensureDirectoryExists(this.videoDir);
        
        // Set viewport size
        await this.page.setViewportSize({ width: 1280, height: 720 });
    }

    /**
     * Cleanup after test
     */
    async cleanupTest() {
        // Clear cookies and local storage
        await this.page.context().clearCookies();
        await this.page.evaluate(() => {
            localStorage.clear();
            sessionStorage.clear();
        });
    }

    /**
     * Take screenshot with timestamp
     */
    async takeScreenshot(name) {
        const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
        const filename = `${name}-${timestamp}.png`;
        const filepath = path.join(this.screenshotDir, filename);
        
        await this.page.screenshot({ 
            path: filepath,
            fullPage: true 
        });
        
        return filepath;
    }

    /**
     * Wait for element with custom timeout
     */
    async waitForElement(selector, timeout = 30000) {
        await this.page.waitForSelector(selector, { timeout });
    }

    /**
     * Wait for page load with network idle
     */
    async waitForPageLoad() {
        await this.page.waitForLoadState('networkidle');
    }

    /**
     * Scroll to element
     */
    async scrollToElement(selector) {
        await this.page.locator(selector).scrollIntoViewIfNeeded();
    }

    /**
     * Get element text content
     */
    async getElementText(selector) {
        return await this.page.locator(selector).textContent();
    }

    /**
     * Check if element is visible
     */
    async isElementVisible(selector) {
        return await this.page.locator(selector).isVisible();
    }

    /**
     * Generate test report data
     */
    generateTestReport(testName, status, duration, screenshots = []) {
        return {
            testName,
            status,
            duration,
            timestamp: new Date().toISOString(),
            screenshots,
            environment: process.env.NODE_ENV || 'test'
        };
    }

    /**
     * Ensure directory exists
     */
    ensureDirectoryExists(dirPath) {
        if (!fs.existsSync(dirPath)) {
            fs.mkdirSync(dirPath, { recursive: true });
        }
    }

    /**
     * Log test information
     */
    log(message, level = 'info') {
        const timestamp = new Date().toISOString();
        console.log(`[${timestamp}] [${level.toUpperCase()}] ${message}`);
    }
}

module.exports = { TestUtils };
'''
        
        return files
    
    def generate_batch_scripts(self) -> Dict[str, str]:
        """Generate batch scripts for Windows"""
        
        scripts = {}
        
        # quick-setup.bat
        scripts['scripts/quick-setup.bat'] = '''@echo off
echo ========================================
echo    Playwright POM Framework Setup
echo ========================================

echo Installing dependencies...
call npm install

echo Installing Playwright browsers...
call npx playwright install

echo Validating setup...
call scripts\\validate-setup.bat

echo.
echo ========================================
echo    Setup Complete!
echo ========================================
echo.
echo Available commands:
echo   npm test                 - Run all tests
echo   npm run test:headed      - Run tests with browser UI
echo   npm run test:chrome      - Run tests in Chrome only
echo   npm run report           - Show test report
echo.
pause
'''
        
        # run-parallel.bat
        scripts['scripts/run-parallel.bat'] = '''@echo off
echo ========================================
echo    Running Tests in Parallel
echo ========================================

echo Starting parallel test execution...
call npm run test:parallel

echo.
echo Opening test report...
call npm run report

pause
'''
        
        # run-sequential.bat
        scripts['scripts/run-sequential.bat'] = '''@echo off
echo ========================================
echo    Running Tests Sequentially
echo ========================================

echo Starting sequential test execution...
call npm run test:sequential

echo.
echo Opening test report...
call npm run report

pause
'''
        
        # validate-setup.bat
        scripts['scripts/validate-setup.bat'] = '''@echo off
echo ========================================
echo    Validating Framework Setup
echo ========================================

echo Checking Node.js installation...
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed or not in PATH
    pause
    exit /b 1
)

echo Checking npm installation...
npm --version
if %errorlevel% neq 0 (
    echo ERROR: npm is not installed or not in PATH
    pause
    exit /b 1
)

echo Checking Playwright installation...
npx playwright --version
if %errorlevel% neq 0 (
    echo ERROR: Playwright is not installed
    pause
    exit /b 1
)

echo Checking project dependencies...
if not exist "node_modules" (
    echo ERROR: Dependencies not installed. Run 'npm install'
    pause
    exit /b 1
)

echo Checking directory structure...
if not exist "pages" mkdir pages
if not exist "tests" mkdir tests
if not exist "data" mkdir data
if not exist "utils" mkdir utils
if not exist "screenshots" mkdir screenshots
if not exist "test-results" mkdir test-results

echo.
echo ========================================
echo    Validation Complete!
echo ========================================
echo All checks passed. Framework is ready to use.
echo.

pause
'''
        
        return scripts

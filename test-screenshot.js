const { chromium } = require('playwright');

async function takeScreenshot() {
  console.log('🚀 Starting Playwright test to capture agenticquality-team frontend...');

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  try {
    console.log('📍 Navigating to localhost:5174 (agenticquality-team frontend)...');
    await page.goto('http://localhost:5174', { waitUntil: 'networkidle' });

    // Wait for React to load
    await page.waitForTimeout(3000);

    console.log('📷 Taking screenshot...');
    await page.screenshot({
      path: 'agenticquality-frontend-screenshot.png',
      fullPage: true
    });

    // Get page title and current URL
    const title = await page.title();
    const url = page.url();

    // Get any error messages
    const errors = await page.evaluate(() => {
      const errors = [];
      // Check for React error boundaries
      const errorElements = document.querySelectorAll('[data-testid="error-boundary"], .error-message, .error');
      errorElements.forEach(el => errors.push(el.textContent));
      return errors;
    });

    // Get the main content text
    const mainContent = await page.evaluate(() => {
      const body = document.body;
      return body ? body.innerText.substring(0, 500) : 'No body content found';
    });

    console.log('\n=== AGENTICQUALITY-TEAM FRONTEND ANALYSIS ===');
    console.log('Title:', title);
    console.log('URL:', url);
    console.log('Errors found:', errors.length > 0 ? errors : 'None');
    console.log('Main content preview:');
    console.log(mainContent);
    console.log('\n✅ Screenshot saved as agenticquality-frontend-screenshot.png');

  } catch (error) {
    console.error('❌ Error during screenshot:', error.message);
  } finally {
    await browser.close();
  }
}

takeScreenshot();
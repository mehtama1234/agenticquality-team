const { chromium } = require('playwright');

async function takeScreenshot() {
  console.log('🚀 Capturing spoof detection interface (simplified approach)...');

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  try {
    console.log('📍 Navigating to localhost:3004...');
    await page.goto('http://localhost:3004', {
      waitUntil: 'domcontentloaded',
      timeout: 15000
    });

    // Shorter wait
    await page.waitForTimeout(2000);

    console.log('📷 Taking screenshot...');
    await page.screenshot({
      path: 'spoof-detection-simple.png',
      fullPage: false  // Just viewport, not full page
    });

    // Get page title
    const title = await page.title();
    console.log('Title:', title);
    console.log('✅ Screenshot saved as spoof-detection-simple.png');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await browser.close();
  }
}

takeScreenshot();
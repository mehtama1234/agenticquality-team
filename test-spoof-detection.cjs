const { chromium } = require('playwright');

async function takeScreenshot() {
  console.log('🚀 Capturing spoof detection interface on localhost:3004...');

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  try {
    console.log('📍 Navigating to localhost:3004 (spoof detection interface)...');
    await page.goto('http://localhost:3004', { waitUntil: 'networkidle' });

    // Wait for React to load
    await page.waitForTimeout(3000);

    console.log('📷 Taking screenshot...');
    await page.screenshot({
      path: 'spoof-detection-interface.png',
      fullPage: true
    });

    // Get page title and current URL
    const title = await page.title();
    const url = page.url();

    // Get the main content text
    const mainContent = await page.evaluate(() => {
      const body = document.body;
      return body ? body.innerText.substring(0, 800) : 'No body content found';
    });

    console.log('\n=== SPOOF DETECTION INTERFACE ANALYSIS ===');
    console.log('Title:', title);
    console.log('URL:', url);
    console.log('Main content preview:');
    console.log(mainContent);
    console.log('\n✅ Screenshot saved as spoof-detection-interface.png');

  } catch (error) {
    console.error('❌ Error accessing spoof detection interface:', error.message);
    console.log('The server might not be running on port 3004');
  } finally {
    await browser.close();
  }
}

takeScreenshot();
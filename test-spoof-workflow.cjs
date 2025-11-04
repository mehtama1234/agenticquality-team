const { chromium } = require('playwright');

async function testSpoofWorkflow() {
  console.log('🚀 Testing spoof detection workflow showcase...');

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

    // Wait for page to load
    await page.waitForTimeout(2000);

    console.log('🔍 Looking for Quality Improvement Strategy in sidebar...');

    try {
      // Try to click on the Quality Improvement Strategy link
      await page.click('text=Quality Improvement Strategy');
      console.log('✅ Found and clicked Quality Improvement Strategy');

      // Wait for the workflow component to load
      await page.waitForTimeout(3000);
    } catch (e) {
      console.log('⚠️ Could not find Quality Improvement Strategy, trying Quality Intelligence section...');

      // Try to expand Quality Intelligence section first
      try {
        await page.click('text=Quality Intelligence');
        await page.waitForTimeout(1000);
        await page.click('text=Quality Improvement Strategy');
        console.log('✅ Found Quality Improvement Strategy in Quality Intelligence section');
        await page.waitForTimeout(3000);
      } catch (e2) {
        console.log('❌ Could not find Quality Improvement Strategy link');
      }
    }

    console.log('📷 Taking screenshot...');
    await page.screenshot({
      path: 'spoof-workflow-showcase.png',
      fullPage: true
    });

    // Get page title and URL
    const title = await page.title();
    const url = page.url();

    // Check if the workflow component loaded
    const workflowTitle = await page.textContent('h2:has-text("Anti-Spoofing Workflow Architecture")').catch(() => null);

    console.log('\n=== SPOOF DETECTION WORKFLOW TEST ===');
    console.log('Title:', title);
    console.log('URL:', url);
    console.log('Workflow Component Found:', workflowTitle ? 'YES' : 'NO');
    if (workflowTitle) {
      console.log('Workflow Title:', workflowTitle);
    }
    console.log('✅ Screenshot saved as spoof-workflow-showcase.png');

  } catch (error) {
    console.error('❌ Error during test:', error.message);
  } finally {
    await browser.close();
  }
}

testSpoofWorkflow();
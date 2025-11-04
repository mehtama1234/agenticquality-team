const { chromium } = require('playwright');

async function takeWorkflowScreenshot() {
  console.log('🚀 Capturing Workflow Architecture component...');

  const browser = await chromium.launch();
  const context = await browser.newContext({
    viewport: { width: 1920, height: 1080 }
  });
  const page = await context.newPage();

  try {
    console.log('📍 Navigating to localhost:5174...');
    await page.goto('http://localhost:5174', {
      waitUntil: 'domcontentloaded',
      timeout: 15000
    });

    // Wait for page to load
    await page.waitForTimeout(2000);

    console.log('🔍 Clicking on Workflow Architecture in sidebar...');
    // Look for the workflow architecture link in the sidebar
    await page.click('text=Workflow Architecture');

    // Wait for the workflow component to load
    await page.waitForTimeout(3000);

    console.log('📷 Taking screenshot of Workflow Architecture...');
    await page.screenshot({
      path: 'workflow-architecture-showcase.png',
      fullPage: true
    });

    // Get page title
    const title = await page.title();
    console.log('Title:', title);
    console.log('✅ Workflow Architecture screenshot saved as workflow-architecture-showcase.png');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await browser.close();
  }
}

takeWorkflowScreenshot();
import { chromium } from 'playwright';

async function testInterface() {
  console.log('Starting browser...');
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    console.log('Navigating to localhost:5174...');
    await page.goto('http://localhost:5174');

    // Wait for page to load
    await page.waitForTimeout(3000);

    console.log('Taking screenshot of main page...');
    await page.screenshot({ path: 'main-page.png', fullPage: true });

    // Look for sidebar navigation
    console.log('Looking for sidebar elements...');
    const sidebarExists = await page.locator('[data-testid*="nav-"], .sidebar, nav').count();
    console.log(`Found ${sidebarExists} navigation elements`);

    // Get page title
    const title = await page.title();
    console.log(`Page title: ${title}`);

    // Get all visible text content
    const textContent = await page.locator('body').textContent();
    console.log('Page contains:', textContent.substring(0, 200) + '...');

    // Look specifically for ProjectIntelligence
    const projectIntelligenceExists = await page.locator('text=ProjectIntelligence').count();
    console.log(`Found ${projectIntelligenceExists} instances of "ProjectIntelligence"`);

    // Look for sidebar sections
    const powerToolsExists = await page.locator('text=Power Tools').count();
    console.log(`Found ${powerToolsExists} instances of "Power Tools"`);

    // Try to find navigation items
    const navItems = await page.locator('[data-testid^="nav-"]').all();
    console.log(`Found ${navItems.length} navigation items`);

    for (let i = 0; i < Math.min(navItems.length, 10); i++) {
      const itemText = await navItems[i].textContent();
      console.log(`Nav item ${i + 1}: ${itemText}`);
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await browser.close();
  }
}

testInterface();
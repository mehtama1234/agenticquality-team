import { chromium } from 'playwright';

async function findProjectIntelligence() {
  console.log('Starting browser...');
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    console.log('Navigating to localhost:5174...');
    await page.goto('http://localhost:5174');
    await page.waitForTimeout(3000);

    // Look specifically for ProjectIntelligence navigation items
    console.log('Searching for ProjectIntelligence in navigation...');

    // Try to find the exact navigation item
    const projectIntelligenceNav = await page.locator('[data-testid="nav-projectintelligence-smart-interface"]').count();
    console.log(`Found ProjectIntelligence Smart Interface nav item: ${projectIntelligenceNav}`);

    if (projectIntelligenceNav > 0) {
      console.log('✅ Found ProjectIntelligence navigation item! Clicking it...');
      await page.locator('[data-testid="nav-projectintelligence-smart-interface"]').click();
      await page.waitForTimeout(2000);

      console.log('Taking screenshot after clicking...');
      await page.screenshot({ path: 'projectintelligence-page.png', fullPage: true });

      const newTitle = await page.title();
      console.log(`Page title after click: ${newTitle}`);

      const pageContent = await page.locator('body').textContent();
      console.log('New page content sample:', pageContent.substring(0, 300));
    } else {
      console.log('❌ ProjectIntelligence nav item not found. Looking for all nav items containing "ProjectIntelligence"...');

      // Search for any element containing "ProjectIntelligence"
      const allProjectIntelligence = await page.locator('text=ProjectIntelligence').all();
      console.log(`Found ${allProjectIntelligence.length} elements containing "ProjectIntelligence"`);

      for (let i = 0; i < allProjectIntelligence.length; i++) {
        const element = allProjectIntelligence[i];
        const text = await element.textContent();
        const isVisible = await element.isVisible();
        const isClickable = await element.isEnabled();
        console.log(`Element ${i + 1}: "${text}" | Visible: ${isVisible} | Clickable: ${isClickable}`);

        if (isVisible && isClickable && text.includes('Smart Interface')) {
          console.log(`🎯 Found clickable ProjectIntelligence Smart Interface! Clicking...`);
          await element.click();
          await page.waitForTimeout(2000);
          await page.screenshot({ path: 'projectintelligence-page.png', fullPage: true });
          break;
        }
      }

      // Also look for Power Tools section
      const powerTools = await page.locator('text=Power Tools').count();
      console.log(`Power Tools section found: ${powerTools}`);

      if (powerTools > 0) {
        console.log('Found Power Tools section, taking screenshot...');
        await page.screenshot({ path: 'power-tools-section.png', fullPage: true });
      }
    }

  } catch (error) {
    console.error('Error:', error);
  } finally {
    await browser.close();
  }
}

findProjectIntelligence();
#!/usr/bin/env python3
"""
Screenshot Guideline Intelligence Center
=======================================
Takes screenshots of the frontend Guideline Intelligence Center interface
to understand current UI components and assess integration opportunities.
"""

import asyncio
import os
from playwright.async_api import async_playwright

async def screenshot_guideline_center():
    """Take comprehensive screenshots of the Guideline Intelligence Center interface."""

    async with async_playwright() as p:
        # Launch browser
        browser = await p.chromium.launch(headless=False)
        context = await browser.new_context(viewport={'width': 1920, 'height': 1080})
        page = await context.new_page()

        try:
            # Navigate to the frontend
            print("🌐 Navigating to frontend...")
            await page.goto('http://localhost:5178')

            # Wait for the page to load
            await page.wait_for_load_state('networkidle')
            await asyncio.sleep(2)

            # Take initial screenshot
            print("📸 Taking initial homepage screenshot...")
            await page.screenshot(path='screenshots/01_homepage.png', full_page=True)

            # Look for and click on Guideline Intelligence Center
            print("🔍 Looking for Guideline Intelligence Center...")

            # Try multiple possible selectors for the guideline intelligence center
            selectors_to_try = [
                'text=Guideline Intelligence',
                'text=Intelligence Center',
                'text=Guidelines',
                '[data-testid*="guideline"]',
                '[data-testid*="intelligence"]',
                'button:has-text("Guideline")',
                'a:has-text("Guideline")',
                'div:has-text("Guideline Intelligence")'
            ]

            clicked = False
            for selector in selectors_to_try:
                try:
                    if await page.locator(selector).count() > 0:
                        print(f"✅ Found guideline center with selector: {selector}")
                        await page.locator(selector).first.click()
                        clicked = True
                        break
                except:
                    continue

            if not clicked:
                print("⚠️ Could not find Guideline Intelligence Center, exploring navigation...")
                # Take screenshot of current state
                await page.screenshot(path='screenshots/02_navigation_search.png', full_page=True)

                # Try to find any navigation elements
                nav_elements = await page.locator('nav, [role="navigation"], .nav, .navigation').all()
                for i, nav in enumerate(nav_elements):
                    print(f"📋 Navigation element {i}: {await nav.text_content()}")

                # Look for any buttons or links
                buttons = await page.locator('button, a, [role="button"]').all()
                print(f"🔘 Found {len(buttons)} clickable elements")

                for i, button in enumerate(buttons[:10]):  # Check first 10
                    text = await button.text_content()
                    if text and ('guideline' in text.lower() or 'intelligence' in text.lower()):
                        print(f"🎯 Found potential guideline button: {text}")
                        await button.click()
                        clicked = True
                        break

            if clicked:
                await asyncio.sleep(2)
                print("📸 Taking Guideline Intelligence Center main view...")
                await page.screenshot(path='screenshots/03_guideline_center_main.png', full_page=True)

                # Look for Quality Intelligence section
                print("🔍 Looking for Quality Intelligence section...")
                quality_selectors = [
                    'text=Quality Intelligence',
                    '[data-testid*="quality"]',
                    'button:has-text("Quality")',
                    'div:has-text("Quality Intelligence")'
                ]

                for selector in quality_selectors:
                    try:
                        if await page.locator(selector).count() > 0:
                            print(f"✅ Found Quality Intelligence with: {selector}")
                            await page.locator(selector).first.click()
                            await asyncio.sleep(2)
                            await page.screenshot(path='screenshots/04_quality_intelligence.png', full_page=True)
                            break
                    except:
                        continue

                # Look for Technical Architecture section
                print("🔍 Looking for Technical Architecture section...")
                tech_selectors = [
                    'text=Technical Architecture',
                    'text=Architecture',
                    '[data-testid*="architecture"]',
                    '[data-testid*="technical"]',
                    'button:has-text("Technical")',
                    'button:has-text("Architecture")',
                    'div:has-text("Technical Architecture")'
                ]

                for selector in tech_selectors:
                    try:
                        if await page.locator(selector).count() > 0:
                            print(f"✅ Found Technical Architecture with: {selector}")
                            await page.locator(selector).first.click()
                            await asyncio.sleep(2)
                            await page.screenshot(path='screenshots/05_technical_architecture.png', full_page=True)
                            break
                    except:
                        continue

                # Scroll down to capture more content
                print("📜 Scrolling to capture more content...")
                await page.evaluate("window.scrollTo(0, document.body.scrollHeight/2)")
                await asyncio.sleep(1)
                await page.screenshot(path='screenshots/06_scroll_middle.png', full_page=True)

                await page.evaluate("window.scrollTo(0, document.body.scrollHeight)")
                await asyncio.sleep(1)
                await page.screenshot(path='screenshots/07_scroll_bottom.png', full_page=True)

                # Try to find any tabs or navigation within the guideline center
                print("🗂️ Looking for tabs or internal navigation...")
                tab_selectors = [
                    '[role="tab"]',
                    '.tab',
                    '[data-testid*="tab"]',
                    'button[aria-selected]'
                ]

                for selector in tab_selectors:
                    tabs = await page.locator(selector).all()
                    if tabs:
                        print(f"📋 Found {len(tabs)} tabs with selector: {selector}")
                        for i, tab in enumerate(tabs):
                            try:
                                text = await tab.text_content()
                                print(f"  Tab {i}: {text}")
                                if i < 5:  # Click first 5 tabs
                                    await tab.click()
                                    await asyncio.sleep(1)
                                    await page.screenshot(path=f'screenshots/08_tab_{i}_{text.replace(" ", "_").lower()}.png', full_page=True)
                            except:
                                continue
                        break

            print("✅ Screenshot capture completed!")

        except Exception as e:
            print(f"❌ Error during screenshot process: {e}")
            await page.screenshot(path='screenshots/error_state.png', full_page=True)

        finally:
            await browser.close()

async def main():
    """Main function to run the screenshot process."""

    # Create screenshots directory
    os.makedirs('screenshots', exist_ok=True)

    print("🚀 Starting Guideline Intelligence Center Screenshot Process...")
    await screenshot_guideline_center()

    print("\n📸 Screenshots saved to screenshots/ directory")
    print("Files created:")
    for file in sorted(os.listdir('screenshots')):
        if file.endswith('.png'):
            print(f"  - {file}")

if __name__ == "__main__":
    asyncio.run(main())
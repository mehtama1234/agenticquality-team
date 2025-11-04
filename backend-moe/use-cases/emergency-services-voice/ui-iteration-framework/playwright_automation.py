"""
Playwright Screenshot Automation for Emergency Annotation Interface
Captures screenshots for LLM judge evaluation in the iterative design process.
"""

import asyncio
import json
import os
from datetime import datetime
from pathlib import Path
from playwright.async_api import async_playwright, Page, Browser
from typing import Dict, List, Optional, Tuple
import base64

class ScreenshotAutomation:
    def __init__(self, base_url: str = "http://localhost:3000"):
        self.base_url = base_url
        self.screenshots_dir = Path("screenshots")
        self.screenshots_dir.mkdir(exist_ok=True)

    async def setup_browser(self) -> Tuple[Browser, Page]:
        """Initialize browser and page with optimal settings for UI capture."""
        playwright = await async_playwright().start()

        # Launch browser with high-res viewport
        browser = await playwright.chromium.launch(
            headless=True,
            args=[
                '--no-sandbox',
                '--disable-setuid-sandbox',
                '--disable-dev-shm-usage',
                '--disable-web-security',
                '--allow-running-insecure-content'
            ]
        )

        # Create page with 4K viewport for crisp screenshots
        page = await browser.new_page(
            viewport={'width': 1920, 'height': 1080},
            device_scale_factor=2  # Retina quality
        )

        # Set timeouts
        page.set_default_timeout(30000)

        return browser, page

    async def capture_interface_screenshots(self, iteration_num: int) -> Dict[str, str]:
        """
        Capture comprehensive screenshots of the emergency annotation interface.
        Returns a dictionary mapping screenshot names to file paths.
        """
        browser, page = await await self.setup_browser()
        screenshots = {}
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

        try:
            # Navigate to the interface
            await page.goto(self.base_url)
            await page.wait_for_load_state('networkidle')

            # Wait for animations to complete
            await asyncio.sleep(2)

            # 1. Full interface overview
            screenshot_path = self.screenshots_dir / f"iteration_{iteration_num}_{timestamp}_full_interface.png"
            await page.screenshot(
                path=screenshot_path,
                full_page=True,
                quality=95
            )
            screenshots["full_interface"] = str(screenshot_path)

            # 2. Stage 3: Threat Assessment focused capture
            threat_stage_button = page.locator('[data-stage="3"]')
            if await threat_stage_button.count() > 0:
                await threat_stage_button.click()
                await asyncio.sleep(1)

                screenshot_path = self.screenshots_dir / f"iteration_{iteration_num}_{timestamp}_threat_assessment.png"
                await page.screenshot(path=screenshot_path, quality=95)
                screenshots["threat_assessment"] = str(screenshot_path)

            # 3. Stage 6: Medical Triage focused capture
            medical_stage_button = page.locator('[data-stage="6"]')
            if await medical_stage_button.count() > 0:
                await medical_stage_button.click()
                await asyncio.sleep(1)

                screenshot_path = self.screenshots_dir / f"iteration_{iteration_num}_{timestamp}_medical_triage.png"
                await page.screenshot(path=screenshot_path, quality=95)
                screenshots["medical_triage"] = str(screenshot_path)

            # 4. Audio control sidebar focused capture
            audio_sidebar = page.locator('[data-testid="audio-sidebar"]')
            if await audio_sidebar.count() > 0:
                screenshot_path = self.screenshots_dir / f"iteration_{iteration_num}_{timestamp}_audio_controls.png"
                await audio_sidebar.screenshot(path=screenshot_path, quality=95)
                screenshots["audio_controls"] = str(screenshot_path)

            # 5. Mobile viewport test
            await page.set_viewport_size({'width': 375, 'height': 812})
            await asyncio.sleep(1)

            screenshot_path = self.screenshots_dir / f"iteration_{iteration_num}_{timestamp}_mobile_view.png"
            await page.screenshot(path=screenshot_path, quality=95)
            screenshots["mobile_view"] = str(screenshot_path)

            # 6. Dark mode test (if toggle exists)
            dark_mode_toggle = page.locator('[data-testid="dark-mode-toggle"]')
            if await dark_mode_toggle.count() > 0:
                await dark_mode_toggle.click()
                await asyncio.sleep(1)

                screenshot_path = self.screenshots_dir / f"iteration_{iteration_num}_{timestamp}_dark_mode.png"
                await page.screenshot(path=screenshot_path, quality=95)
                screenshots["dark_mode"] = str(screenshot_path)

            # 7. Interactive state - simulate user interaction
            await page.set_viewport_size({'width': 1920, 'height': 1080})
            play_button = page.locator('[data-testid="play-button"]')
            if await play_button.count() > 0:
                await play_button.click()
                await asyncio.sleep(2)  # Let animations play

                screenshot_path = self.screenshots_dir / f"iteration_{iteration_num}_{timestamp}_interactive_state.png"
                await page.screenshot(path=screenshot_path, quality=95)
                screenshots["interactive_state"] = str(screenshot_path)

        except Exception as e:
            print(f"Error during screenshot capture: {e}")

        finally:
            await browser.close()

        return screenshots

    async def capture_component_details(self, iteration_num: int) -> Dict[str, str]:
        """Capture detailed shots of key UI components for granular feedback."""
        browser, page = await self.setup_browser()
        component_screenshots = {}
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

        try:
            await page.goto(self.base_url)
            await page.wait_for_load_state('networkidle')
            await asyncio.sleep(2)

            # Component selectors with fallbacks
            components = {
                "header": [
                    '[data-testid="emergency-header"]',
                    '.emergency-header',
                    'header'
                ],
                "stage_progress": [
                    '[data-testid="stage-progress"]',
                    '.stage-progress-indicator',
                    '.flex.space-x-1'  # Stage buttons container
                ],
                "audio_visualizer": [
                    '[data-testid="audio-visualizer"]',
                    '.audio-visualizer',
                    '.h-32.bg-gradient-to-b'  # Audio viz container
                ],
                "threat_buttons": [
                    '[data-testid="threat-buttons"]',
                    '.grid.grid-cols-1.gap-4',  # Threat assessment buttons
                ],
                "ai_copilot": [
                    '[data-testid="ai-copilot"]',
                    '.bg-gradient-to-br.from-purple-900',  # AI copilot card
                ],
                "confidence_slider": [
                    '[data-testid="confidence-slider"]',
                    '[role="slider"]'
                ],
                "floating_panel": [
                    '[data-testid="floating-panel"]',
                    '.sticky.bottom-0'  # Bottom action panel
                ]
            }

            for component_name, selectors in components.items():
                element = None
                for selector in selectors:
                    try:
                        element = page.locator(selector).first
                        if await element.count() > 0:
                            break
                    except:
                        continue

                if element and await element.count() > 0:
                    try:
                        screenshot_path = self.screenshots_dir / f"iteration_{iteration_num}_{timestamp}_component_{component_name}.png"
                        await element.screenshot(path=screenshot_path, quality=95)
                        component_screenshots[component_name] = str(screenshot_path)
                    except Exception as e:
                        print(f"Failed to capture {component_name}: {e}")

        except Exception as e:
            print(f"Error during component capture: {e}")

        finally:
            await browser.close()

        return component_screenshots

    async def capture_accessibility_test(self, iteration_num: int) -> Dict[str, any]:
        """Test accessibility features and capture evidence."""
        browser, page = await self.setup_browser()
        accessibility_results = {}
        timestamp = datetime.now().strftime("%Y%m%d_%H%M%S")

        try:
            await page.goto(self.base_url)
            await page.wait_for_load_state('networkidle')

            # Test keyboard navigation
            await page.keyboard.press('Tab')
            await asyncio.sleep(0.5)
            screenshot_path = self.screenshots_dir / f"iteration_{iteration_num}_{timestamp}_keyboard_focus.png"
            await page.screenshot(path=screenshot_path, quality=95)
            accessibility_results["keyboard_navigation"] = str(screenshot_path)

            # Test high contrast mode (simulate)
            await page.add_style_tag(content="""
                * {
                    filter: contrast(200%) !important;
                    background-color: black !important;
                    color: white !important;
                }
            """)
            await asyncio.sleep(1)
            screenshot_path = self.screenshots_dir / f"iteration_{iteration_num}_{timestamp}_high_contrast.png"
            await page.screenshot(path=screenshot_path, quality=95)
            accessibility_results["high_contrast"] = str(screenshot_path)

            # Check for alt texts, aria labels, roles
            accessibility_audit = await page.evaluate("""
                () => {
                    const results = {
                        images_without_alt: [],
                        buttons_without_labels: [],
                        inputs_without_labels: [],
                        missing_headings: [],
                        aria_violations: []
                    };

                    // Check images
                    document.querySelectorAll('img').forEach((img, index) => {
                        if (!img.alt && !img.getAttribute('aria-label')) {
                            results.images_without_alt.push(index);
                        }
                    });

                    // Check buttons
                    document.querySelectorAll('button').forEach((btn, index) => {
                        if (!btn.textContent.trim() && !btn.getAttribute('aria-label')) {
                            results.buttons_without_labels.push(index);
                        }
                    });

                    // Check semantic structure
                    const headings = document.querySelectorAll('h1, h2, h3, h4, h5, h6');
                    if (headings.length === 0) {
                        results.missing_headings.push('No heading structure found');
                    }

                    return results;
                }
            """)

            accessibility_results["audit"] = accessibility_audit

        except Exception as e:
            print(f"Error during accessibility test: {e}")
            accessibility_results["error"] = str(e)

        finally:
            await browser.close()

        return accessibility_results

    def encode_screenshot_for_llm(self, screenshot_path: str) -> str:
        """Encode screenshot as base64 for LLM consumption."""
        try:
            with open(screenshot_path, 'rb') as img_file:
                return base64.b64encode(img_file.read()).decode('utf-8')
        except Exception as e:
            print(f"Error encoding screenshot {screenshot_path}: {e}")
            return ""

    async def run_full_capture_suite(self, iteration_num: int) -> Dict[str, any]:
        """Run complete screenshot capture suite for evaluation."""
        print(f"🔍 Running screenshot capture suite for iteration {iteration_num}")

        results = {
            "iteration": iteration_num,
            "timestamp": datetime.now().isoformat(),
            "screenshots": {},
            "components": {},
            "accessibility": {},
            "metadata": {
                "viewport_tested": "1920x1080, 375x812",
                "browser": "Chromium",
                "quality": "95%",
                "scale_factor": 2
            }
        }

        try:
            # Main interface screenshots
            print("📸 Capturing main interface screenshots...")
            results["screenshots"] = await self.capture_interface_screenshots(iteration_num)

            # Component detail shots
            print("🔍 Capturing component details...")
            results["components"] = await self.capture_component_details(iteration_num)

            # Accessibility tests
            print("♿ Running accessibility tests...")
            results["accessibility"] = await self.capture_accessibility_test(iteration_num)

            # Save results metadata
            results_file = self.screenshots_dir / f"iteration_{iteration_num}_results.json"
            with open(results_file, 'w') as f:
                json.dump(results, f, indent=2)

            print(f"✅ Screenshot capture complete! {len(results['screenshots'])} screenshots saved")

        except Exception as e:
            print(f"❌ Screenshot capture failed: {e}")
            results["error"] = str(e)

        return results

# Async function for external usage
async def capture_screenshots_for_iteration(iteration_num: int, base_url: str = "http://localhost:3000"):
    """Main entry point for screenshot capture."""
    automation = ScreenshotAutomation(base_url)
    return await automation.run_full_capture_suite(iteration_num)

if __name__ == "__main__":
    # Test script
    asyncio.run(capture_screenshots_for_iteration(1))
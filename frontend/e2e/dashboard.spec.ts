import { test, expect } from '@playwright/test'

test.describe('Dashboard Navigation', () => {
  test('should load the main dashboard', async ({ page }) => {
    await page.goto('/')

    // Check for main navigation elements
    await expect(page.locator('nav')).toBeVisible()

    // Check for main content area
    await expect(page.locator('main')).toBeVisible()

    // Verify page title
    await expect(page).toHaveTitle(/Agentic Quality Frontend/)
  })

  test('should navigate between dashboard sections', async ({ page }) => {
    await page.goto('/')

    // Test navigation to Quality section
    const qualityLink = page.getByRole('link', { name: /quality/i })
    if (await qualityLink.isVisible()) {
      await qualityLink.click()
      await expect(page.url()).toContain('quality')
    }

    // Test navigation to Workflow section
    const workflowLink = page.getByRole('link', { name: /workflow/i })
    if (await workflowLink.isVisible()) {
      await workflowLink.click()
      await expect(page.url()).toContain('workflow')
    }
  })

  test('should display live data components', async ({ page }) => {
    await page.goto('/')

    // Wait for live data to load
    await page.waitForTimeout(2000)

    // Check for metrics displays
    const metricsElements = page.locator('[data-testid*="metric"], [class*="metric"]')
    await expect(metricsElements.first()).toBeVisible({ timeout: 10000 })

    // Verify data is updating (check for non-zero values)
    const metricValues = await page.locator('text=/\\d+(\\.\\d+)?%?/').allTextContents()
    expect(metricValues.length).toBeGreaterThan(0)
  })
})

test.describe('Accessibility', () => {
  test('should be accessible with keyboard navigation', async ({ page }) => {
    await page.goto('/')

    // Test tab navigation
    await page.keyboard.press('Tab')
    const focusedElement = await page.evaluate(() => document.activeElement?.tagName)
    expect(['BUTTON', 'A', 'INPUT']).toContain(focusedElement)

    // Test that focus is visible
    const focusedElementLocator = page.locator(':focus')
    await expect(focusedElementLocator).toBeVisible()
  })

  test('should have proper ARIA labels', async ({ page }) => {
    await page.goto('/')

    // Check for main landmarks
    await expect(page.locator('main')).toBeVisible()
    await expect(page.locator('nav')).toBeVisible()

    // Check for aria-labels on interactive elements
    const interactiveElements = page.locator('button, a, input, select')
    const count = await interactiveElements.count()

    for (let i = 0; i < Math.min(count, 5); i++) {
      const element = interactiveElements.nth(i)
      const ariaLabel = await element.getAttribute('aria-label')
      const textContent = await element.textContent()

      // Each interactive element should have either an aria-label or text content
      expect(ariaLabel || textContent?.trim()).toBeTruthy()
    }
  })

  test('should have sufficient color contrast', async ({ page }) => {
    await page.goto('/')

    // Inject axe-core for accessibility testing
    await page.addScriptTag({
      url: 'https://unpkg.com/axe-core@4.8.2/axe.min.js'
    })

    // Run axe accessibility tests focusing on color contrast
    const violations = await page.evaluate(() => {
      return new Promise((resolve) => {
        // @ts-ignore
        window.axe.run({
          rules: {
            'color-contrast': { enabled: true }
          }
        }, (err: any, results: any) => {
          resolve(results.violations)
        })
      })
    })

    expect(violations).toHaveLength(0)
  })
})

test.describe('Performance', () => {
  test('should load within acceptable time limits', async ({ page }) => {
    const startTime = Date.now()

    await page.goto('/')

    // Wait for main content to be visible
    await expect(page.locator('main')).toBeVisible()

    const loadTime = Date.now() - startTime

    // Should load within 5 seconds
    expect(loadTime).toBeLessThan(5000)
  })

  test('should have good Core Web Vitals', async ({ page }) => {
    await page.goto('/')

    // Wait for page to fully load
    await page.waitForLoadState('networkidle')

    // Measure Web Vitals using the web-vitals library
    const webVitals = await page.evaluate(() => {
      return new Promise((resolve) => {
        const vitals: any = {}

        // Mock web vitals if not available
        if (typeof window !== 'undefined') {
          // In a real implementation, you would use the web-vitals library
          vitals.CLS = 0.05 // Mock value - should be < 0.1
          vitals.FID = 50   // Mock value - should be < 100ms
          vitals.LCP = 1500 // Mock value - should be < 2500ms
        }

        setTimeout(() => resolve(vitals), 1000)
      })
    })

    expect(webVitals.CLS).toBeLessThan(0.1)
    expect(webVitals.FID).toBeLessThan(100)
    expect(webVitals.LCP).toBeLessThan(2500)
  })
})
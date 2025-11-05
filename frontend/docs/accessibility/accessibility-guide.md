# ♿ Accessibility Guide

## Overview

Accessibility ensures our application is usable by people of all abilities and disabilities. We follow WCAG 2.1 AA guidelines and implement comprehensive testing to maintain high accessibility standards.

## Accessibility Standards

### WCAG 2.1 AA Compliance

We adhere to Web Content Accessibility Guidelines (WCAG) 2.1 Level AA, which includes:

#### **1. Perceivable**
- Provide text alternatives for images
- Provide captions and alternatives for multimedia
- Ensure sufficient color contrast
- Make content adaptable to different presentations

#### **2. Operable**
- Make all functionality keyboard accessible
- Give users enough time to read content
- Don't use content that causes seizures
- Help users navigate and find content

#### **3. Understandable**
- Make text readable and understandable
- Make content appear and operate predictably
- Help users avoid and correct mistakes

#### **4. Robust**
- Maximize compatibility with assistive technologies

## Implementation Standards

### 1. **Semantic HTML**

```tsx
// ✅ Good: Semantic structure
function ProjectDashboard() {
  return (
    <main>
      <header>
        <h1>Project Dashboard</h1>
        <nav aria-label="Dashboard navigation">
          <ul>
            <li><a href="/projects" aria-current="page">Projects</a></li>
            <li><a href="/reports">Reports</a></li>
          </ul>
        </nav>
      </header>

      <section aria-labelledby="metrics-heading">
        <h2 id="metrics-heading">Live Metrics</h2>
        <div role="group" aria-labelledby="metrics-heading">
          {/* Metrics content */}
        </div>
      </section>
    </main>
  )
}

// ❌ Bad: Non-semantic structure
function ProjectDashboard() {
  return (
    <div>
      <div>
        <div>Project Dashboard</div>
        <div>
          <div><a href="/projects">Projects</a></div>
          <div><a href="/reports">Reports</a></div>
        </div>
      </div>
    </div>
  )
}
```

### 2. **ARIA Labels and Roles**

```tsx
// ✅ Comprehensive ARIA implementation
function MetricCard({ title, value, trend }: MetricCardProps) {
  const trendDirection = trend > 0 ? 'increasing' : 'decreasing'
  const trendIcon = trend > 0 ? '↗️' : '↘️'

  return (
    <div
      role="img"
      aria-labelledby={`metric-${title}-title`}
      aria-describedby={`metric-${title}-description`}
      className="metric-card"
    >
      <h3 id={`metric-${title}-title`}>{title}</h3>
      <div className="metric-value" aria-live="polite">
        {value}
      </div>
      <div
        id={`metric-${title}-description`}
        aria-label={`${title} is ${trendDirection} by ${Math.abs(trend)}%`}
      >
        <span aria-hidden="true">{trendIcon}</span>
        <span className="sr-only">
          Trend: {trendDirection} by {Math.abs(trend)}%
        </span>
        {Math.abs(trend)}%
      </div>
    </div>
  )
}

// ✅ Interactive elements with proper labels
function SearchField({ onSearch }: { onSearch: (query: string) => void }) {
  const [query, setQuery] = useState('')

  return (
    <div role="search">
      <label htmlFor="search-projects" className="sr-only">
        Search projects
      </label>
      <input
        id="search-projects"
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && onSearch(query)}
        aria-describedby="search-instructions"
        placeholder="Search projects..."
      />
      <div id="search-instructions" className="sr-only">
        Press Enter to search, or use arrow keys to navigate suggestions
      </div>
      <button
        onClick={() => onSearch(query)}
        aria-label={`Search for ${query}`}
      >
        <SearchIcon aria-hidden="true" />
      </button>
    </div>
  )
}
```

### 3. **Keyboard Navigation**

```tsx
// ✅ Comprehensive keyboard support
function DataTable({ data }: { data: ProjectData[] }) {
  const [focusedRow, setFocusedRow] = useState(0)
  const [focusedCol, setFocusedCol] = useState(0)

  const handleKeyDown = (e: KeyboardEvent) => {
    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setFocusedRow(Math.min(focusedRow + 1, data.length - 1))
        break
      case 'ArrowUp':
        e.preventDefault()
        setFocusedRow(Math.max(focusedRow - 1, 0))
        break
      case 'ArrowRight':
        e.preventDefault()
        setFocusedCol(Math.min(focusedCol + 1, 3)) // 4 columns
        break
      case 'ArrowLeft':
        e.preventDefault()
        setFocusedCol(Math.max(focusedCol - 1, 0))
        break
      case 'Home':
        e.preventDefault()
        setFocusedRow(0)
        setFocusedCol(0)
        break
      case 'End':
        e.preventDefault()
        setFocusedRow(data.length - 1)
        setFocusedCol(3)
        break
    }
  }

  return (
    <table
      role="table"
      aria-label="Project data table"
      onKeyDown={handleKeyDown}
      tabIndex={0}
    >
      <thead>
        <tr>
          <th scope="col">Project Name</th>
          <th scope="col">Status</th>
          <th scope="col">Progress</th>
          <th scope="col">Actions</th>
        </tr>
      </thead>
      <tbody>
        {data.map((project, rowIndex) => (
          <tr
            key={project.id}
            aria-selected={rowIndex === focusedRow}
            className={rowIndex === focusedRow ? 'focused' : ''}
          >
            <td tabIndex={rowIndex === focusedRow && focusedCol === 0 ? 0 : -1}>
              {project.name}
            </td>
            <td tabIndex={rowIndex === focusedRow && focusedCol === 1 ? 0 : -1}>
              <StatusBadge status={project.status} />
            </td>
            <td tabIndex={rowIndex === focusedRow && focusedCol === 2 ? 0 : -1}>
              <ProgressBar value={project.progress} />
            </td>
            <td tabIndex={rowIndex === focusedRow && focusedCol === 3 ? 0 : -1}>
              <ActionsMenu project={project} />
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
```

### 4. **Live Regions for Dynamic Content**

```tsx
// ✅ Proper live region implementation
function LiveDataFeed() {
  const { metrics, isConnected, error } = useLiveData()
  const [announcements, setAnnouncements] = useState<string[]>([])

  // Announce significant changes
  useEffect(() => {
    if (metrics?.successRate && metrics.successRate < 95) {
      const message = `Alert: Success rate dropped to ${metrics.successRate}%`
      setAnnouncements(prev => [...prev.slice(-4), message]) // Keep last 5
    }
  }, [metrics?.successRate])

  return (
    <div>
      {/* Status announcements */}
      <div
        aria-live="assertive"
        aria-atomic="true"
        className="sr-only"
        role="status"
      >
        {error && `Error: ${error.message}`}
        {!isConnected && 'Connection lost. Attempting to reconnect...'}
      </div>

      {/* Polite updates */}
      <div
        aria-live="polite"
        aria-atomic="false"
        className="sr-only"
        role="log"
        aria-label="Live data updates"
      >
        {announcements.map((announcement, index) => (
          <div key={index}>{announcement}</div>
        ))}
      </div>

      {/* Connection status */}
      <div role="status" aria-live="polite">
        Connection: {isConnected ? 'Connected' : 'Disconnected'}
      </div>

      {/* Metrics display */}
      <div role="region" aria-labelledby="metrics-title">
        <h2 id="metrics-title">Live Performance Metrics</h2>
        {/* Metrics content */}
      </div>
    </div>
  )
}
```

### 5. **Color Contrast and Visual Design**

```css
/* ✅ WCAG AA compliant color scheme */
:root {
  /* Text colors - 4.5:1 contrast ratio minimum */
  --text-primary: #1a1a1a;        /* 15.3:1 on white */
  --text-secondary: #525252;       /* 7.7:1 on white */
  --text-muted: #737373;          /* 4.6:1 on white */

  /* Background colors */
  --bg-primary: #ffffff;
  --bg-secondary: #f9fafb;
  --bg-accent: #f3f4f6;

  /* Status colors with sufficient contrast */
  --success: #059669;             /* 4.5:1 on white */
  --warning: #d97706;             /* 4.5:1 on white */
  --error: #dc2626;               /* 7.2:1 on white */
  --info: #2563eb;                /* 7.7:1 on white */

  /* Focus indicators */
  --focus-ring: 0 0 0 2px #2563eb;
  --focus-ring-offset: 0 0 0 2px #ffffff;
}

/* Focus indicators */
.focus-visible {
  outline: none;
  box-shadow: var(--focus-ring-offset), var(--focus-ring);
}

/* High contrast mode support */
@media (prefers-contrast: high) {
  :root {
    --text-primary: #000000;
    --bg-primary: #ffffff;
    --success: #006400;
    --error: #8b0000;
  }
}

/* Reduced motion support */
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
}
```

## Testing Accessibility

### 1. **Automated Testing with axe-core**

```typescript
// src/test/accessibility.test.tsx
import { render } from '@testing-library/react'
import { axe, toHaveNoViolations } from 'jest-axe'
import { ProjectDashboard } from '../components/ProjectDashboard'

expect.extend(toHaveNoViolations)

describe('Accessibility Tests', () => {
  it('should not have accessibility violations', async () => {
    const { container } = render(<ProjectDashboard />)
    const results = await axe(container)
    expect(results).toHaveNoViolations()
  })

  it('should have proper heading structure', () => {
    const { container } = render(<ProjectDashboard />)

    const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6')
    expect(headings[0].tagName).toBe('H1')

    // Verify heading hierarchy
    let previousLevel = 0
    headings.forEach((heading) => {
      const level = parseInt(heading.tagName.substring(1))
      expect(level).toBeLessThanOrEqual(previousLevel + 1)
      previousLevel = level
    })
  })

  it('should have proper ARIA labels', () => {
    const { container } = render(<ProjectDashboard />)

    // Check for proper landmarks
    expect(container.querySelector('[role="main"], main')).toBeInTheDocument()
    expect(container.querySelector('[role="navigation"], nav')).toBeInTheDocument()

    // Check interactive elements have labels
    const buttons = container.querySelectorAll('button')
    buttons.forEach((button) => {
      expect(
        button.getAttribute('aria-label') ||
        button.getAttribute('aria-labelledby') ||
        button.textContent?.trim()
      ).toBeTruthy()
    })
  })
})
```

### 2. **Playwright Accessibility Testing**

```typescript
// e2e/accessibility.spec.ts
import { test, expect } from '@playwright/test'
import { injectAxe, checkA11y } from '@axe-core/playwright'

test.describe('Accessibility Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/')
    await injectAxe(page)
  })

  test('should not have accessibility violations', async ({ page }) => {
    await checkA11y(page, null, {
      detailedReport: true,
      detailedReportOptions: { html: true }
    })
  })

  test('should be navigable with keyboard', async ({ page }) => {
    // Test tab navigation
    await page.keyboard.press('Tab')
    let focusedElement = await page.evaluate(() => document.activeElement?.tagName)
    expect(['BUTTON', 'A', 'INPUT', 'SELECT']).toContain(focusedElement)

    // Test that all interactive elements are reachable
    const interactiveElements = await page.locator('button, a, input, select, [tabindex="0"]').count()

    for (let i = 0; i < interactiveElements; i++) {
      await page.keyboard.press('Tab')
      const focused = page.locator(':focus')
      await expect(focused).toBeVisible()
    }
  })

  test('should support screen reader navigation', async ({ page }) => {
    // Test landmark navigation
    const landmarks = await page.locator('[role="main"], [role="navigation"], [role="banner"], [role="contentinfo"], main, nav, header, footer').count()
    expect(landmarks).toBeGreaterThan(0)

    // Test heading structure
    const headings = await page.locator('h1, h2, h3, h4, h5, h6').count()
    expect(headings).toBeGreaterThan(0)

    // Verify h1 exists and is unique
    const h1Count = await page.locator('h1').count()
    expect(h1Count).toBe(1)
  })

  test('should have sufficient color contrast', async ({ page }) => {
    await checkA11y(page, null, {
      rules: {
        'color-contrast': { enabled: true }
      }
    })
  })

  test('should work with high contrast mode', async ({ page }) => {
    // Simulate high contrast mode
    await page.emulateMedia({ forcedColors: 'active' })

    // Verify content is still visible and functional
    await expect(page.locator('main')).toBeVisible()
    await expect(page.locator('nav')).toBeVisible()

    // Test that focus indicators are visible
    await page.keyboard.press('Tab')
    const focusedElement = page.locator(':focus')
    await expect(focusedElement).toBeVisible()
  })
})
```

### 3. **Manual Testing Checklist**

#### **Screen Reader Testing**
- [ ] Content is announced in logical order
- [ ] All images have meaningful alt text
- [ ] Form labels are properly associated
- [ ] Status updates are announced
- [ ] Navigation is clear and consistent

#### **Keyboard Navigation Testing**
- [ ] All interactive elements are reachable via Tab
- [ ] Tab order is logical
- [ ] Custom components support arrow keys when appropriate
- [ ] Escape key dismisses modals/menus
- [ ] Enter/Space activate buttons

#### **Visual Testing**
- [ ] Focus indicators are clearly visible
- [ ] Content is readable at 200% zoom
- [ ] Color is not the only way information is conveyed
- [ ] Text contrast meets WCAG AA standards

## Accessibility Utilities

### 1. **Screen Reader Only Content**

```css
/* Screen reader only text */
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}

/* Show when focused */
.sr-only:focus {
  position: static;
  width: auto;
  height: auto;
  padding: inherit;
  margin: inherit;
  overflow: visible;
  clip: auto;
  white-space: normal;
}
```

### 2. **Focus Management Hook**

```typescript
// hooks/useFocusManagement.ts
import { useEffect, useRef } from 'react'

export function useFocusManagement(isOpen: boolean, closeOnEscape = true) {
  const containerRef = useRef<HTMLElement>(null)
  const previousActiveElement = useRef<HTMLElement | null>(null)

  useEffect(() => {
    if (isOpen) {
      // Store the currently focused element
      previousActiveElement.current = document.activeElement as HTMLElement

      // Focus the container or first focusable element
      const container = containerRef.current
      if (container) {
        const firstFocusable = container.querySelector<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
        )
        firstFocusable?.focus()
      }

      // Trap focus within container
      const handleKeyDown = (e: KeyboardEvent) => {
        if (e.key === 'Tab') {
          const focusableElements = container?.querySelectorAll<HTMLElement>(
            'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
          )

          if (focusableElements && focusableElements.length > 0) {
            const firstElement = focusableElements[0]
            const lastElement = focusableElements[focusableElements.length - 1]

            if (e.shiftKey) {
              if (document.activeElement === firstElement) {
                e.preventDefault()
                lastElement.focus()
              }
            } else {
              if (document.activeElement === lastElement) {
                e.preventDefault()
                firstElement.focus()
              }
            }
          }
        }

        if (closeOnEscape && e.key === 'Escape') {
          // Handle escape key
          previousActiveElement.current?.focus()
        }
      }

      document.addEventListener('keydown', handleKeyDown)
      return () => document.removeEventListener('keydown', handleKeyDown)
    } else {
      // Return focus to previously focused element
      previousActiveElement.current?.focus()
    }
  }, [isOpen, closeOnEscape])

  return containerRef
}
```

### 3. **Accessible Form Components**

```typescript
// components/ui/AccessibleForm.tsx
interface FormFieldProps {
  label: string
  error?: string
  hint?: string
  required?: boolean
  children: React.ReactElement
}

export function FormField({ label, error, hint, required, children }: FormFieldProps) {
  const id = useId()
  const errorId = `${id}-error`
  const hintId = `${id}-hint`

  const describedBy = [
    hint && hintId,
    error && errorId
  ].filter(Boolean).join(' ')

  return (
    <div className="form-field">
      <label htmlFor={id} className="form-label">
        {label}
        {required && <span aria-label="required" className="text-red-500">*</span>}
      </label>

      {hint && (
        <div id={hintId} className="form-hint">
          {hint}
        </div>
      )}

      {React.cloneElement(children, {
        id,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? 'true' : undefined,
        'aria-required': required
      })}

      {error && (
        <div id={errorId} className="form-error" role="alert">
          {error}
        </div>
      )}
    </div>
  )
}
```

## Common Accessibility Issues

### 1. **Missing Alt Text**
```tsx
// ❌ Bad
<img src="chart.png" />

// ✅ Good
<img src="chart.png" alt="Performance chart showing 95% success rate" />

// ✅ Decorative images
<img src="decoration.png" alt="" />
```

### 2. **Poor Focus Management**
```tsx
// ❌ Bad: Modal doesn't trap focus
function Modal({ children, onClose }: ModalProps) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-content">
        {children}
      </div>
    </div>
  )
}

// ✅ Good: Modal traps focus and manages it properly
function Modal({ children, onClose }: ModalProps) {
  const containerRef = useFocusManagement(true, true)

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        ref={containerRef}
        className="modal-content"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
      >
        {children}
      </div>
    </div>
  )
}
```

### 3. **Inaccessible Custom Components**
```tsx
// ❌ Bad: No keyboard support or ARIA
function CustomButton({ onClick, children }: any) {
  return (
    <div className="custom-button" onClick={onClick}>
      {children}
    </div>
  )
}

// ✅ Good: Full accessibility support
function CustomButton({ onClick, children, ...props }: ButtonProps) {
  return (
    <button
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault()
          onClick?.(e as any)
        }
      }}
      {...props}
    >
      {children}
    </button>
  )
}
```

## Resources

- [WCAG 2.1 Guidelines](https://www.w3.org/WAI/WCAG21/quickref/)
- [ARIA Authoring Practices Guide](https://www.w3.org/WAI/ARIA/apg/)
- [axe-core Documentation](https://github.com/dequelabs/axe-core)
- [WebAIM Screen Reader Testing](https://webaim.org/articles/screenreader_testing/)
- [Color Contrast Checker](https://webaim.org/resources/contrastchecker/)
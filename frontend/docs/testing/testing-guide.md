# 🧪 Testing Guide

## Overview

This project uses a comprehensive testing strategy with multiple layers of testing to ensure code quality, reliability, and performance.

## Testing Stack

### Unit & Integration Testing
- **Vitest**: Fast unit test runner with TypeScript support
- **React Testing Library**: Component testing with user-centric approach
- **Jest DOM**: Extended matchers for DOM testing

### End-to-End Testing
- **Playwright**: Cross-browser E2E testing
- **Accessibility testing**: Built-in axe-core integration

### Performance Testing
- **Lighthouse CI**: Automated performance auditing
- **Web Vitals**: Core Web Vitals monitoring

## Quick Start

```bash
# Run all unit tests
npm run test

# Run tests in watch mode
npm run test:watch

# Run tests with coverage
npm run test:coverage

# Run E2E tests
npm run test:e2e

# Open E2E test UI
npm run test:e2e:ui
```

## Project Structure

```
├── src/
│   ├── test/
│   │   ├── setup.ts              # Global test configuration
│   │   ├── utils.tsx             # Test utilities and helpers
│   │   └── mocks/                # Mock implementations
│   ├── components/
│   │   └── **/*.test.tsx         # Component tests
│   └── data/
│       └── **/*.test.ts          # Data layer tests
├── e2e/
│   ├── dashboard.spec.ts         # E2E test specs
│   └── accessibility.spec.ts    # Accessibility tests
├── vitest.config.ts              # Vitest configuration
├── playwright.config.ts          # Playwright configuration
└── lighthouserc.json            # Lighthouse CI configuration
```

## Writing Tests

### Unit Tests

```typescript
// Component test example
import { render, screen, waitFor } from '../test/utils'
import { ProjectCard } from './ProjectCard'

describe('ProjectCard', () => {
  it('shows loading state initially', () => {
    render(<ProjectCard projectId="test-123" />)
    expect(screen.getByRole('progressbar')).toBeInTheDocument()
  })

  it('displays project data when loaded', async () => {
    const mockProject = {
      id: 'test-123',
      name: 'Test Project',
      metrics: { /* ... */ }
    }

    render(<ProjectCard projectId="test-123" data={mockProject} />)

    await waitFor(() => {
      expect(screen.getByText('Test Project')).toBeInTheDocument()
    })
  })

  it('handles errors gracefully', async () => {
    render(<ProjectCard projectId="invalid-id" />)

    await waitFor(() => {
      expect(screen.getByRole('alert')).toBeInTheDocument()
      expect(screen.getByText(/error loading project/i)).toBeInTheDocument()
    })
  })
})
```

### Hook Tests

```typescript
// Hook test example
import { renderHook, waitFor } from '@testing-library/react'
import { useLiveData } from './useLiveData'

describe('useLiveData', () => {
  it('connects and receives data', async () => {
    const { result } = renderHook(() => useLiveData())

    await waitFor(() => {
      expect(result.current.isConnected).toBe(true)
    })

    await waitFor(() => {
      expect(result.current.metrics).not.toBeNull()
      expect(result.current.metrics?.throughput).toBeGreaterThan(0)
    })
  })
})
```

### E2E Tests

```typescript
// E2E test example
import { test, expect } from '@playwright/test'

test('dashboard loads and displays live data', async ({ page }) => {
  await page.goto('/')

  // Wait for main content
  await expect(page.locator('main')).toBeVisible()

  // Wait for live data to load
  await page.waitForTimeout(2000)

  // Verify metrics are displayed
  const metrics = page.locator('[data-testid*="metric"]')
  await expect(metrics.first()).toBeVisible()

  // Verify data is realistic (not all zeros)
  const metricValues = await page.locator('text=/\\d+(\\.\\d+)?%?/').allTextContents()
  expect(metricValues.some(val => parseFloat(val) > 0)).toBe(true)
})
```

## Testing Best Practices

### 1. Test Structure (AAA Pattern)
```typescript
it('should do something', () => {
  // Arrange - Set up test data and conditions
  const mockData = { id: '1', name: 'Test' }

  // Act - Perform the action being tested
  render(<Component data={mockData} />)

  // Assert - Verify the expected outcome
  expect(screen.getByText('Test')).toBeInTheDocument()
})
```

### 2. Test User Behavior, Not Implementation
```typescript
// ❌ Testing implementation details
expect(component.state.isLoading).toBe(false)

// ✅ Testing user-visible behavior
expect(screen.getByText('Data loaded')).toBeInTheDocument()
expect(screen.queryByRole('progressbar')).not.toBeInTheDocument()
```

### 3. Use Data Test IDs Sparingly
```typescript
// ✅ Prefer semantic queries
expect(screen.getByRole('button', { name: /save/i })).toBeInTheDocument()

// ⚠️ Use data-testid only when semantic queries aren't possible
expect(screen.getByTestId('complex-chart')).toBeInTheDocument()
```

### 4. Mock External Dependencies
```typescript
// Mock API calls
vi.mock('../api/projects', () => ({
  fetchProject: vi.fn(() => Promise.resolve(mockProject))
}))

// Mock live data
vi.mock('../hooks/useLiveData', () => ({
  useLiveData: () => ({
    metrics: mockMetrics,
    isConnected: true,
    error: null
  })
}))
```

## Coverage Requirements

We maintain high test coverage standards:

- **Statements**: 80% minimum
- **Branches**: 80% minimum
- **Functions**: 80% minimum
- **Lines**: 80% minimum

### Generating Coverage Reports

```bash
npm run test:coverage
```

Coverage reports are generated in multiple formats:
- **Text**: Console output
- **JSON**: `coverage/coverage-final.json`
- **HTML**: `coverage/index.html`

## Continuous Integration

### GitHub Actions Integration

Our CI pipeline runs comprehensive tests:

```yaml
# .github/workflows/ci.yml
- name: Run unit tests
  run: npm run test:run

- name: Run tests with coverage
  run: npm run test:coverage

- name: Run E2E tests
  run: npm run test:e2e
```

### Quality Gates

Tests must pass for:
- ✅ All unit tests
- ✅ Coverage thresholds met
- ✅ E2E tests pass
- ✅ No accessibility violations
- ✅ Performance benchmarks met

## Debugging Tests

### Vitest Debugging
```bash
# Run tests in debug mode
npm run test -- --reporter=verbose

# Run specific test file
npm run test -- src/components/ProjectCard.test.tsx

# Run tests matching pattern
npm run test -- --grep="loading state"
```

### Playwright Debugging
```bash
# Run with UI mode
npm run test:e2e:ui

# Run in debug mode
npx playwright test --debug

# Generate trace
npx playwright test --trace on
```

## Performance Testing

### Web Vitals Monitoring

```typescript
import { initWebVitals } from '../utils/webVitals'

test('should have good Core Web Vitals', async () => {
  const vitals = await initWebVitals()

  expect(vitals.LCP?.rating).toBe('good')
  expect(vitals.FID?.rating).toBe('good')
  expect(vitals.CLS?.rating).toBe('good')
})
```

### Lighthouse Integration

Automated performance testing runs on every PR:

```json
{
  "assert": {
    "assertions": {
      "categories:performance": ["error", {"minScore": 0.85}],
      "categories:accessibility": ["error", {"minScore": 0.9}],
      "first-contentful-paint": ["error", {"maxNumericValue": 2000}],
      "largest-contentful-paint": ["error", {"maxNumericValue": 3000}]
    }
  }
}
```

## Common Issues & Solutions

### 1. Tests Timing Out

```typescript
// Increase timeout for slow operations
await waitFor(() => {
  expect(screen.getByText('Loaded')).toBeInTheDocument()
}, { timeout: 10000 })
```

### 2. Async State Updates

```typescript
// Wait for state updates
await waitFor(() => {
  expect(screen.getByText('Success')).toBeInTheDocument()
})

// Or wait for element to disappear
await waitForElementToBeRemoved(screen.getByText('Loading...'))
```

### 3. Mock Cleanup

```typescript
// Clean up mocks between tests
beforeEach(() => {
  vi.clearAllMocks()
})
```

## Resources

- [Vitest Documentation](https://vitest.dev/)
- [React Testing Library Guide](https://testing-library.com/docs/react-testing-library/intro/)
- [Playwright Documentation](https://playwright.dev/)
- [Testing Best Practices](https://kentcdodds.com/blog/common-mistakes-with-react-testing-library)
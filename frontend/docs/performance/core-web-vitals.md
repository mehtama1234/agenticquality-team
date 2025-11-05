# ⚡ Core Web Vitals Guide

## Overview

Core Web Vitals are a set of real-world, user-centered metrics that quantify key aspects of user experience. They measure loading performance, interactivity, and visual stability of web pages.

## The Three Core Web Vitals

### 1. **Largest Contentful Paint (LCP)**
**Measures**: Loading performance
**Good**: ≤ 2.5 seconds
**Needs Improvement**: 2.5s - 4.0s
**Poor**: > 4.0 seconds

LCP measures when the largest content element becomes visible in the viewport.

#### Common LCP Elements:
- `<img>` elements
- `<video>` elements with poster images
- Elements with background images loaded via CSS
- Block-level text elements

#### Optimization Strategies:
```typescript
// 1. Optimize images
<img
  src="hero-image.webp"
  alt="Hero image"
  loading="eager"           // Load immediately
  fetchpriority="high"      // High priority resource
  width={800}
  height={600}
/>

// 2. Preload critical resources
<link rel="preload" href="/fonts/inter.woff2" as="font" type="font/woff2" crossorigin />
<link rel="preload" href="/images/hero.webp" as="image" />

// 3. Use resource hints
<link rel="dns-prefetch" href="//api.agenticquality.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
```

### 2. **First Input Delay (FID)**
**Measures**: Interactivity
**Good**: ≤ 100 milliseconds
**Needs Improvement**: 100ms - 300ms
**Poor**: > 300 milliseconds

FID measures the time from when a user first interacts with your site to when the browser responds.

#### Optimization Strategies:
```typescript
// 1. Code splitting and lazy loading
const LiveOperations = lazy(() => import('./LiveOperations'))
const QualityDashboard = lazy(() => import('./QualityDashboard'))

function App() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <Routes>
        <Route path="/operations" element={<LiveOperations />} />
        <Route path="/quality" element={<QualityDashboard />} />
      </Routes>
    </Suspense>
  )
}

// 2. Optimize JavaScript execution
// Use Web Workers for heavy computations
const worker = new Worker('/workers/data-processing.js')
worker.postMessage(largeDataSet)

// 3. Debounce expensive operations
const debouncedSearch = useCallback(
  debounce((query: string) => {
    performSearch(query)
  }, 300),
  []
)
```

### 3. **Cumulative Layout Shift (CLS)**
**Measures**: Visual stability
**Good**: ≤ 0.1
**Needs Improvement**: 0.1 - 0.25
**Poor**: > 0.25

CLS measures unexpected layout shifts that occur during the entire lifespan of the page.

#### Optimization Strategies:
```typescript
// 1. Always include size attributes on images and videos
<img
  src="chart.png"
  alt="Performance chart"
  width={400}
  height={300}     // Prevents layout shift
  className="w-full h-auto"
/>

// 2. Reserve space for dynamic content
const ChartContainer = styled.div`
  min-height: 400px;     // Reserve space before chart loads
  display: flex;
  align-items: center;
  justify-content: center;
`

// 3. Use CSS containment
.chart-container {
  contain: layout style paint;
}

// 4. Avoid inserting content above existing content
// ❌ Bad: Content jumps when notification appears
function NotificationBad() {
  return (
    <div>
      {showNotification && <Alert>New data available!</Alert>}
      <MainContent />
    </div>
  )
}

// ✅ Good: Fixed position notification
function NotificationGood() {
  return (
    <div>
      <MainContent />
      {showNotification && (
        <Alert className="fixed top-4 right-4">
          New data available!
        </Alert>
      )}
    </div>
  )
}
```

## Implementation in Our App

### Web Vitals Monitoring

```typescript
// src/utils/webVitals.ts
import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals'

export function initWebVitals(): Promise<WebVitalsData> {
  return new Promise((resolve) => {
    const vitals: WebVitalsData = {}

    function handleMetric(metric: any) {
      const webVitalMetric: WebVitalMetric = {
        name: metric.name,
        value: metric.value,
        rating: getRating(metric.name, metric.value),
        timestamp: Date.now()
      }

      vitals[metric.name] = webVitalMetric
      sendToAnalytics(webVitalMetric)
    }

    // Initialize measurement
    getCLS(handleMetric)
    getFID(handleMetric)
    getFCP(handleMetric)
    getLCP(handleMetric)
    getTTFB(handleMetric)
  })
}
```

### Performance Monitoring Hook

```typescript
// Usage in components
function App() {
  const { vitals, isLoading } = useWebVitals()

  useEffect(() => {
    if (!isLoading && vitals.LCP?.rating === 'poor') {
      console.warn('Poor LCP detected:', vitals.LCP.value)
      // Send alert to monitoring system
    }
  }, [vitals, isLoading])

  return (
    <div>
      {/* App content */}
      {process.env.NODE_ENV === 'development' && (
        <PerformanceDebugger vitals={vitals} />
      )}
    </div>
  )
}
```

## Optimization Strategies by Component

### 1. **Live Data Components**

```typescript
// Optimize frequent updates
const LiveMetricsDisplay = React.memo(({ metrics }: { metrics: QualityMetrics }) => {
  // Memoize expensive calculations
  const chartData = useMemo(() => {
    return transformMetricsToChartData(metrics)
  }, [metrics.throughput, metrics.successRate]) // Only recalculate on specific changes

  return (
    <div className="min-h-[300px]"> {/* Reserve space */}
      <Chart data={chartData} />
    </div>
  )
}, (prev, next) => {
  // Custom comparison for memo
  return prev.metrics.timestamp === next.metrics.timestamp
})
```

### 2. **Data Visualization**

```typescript
// Lazy load heavy chart libraries
const HeavyChart = lazy(() => import('./HeavyChart'))

function ChartContainer({ data }: { data: ChartData }) {
  return (
    <div className="h-96"> {/* Fixed height prevents CLS */}
      <Suspense fallback={<ChartSkeleton />}>
        <HeavyChart data={data} />
      </Suspense>
    </div>
  )
}

// Skeleton component maintains layout
function ChartSkeleton() {
  return (
    <div className="h-96 bg-gray-100 rounded animate-pulse">
      <div className="h-8 bg-gray-200 rounded mb-4"></div>
      <div className="h-64 bg-gray-200 rounded"></div>
    </div>
  )
}
```

### 3. **Navigation Components**

```typescript
// Preload route components on hover
function NavigationLink({ to, children }: { to: string; children: React.ReactNode }) {
  const handleMouseEnter = () => {
    // Preload the route component
    import(`../pages${to}`)
  }

  return (
    <Link
      to={to}
      onMouseEnter={handleMouseEnter}
      className="nav-link"
    >
      {children}
    </Link>
  )
}
```

## Performance Budget

### Bundle Size Limits

```javascript
// vite.config.ts
export default defineConfig({
  build: {
    rollupOptions: {
      output: {
        manualChunks: {
          // Vendor chunks
          'vendor-react': ['react', 'react-dom'],
          'vendor-ui': ['@radix-ui/react-dialog', '@radix-ui/react-dropdown-menu'],
          'vendor-charts': ['d3', 'recharts'],

          // Feature chunks
          'quality-components': ['./components/quality/*'],
          'workflow-components': ['./components/workflow/*']
        }
      }
    },
    chunkSizeWarningLimit: 500 // 500KB warning
  }
})
```

### Performance Assertions

```json
// lighthouserc.json
{
  "ci": {
    "assert": {
      "assertions": {
        "first-contentful-paint": ["error", {"maxNumericValue": 1800}],
        "largest-contentful-paint": ["error", {"maxNumericValue": 2500}],
        "cumulative-layout-shift": ["error", {"maxNumericValue": 0.1}],
        "total-blocking-time": ["error", {"maxNumericValue": 150}],
        "speed-index": ["error", {"maxNumericValue": 3000}]
      }
    }
  }
}
```

## Monitoring & Alerts

### Real User Monitoring (RUM)

```typescript
// Send vitals to analytics
function sendToAnalytics(metric: WebVitalMetric) {
  // Google Analytics 4
  if (typeof gtag !== 'undefined') {
    gtag('event', metric.name, {
      event_category: 'Web Vitals',
      event_label: metric.rating,
      value: Math.round(metric.value),
      non_interaction: true
    })
  }

  // Custom analytics endpoint
  fetch('/api/analytics/web-vitals', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      metric: metric.name,
      value: metric.value,
      rating: metric.rating,
      url: window.location.href,
      userAgent: navigator.userAgent,
      timestamp: metric.timestamp
    })
  })
}
```

### Performance Dashboard

```typescript
// Admin dashboard for monitoring performance
function PerformanceDashboard() {
  const { data: vitalsData } = useQuery({
    queryKey: ['web-vitals-dashboard'],
    queryFn: () => fetch('/api/analytics/web-vitals/summary').then(r => r.json())
  })

  return (
    <div className="space-y-6">
      <VitalCard
        title="Largest Contentful Paint"
        value={vitalsData?.lcp?.p75}
        threshold={2500}
        unit="ms"
      />
      <VitalCard
        title="First Input Delay"
        value={vitalsData?.fid?.p75}
        threshold={100}
        unit="ms"
      />
      <VitalCard
        title="Cumulative Layout Shift"
        value={vitalsData?.cls?.p75}
        threshold={0.1}
        unit=""
      />
    </div>
  )
}
```

## Performance Testing

### Automated Testing

```typescript
// e2e/performance.spec.ts
import { test, expect } from '@playwright/test'

test('should meet Core Web Vitals thresholds', async ({ page }) => {
  await page.goto('/')

  // Wait for page to fully load
  await page.waitForLoadState('networkidle')

  // Measure Web Vitals
  const vitals = await page.evaluate(() => {
    return new Promise((resolve) => {
      const metrics = {}

      // Measure LCP
      new PerformanceObserver((list) => {
        const entries = list.getEntries()
        const lastEntry = entries[entries.length - 1]
        metrics.LCP = lastEntry.startTime
      }).observe({ entryTypes: ['largest-contentful-paint'] })

      // Wait and resolve
      setTimeout(() => resolve(metrics), 3000)
    })
  })

  expect(vitals.LCP).toBeLessThan(2500)
})
```

### Load Testing

```bash
# K6 load testing script
import http from 'k6/http'
import { check } from 'k6'

export let options = {
  stages: [
    { duration: '2m', target: 100 },
    { duration: '5m', target: 100 },
    { duration: '2m', target: 200 },
    { duration: '5m', target: 200 },
    { duration: '2m', target: 0 }
  ]
}

export default function() {
  let response = http.get('https://app.agenticquality.com')
  check(response, {
    'status is 200': (r) => r.status === 200,
    'page loads in < 2s': (r) => r.timings.duration < 2000
  })
}
```

## Common Performance Issues

### 1. **Large JavaScript Bundles**

```bash
# Analyze bundle
npm run build:analyze

# Solutions:
# - Code splitting
# - Tree shaking
# - Remove unused dependencies
# - Use dynamic imports
```

### 2. **Unoptimized Images**

```bash
# Convert to modern formats
npm install -g @squoosh/cli
squoosh-cli --webp --oxipng images/*.png

# Use responsive images
<picture>
  <source srcset="hero-small.webp" media="(max-width: 768px)" />
  <source srcset="hero-large.webp" media="(min-width: 769px)" />
  <img src="hero-fallback.jpg" alt="Hero image" />
</picture>
```

### 3. **Render-Blocking Resources**

```html
<!-- Critical CSS inline -->
<style>
  /* Critical above-the-fold styles */
</style>

<!-- Non-critical CSS deferred -->
<link rel="preload" href="/styles/non-critical.css" as="style" onload="this.onload=null;this.rel='stylesheet'">
<noscript><link rel="stylesheet" href="/styles/non-critical.css"></noscript>
```

## Resources

- [Web Vitals Documentation](https://web.dev/vitals/)
- [Core Web Vitals Tools](https://web.dev/vitals-tools/)
- [Lighthouse Performance Auditing](https://developers.google.com/web/tools/lighthouse)
- [Chrome DevTools Performance](https://developers.google.com/web/tools/chrome-devtools/performance)
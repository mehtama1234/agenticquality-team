import { getCLS, getFID, getFCP, getLCP, getTTFB } from 'web-vitals'

export interface WebVitalMetric {
  name: string
  value: number
  rating: 'good' | 'needs-improvement' | 'poor'
  timestamp: number
}

export interface WebVitalsData {
  CLS?: WebVitalMetric
  FID?: WebVitalMetric
  FCP?: WebVitalMetric
  LCP?: WebVitalMetric
  TTFB?: WebVitalMetric
}

// Thresholds based on Core Web Vitals recommendations
const THRESHOLDS = {
  CLS: { good: 0.1, poor: 0.25 },
  FID: { good: 100, poor: 300 },
  FCP: { good: 1800, poor: 3000 },
  LCP: { good: 2500, poor: 4000 },
  TTFB: { good: 800, poor: 1800 }
}

function getRating(name: keyof typeof THRESHOLDS, value: number): 'good' | 'needs-improvement' | 'poor' {
  const threshold = THRESHOLDS[name]
  if (value <= threshold.good) return 'good'
  if (value <= threshold.poor) return 'needs-improvement'
  return 'poor'
}

function sendToAnalytics(metric: WebVitalMetric) {
  // Send to your analytics service
  console.log('Web Vital:', metric)

  // Example: Send to Google Analytics
  if (typeof gtag !== 'undefined') {
    gtag('event', metric.name, {
      event_category: 'Web Vitals',
      event_label: metric.rating,
      value: Math.round(metric.value),
      non_interaction: true
    })
  }

  // Example: Send to custom analytics endpoint
  if (process.env.NODE_ENV === 'production') {
    fetch('/api/analytics/web-vitals', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(metric)
    }).catch(err => console.error('Failed to send web vital:', err))
  }
}

export function initWebVitals(): Promise<WebVitalsData> {
  return new Promise((resolve) => {
    const vitals: WebVitalsData = {}
    let metricsReceived = 0
    const totalMetrics = 5

    function handleMetric(metric: any) {
      const webVitalMetric: WebVitalMetric = {
        name: metric.name,
        value: metric.value,
        rating: getRating(metric.name as keyof typeof THRESHOLDS, metric.value),
        timestamp: Date.now()
      }

      vitals[metric.name as keyof WebVitalsData] = webVitalMetric
      sendToAnalytics(webVitalMetric)

      metricsReceived++
      if (metricsReceived >= totalMetrics) {
        resolve(vitals)
      }
    }

    // Initialize web vitals measurement
    getCLS(handleMetric)
    getFID(handleMetric)
    getFCP(handleMetric)
    getLCP(handleMetric)
    getTTFB(handleMetric)

    // Fallback timeout in case not all metrics are received
    setTimeout(() => {
      resolve(vitals)
    }, 10000)
  })
}

export function useWebVitals() {
  const [vitals, setVitals] = React.useState<WebVitalsData>({})
  const [isLoading, setIsLoading] = React.useState(true)

  React.useEffect(() => {
    initWebVitals().then((data) => {
      setVitals(data)
      setIsLoading(false)
    })
  }, [])

  return { vitals, isLoading }
}

// Performance monitoring utilities
export class PerformanceMonitor {
  private static instance: PerformanceMonitor
  private metrics: Map<string, number> = new Map()

  static getInstance(): PerformanceMonitor {
    if (!PerformanceMonitor.instance) {
      PerformanceMonitor.instance = new PerformanceMonitor()
    }
    return PerformanceMonitor.instance
  }

  markStart(name: string) {
    this.metrics.set(`${name}-start`, performance.now())
  }

  markEnd(name: string): number {
    const startTime = this.metrics.get(`${name}-start`)
    if (!startTime) {
      console.warn(`No start mark found for ${name}`)
      return 0
    }

    const duration = performance.now() - startTime
    this.metrics.set(`${name}-duration`, duration)

    console.log(`Performance: ${name} took ${duration.toFixed(2)}ms`)
    return duration
  }

  getMetric(name: string): number | undefined {
    return this.metrics.get(name)
  }

  getAllMetrics(): Record<string, number> {
    return Object.fromEntries(this.metrics)
  }

  measureComponentRender<T extends React.ComponentType<any>>(
    Component: T,
    name?: string
  ): T {
    const componentName = name || Component.displayName || Component.name || 'Component'

    return React.forwardRef((props: any, ref: any) => {
      React.useEffect(() => {
        this.markStart(`${componentName}-render`)
        return () => {
          this.markEnd(`${componentName}-render`)
        }
      })

      return React.createElement(Component, { ...props, ref })
    }) as T
  }
}

// React import (this should be at the top in a real file)
import React from 'react'
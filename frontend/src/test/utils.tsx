import React, { ReactElement, ReactNode } from 'react'
import { render, RenderOptions } from '@testing-library/react'
import { vi } from 'vitest'

// Mock live data context provider
const MockLiveDataProvider = ({ children }: { children: ReactNode }) => {
  return <>{children}</>
}

// Mock providers wrapper
const AllTheProviders = ({ children }: { children: ReactNode }) => {
  return (
    <MockLiveDataProvider>
      {children}
    </MockLiveDataProvider>
  )
}

// Custom render function
const customRender = (
  ui: ReactElement,
  options?: Omit<RenderOptions, 'wrapper'>
) => render(ui, { wrapper: AllTheProviders, ...options })

// Mock data for testing
export const mockQualityMetrics = {
  throughput: 485,
  queueDepth: 12,
  avgProcessingTime: 2.3,
  successRate: 98.2,
  errorRate: 1.8,
  confidence: 94.5,
  timestamp: Date.now()
}

export const mockSystemMetrics = {
  systemLoad: 72,
  networkLatency: 45,
  memoryUsage: 78,
  cpuUsage: 65,
  timestamp: Date.now()
}

export const mockWorkflowMetrics = [
  {
    id: 'node-1',
    name: 'Data Ingestion',
    status: 'active' as const,
    throughput: 150,
    errorRate: 0.5,
    avgProcessingTime: 1.2
  },
  {
    id: 'node-2',
    name: 'Data Processing',
    status: 'active' as const,
    throughput: 145,
    errorRate: 0.8,
    avgProcessingTime: 3.5
  }
]

export const mockLiveEvents = [
  {
    id: '1',
    type: 'quality_alert' as const,
    message: 'Quality threshold exceeded',
    timestamp: Date.now(),
    severity: 'warning' as const
  },
  {
    id: '2',
    type: 'system_event' as const,
    message: 'System performance optimal',
    timestamp: Date.now() - 1000,
    severity: 'info' as const
  }
]

// Mock the useLiveData hook
export const mockUseLiveData = () => ({
  metrics: mockQualityMetrics,
  systemMetrics: mockSystemMetrics,
  workflowMetrics: mockWorkflowMetrics,
  events: mockLiveEvents,
  isConnected: true,
  error: null,
  reconnect: vi.fn()
})

// Re-export everything from testing library
export * from '@testing-library/react'
export { customRender as render }
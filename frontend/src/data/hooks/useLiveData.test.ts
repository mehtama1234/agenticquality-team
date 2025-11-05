import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest'
import { renderHook, waitFor } from '../../test/utils'
import { useLiveData } from './useLiveData'

// Mock the DataSourceFactory
vi.mock('../liveDataSources/DataSourceFactory', () => ({
  DataSourceFactory: {
    getInstance: vi.fn(() => ({
      createDataSource: vi.fn(() => Promise.resolve({
        connect: vi.fn(),
        disconnect: vi.fn(),
        subscribeToMetrics: vi.fn((callback) => {
          // Simulate calling the callback with mock data
          setTimeout(() => {
            callback({
              throughput: 485,
              queueDepth: 12,
              avgProcessingTime: 2.3,
              successRate: 98.2,
              errorRate: 1.8,
              confidence: 94.5,
              timestamp: Date.now()
            })
          }, 100)
          return vi.fn() // unsubscribe function
        }),
        subscribeToSystemMetrics: vi.fn((callback) => {
          setTimeout(() => {
            callback({
              systemLoad: 72,
              networkLatency: 45,
              memoryUsage: 78,
              cpuUsage: 65,
              timestamp: Date.now()
            })
          }, 100)
          return vi.fn()
        }),
        subscribeToWorkflowMetrics: vi.fn((callback) => {
          setTimeout(() => {
            callback([
              {
                id: 'node-1',
                name: 'Data Processing',
                status: 'active',
                throughput: 150,
                errorRate: 0.5,
                avgProcessingTime: 1.2
              }
            ])
          }, 100)
          return vi.fn()
        }),
        subscribeToEvents: vi.fn((callback) => {
          setTimeout(() => {
            callback({
              id: '1',
              type: 'quality_alert',
              message: 'Test event',
              timestamp: Date.now(),
              severity: 'info'
            })
          }, 100)
          return vi.fn()
        }),
        onConnectionChange: vi.fn((callback) => {
          setTimeout(() => callback(true), 50)
          return vi.fn()
        }),
        onError: vi.fn(() => vi.fn())
      }))
    }))
  }
}))

// Mock the config loader
vi.mock('../liveDataLoader', () => ({
  loadLiveDataConfig: vi.fn(() => Promise.resolve({
    dataSource: {
      type: 'mock',
      reconnectInterval: 5000,
      bufferSize: 100,
      compressionEnabled: false
    },
    mockConfig: {
      updateInterval: 2000,
      volatility: 0.1,
      trends: { enabled: true, cycleDuration: 300000 },
      metrics: {
        throughput: { min: 400, max: 600, baseline: 480, volatility: 10 }
      }
    },
    realTimeConfig: {
      reconnectInterval: 5000,
      bufferSize: 100,
      compressionEnabled: true,
      maxRetries: 5
    },
    eventTemplates: []
  })),
  getDefaultLiveDataConfig: vi.fn(() => ({
    dataSource: {
      type: 'mock',
      reconnectInterval: 5000,
      bufferSize: 100,
      compressionEnabled: false
    },
    mockConfig: {
      updateInterval: 2000,
      volatility: 0.1,
      trends: { enabled: true, cycleDuration: 300000 },
      metrics: {
        throughput: { min: 400, max: 600, baseline: 480, volatility: 10 }
      }
    },
    realTimeConfig: {
      reconnectInterval: 5000,
      bufferSize: 100,
      compressionEnabled: true,
      maxRetries: 5
    },
    eventTemplates: []
  }))
}))

describe('useLiveData', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  afterEach(() => {
    vi.clearAllTimers()
  })

  it('should initialize with default state', () => {
    const { result } = renderHook(() => useLiveData())

    expect(result.current.metrics).toBeNull()
    expect(result.current.systemMetrics).toBeNull()
    expect(result.current.workflowMetrics).toEqual([])
    expect(result.current.events).toEqual([])
    expect(result.current.isConnected).toBe(false)
    expect(result.current.error).toBeNull()
    expect(typeof result.current.reconnect).toBe('function')
  })

  it('should connect and receive metrics data', async () => {
    const { result } = renderHook(() => useLiveData())

    // Wait for connection and data
    await waitFor(() => {
      expect(result.current.isConnected).toBe(true)
    }, { timeout: 3000 })

    await waitFor(() => {
      expect(result.current.metrics).toBeTruthy()
      expect(result.current.metrics?.throughput).toBe(485)
      expect(result.current.metrics?.successRate).toBe(98.2)
    }, { timeout: 3000 })
  })

  it('should receive system metrics', async () => {
    const { result } = renderHook(() => useLiveData())

    await waitFor(() => {
      expect(result.current.systemMetrics).toBeTruthy()
      expect(result.current.systemMetrics?.systemLoad).toBe(72)
      expect(result.current.systemMetrics?.cpuUsage).toBe(65)
    }, { timeout: 3000 })
  })

  it('should receive workflow metrics', async () => {
    const { result } = renderHook(() => useLiveData())

    await waitFor(() => {
      expect(result.current.workflowMetrics).toHaveLength(1)
      expect(result.current.workflowMetrics[0]?.name).toBe('Data Processing')
      expect(result.current.workflowMetrics[0]?.status).toBe('active')
    }, { timeout: 3000 })
  })

  it('should receive events', async () => {
    const { result } = renderHook(() => useLiveData())

    await waitFor(() => {
      expect(result.current.events).toHaveLength(1)
      expect(result.current.events[0]?.type).toBe('quality_alert')
      expect(result.current.events[0]?.message).toBe('Test event')
    }, { timeout: 3000 })
  })

  it('should provide reconnect functionality', async () => {
    const { result } = renderHook(() => useLiveData())

    await waitFor(() => {
      expect(result.current.isConnected).toBe(true)
    }, { timeout: 3000 })

    expect(typeof result.current.reconnect).toBe('function')

    // Test that reconnect can be called without errors
    await expect(result.current.reconnect()).resolves.not.toThrow()
  })
})
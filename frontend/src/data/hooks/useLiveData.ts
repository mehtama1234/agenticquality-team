/**
 * Live Data React Hook
 *
 * Provides a React hook for consuming live data streams in components.
 * Handles connection management, state updates, and cleanup automatically.
 */

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  LiveDataSource,
  QualityMetrics,
  SystemMetrics,
  WorkflowNodeMetrics,
  LiveEvent,
  UseLiveDataResult,
  LiveDataConfig
} from '../types/liveDataSources';
import { DataSourceFactory } from '../liveDataSources/DataSourceFactory';
import { loadLiveDataConfig, getDefaultLiveDataConfig } from '../liveDataLoader';

export function useLiveData(config?: Partial<LiveDataConfig>): UseLiveDataResult {
  const [metrics, setMetrics] = useState<QualityMetrics | null>(null);
  const [systemMetrics, setSystemMetrics] = useState<SystemMetrics | null>(null);
  const [workflowMetrics, setWorkflowMetrics] = useState<WorkflowNodeMetrics[]>([]);
  const [events, setEvents] = useState<LiveEvent[]>([]);
  const [isConnected, setIsConnected] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const dataSourceRef = useRef<LiveDataSource | null>(null);
  const unsubscribersRef = useRef<(() => void)[]>([]);

  // Initialize data source
  useEffect(() => {
    let mounted = true;

    const initializeDataSource = async () => {
      try {
        setError(null);

        // Load configuration
        let fullConfig: LiveDataConfig;
        try {
          fullConfig = await loadLiveDataConfig();
          // Merge with provided config overrides
          if (config) {
            fullConfig = {
              ...fullConfig,
              ...config,
              dataSource: { ...fullConfig.dataSource, ...config.dataSource },
              mockConfig: { ...fullConfig.mockConfig, ...config.mockConfig },
              realTimeConfig: { ...fullConfig.realTimeConfig, ...config.realTimeConfig }
            };
          }
        } catch (configError) {
          console.warn('Failed to load config from JSON, using defaults:', configError);
          fullConfig = {
            ...getDefaultLiveDataConfig(),
            ...config
          };
        }

        // Create data source
        const factory = DataSourceFactory.getInstance();
        const dataSource = await factory.createDataSource(fullConfig);

        if (!mounted) return;

        dataSourceRef.current = dataSource;

        // Set up subscriptions
        const unsubscribers = [
          dataSource.subscribeToMetrics(setMetrics),
          dataSource.subscribeToSystemMetrics(setSystemMetrics),
          dataSource.subscribeToWorkflowMetrics(setWorkflowMetrics),
          dataSource.subscribeToEvents((event) => {
            setEvents(prev => {
              // Keep only last 50 events to prevent memory bloat
              const newEvents = [event, ...prev].slice(0, 50);
              return newEvents;
            });
          }),
          dataSource.onConnectionChange(setIsConnected),
          dataSource.onError(setError)
        ];

        unsubscribersRef.current = unsubscribers;

        // Connect to data source
        await dataSource.connect();

      } catch (err) {
        if (mounted) {
          setError(err as Error);
        }
      }
    };

    initializeDataSource();

    // Cleanup function
    return () => {
      mounted = false;
      cleanup();
    };
  }, [config]);

  // Cleanup function
  const cleanup = useCallback(() => {
    // Unsubscribe from all subscriptions
    unsubscribersRef.current.forEach(unsubscribe => {
      try {
        unsubscribe();
      } catch (err) {
        console.error('Error during unsubscribe:', err);
      }
    });
    unsubscribersRef.current = [];

    // Disconnect data source
    if (dataSourceRef.current) {
      dataSourceRef.current.disconnect().catch(err => {
        console.error('Error disconnecting data source:', err);
      });
      dataSourceRef.current = null;
    }
  }, []);

  // Reconnect function
  const reconnect = useCallback(async () => {
    if (!dataSourceRef.current) {
      setError(new Error('No data source available for reconnection'));
      return;
    }

    try {
      setError(null);
      await dataSourceRef.current.disconnect();
      await dataSourceRef.current.connect();
    } catch (err) {
      setError(err as Error);
    }
  }, []);

  // Clean up on unmount
  useEffect(() => {
    return cleanup;
  }, [cleanup]);

  return {
    metrics,
    systemMetrics,
    workflowMetrics,
    events,
    isConnected,
    error,
    reconnect
  };
}

// Specialized hooks for specific use cases
export function useLiveMetrics(config?: Partial<LiveDataConfig>) {
  const { metrics, isConnected, error, reconnect } = useLiveData(config);
  return { metrics, isConnected, error, reconnect };
}

export function useSystemMetrics(config?: Partial<LiveDataConfig>) {
  const { systemMetrics, isConnected, error, reconnect } = useLiveData(config);
  return { systemMetrics, isConnected, error, reconnect };
}

export function useLiveEvents(config?: Partial<LiveDataConfig>) {
  const { events, isConnected, error, reconnect } = useLiveData(config);
  return { events, isConnected, error, reconnect };
}

export function useWorkflowMetrics(config?: Partial<LiveDataConfig>) {
  const { workflowMetrics, isConnected, error, reconnect } = useLiveData(config);
  return { workflowMetrics, isConnected, error, reconnect };
}
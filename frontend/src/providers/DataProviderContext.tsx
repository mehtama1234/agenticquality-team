/**
 * Data Provider Context
 *
 * React context for managing data providers across the application.
 * Supports seamless switching between demo, API, and hybrid modes.
 */

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

import type { DataProvider, ProviderConfig } from './DataProvider';
import type { DataMode, ConnectionStatus } from '../types/api';
import { DemoDataProvider } from './DemoDataProvider';
import { createQueryClient } from '../config/queryClient';

// ====================================================================
// CONTEXT TYPES
// ====================================================================

interface DataProviderContextValue {
  // Current provider
  provider: DataProvider;

  // Provider management
  mode: DataMode;
  connectionStatus: ConnectionStatus;

  // Mode switching
  switchMode: (mode: DataMode, config?: Partial<ProviderConfig>) => Promise<void>;

  // Utility functions
  refresh: () => Promise<void>;
  clearCache: (resource?: string) => void;

  // Configuration
  config: ProviderConfig;
  updateConfig: (updates: Partial<ProviderConfig>) => void;
}

interface DataProviderProps {
  children: ReactNode;
  initialMode?: DataMode;
  initialConfig?: Partial<ProviderConfig>;
}

// ====================================================================
// CONTEXT CREATION
// ====================================================================

const DataProviderContext = createContext<DataProviderContextValue | null>(null);

// ====================================================================
// DEFAULT CONFIGURATION
// ====================================================================

const defaultConfig: ProviderConfig = {
  mode: 'demo',
  fallbackToDemo: true,
  cacheEnabled: true,
  retryAttempts: 3,
  timeout: 10000,
  // API configuration (will be set when backend-moe is ready)
  apiBaseUrl: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  websocketUrl: import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws',
};

// ====================================================================
// PROVIDER FACTORY
// ====================================================================

class DataProviderFactory {
  private static providers: Map<DataMode, DataProvider> = new Map();

  static async create(mode: DataMode, config: ProviderConfig): Promise<DataProvider> {
    // Return cached provider if available
    if (this.providers.has(mode)) {
      return this.providers.get(mode)!;
    }

    let provider: DataProvider;

    switch (mode) {
      case 'demo':
        provider = new DemoDataProvider();
        break;

      case 'api':
        // TODO: Implement ApiDataProvider when backend-moe is ready
        console.warn('API provider not implemented yet, falling back to demo');
        provider = new DemoDataProvider();
        break;

      case 'hybrid':
        // TODO: Implement HybridDataProvider when backend-moe is ready
        console.warn('Hybrid provider not implemented yet, falling back to demo');
        provider = new DemoDataProvider();
        break;

      default:
        throw new Error(`Unknown data provider mode: ${mode}`);
    }

    // Cache the provider
    this.providers.set(mode, provider);
    return provider;
  }

  static clearCache(): void {
    this.providers.clear();
  }
}

// ====================================================================
// MAIN PROVIDER COMPONENT
// ====================================================================

export const DataProviderContextProvider: React.FC<DataProviderProps> = ({
  children,
  initialMode = 'demo',
  initialConfig = {},
}) => {
  // State management
  const [config, setConfig] = useState<ProviderConfig>({
    ...defaultConfig,
    mode: initialMode,
    ...initialConfig,
  });

  const [provider, setProvider] = useState<DataProvider | null>(null);
  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>({
    mode: initialMode,
    connected: false,
  });

  const [queryClient] = useState(() => createQueryClient());
  const [showDevTools, setShowDevTools] = useState(false);

  // ====================================================================
  // PROVIDER INITIALIZATION
  // ====================================================================

  const initializeProvider = useCallback(async (mode: DataMode, providerConfig: ProviderConfig) => {
    try {
      const newProvider = await DataProviderFactory.create(mode, providerConfig);
      setProvider(newProvider);

      // Check connection status
      const status = await newProvider.checkConnection();
      setConnectionStatus(status);

      console.log(`✅ Data provider initialized: ${mode}`, status);
    } catch (error) {
      console.error('❌ Failed to initialize data provider:', error);

      // Fallback to demo if enabled
      if (providerConfig.fallbackToDemo && mode !== 'demo') {
        console.log('🔄 Falling back to demo provider...');
        await initializeProvider('demo', { ...providerConfig, mode: 'demo' });
      } else {
        throw error;
      }
    }
  }, []);

  // ====================================================================
  // MODE SWITCHING
  // ====================================================================

  const switchMode = useCallback(async (newMode: DataMode, configUpdates?: Partial<ProviderConfig>) => {
    const newConfig = {
      ...config,
      mode: newMode,
      ...configUpdates,
    };

    setConfig(newConfig);

    try {
      // Clear React Query cache when switching modes
      queryClient.clear();

      // Initialize new provider
      await initializeProvider(newMode, newConfig);

      console.log(`✅ Switched to ${newMode} mode`);
    } catch (error) {
      console.error(`❌ Failed to switch to ${newMode} mode:`, error);
      throw error;
    }
  }, [config, queryClient, initializeProvider]);

  // ====================================================================
  // UTILITY FUNCTIONS
  // ====================================================================

  const refresh = useCallback(async () => {
    if (!provider) return;

    try {
      await provider.refresh();

      // Invalidate all queries to force refetch
      queryClient.invalidateQueries();

      console.log('✅ Data refreshed successfully');
    } catch (error) {
      console.error('❌ Failed to refresh data:', error);
      throw error;
    }
  }, [provider, queryClient]);

  const clearCache = useCallback((resource?: string) => {
    if (provider) {
      provider.clearCache(resource);
    }

    // Clear React Query cache
    if (resource) {
      queryClient.removeQueries({ queryKey: [resource] });
    } else {
      queryClient.clear();
    }

    console.log(`🗑️ Cache cleared: ${resource || 'all'}`);
  }, [provider, queryClient]);

  const updateConfig = useCallback((updates: Partial<ProviderConfig>) => {
    setConfig(prev => ({ ...prev, ...updates }));
  }, []);

  // ====================================================================
  // INITIALIZATION EFFECT
  // ====================================================================

  useEffect(() => {
    initializeProvider(config.mode, config);
  }, []); // Only run on mount

  // ====================================================================
  // CONNECTION MONITORING
  // ====================================================================

  useEffect(() => {
    if (!provider) return;

    const checkConnection = async () => {
      try {
        const status = await provider.checkConnection();
        setConnectionStatus(status);
      } catch (error) {
        console.warn('Connection check failed:', error);
        setConnectionStatus(prev => ({
          ...prev,
          connected: false,
          error: error.message,
        }));
      }
    };

    // Check connection every 30 seconds
    const interval = setInterval(checkConnection, 30000);

    return () => clearInterval(interval);
  }, [provider]);

  // ====================================================================
  // DEVTOOLS TOGGLE LISTENER
  // ====================================================================

  useEffect(() => {
    const handleDevToolsToggle = (event: CustomEvent) => {
      setShowDevTools(event.detail.show);
    };

    window.addEventListener('toggle-devtools', handleDevToolsToggle as EventListener);
    return () => window.removeEventListener('toggle-devtools', handleDevToolsToggle as EventListener);
  }, []);

  // ====================================================================
  // CONTEXT VALUE
  // ====================================================================

  const contextValue: DataProviderContextValue = {
    provider: provider!, // We ensure provider is not null before rendering
    mode: config.mode,
    connectionStatus,
    switchMode,
    refresh,
    clearCache,
    config,
    updateConfig,
  };

  // Don't render until provider is initialized
  if (!provider) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Initializing data provider...</p>
        </div>
      </div>
    );
  }

  return (
    <DataProviderContext.Provider value={contextValue}>
      <QueryClientProvider client={queryClient}>
        {children}
        {/* Development tools - only show in development and when enabled */}
        {process.env.NODE_ENV === 'development' && showDevTools && (
          <ReactQueryDevtools initialIsOpen={false} />
        )}
      </QueryClientProvider>
    </DataProviderContext.Provider>
  );
};

// ====================================================================
// CUSTOM HOOK
// ====================================================================

/**
 * Hook to access the data provider context
 */
export const useDataProvider = (): DataProviderContextValue => {
  const context = useContext(DataProviderContext);

  if (!context) {
    throw new Error('useDataProvider must be used within a DataProviderContextProvider');
  }

  return context;
};

// ====================================================================
// CONVENIENCE HOOKS
// ====================================================================

/**
 * Hook to get the current data provider instance
 */
export const useProvider = (): DataProvider => {
  const { provider } = useDataProvider();
  return provider;
};

/**
 * Hook to get connection status
 */
export const useConnectionStatus = (): ConnectionStatus => {
  const { connectionStatus } = useDataProvider();
  return connectionStatus;
};

/**
 * Hook to switch between data modes
 */
export const useDataMode = (): {
  mode: DataMode;
  switchMode: (mode: DataMode) => Promise<void>;
  isDemo: boolean;
  isApi: boolean;
  isHybrid: boolean;
} => {
  const { mode, switchMode } = useDataProvider();

  return {
    mode,
    switchMode,
    isDemo: mode === 'demo',
    isApi: mode === 'api',
    isHybrid: mode === 'hybrid',
  };
};

/**
 * Hook for cache management
 */
export const useCache = (): {
  clearCache: (resource?: string) => void;
  refresh: () => Promise<void>;
} => {
  const { clearCache, refresh } = useDataProvider();

  return {
    clearCache,
    refresh,
  };
};
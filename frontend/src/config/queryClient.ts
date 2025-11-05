/**
 * TanStack Query Client Configuration
 *
 * Centralized configuration for React Query with optimized defaults
 * for our data-driven architecture.
 */

import { QueryClient, QueryCache, MutationCache } from '@tanstack/react-query';
import { DataProviderError, ConnectionError, ValidationError } from '../providers/DataProvider';

// ====================================================================
// QUERY CLIENT CONFIGURATION
// ====================================================================

export const createQueryClient = () => {
  return new QueryClient({
    defaultOptions: {
      queries: {
        // ⚡ Performance optimizations
        staleTime: 5 * 60 * 1000, // 5 minutes - data is considered fresh
        gcTime: 10 * 60 * 1000, // 10 minutes - garbage collection time (formerly cacheTime)

        // 🔄 Retry configuration
        retry: (failureCount, error) => {
          // Don't retry validation errors
          if (error instanceof ValidationError) return false;

          // Don't retry client errors (4xx)
          if (error instanceof DataProviderError && error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
            return false;
          }

          // Retry up to 3 times for other errors
          return failureCount < 3;
        },
        retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),

        // 🌐 Network optimizations
        refetchOnWindowFocus: true,
        refetchOnReconnect: true,
        refetchOnMount: true,

        // 📱 Background behavior
        refetchInterval: false, // Disable automatic polling by default
        refetchIntervalInBackground: false,

        // 🚀 Performance
        notifyOnChangeProps: 'all', // Only re-render when data actually changes

        // 🔧 Error handling
        throwOnError: false, // Let components handle errors explicitly
      },

      mutations: {
        // 🔄 Retry failed mutations
        retry: (failureCount, error) => {
          // Don't retry validation errors
          if (error instanceof ValidationError) return false;

          // Don't retry client errors
          if (error instanceof DataProviderError && error.statusCode && error.statusCode >= 400 && error.statusCode < 500) {
            return false;
          }

          // Retry up to 2 times for mutations
          return failureCount < 2;
        },
        retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 10000),

        // 🚀 Performance
        networkMode: 'online', // Only run mutations when online
      },
    },

    // ====================================================================
    // GLOBAL QUERY CACHE
    // ====================================================================
    queryCache: new QueryCache({
      onError: (error, query) => {
        // Global error handling for queries
        console.error('Query failed:', {
          queryKey: query.queryKey,
          error: error.message,
          queryHash: query.queryHash,
        });

        // You can add global error reporting here
        // e.g., send to error tracking service
      },

      onSuccess: (data, query) => {
        // Global success handling
        if (process.env.NODE_ENV === 'development') {
          console.log('Query succeeded:', {
            queryKey: query.queryKey,
            dataLength: Array.isArray(data) ? data.length : 'single item',
          });
        }
      },
    }),

    // ====================================================================
    // GLOBAL MUTATION CACHE
    // ====================================================================
    mutationCache: new MutationCache({
      onError: (error, variables, context, mutation) => {
        // Global error handling for mutations
        console.error('Mutation failed:', {
          mutationKey: mutation.options.mutationKey,
          error: error.message,
          variables,
        });

        // Add global error reporting here
      },

      onSuccess: (data, variables, context, mutation) => {
        // Global success handling for mutations
        if (process.env.NODE_ENV === 'development') {
          console.log('Mutation succeeded:', {
            mutationKey: mutation.options.mutationKey,
            variables,
          });
        }
      },
    }),
  });
};

// ====================================================================
// QUERY KEYS FACTORY
// ====================================================================

/**
 * Centralized query keys factory for consistent caching
 * This helps prevent typos and ensures cache invalidation works correctly
 */
export const queryKeys = {
  // Project-related queries
  projects: {
    all: ['projects'] as const,
    lists: () => [...queryKeys.projects.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.projects.lists(), { filters }] as const,
    details: () => [...queryKeys.projects.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.projects.details(), id] as const,
    metrics: (id: string) => [...queryKeys.projects.detail(id), 'metrics'] as const,
    aggregatedMetrics: (filters: any) => [...queryKeys.projects.all, 'aggregated-metrics', { filters }] as const,
  },

  // Agent-related queries
  agents: {
    all: ['agents'] as const,
    lists: () => [...queryKeys.agents.all, 'list'] as const,
    list: (filters: any) => [...queryKeys.agents.lists(), { filters }] as const,
    details: () => [...queryKeys.agents.all, 'detail'] as const,
    detail: (id: string) => [...queryKeys.agents.details(), id] as const,
    status: (id: string) => [...queryKeys.agents.detail(id), 'status'] as const,
  },

  // System-related queries
  system: {
    all: ['system'] as const,
    connection: ['system', 'connection'] as const,
    health: ['system', 'health'] as const,
  },
} as const;

// ====================================================================
// INVALIDATION HELPERS
// ====================================================================

/**
 * Helper functions for cache invalidation
 */
export const invalidationHelpers = {
  // Invalidate all project-related queries
  invalidateProjects: (queryClient: QueryClient) => {
    return queryClient.invalidateQueries({ queryKey: queryKeys.projects.all });
  },

  // Invalidate specific project
  invalidateProject: (queryClient: QueryClient, projectId: string) => {
    return queryClient.invalidateQueries({ queryKey: queryKeys.projects.detail(projectId) });
  },

  // Invalidate project metrics
  invalidateProjectMetrics: (queryClient: QueryClient, projectId: string) => {
    return queryClient.invalidateQueries({ queryKey: queryKeys.projects.metrics(projectId) });
  },

  // Invalidate all agent-related queries
  invalidateAgents: (queryClient: QueryClient) => {
    return queryClient.invalidateQueries({ queryKey: queryKeys.agents.all });
  },

  // Invalidate specific agent
  invalidateAgent: (queryClient: QueryClient, agentId: string) => {
    return queryClient.invalidateQueries({ queryKey: queryKeys.agents.detail(agentId) });
  },

  // Invalidate agent status
  invalidateAgentStatus: (queryClient: QueryClient, agentId: string) => {
    return queryClient.invalidateQueries({ queryKey: queryKeys.agents.status(agentId) });
  },
};

// ====================================================================
// PREFETCH HELPERS
// ====================================================================

/**
 * Helper functions for data prefetching
 */
export const prefetchHelpers = {
  // Prefetch popular projects
  prefetchPopularProjects: async (queryClient: QueryClient, dataProvider: any) => {
    await queryClient.prefetchQuery({
      queryKey: queryKeys.projects.list({ popular: true }),
      queryFn: () => dataProvider.getProjects({ popular: true }),
      staleTime: 10 * 60 * 1000, // 10 minutes
    });
  },

  // Prefetch available agents
  prefetchAvailableAgents: async (queryClient: QueryClient, dataProvider: any) => {
    await queryClient.prefetchQuery({
      queryKey: queryKeys.agents.list({ status: 'available' }),
      queryFn: () => dataProvider.getAvailableAgents({ status: 'available' }),
      staleTime: 5 * 60 * 1000, // 5 minutes
    });
  },
};

// ====================================================================
// DEVELOPMENT HELPERS
// ====================================================================

/**
 * Development utilities for debugging
 */
export const devHelpers = {
  // Log cache contents
  logCache: (queryClient: QueryClient) => {
    if (process.env.NODE_ENV === 'development') {
      console.table(
        queryClient.getQueryCache().getAll().map(query => ({
          queryKey: JSON.stringify(query.queryKey),
          status: query.state.status,
          dataUpdatedAt: new Date(query.state.dataUpdatedAt).toLocaleTimeString(),
          stale: query.isStale(),
        }))
      );
    }
  },

  // Clear specific cache
  clearProjectCache: (queryClient: QueryClient) => {
    queryClient.removeQueries({ queryKey: queryKeys.projects.all });
  },

  // Clear all caches
  clearAllCache: (queryClient: QueryClient) => {
    queryClient.clear();
  },
};

// ====================================================================
// EXPORT DEFAULT CLIENT INSTANCE
// ====================================================================

export const defaultQueryClient = createQueryClient();
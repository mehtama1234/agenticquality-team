/**
 * Custom Data Query Hooks
 *
 * These hooks provide a clean, type-safe interface for components to fetch data
 * using TanStack Query with our data provider system.
 */

import { useQuery, useMutation, useQueryClient, useInfiniteQuery } from '@tanstack/react-query';
import { useCallback } from 'react';

import { useProvider } from '../providers/DataProviderContext';
import { queryKeys, invalidationHelpers } from '../config/queryClient';

import type {
  ProjectFilters,
  AgentFilters,
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectMetrics,
  Agent,
  AgentStatus
} from '../types/api';

import type { ClientProject } from '../data/clientDemoData';

// ====================================================================
// PROJECT QUERIES
// ====================================================================

/**
 * Hook to fetch projects with filtering and pagination
 */
export const useProjects = (filters?: ProjectFilters) => {
  const provider = useProvider();

  return useQuery({
    queryKey: queryKeys.projects.list(filters || {}),
    queryFn: () => provider.getProjects(filters),
    select: (response) => response.data,
    enabled: !!provider,
  });
};

/**
 * Hook to fetch a specific project by ID
 */
export const useProject = (id: string) => {
  const provider = useProvider();

  return useQuery({
    queryKey: queryKeys.projects.detail(id),
    queryFn: () => provider.getProject(id),
    select: (response) => response.data,
    enabled: !!id && !!provider,
  });
};

/**
 * Hook to fetch project metrics
 */
export const useProjectMetrics = (id: string) => {
  const provider = useProvider();

  return useQuery({
    queryKey: queryKeys.projects.metrics(id),
    queryFn: () => provider.getProjectMetrics(id),
    select: (response) => response.data,
    enabled: !!id && !!provider,
    refetchInterval: 30000, // Refresh every 30 seconds for metrics
  });
};

/**
 * Hook to fetch aggregated metrics across projects
 */
export const useAggregatedMetrics = (filters?: ProjectFilters) => {
  const provider = useProvider();

  return useQuery({
    queryKey: queryKeys.projects.aggregatedMetrics(filters || {}),
    queryFn: () => provider.getAggregatedMetrics(filters),
    select: (response) => response.data,
    enabled: !!provider,
    refetchInterval: 60000, // Refresh every minute for aggregated metrics
  });
};

/**
 * Hook for infinite loading of projects (for pagination)
 */
export const useInfiniteProjects = (filters?: Omit<ProjectFilters, 'page'>) => {
  const provider = useProvider();

  return useInfiniteQuery({
    queryKey: queryKeys.projects.list({ ...filters, infinite: true }),
    queryFn: ({ pageParam = 1 }) =>
      provider.getProjects({ ...filters, page: pageParam }),
    getNextPageParam: (lastPage) =>
      lastPage.pagination.hasNext ? lastPage.pagination.page + 1 : undefined,
    enabled: !!provider,
    initialPageParam: 1,
  });
};

// ====================================================================
// AGENT QUERIES
// ====================================================================

/**
 * Hook to fetch available agents
 */
export const useAgents = (filters?: AgentFilters) => {
  const provider = useProvider();

  return useQuery({
    queryKey: queryKeys.agents.list(filters || {}),
    queryFn: () => provider.getAvailableAgents(filters),
    select: (response) => response.data,
    enabled: !!provider,
  });
};

/**
 * Hook to fetch a specific agent by ID
 */
export const useAgent = (id: string) => {
  const provider = useProvider();

  return useQuery({
    queryKey: queryKeys.agents.detail(id),
    queryFn: () => provider.getAgent(id),
    select: (response) => response.data,
    enabled: !!id && !!provider,
  });
};

/**
 * Hook to fetch agent status
 */
export const useAgentStatus = (id: string) => {
  const provider = useProvider();

  return useQuery({
    queryKey: queryKeys.agents.status(id),
    queryFn: () => provider.getAgentStatus(id),
    select: (response) => response.data,
    enabled: !!id && !!provider,
    refetchInterval: 10000, // Refresh every 10 seconds for status
  });
};

// ====================================================================
// PROJECT MUTATIONS
// ====================================================================

/**
 * Hook to create a new project
 */
export const useCreateProject = () => {
  const provider = useProvider();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreateProjectRequest) => provider.createProject(data),
    onSuccess: (response) => {
      // Invalidate projects list to include new project
      invalidationHelpers.invalidateProjects(queryClient);

      // Add the new project to cache
      queryClient.setQueryData(
        queryKeys.projects.detail(response.data.id),
        response
      );
    },
    onError: (error) => {
      console.error('Failed to create project:', error);
    },
  });
};

/**
 * Hook to update an existing project
 */
export const useUpdateProject = () => {
  const provider = useProvider();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: UpdateProjectRequest) => provider.updateProject(data),
    onSuccess: (response, variables) => {
      // Update the specific project in cache
      queryClient.setQueryData(
        queryKeys.projects.detail(variables.id),
        response
      );

      // Invalidate projects list to reflect changes
      invalidationHelpers.invalidateProjects(queryClient);
    },
    onError: (error) => {
      console.error('Failed to update project:', error);
    },
  });
};

/**
 * Hook to delete a project
 */
export const useDeleteProject = () => {
  const provider = useProvider();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) => provider.deleteProject(id),
    onSuccess: (_, deletedId) => {
      // Remove project from cache
      queryClient.removeQueries({ queryKey: queryKeys.projects.detail(deletedId) });

      // Invalidate projects list
      invalidationHelpers.invalidateProjects(queryClient);
    },
    onError: (error) => {
      console.error('Failed to delete project:', error);
    },
  });
};

// ====================================================================
// OPTIMISTIC UPDATE HOOKS
// ====================================================================

/**
 * Hook for optimistic project updates
 */
export const useOptimisticProjectUpdate = () => {
  const queryClient = useQueryClient();

  return useCallback(
    (projectId: string, updates: Partial<ClientProject>) => {
      queryClient.setQueryData(
        queryKeys.projects.detail(projectId),
        (old: any) => {
          if (!old) return old;
          return {
            ...old,
            data: { ...old.data, ...updates },
          };
        }
      );
    },
    [queryClient]
  );
};

// ====================================================================
// REAL-TIME HOOKS
// ====================================================================

/**
 * Hook to subscribe to real-time project metrics
 */
export const useRealTimeProjectMetrics = (projectId: string) => {
  const provider = useProvider();
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: [...queryKeys.projects.metrics(projectId), 'realtime'],
    queryFn: () => provider.getProjectMetrics(projectId),
    select: (response) => response.data,
    enabled: !!projectId && !!provider,
    refetchInterval: 5000, // Real-time updates every 5 seconds
  });
};

/**
 * Hook to subscribe to real-time agent status
 */
export const useRealTimeAgentStatus = (agentId: string) => {
  const provider = useProvider();
  const queryClient = useQueryClient();

  return useQuery({
    queryKey: [...queryKeys.agents.status(agentId), 'realtime'],
    queryFn: () => provider.getAgentStatus(agentId),
    select: (response) => response.data,
    enabled: !!agentId && !!provider,
    refetchInterval: 5000, // Real-time updates every 5 seconds
  });
};

// ====================================================================
// PREFETCH HOOKS
// ====================================================================

/**
 * Hook to prefetch related data
 */
export const usePrefetchData = () => {
  const provider = useProvider();
  const queryClient = useQueryClient();

  const prefetchProject = useCallback(
    async (projectId: string) => {
      await queryClient.prefetchQuery({
        queryKey: queryKeys.projects.detail(projectId),
        queryFn: () => provider.getProject(projectId),
        staleTime: 5 * 60 * 1000, // 5 minutes
      });
    },
    [provider, queryClient]
  );

  const prefetchProjectMetrics = useCallback(
    async (projectId: string) => {
      await queryClient.prefetchQuery({
        queryKey: queryKeys.projects.metrics(projectId),
        queryFn: () => provider.getProjectMetrics(projectId),
        staleTime: 1 * 60 * 1000, // 1 minute for metrics
      });
    },
    [provider, queryClient]
  );

  const prefetchAgent = useCallback(
    async (agentId: string) => {
      await queryClient.prefetchQuery({
        queryKey: queryKeys.agents.detail(agentId),
        queryFn: () => provider.getAgent(agentId),
        staleTime: 10 * 60 * 1000, // 10 minutes for agent info
      });
    },
    [provider, queryClient]
  );

  return {
    prefetchProject,
    prefetchProjectMetrics,
    prefetchAgent,
  };
};

// ====================================================================
// UTILITY HOOKS
// ====================================================================

/**
 * Hook to get query loading states across multiple queries
 */
export const useLoadingStates = () => {
  const queryClient = useQueryClient();

  return {
    isProjectsLoading: queryClient.isFetching({ queryKey: queryKeys.projects.all }) > 0,
    isAgentsLoading: queryClient.isFetching({ queryKey: queryKeys.agents.all }) > 0,
    isAnyLoading: queryClient.isFetching() > 0,
  };
};

/**
 * Hook to invalidate specific data
 */
export const useInvalidateData = () => {
  const queryClient = useQueryClient();

  return {
    invalidateProjects: () => invalidationHelpers.invalidateProjects(queryClient),
    invalidateProject: (id: string) => invalidationHelpers.invalidateProject(queryClient, id),
    invalidateProjectMetrics: (id: string) => invalidationHelpers.invalidateProjectMetrics(queryClient, id),
    invalidateAgents: () => invalidationHelpers.invalidateAgents(queryClient),
    invalidateAgent: (id: string) => invalidationHelpers.invalidateAgent(queryClient, id),
    invalidateAgentStatus: (id: string) => invalidationHelpers.invalidateAgentStatus(queryClient, id),
  };
};
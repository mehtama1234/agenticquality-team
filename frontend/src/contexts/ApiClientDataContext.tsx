/**
 * API Client Data Context
 * =======================
 *
 * New API-based context that uses the data provider with fallback mechanism.
 * Implements the same interface as ClientDataContext for compatibility.
 */
import React, { ReactNode, createContext, useContext, useEffect, useState } from 'react';

import { features, logMigrationEvent } from '../config/features';
import { ClientProject } from '../data/clientDemoData';
import { DataProviderResult, dataProvider } from '../services/dataProvider';

interface ApiClientDataContextType {
  // Current active client project
  activeProject: ClientProject | null;

  // Available projects
  availableProjects: ClientProject[];

  // Real vs Demo mode
  showRealProjectsOnly: boolean;

  // Loading and error states
  loading: boolean;
  error: string | null;
  dataSource: 'api' | 'static' | 'cache' | null;

  // Actions
  switchToProject: (projectId: string) => void;
  toggleRealProjectsOnly: () => void;
  resetToDefault: () => void;
  refreshData: () => Promise<void>;

  // Utility functions
  isRealProject: (projectId?: string) => boolean;
  getProjectMetrics: (projectId?: string) => ClientProject['businessMetrics'] | null;

  // Migration-specific features
  clearCache: () => void;
  getLoadingStats: () => { cacheHits: number; apiCalls: number; fallbacks: number };
}

const ApiClientDataContext = createContext<ApiClientDataContextType | undefined>(undefined);

interface ApiClientDataProviderProps {
  children: ReactNode;
  defaultProjectId?: string;
}

export function ApiClientDataProvider({ children, defaultProjectId }: ApiClientDataProviderProps) {
  const [activeProjectId, setActiveProjectId] = useState<string | null>(defaultProjectId || null);
  const [showRealProjectsOnly, setShowRealProjectsOnly] = useState(false);
  const [availableProjects, setAvailableProjects] = useState<ClientProject[]>([]);
  const [activeProject, setActiveProject] = useState<ClientProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dataSource, setDataSource] = useState<'api' | 'static' | 'cache' | null>(null);

  // Stats for migration monitoring
  const [stats, setStats] = useState({
    cacheHits: 0,
    apiCalls: 0,
    fallbacks: 0,
  });

  // Load all projects on mount
  const loadProjects = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      logMigrationEvent('ApiClientDataContext loading projects');

      const result: DataProviderResult<ClientProject[]> = await dataProvider.getProjects();

      setAvailableProjects(result.data);
      setDataSource(result.source);

      // Update stats
      setStats((prev) => ({
        ...prev,
        [result.source === 'cache'
          ? 'cacheHits'
          : result.source === 'api'
            ? 'apiCalls'
            : 'fallbacks']:
          prev[
            result.source === 'cache'
              ? 'cacheHits'
              : result.source === 'api'
                ? 'apiCalls'
                : 'fallbacks'
          ] + 1,
      }));

      if (result.error) {
        setError(result.error);
        logMigrationEvent('ApiClientDataContext projects loaded with fallback', {
          error: result.error,
        });
      } else {
        logMigrationEvent('ApiClientDataContext projects loaded successfully', {
          source: result.source,
          count: result.data.length,
        });
      }

      // Set initial active project
      if (!activeProjectId && result.data.length > 0) {
        const firstProject = result.data[0];
        setActiveProjectId(firstProject.id);
        setActiveProject(firstProject);
      } else if (activeProjectId) {
        const project = result.data.find((p) => p.id === activeProjectId);
        setActiveProject(project || null);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load projects';
      setError(errorMessage);
      logMigrationEvent('ApiClientDataContext failed to load projects', { error: errorMessage });
      setStats((prev) => ({ ...prev, fallbacks: prev.fallbacks + 1 }));
    } finally {
      setLoading(false);
    }
  };

  // Load specific project when activeProjectId changes
  const loadActiveProject = async (projectId: string): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      logMigrationEvent('ApiClientDataContext loading specific project', { projectId });

      const result: DataProviderResult<ClientProject | null> =
        await dataProvider.getProject(projectId);

      if (result.data) {
        setActiveProject(result.data);
        setDataSource(result.source);

        // Update stats
        setStats((prev) => ({
          ...prev,
          [result.source === 'cache'
            ? 'cacheHits'
            : result.source === 'api'
              ? 'apiCalls'
              : 'fallbacks']:
            prev[
              result.source === 'cache'
                ? 'cacheHits'
                : result.source === 'api'
                  ? 'apiCalls'
                  : 'fallbacks'
            ] + 1,
        }));

        if (result.error) {
          setError(result.error);
        }

        logMigrationEvent('ApiClientDataContext project loaded', {
          projectId,
          source: result.source,
        });
      } else {
        setActiveProject(null);
        setError(`Project ${projectId} not found`);
        logMigrationEvent('ApiClientDataContext project not found', { projectId });
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load project';
      setError(errorMessage);
      logMigrationEvent('ApiClientDataContext failed to load project', {
        projectId,
        error: errorMessage,
      });
      setStats((prev) => ({ ...prev, fallbacks: prev.fallbacks + 1 }));
    } finally {
      setLoading(false);
    }
  };

  // Initial load
  useEffect(() => {
    loadProjects();
  }, []);

  // Load specific project when ID changes
  useEffect(() => {
    if (activeProjectId && (availableProjects || []).length > 0) {
      const project = (availableProjects || []).find((p) => p.id === activeProjectId);
      if (project) {
        setActiveProject(project);
      } else {
        // Load from API if not in available projects
        loadActiveProject(activeProjectId);
      }
    }
  }, [activeProjectId, availableProjects]);

  // Filter projects based on real vs demo mode
  const filteredProjects = (availableProjects || []).filter((project) =>
    showRealProjectsOnly ? project.isRealProject : true
  );

  // Actions
  const switchToProject = (projectId: string): void => {
    logMigrationEvent('ApiClientDataContext switching project', {
      from: activeProjectId,
      to: projectId,
    });
    setActiveProjectId(projectId);
  };

  const toggleRealProjectsOnly = (): void => {
    const newValue = !showRealProjectsOnly;
    setShowRealProjectsOnly(newValue);
    logMigrationEvent('ApiClientDataContext toggled real projects only', { value: newValue });
  };

  const resetToDefault = (): void => {
    const defaultId = defaultProjectId || (availableProjects || [])[0]?.id;
    if (defaultId) {
      switchToProject(defaultId);
    }
    setShowRealProjectsOnly(false);
    logMigrationEvent('ApiClientDataContext reset to default');
  };

  const refreshData = async (): Promise<void> => {
    logMigrationEvent('ApiClientDataContext refreshing data');
    dataProvider.clearCache();
    await loadProjects();
  };

  // Utility functions
  const isRealProject = (projectId?: string): boolean => {
    const id = projectId || activeProjectId;
    if (!id) return false;
    const project = (availableProjects || []).find((p) => p.id === id);
    return project?.isRealProject || false;
  };

  const getProjectMetrics = (projectId?: string): ClientProject['businessMetrics'] | null => {
    const id = projectId || activeProjectId;
    if (!id) return null;
    const project = (availableProjects || []).find((p) => p.id === id);
    return project?.businessMetrics || null;
  };

  // Migration-specific features
  const clearCache = (): void => {
    dataProvider.clearCache();
    logMigrationEvent('ApiClientDataContext cache cleared');
  };

  const getLoadingStats = () => {
    return { ...stats };
  };

  const contextValue: ApiClientDataContextType = {
    activeProject,
    availableProjects: filteredProjects,
    showRealProjectsOnly,
    loading,
    error,
    dataSource,
    switchToProject,
    toggleRealProjectsOnly,
    resetToDefault,
    refreshData,
    isRealProject,
    getProjectMetrics,
    clearCache,
    getLoadingStats,
  };

  return (
    <ApiClientDataContext.Provider value={contextValue}>{children}</ApiClientDataContext.Provider>
  );
}

// Custom hook to use the API client data context
export function useApiClientData(): ApiClientDataContextType {
  const context = useContext(ApiClientDataContext);
  if (!context) {
    throw new Error('useApiClientData must be used within an ApiClientDataProvider');
  }
  return context;
}

// Migration helper - hook that chooses between old and new context based on feature flags
export function useClientData(): ApiClientDataContextType {
  const apiContext = useContext(ApiClientDataContext);

  if (features.useApiData && apiContext) {
    logMigrationEvent('useClientData using API context');
    return apiContext;
  }

  // Fallback to static context (would need to be implemented)
  throw new Error('useClientData requires ApiClientDataProvider when useApiData is enabled');
}

// Component to show migration status in development
export function MigrationStatusIndicator(): JSX.Element | null {
  const { dataSource, loading, error, getLoadingStats } = useApiClientData();
  const stats = getLoadingStats();

  if (!features.debug && !features.showMigrationStatus) {
    return null;
  }

  return (
    <div
      style={{
        position: 'fixed',
        top: 10,
        right: 10,
        padding: '8px 12px',
        backgroundColor:
          dataSource === 'api' ? '#22c55e' : dataSource === 'static' ? '#f59e0b' : '#6b7280',
        color: 'white',
        fontSize: '12px',
        borderRadius: '4px',
        zIndex: 1000,
        fontFamily: 'monospace',
      }}
    >
      <div>Data: {dataSource || 'loading'}</div>
      {loading && <div>Loading...</div>}
      {error && <div style={{ color: '#fca5a5' }}>Error: {error}</div>}
      <div>
        API: {stats.apiCalls} | Cache: {stats.cacheHits} | Fallback: {stats.fallbacks}
      </div>
    </div>
  );
}

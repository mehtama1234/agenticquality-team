/**
 * Client Data Context
 *
 * Provides a centralized way to switch between different client use cases
 * and demo data configurations. Now uses async JSON loading instead of hardcoded data.
 */

import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import {
  ClientProject,
  getClientProjects,
  getClientProject,
  DEFAULT_PROJECT_ID
} from '../data/clientDemoData';

interface ClientDataContextType {
  // Current active client project
  activeProject: ClientProject | null;

  // Available projects
  availableProjects: ClientProject[];

  // Real vs Demo mode
  showRealProjectsOnly: boolean;

  // Loading and error states
  loading: boolean;
  error: string | null;

  // Actions
  switchToProject: (projectId: string) => void;
  toggleRealProjectsOnly: () => void;
  resetToDefault: () => void;
  refreshData: () => Promise<void>;

  // Utility functions
  isRealProject: (projectId?: string) => boolean;
  getProjectMetrics: (projectId?: string) => ClientProject['businessMetrics'] | null;
}

const ClientDataContext = createContext<ClientDataContextType | undefined>(undefined);

interface ClientDataProviderProps {
  children: ReactNode;
  defaultProjectId?: string;
}

export function ClientDataProvider({
  children,
  defaultProjectId = DEFAULT_PROJECT_ID
}: ClientDataProviderProps) {
  const [activeProjectId, setActiveProjectId] = useState<string>(defaultProjectId);
  const [showRealProjectsOnly, setShowRealProjectsOnly] = useState(false);
  const [availableProjects, setAvailableProjects] = useState<ClientProject[]>([]);
  const [activeProject, setActiveProject] = useState<ClientProject | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Load all projects from JSON
  const loadProjects = async (): Promise<void> => {
    try {
      setLoading(true);
      setError(null);

      const projects = await getClientProjects();
      setAvailableProjects(projects);

      // Set initial active project
      if (!activeProjectId && projects.length > 0) {
        const firstProject = projects[0];
        setActiveProjectId(firstProject.id);
        setActiveProject(firstProject);
      } else if (activeProjectId) {
        const project = projects.find(p => p.id === activeProjectId);
        setActiveProject(project || null);
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to load projects';
      setError(errorMessage);
      console.error('Failed to load projects:', err);
    } finally {
      setLoading(false);
    }
  };

  // Load projects on mount
  useEffect(() => {
    loadProjects();
  }, []);

  // Update active project when activeProjectId changes
  useEffect(() => {
    if (activeProjectId && availableProjects.length > 0) {
      const project = availableProjects.find(p => p.id === activeProjectId);
      if (project) {
        setActiveProject(project);
      } else {
        // Try to load specific project
        const loadSpecificProject = async () => {
          try {
            const specificProject = await getClientProject(activeProjectId);
            setActiveProject(specificProject);
          } catch (err) {
            console.error(`Failed to load project ${activeProjectId}:`, err);
            setActiveProject(null);
          }
        };
        loadSpecificProject();
      }
    }
  }, [activeProjectId, availableProjects]);

  const filteredProjects = showRealProjectsOnly
    ? availableProjects.filter(p => p.isRealProject)
    : availableProjects;

  // Actions
  const switchToProject = (projectId: string) => {
    setActiveProjectId(projectId);

    // Emit event for components to react to project changes
    const project = availableProjects.find(p => p.id === projectId) || activeProject;
    if (project) {
      window.dispatchEvent(new CustomEvent('clientProjectChanged', {
        detail: { projectId, project }
      }));
    }
  };

  const toggleRealProjectsOnly = () => {
    setShowRealProjectsOnly(prev => {
      const newValue = !prev;

      // If switching to real-only mode and current project isn't real, switch to default real project
      if (newValue && activeProject && !activeProject.isRealProject) {
        const realProjects = availableProjects.filter(p => p.isRealProject);
        if (realProjects.length > 0) {
          switchToProject(realProjects[0].id);
        }
      }

      return newValue;
    });
  };

  const resetToDefault = () => {
    switchToProject(defaultProjectId);
    setShowRealProjectsOnly(false);
  };

  const refreshData = async (): Promise<void> => {
    await loadProjects();
  };

  // Utility functions
  const isRealProject = (projectId?: string) => {
    const id = projectId || activeProjectId;
    if (!id) return false;
    const project = availableProjects.find(p => p.id === id);
    return project?.isRealProject || false;
  };

  const getProjectMetrics = (projectId?: string) => {
    const id = projectId || activeProjectId;
    if (!id) return null;
    const project = availableProjects.find(p => p.id === id);
    return project?.businessMetrics || null;
  };

  const contextValue: ClientDataContextType = {
    activeProject,
    availableProjects: filteredProjects,
    showRealProjectsOnly,
    loading,
    error,
    switchToProject,
    toggleRealProjectsOnly,
    resetToDefault,
    refreshData,
    isRealProject,
    getProjectMetrics
  };

  return (
    <ClientDataContext.Provider value={contextValue}>
      {children}
    </ClientDataContext.Provider>
  );
}

export function useClientData() {
  const context = useContext(ClientDataContext);
  if (context === undefined) {
    throw new Error('useClientData must be used within a ClientDataProvider');
  }
  return context;
}

// Hook for listening to project changes
export function useClientProjectListener() {
  React.useEffect(() => {
    const handleProjectChange = (event: CustomEvent) => {
      console.log('Client project changed:', event.detail);
    };

    window.addEventListener('clientProjectChanged', handleProjectChange as EventListener);

    return () => {
      window.removeEventListener('clientProjectChanged', handleProjectChange as EventListener);
    };
  }, []);
}

// Client Project Selector Component
export function ClientProjectSelector() {
  const {
    activeProject,
    availableProjects,
    showRealProjectsOnly,
    switchToProject,
    toggleRealProjectsOnly
  } = useClientData();

  return (
    <div className="flex items-center gap-4 p-4 bg-card border rounded-lg">
      <div className="flex items-center gap-2">
        <label className="text-sm font-medium">Client Project:</label>
        <select
          value={activeProject?.id || ''}
          onChange={(e) => switchToProject(e.target.value)}
          className="px-3 py-1 border rounded text-sm"
        >
          {availableProjects.map(project => (
            <option key={project.id} value={project.id}>
              {project.isRealProject ? '🏆 ' : ''}
              {project.name}
            </option>
          ))}
        </select>
      </div>

      <div className="flex items-center gap-2">
        <input
          type="checkbox"
          id="real-projects-only"
          checked={showRealProjectsOnly}
          onChange={toggleRealProjectsOnly}
          className="rounded"
        />
        <label htmlFor="real-projects-only" className="text-sm">
          Real projects only
        </label>
      </div>

      {activeProject && (
        <div className="flex items-center gap-2 ml-auto">
          <span className="text-xs text-muted-foreground">
            {activeProject.industry} • {activeProject.workflow.expectedAgents} agents
          </span>
          {activeProject.isRealProject && (
            <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
              Real Data
            </span>
          )}
        </div>
      )}
    </div>
  );
}

// Quick Action Buttons for Common Scenarios
export function ClientDataQuickActions() {
  const { switchToProject, resetToDefault } = useClientData();

  const quickActions = [
    {
      label: 'E-commerce Real Project',
      projectId: 'ecommerce-3p-consistency',
      description: '$33M savings, 73% automation'
    },
    {
      label: 'Medical AI Demo',
      projectId: 'medical-pneumonia',
      description: '98.5% accuracy, clinical grade'
    }
  ];

  return (
    <div className="flex gap-2">
      {quickActions.map(action => (
        <button
          key={action.projectId}
          onClick={() => switchToProject(action.projectId)}
          className="px-3 py-2 text-sm border rounded hover:bg-gray-50 transition-colors"
          title={action.description}
        >
          {action.label}
        </button>
      ))}
      <button
        onClick={resetToDefault}
        className="px-3 py-2 text-sm border rounded hover:bg-gray-50 transition-colors"
      >
        Reset to Default
      </button>
    </div>
  );
}
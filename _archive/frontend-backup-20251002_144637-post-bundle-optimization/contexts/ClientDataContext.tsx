/**
 * Client Data Context
 *
 * Provides a centralized way to switch between different client use cases
 * and demo data configurations.
 */

import React, { createContext, useContext, useState, ReactNode } from 'react';
import {
  ClientProject,
  getClientProjects,
  getClientProject,
  DEFAULT_PROJECT_ID
} from '../data/clientDemoData';
import { ECOMMERCE_PROJECTS, ENHANCED_DEFAULT_PROJECT_ID } from '../data/enhancedClientData';

interface ClientDataContextType {
  // Current active client project
  activeProject: ClientProject | null;

  // Available projects
  availableProjects: ClientProject[];

  // Real vs Demo mode
  showRealProjectsOnly: boolean;

  // Actions
  switchToProject: (projectId: string) => void;
  toggleRealProjectsOnly: () => void;
  resetToDefault: () => void;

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
  defaultProjectId = ENHANCED_DEFAULT_PROJECT_ID
}: ClientDataProviderProps) {
  const [activeProjectId, setActiveProjectId] = useState<string>(defaultProjectId);
  const [showRealProjectsOnly, setShowRealProjectsOnly] = useState(false);

  // Combine enhanced Amazon projects with original projects
  const enhancedProjects = Object.values(ECOMMERCE_PROJECTS);
  const originalProjects = getClientProjects();
  const availableProjects = [...enhancedProjects, ...originalProjects];

  // Get active project from enhanced data first, fallback to original
  const activeProject = ECOMMERCE_PROJECTS[activeProjectId] || getClientProject(activeProjectId);

  const filteredProjects = showRealProjectsOnly
    ? availableProjects.filter(p => p.isRealProject)
    : availableProjects;

  const switchToProject = (projectId: string) => {
    // Check enhanced projects first, then original projects
    const project = ECOMMERCE_PROJECTS[projectId] || getClientProject(projectId);
    if (project) {
      setActiveProjectId(projectId);

      // Emit event for components to react to project changes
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

  const isRealProject = (projectId?: string) => {
    const project = projectId ? (ECOMMERCE_PROJECTS[projectId] || getClientProject(projectId)) : activeProject;
    return project?.isRealProject || false;
  };

  const getProjectMetrics = (projectId?: string) => {
    const project = projectId ? (ECOMMERCE_PROJECTS[projectId] || getClientProject(projectId)) : activeProject;
    return project?.businessMetrics || null;
  };

  const contextValue: ClientDataContextType = {
    activeProject,
    availableProjects: filteredProjects,
    showRealProjectsOnly,
    switchToProject,
    toggleRealProjectsOnly,
    resetToDefault,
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
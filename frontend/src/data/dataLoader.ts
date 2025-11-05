/**
 * Data Loading Abstraction Layer
 *
 * This module provides a clean interface for loading project data that can seamlessly
 * switch between JSON files (demo mode) and backend API calls (production mode).
 *
 * Best Practice: Separation of Concerns
 * - Components don't need to know where data comes from
 * - Easy to switch between demo and production data
 * - Backend integration is just a configuration change
 */

import { ClientProject } from './clientDemoData';

// ====================================================================
// CONFIGURATION & TYPES
// ====================================================================

export type DataSource = 'json' | 'api' | 'hybrid';

export interface DataLoaderConfig {
  source: DataSource;
  apiBaseUrl?: string;
  fallbackToJson?: boolean; // If API fails, fall back to JSON
}

export interface ProjectsIndex {
  projects: Array<{
    id: string;
    name: string;
    industry: string;
    complexity: string;
    isRealProject: boolean;
    file: string;
  }>;
  meta: {
    defaultProjectId: string;
    lastUpdated: string;
    totalProjects: number;
    realProjects: number;
    demoProjects: number;
  };
}

// ====================================================================
// DATA LOADER CLASS
// ====================================================================

export class DataLoader {
  private config: DataLoaderConfig;
  private cache: Map<string, ClientProject> = new Map();
  private indexCache: ProjectsIndex | null = null;

  constructor(config: DataLoaderConfig) {
    this.config = config;
  }

  /**
   * Load projects index
   * This tells us what projects are available
   */
  async loadProjectsIndex(): Promise<ProjectsIndex> {
    if (this.indexCache) {
      return this.indexCache;
    }

    try {
      let index: ProjectsIndex;

      switch (this.config.source) {
        case 'api':
          index = await this.loadIndexFromAPI();
          break;
        case 'json':
          index = await this.loadIndexFromJSON();
          break;
        case 'hybrid':
          // Try API first, fall back to JSON
          try {
            index = await this.loadIndexFromAPI();
          } catch (error) {
            console.warn('API failed, falling back to JSON:', error);
            index = await this.loadIndexFromJSON();
          }
          break;
        default:
          throw new Error(`Unsupported data source: ${this.config.source}`);
      }

      this.indexCache = index;
      return index;
    } catch (error) {
      console.error('Failed to load projects index:', error);
      throw error;
    }
  }

  /**
   * Load a specific project by ID
   */
  async loadProject(projectId: string): Promise<ClientProject | null> {
    // Check cache first
    if (this.cache.has(projectId)) {
      return this.cache.get(projectId)!;
    }

    try {
      let project: ClientProject | null = null;

      switch (this.config.source) {
        case 'api':
          project = await this.loadProjectFromAPI(projectId);
          break;
        case 'json':
          project = await this.loadProjectFromJSON(projectId);
          break;
        case 'hybrid':
          // Try API first, fall back to JSON
          try {
            project = await this.loadProjectFromAPI(projectId);
          } catch (error) {
            console.warn(`API failed for project ${projectId}, falling back to JSON:`, error);
            project = await this.loadProjectFromJSON(projectId);
          }
          break;
        default:
          throw new Error(`Unsupported data source: ${this.config.source}`);
      }

      // Cache the result if successful
      if (project) {
        this.cache.set(projectId, project);
      }

      return project;
    } catch (error) {
      console.error(`Failed to load project ${projectId}:`, error);

      // If fallback is enabled and we're in API mode, try JSON
      if (this.config.source === 'api' && this.config.fallbackToJson) {
        try {
          const project = await this.loadProjectFromJSON(projectId);
          if (project) {
            this.cache.set(projectId, project);
          }
          return project;
        } catch (fallbackError) {
          console.error(`Fallback to JSON also failed for project ${projectId}:`, fallbackError);
        }
      }

      return null;
    }
  }

  /**
   * Load all available projects
   */
  async loadAllProjects(): Promise<ClientProject[]> {
    const index = await this.loadProjectsIndex();
    const projects: ClientProject[] = [];

    // Load all projects in parallel
    const projectPromises = index.projects.map(p => this.loadProject(p.id));
    const results = await Promise.allSettled(projectPromises);

    results.forEach((result, i) => {
      if (result.status === 'fulfilled' && result.value) {
        projects.push(result.value);
      } else {
        console.warn(`Failed to load project ${index.projects[i].id}:`, result);
      }
    });

    return projects;
  }

  /**
   * Clear cache - useful when switching data sources
   */
  clearCache(): void {
    this.cache.clear();
    this.indexCache = null;
  }

  /**
   * Update configuration
   */
  updateConfig(newConfig: Partial<DataLoaderConfig>): void {
    this.config = { ...this.config, ...newConfig };
    this.clearCache(); // Clear cache when config changes
  }

  // ====================================================================
  // PRIVATE METHODS - JSON LOADING
  // ====================================================================

  private async loadIndexFromJSON(): Promise<ProjectsIndex> {
    const response = await fetch('/src/data/json/projects-index.json');
    if (!response.ok) {
      throw new Error(`Failed to load projects index: ${response.statusText}`);
    }
    return response.json();
  }

  private async loadProjectFromJSON(projectId: string): Promise<ClientProject | null> {
    try {
      const response = await fetch(`/src/data/json/${projectId}.json`);
      if (!response.ok) {
        if (response.status === 404) {
          return null; // Project not found
        }
        throw new Error(`Failed to load project ${projectId}: ${response.statusText}`);
      }
      return response.json();
    } catch (error) {
      console.error(`Error loading project ${projectId} from JSON:`, error);
      return null;
    }
  }

  // ====================================================================
  // PRIVATE METHODS - API LOADING
  // ====================================================================

  private async loadIndexFromAPI(): Promise<ProjectsIndex> {
    const url = `${this.config.apiBaseUrl}/projects`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const apiResponse = await response.json();

    // Transform API response to our ProjectsIndex format
    // This is where you'd adapt the backend response structure
    return {
      projects: apiResponse.data.projects.map((p: any) => ({
        id: p.id,
        name: p.name,
        industry: p.industry,
        complexity: p.complexity,
        isRealProject: p.isRealProject,
        file: `${p.id}.json` // For compatibility
      })),
      meta: {
        defaultProjectId: apiResponse.data.defaultProjectId || 'amazon-retail-q4',
        lastUpdated: apiResponse.timestamp,
        totalProjects: apiResponse.data.projects.length,
        realProjects: apiResponse.data.projects.filter((p: any) => p.isRealProject).length,
        demoProjects: apiResponse.data.projects.filter((p: any) => !p.isRealProject).length,
      }
    };
  }

  private async loadProjectFromAPI(projectId: string): Promise<ClientProject | null> {
    const url = `${this.config.apiBaseUrl}/projects/${projectId}`;
    const response = await fetch(url);

    if (!response.ok) {
      if (response.status === 404) {
        return null; // Project not found
      }
      throw new Error(`API request failed: ${response.statusText}`);
    }

    const apiResponse = await response.json();

    // Return the project data directly
    // The backend should return data in the same format as our JSON files
    return apiResponse.data;
  }
}

// ====================================================================
// SINGLETON INSTANCE & CONFIGURATION
// ====================================================================

// Default configuration - can be overridden by environment variables
const defaultConfig: DataLoaderConfig = {
  source: (import.meta.env.VITE_DATA_SOURCE as DataSource) || 'json',
  apiBaseUrl: import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1',
  fallbackToJson: import.meta.env.VITE_FALLBACK_TO_JSON === 'true' || true,
};

// Singleton instance
export const dataLoader = new DataLoader(defaultConfig);

// ====================================================================
// CONVENIENCE FUNCTIONS
// ====================================================================

/**
 * Get all available projects
 */
export const getProjects = () => dataLoader.loadAllProjects();

/**
 * Get a specific project by ID
 */
export const getProject = (projectId: string) => dataLoader.loadProject(projectId);

/**
 * Get projects index
 */
export const getProjectsIndex = () => dataLoader.loadProjectsIndex();

/**
 * Get real projects only
 */
export const getRealProjects = async (): Promise<ClientProject[]> => {
  const projects = await dataLoader.loadAllProjects();
  return projects.filter(p => p.isRealProject);
};

/**
 * Get demo projects only
 */
export const getDemoProjects = async (): Promise<ClientProject[]> => {
  const projects = await dataLoader.loadAllProjects();
  return projects.filter(p => !p.isRealProject);
};

/**
 * Switch data source at runtime
 */
export const switchDataSource = (source: DataSource, apiBaseUrl?: string) => {
  dataLoader.updateConfig({
    source,
    apiBaseUrl: apiBaseUrl || defaultConfig.apiBaseUrl
  });
};

/**
 * Clear all cached data
 */
export const clearDataCache = () => dataLoader.clearCache();

// ====================================================================
// BACKWARDS COMPATIBILITY
// ====================================================================

/**
 * Legacy function for backward compatibility
 * Maps to the new async API
 */
export const getClientProjects = async (): Promise<ClientProject[]> => {
  return getProjects();
};

/**
 * Legacy function for backward compatibility
 */
export const getClientProject = async (projectId: string): Promise<ClientProject | null> => {
  return getProject(projectId);
};
/**
 * Data Provider with Fallback Mechanism
 * ======================================
 *
 * This is the central data provider that safely switches between API and static data.
 * It implements the fallback strategy outlined in the migration plan.
 */
import {
  features,
  isApiEnabled,
  logMigrationEvent,
  shouldFallbackToStatic,
} from '../config/features';
import { ClientProject } from '../data/clientDemoData';
// Static data imports
import { getClientProjects } from '../data/clientDemoData';

import { apiClient } from './api';
import { apiProjectsToLegacy, apiSummariesToLegacy } from './converters';

export interface DataProviderOptions {
  useApi?: boolean;
  timeout?: number;
  retryAttempts?: number;
}

export interface DataProviderResult<T> {
  data: T;
  source: 'api' | 'static' | 'cache';
  timestamp: Date;
  success: boolean;
  error?: string;
}

class DataProvider {
  private cache = new Map<string, { data: any; timestamp: Date; ttl: number }>();
  private options: Required<DataProviderOptions>;

  constructor(options: DataProviderOptions = {}) {
    this.options = {
      useApi: options.useApi ?? isApiEnabled(),
      timeout: options.timeout ?? 10000,
      retryAttempts: options.retryAttempts ?? 3,
    };

    logMigrationEvent('DataProvider initialized', this.options);
  }

  /**
   * Get all client projects with fallback mechanism
   */
  async getProjects(): Promise<DataProviderResult<ClientProject[]>> {
    const cacheKey = 'projects:all';
    const startTime = Date.now();

    logMigrationEvent('getProjects called', { useApi: this.options.useApi });

    // Check cache first if enabled
    if (features.enableApiCache) {
      const cached = this.getFromCache<ClientProject[]>(cacheKey);
      if (cached) {
        logMigrationEvent('getProjects cache hit', { source: cached.source });
        return cached;
      }
    }

    // Try API first if enabled
    if (this.options.useApi) {
      try {
        logMigrationEvent('getProjects attempting API call');
        const apiProjects = await apiClient.listProjects({ limit: 100 });
        const legacyProjects = apiSummariesToLegacy(apiProjects);

        const result: DataProviderResult<ClientProject[]> = {
          data: legacyProjects as ClientProject[],
          source: 'api',
          timestamp: new Date(),
          success: true,
        };

        // Cache successful API response
        if (features.enableApiCache) {
          this.setCache(cacheKey, result, 300000); // 5 minutes TTL
        }

        logMigrationEvent('getProjects API success', {
          count: legacyProjects.length,
          duration: Date.now() - startTime,
        });

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown API error';
        logMigrationEvent('getProjects API failed', { error: errorMessage });

        // Fall back to static data if enabled
        if (shouldFallbackToStatic()) {
          logMigrationEvent('getProjects falling back to static data');
          const staticProjects = await getClientProjects();

          return {
            data: staticProjects,
            source: 'static',
            timestamp: new Date(),
            success: true,
            error: `API failed, using static data: ${errorMessage}`,
          };
        } else {
          // No fallback, throw error
          throw new Error(`API failed and fallback disabled: ${errorMessage}`);
        }
      }
    }

    // Use static data directly
    logMigrationEvent('getProjects using static data directly');
    const staticProjects = await getClientProjects();

    return {
      data: staticProjects,
      source: 'static',
      timestamp: new Date(),
      success: true,
    };
  }

  /**
   * Get a specific project by ID with fallback mechanism
   */
  async getProject(id: string): Promise<DataProviderResult<ClientProject | null>> {
    const cacheKey = `project:${id}`;
    const startTime = Date.now();

    logMigrationEvent('getProject called', { id, useApi: this.options.useApi });

    // Check cache first if enabled
    if (features.enableApiCache) {
      const cached = this.getFromCache<ClientProject | null>(cacheKey);
      if (cached) {
        logMigrationEvent('getProject cache hit', { id, source: cached.source });
        return cached;
      }
    }

    // Try API first if enabled
    if (this.options.useApi) {
      try {
        logMigrationEvent('getProject attempting API call', { id });
        const apiProject = await apiClient.getProject(id);
        const legacyProject = apiProjectsToLegacy([apiProject])[0];

        const result: DataProviderResult<ClientProject | null> = {
          data: legacyProject,
          source: 'api',
          timestamp: new Date(),
          success: true,
        };

        // Cache successful API response
        if (features.enableApiCache) {
          this.setCache(cacheKey, result, 600000); // 10 minutes TTL
        }

        logMigrationEvent('getProject API success', {
          id,
          name: legacyProject.name,
          duration: Date.now() - startTime,
        });

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown API error';
        logMigrationEvent('getProject API failed', { id, error: errorMessage });

        // Fall back to static data if enabled
        if (shouldFallbackToStatic()) {
          logMigrationEvent('getProject falling back to static data', { id });
          const staticProjects = getClientProjects();
          const staticProject = staticProjects.find((p) => p.id === id) || null;

          return {
            data: staticProject,
            source: 'static',
            timestamp: new Date(),
            success: true,
            error: `API failed, using static data: ${errorMessage}`,
          };
        } else {
          // No fallback, throw error
          throw new Error(`API failed and fallback disabled: ${errorMessage}`);
        }
      }
    }

    // Use static data directly
    logMigrationEvent('getProject using static data directly', { id });
    const staticProjects = getClientProjects();
    const staticProject = staticProjects.find((p) => p.id === id) || null;

    return {
      data: staticProject,
      source: 'static',
      timestamp: new Date(),
      success: true,
    };
  }

  /**
   * Get projects summary statistics
   */
  async getProjectStats(): Promise<
    DataProviderResult<{
      total: number;
      byIndustry: Record<string, number>;
      byComplexity: Record<string, number>;
    }>
  > {
    const cacheKey = 'projects:stats';

    // Check cache first if enabled
    if (features.enableApiCache) {
      const cached = this.getFromCache<any>(cacheKey);
      if (cached) {
        return cached;
      }
    }

    // Try API first if enabled
    if (this.options.useApi) {
      try {
        const stats = await apiClient.getProjectStats();

        const result: DataProviderResult<any> = {
          data: stats,
          source: 'api',
          timestamp: new Date(),
          success: true,
        };

        // Cache successful API response
        if (features.enableApiCache) {
          this.setCache(cacheKey, result, 180000); // 3 minutes TTL
        }

        return result;
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Unknown API error';

        // Fall back to calculating from static data if enabled
        if (shouldFallbackToStatic()) {
          const staticProjects = getClientProjects();
          const stats = this.calculateStatsFromProjects(staticProjects);

          return {
            data: stats,
            source: 'static',
            timestamp: new Date(),
            success: true,
            error: `API failed, calculated from static data: ${errorMessage}`,
          };
        } else {
          throw new Error(`API failed and fallback disabled: ${errorMessage}`);
        }
      }
    }

    // Calculate from static data directly
    const staticProjects = getClientProjects();
    const stats = this.calculateStatsFromProjects(staticProjects);

    return {
      data: stats,
      source: 'static',
      timestamp: new Date(),
      success: true,
    };
  }

  /**
   * Clear all cached data
   */
  clearCache(): void {
    this.cache.clear();
    logMigrationEvent('Cache cleared');
  }

  /**
   * Get cache statistics
   */
  getCacheStats(): { size: number; keys: string[] } {
    return {
      size: this.cache.size,
      keys: Array.from(this.cache.keys()),
    };
  }

  /**
   * Update data provider options
   */
  updateOptions(options: Partial<DataProviderOptions>): void {
    this.options = { ...this.options, ...options };
    logMigrationEvent('DataProvider options updated', this.options);
  }

  // Private helper methods

  private getFromCache<T>(key: string): DataProviderResult<T> | null {
    const cached = this.cache.get(key);
    if (!cached) return null;

    const now = Date.now();
    if (now - cached.timestamp.getTime() > cached.ttl) {
      this.cache.delete(key);
      return null;
    }

    return {
      ...cached.data,
      source: 'cache' as const,
    };
  }

  private setCache<T>(key: string, data: DataProviderResult<T>, ttl: number): void {
    this.cache.set(key, {
      data,
      timestamp: new Date(),
      ttl,
    });
  }

  private calculateStatsFromProjects(projects: ClientProject[]) {
    const byIndustry: Record<string, number> = {};
    const byComplexity: Record<string, number> = {};

    projects.forEach((project) => {
      byIndustry[project.industry] = (byIndustry[project.industry] || 0) + 1;
      byComplexity[project.complexity] = (byComplexity[project.complexity] || 0) + 1;
    });

    return {
      total: projects.length,
      byIndustry,
      byComplexity,
    };
  }
}

// Export singleton instance
export const dataProvider = new DataProvider();

// Export for testing and custom configurations
export { DataProvider };

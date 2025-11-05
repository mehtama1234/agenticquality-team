/**
 * API Client Service
 * ==================
 *
 * Handles all communication with the AgenticQuality backend API.
 * Provides a clean interface for frontend components to fetch data.
 */
import { apiConfig, logMigrationEvent } from '../config/features';

import {
  ApiClientProject,
  ApiClientProjectSummary,
  ApiError,
  ApiProjectStats,
  CreateProjectRequest,
  ListProjectsParams,
  UpdateProjectRequest,
} from './types';

class ApiClient {
  private baseUrl: string;
  private timeout: number;

  constructor(baseUrl: string = apiConfig.baseUrl, timeout: number = apiConfig.timeout) {
    this.baseUrl = baseUrl;
    this.timeout = timeout;
    logMigrationEvent('ApiClient initialized', { baseUrl, timeout });
  }

  /**
   * Generic fetch wrapper with error handling
   */
  private async fetchWithTimeout(url: string, options: RequestInit = {}): Promise<Response> {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeout);

    try {
      const response = await fetch(`${this.baseUrl}${url}`, {
        ...options,
        signal: controller.signal,
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const error: ApiError = await response.json().catch(() => ({
          detail: `HTTP ${response.status}: ${response.statusText}`,
          status: response.status,
        }));
        throw new Error(error.detail || 'API request failed');
      }

      return response;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error instanceof Error) {
        if (error.name === 'AbortError') {
          throw new Error('Request timed out');
        }
        throw error;
      }
      throw new Error('Unknown error occurred');
    }
  }

  /**
   * GET request helper
   */
  private async get<T>(url: string): Promise<T> {
    const response = await this.fetchWithTimeout(url);
    return response.json();
  }

  /**
   * POST request helper
   */
  private async post<T>(url: string, data?: any): Promise<T> {
    const response = await this.fetchWithTimeout(url, {
      method: 'POST',
      body: data ? JSON.stringify(data) : undefined,
    });
    return response.json();
  }

  /**
   * PUT request helper
   */
  private async put<T>(url: string, data: any): Promise<T> {
    const response = await this.fetchWithTimeout(url, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
    return response.json();
  }

  /**
   * DELETE request helper
   */
  private async delete<T>(url: string): Promise<T> {
    const response = await this.fetchWithTimeout(url, {
      method: 'DELETE',
    });
    return response.json();
  }

  // ===== CLIENT PROJECT ENDPOINTS =====

  /**
   * List client projects with optional filtering
   */
  async listProjects(params: ListProjectsParams = {}): Promise<ApiClientProjectSummary[]> {
    const searchParams = new URLSearchParams();

    if (params.industry) searchParams.append('industry', params.industry);
    if (params.complexity) searchParams.append('complexity', params.complexity);
    if (params.real_projects_only) searchParams.append('real_projects_only', 'true');
    if (params.limit) searchParams.append('limit', params.limit.toString());
    if (params.offset) searchParams.append('offset', params.offset.toString());

    const query = searchParams.toString();
    const url = `/api/client-projects/${query ? `?${query}` : ''}`;

    return this.get<ApiClientProjectSummary[]>(url);
  }

  /**
   * Get a specific client project by ID
   */
  async getProject(projectId: string): Promise<ApiClientProject> {
    return this.get<ApiClientProject>(`/api/client-projects/${projectId}`);
  }

  /**
   * Create a new client project
   */
  async createProject(project: CreateProjectRequest): Promise<ApiClientProject> {
    return this.post<ApiClientProject>('/api/client-projects/', project);
  }

  /**
   * Update an existing client project
   */
  async updateProject(projectId: string, updates: UpdateProjectRequest): Promise<ApiClientProject> {
    return this.put<ApiClientProject>(`/api/client-projects/${projectId}`, updates);
  }

  /**
   * Delete a client project
   */
  async deleteProject(projectId: string): Promise<{ message: string }> {
    return this.delete<{ message: string }>(`/api/client-projects/${projectId}`);
  }

  /**
   * Get project statistics
   */
  async getProjectStats(): Promise<ApiProjectStats> {
    return this.get<ApiProjectStats>('/api/client-projects/stats/summary');
  }

  /**
   * Populate demo data
   */
  async populateDemoData(): Promise<{ message: string; project_count: number }> {
    return this.post<{ message: string; project_count: number }>(
      '/api/client-projects/demo-data/populate'
    );
  }

  // ===== ACTIVE COMPONENTS ENDPOINTS =====

  /**
   * Get live operations data
   */
  async getLiveOperations(): Promise<any> {
    return this.get<any>('/api/live-operations');
  }

  /**
   * Get quality agents data
   */
  async getQualityAgents(): Promise<any> {
    return this.get<any>('/api/quality-agents');
  }

  /**
   * Get agent performance data
   */
  async getAgentPerformance(): Promise<any> {
    return this.get<any>('/api/agent-performance');
  }

  /**
   * Get workflow builder data
   */
  async getWorkflowBuilder(): Promise<any> {
    return this.get<any>('/api/workflow-builder');
  }

  /**
   * Get quality rules data
   */
  async getQualityRules(): Promise<any> {
    return this.get<any>('/api/quality-rules');
  }

  /**
   * Get client dashboard data
   */
  async getClientDashboard(): Promise<any> {
    return this.get<any>('/api/client-dashboard');
  }

  // ===== METRICS ENDPOINTS =====

  /**
   * Get corrections metrics data
   */
  async getCorrections(): Promise<any> {
    return this.get<any>('/api/metrics/corrections');
  }

  /**
   * Get explainability metrics data
   */
  async getExplainability(): Promise<any> {
    return this.get<any>('/api/metrics/explainability');
  }

  // ===== HEALTH CHECK =====

  /**
   * Check API health
   */
  async healthCheck(): Promise<{ status: string; service: string; version: string }> {
    return this.get<{ status: string; service: string; version: string }>('/health');
  }
}

// Export singleton instance
export const apiClient = new ApiClient();

// Export class for testing
export { ApiClient };

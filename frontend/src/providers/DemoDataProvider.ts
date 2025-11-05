/**
 * Demo Data Provider Implementation
 *
 * This provider wraps the existing demo data with the new DataProvider interface,
 * providing a smooth migration path and maintaining all current functionality.
 */

import type { DataProvider } from './DataProvider';
import { DataProviderError, ConnectionError, ValidationError } from './DataProvider';

import type {
  ApiResponse,
  PaginatedResponse,
  ProjectFilters,
  AgentFilters,
  CreateProjectRequest,
  UpdateProjectRequest,
  ProjectMetrics,
  Agent,
  AgentStatus,
  DataMode,
  ConnectionStatus,
  RealTimeEvent
} from '../types/api';

import type { ClientProject } from '../data/clientDemoData';
import { getClientProjects } from '../data/clientDemoData';

// ====================================================================
// DEMO DATA PROVIDER
// ====================================================================

export class DemoDataProvider implements DataProvider {
  public readonly mode: DataMode = 'demo';
  private _connectionStatus: ConnectionStatus;
  private _subscriptions: Map<string, Set<Function>> = new Map();
  private _cache: Map<string, any> = new Map();

  constructor() {
    this._connectionStatus = {
      mode: 'demo',
      connected: true,
      lastSync: new Date().toISOString()
    };
  }

  get connectionStatus(): ConnectionStatus {
    return { ...this._connectionStatus };
  }

  // ====================================================================
  // PROJECT MANAGEMENT
  // ====================================================================

  async getProjects(filters?: ProjectFilters): Promise<PaginatedResponse<ClientProject>> {
    try {
      // Simulate API delay for realistic testing
      await this._simulateDelay();

      const allProjects = await getClientProjects();
      let filteredProjects = [...allProjects];

      // Apply filters
      if (filters) {
        filteredProjects = this._applyProjectFilters(filteredProjects, filters);
      }

      // Apply pagination
      const page = filters?.page || 1;
      const limit = filters?.limit || 10;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedProjects = filteredProjects.slice(startIndex, endIndex);

      return {
        data: paginatedProjects,
        status: 'success',
        timestamp: new Date().toISOString(),
        pagination: {
          page,
          limit,
          total: filteredProjects.length,
          hasNext: endIndex < filteredProjects.length,
          hasPrevious: page > 1
        }
      };
    } catch (error) {
      throw new DataProviderError(
        'Failed to fetch projects',
        'FETCH_PROJECTS_ERROR',
        500,
        error
      );
    }
  }

  async getProject(id: string): Promise<ApiResponse<ClientProject>> {
    try {
      await this._simulateDelay();

      const projects = await getClientProjects();
      const project = projects.find(p => p.id === id);

      if (!project) {
        throw new ValidationError(`Project with id "${id}" not found`);
      }

      return {
        data: project,
        status: 'success',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new DataProviderError(
        'Failed to fetch project',
        'FETCH_PROJECT_ERROR',
        500,
        error
      );
    }
  }

  async createProject(data: CreateProjectRequest): Promise<ApiResponse<ClientProject>> {
    try {
      await this._simulateDelay();

      // Validate required fields
      this._validateCreateProjectRequest(data);

      // Create new project with demo data structure
      const newProject: ClientProject = {
        id: this._generateId(),
        name: data.name,
        description: data.description,
        industry: data.industry,
        complexity: data.complexity,
        isRealProject: false, // Mark as demo project
        businessMetrics: this._generateDemoMetrics(),
        workflow: this._generateDemoWorkflow(),
        extractedSections: this._generateDemoSections(),
        metadata: {
          sourcePage: 1,
          confidence: 0.95,
          textLength: 1000,
          guidelineQuote: 'Generated project',
          extractionDate: new Date().toISOString(),
          lastUpdated: new Date().toISOString(),
          ...data.metadata
        }
      };

      // In a real implementation, this would save to a backend
      // For demo, we'll just return the created project
      return {
        data: newProject,
        status: 'success',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new DataProviderError(
        'Failed to create project',
        'CREATE_PROJECT_ERROR',
        500,
        error
      );
    }
  }

  async updateProject(data: UpdateProjectRequest): Promise<ApiResponse<ClientProject>> {
    try {
      await this._simulateDelay();

      // First get the existing project
      const existingProject = await this.getProject(data.id);

      // Update only provided fields
      const updatedProject: ClientProject = {
        ...existingProject.data,
        ...data,
        metadata: {
          ...existingProject.data.metadata,
          lastUpdated: new Date().toISOString()
        }
      };

      return {
        data: updatedProject,
        status: 'success',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new DataProviderError(
        'Failed to update project',
        'UPDATE_PROJECT_ERROR',
        500,
        error
      );
    }
  }

  async deleteProject(id: string): Promise<ApiResponse<void>> {
    try {
      await this._simulateDelay();

      // Verify project exists
      await this.getProject(id);

      // In a real implementation, this would delete from backend
      // For demo, we'll just simulate success
      return {
        data: undefined,
        status: 'success',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new DataProviderError(
        'Failed to delete project',
        'DELETE_PROJECT_ERROR',
        500,
        error
      );
    }
  }

  // ====================================================================
  // METRICS & ANALYTICS
  // ====================================================================

  async getProjectMetrics(id: string): Promise<ApiResponse<ProjectMetrics>> {
    try {
      await this._simulateDelay();

      const project = await this.getProject(id);
      return {
        data: project.data.businessMetrics,
        status: 'success',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new DataProviderError(
        'Failed to fetch project metrics',
        'FETCH_METRICS_ERROR',
        500,
        error
      );
    }
  }

  subscribeToProjectMetrics(id: string, callback: (metrics: ProjectMetrics) => void): () => void {
    const eventType = `project:${id}:metrics`;

    if (!this._subscriptions.has(eventType)) {
      this._subscriptions.set(eventType, new Set());
    }

    this._subscriptions.get(eventType)!.add(callback);

    // Simulate real-time updates with demo data
    const interval = setInterval(async () => {
      try {
        const metrics = await this.getProjectMetrics(id);
        callback(metrics.data);
      } catch (error) {
        // Silently handle errors in real-time updates
      }
    }, 5000); // Update every 5 seconds

    return () => {
      this._subscriptions.get(eventType)?.delete(callback);
      clearInterval(interval);
    };
  }

  async getAggregatedMetrics(filters?: ProjectFilters): Promise<ApiResponse<ProjectMetrics>> {
    try {
      await this._simulateDelay();

      // Get all projects and aggregate their metrics
      const projects = await this.getProjects(filters);
      const aggregatedMetrics = this._aggregateMetrics(projects.data);

      return {
        data: aggregatedMetrics,
        status: 'success',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new DataProviderError(
        'Failed to fetch aggregated metrics',
        'FETCH_AGGREGATED_METRICS_ERROR',
        500,
        error
      );
    }
  }

  // ====================================================================
  // AGENT MANAGEMENT
  // ====================================================================

  async getAvailableAgents(filters?: AgentFilters): Promise<PaginatedResponse<Agent>> {
    try {
      await this._simulateDelay();

      const demoAgents = this._generateDemoAgents();
      let filteredAgents = [...demoAgents];

      // Apply filters
      if (filters) {
        filteredAgents = this._applyAgentFilters(filteredAgents, filters);
      }

      // Apply pagination
      const page = filters?.page || 1;
      const limit = filters?.limit || 10;
      const startIndex = (page - 1) * limit;
      const endIndex = startIndex + limit;
      const paginatedAgents = filteredAgents.slice(startIndex, endIndex);

      return {
        data: paginatedAgents,
        status: 'success',
        timestamp: new Date().toISOString(),
        pagination: {
          page,
          limit,
          total: filteredAgents.length,
          hasNext: endIndex < filteredAgents.length,
          hasPrevious: page > 1
        }
      };
    } catch (error) {
      throw new DataProviderError(
        'Failed to fetch agents',
        'FETCH_AGENTS_ERROR',
        500,
        error
      );
    }
  }

  async getAgent(id: string): Promise<ApiResponse<Agent>> {
    try {
      await this._simulateDelay();

      const agents = this._generateDemoAgents();
      const agent = agents.find(a => a.id === id);

      if (!agent) {
        throw new ValidationError(`Agent with id "${id}" not found`);
      }

      return {
        data: agent,
        status: 'success',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      if (error instanceof ValidationError) {
        throw error;
      }
      throw new DataProviderError(
        'Failed to fetch agent',
        'FETCH_AGENT_ERROR',
        500,
        error
      );
    }
  }

  async getAgentStatus(id: string): Promise<ApiResponse<AgentStatus>> {
    try {
      await this._simulateDelay();

      const status: AgentStatus = {
        id,
        status: Math.random() > 0.7 ? 'busy' : 'available',
        currentTask: Math.random() > 0.5 ? 'Processing document analysis' : undefined,
        lastActivity: new Date().toISOString(),
        performance: {
          tasksCompleted: Math.floor(Math.random() * 100),
          averageResponseTime: Math.random() * 1000 + 200,
          successRate: Math.random() * 0.2 + 0.8
        }
      };

      return {
        data: status,
        status: 'success',
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      throw new DataProviderError(
        'Failed to fetch agent status',
        'FETCH_AGENT_STATUS_ERROR',
        500,
        error
      );
    }
  }

  subscribeToAgentStatus(id: string, callback: (status: AgentStatus) => void): () => void {
    const eventType = `agent:${id}:status`;

    if (!this._subscriptions.has(eventType)) {
      this._subscriptions.set(eventType, new Set());
    }

    this._subscriptions.get(eventType)!.add(callback);

    // Simulate real-time status updates
    const interval = setInterval(async () => {
      try {
        const status = await this.getAgentStatus(id);
        callback(status.data);
      } catch (error) {
        // Silently handle errors in real-time updates
      }
    }, 3000); // Update every 3 seconds

    return () => {
      this._subscriptions.get(eventType)?.delete(callback);
      clearInterval(interval);
    };
  }

  // ====================================================================
  // REAL-TIME FEATURES
  // ====================================================================

  subscribeToEvents<T = any>(eventType: string, callback: (event: RealTimeEvent<T>) => void): () => void {
    if (!this._subscriptions.has(eventType)) {
      this._subscriptions.set(eventType, new Set());
    }

    this._subscriptions.get(eventType)!.add(callback);

    return () => this.unsubscribeFromEvents(eventType, callback);
  }

  unsubscribeFromEvents(eventType: string, callback: Function): void {
    this._subscriptions.get(eventType)?.delete(callback);
  }

  async checkConnection(): Promise<ConnectionStatus> {
    await this._simulateDelay(100);

    this._connectionStatus = {
      ...this._connectionStatus,
      lastSync: new Date().toISOString()
    };

    return this.connectionStatus;
  }

  async refresh(): Promise<void> {
    await this._simulateDelay();
    this.clearCache();

    this._connectionStatus = {
      ...this._connectionStatus,
      lastSync: new Date().toISOString()
    };
  }

  // ====================================================================
  // CACHE MANAGEMENT
  // ====================================================================

  clearCache(resource?: string): void {
    if (resource) {
      this._cache.delete(resource);
    } else {
      this._cache.clear();
    }
  }

  async prefetch(resources: string[]): Promise<void> {
    // For demo provider, we'll just simulate prefetching
    await this._simulateDelay();
  }

  // ====================================================================
  // PRIVATE HELPER METHODS
  // ====================================================================

  private async _simulateDelay(ms: number = 200): Promise<void> {
    await new Promise(resolve => setTimeout(resolve, ms + Math.random() * 100));
  }

  private _generateId(): string {
    return `demo-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  private _validateCreateProjectRequest(data: CreateProjectRequest): void {
    if (!data.name?.trim()) {
      throw new ValidationError('Project name is required');
    }
    if (!data.description?.trim()) {
      throw new ValidationError('Project description is required');
    }
    if (!data.industry?.trim()) {
      throw new ValidationError('Project industry is required');
    }
    if (!['Simple', 'Medium', 'Complex'].includes(data.complexity)) {
      throw new ValidationError('Project complexity must be Simple, Medium, or Complex');
    }
  }

  private _applyProjectFilters(projects: ClientProject[], filters: ProjectFilters): ClientProject[] {
    let filtered = [...projects];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(p =>
        p.name.toLowerCase().includes(search) ||
        p.description.toLowerCase().includes(search) ||
        p.industry.toLowerCase().includes(search)
      );
    }

    if (filters.industry) {
      filtered = filtered.filter(p => p.industry === filters.industry);
    }

    if (filters.complexity) {
      filtered = filtered.filter(p => p.complexity === filters.complexity);
    }

    if (filters.isRealProject !== undefined) {
      filtered = filtered.filter(p => p.isRealProject === filters.isRealProject);
    }

    if (filters.sortBy) {
      filtered.sort((a, b) => {
        const order = filters.sortOrder === 'desc' ? -1 : 1;
        const aVal = (a as any)[filters.sortBy!];
        const bVal = (b as any)[filters.sortBy!];
        return aVal < bVal ? -order : aVal > bVal ? order : 0;
      });
    }

    return filtered;
  }

  private _applyAgentFilters(agents: Agent[], filters: AgentFilters): Agent[] {
    let filtered = [...agents];

    if (filters.search) {
      const search = filters.search.toLowerCase();
      filtered = filtered.filter(a =>
        a.name.toLowerCase().includes(search) ||
        a.type.toLowerCase().includes(search) ||
        a.description.toLowerCase().includes(search)
      );
    }

    if (filters.type) {
      filtered = filtered.filter(a => a.type === filters.type);
    }

    if (filters.status) {
      filtered = filtered.filter(a => a.status === filters.status);
    }

    if (filters.capability) {
      filtered = filtered.filter(a =>
        a.capabilities.some(cap => cap.toLowerCase().includes(filters.capability!.toLowerCase()))
      );
    }

    return filtered;
  }

  private _generateDemoMetrics(): ProjectMetrics {
    return {
      timeReduction: `${Math.floor(Math.random() * 30 + 50)}%`,
      costSavings: `$${(Math.random() * 2 + 0.5).toFixed(1)}M`,
      accuracyTarget: `${(Math.random() * 5 + 95).toFixed(1)}%`,
      throughputIncrease: `${Math.floor(Math.random() * 200 + 200)}%`,
      automationLevel: `${Math.floor(Math.random() * 20 + 75)}%`,
      qualityScore: Math.random() * 0.15 + 0.85,
      completionRate: Math.random() * 0.1 + 0.9,
      errorRate: Math.random() * 0.05
    };
  }

  private _generateDemoWorkflow(): any {
    return {
      steps: ['Analysis', 'Processing', 'Validation', 'Output'],
      currentStep: Math.floor(Math.random() * 4),
      estimatedCompletion: new Date(Date.now() + Math.random() * 86400000).toISOString()
    };
  }

  private _generateDemoSections(): any {
    return {
      summary: 'Generated demo content for testing purposes',
      details: ['Section 1', 'Section 2', 'Section 3'],
      lastUpdated: new Date().toISOString()
    };
  }

  private _aggregateMetrics(projects: ClientProject[]): ProjectMetrics {
    // Simple aggregation for demo purposes
    const avgTimeReduction = projects.reduce((sum, p) =>
      sum + parseInt(p.businessMetrics.timeReduction), 0) / projects.length;

    return {
      timeReduction: `${Math.floor(avgTimeReduction)}%`,
      costSavings: `$${(projects.length * 1.2).toFixed(1)}M`,
      accuracyTarget: '96.8%',
      throughputIncrease: `${Math.floor(avgTimeReduction * 3)}%`,
      automationLevel: '82%'
    };
  }

  private _generateDemoAgents(): Agent[] {
    return [
      {
        id: 'agent-1',
        name: 'Document Analyzer',
        type: 'analyzer',
        description: 'Specialized in document analysis and content extraction',
        capabilities: ['text-analysis', 'document-parsing', 'content-extraction'],
        status: 'available',
        version: '2.1.0'
      },
      {
        id: 'agent-2',
        name: 'Quality Assessor',
        type: 'assessor',
        description: 'Evaluates output quality and compliance',
        capabilities: ['quality-assessment', 'compliance-check', 'validation'],
        status: 'busy',
        version: '1.8.0'
      },
      {
        id: 'agent-3',
        name: 'Process Optimizer',
        type: 'optimizer',
        description: 'Optimizes workflows and processes',
        capabilities: ['process-optimization', 'workflow-analysis', 'performance-tuning'],
        status: 'available',
        version: '3.0.0'
      }
    ];
  }
}
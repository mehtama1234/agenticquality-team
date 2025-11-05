/**
 * Data Provider Interface
 *
 * This interface defines the contract for all data providers (Demo, API, Hybrid).
 * It ensures consistent data access patterns across the entire application.
 */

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

// ====================================================================
// CORE DATA PROVIDER INTERFACE
// ====================================================================

export interface DataProvider {
  // Provider metadata
  readonly mode: DataMode;
  readonly connectionStatus: ConnectionStatus;

  // ====================================================================
  // PROJECT MANAGEMENT
  // ====================================================================

  /**
   * Fetch all projects with optional filtering and pagination
   */
  getProjects(filters?: ProjectFilters): Promise<PaginatedResponse<ClientProject>>;

  /**
   * Fetch a specific project by ID
   */
  getProject(id: string): Promise<ApiResponse<ClientProject>>;

  /**
   * Create a new project
   */
  createProject(data: CreateProjectRequest): Promise<ApiResponse<ClientProject>>;

  /**
   * Update an existing project
   */
  updateProject(data: UpdateProjectRequest): Promise<ApiResponse<ClientProject>>;

  /**
   * Delete a project by ID
   */
  deleteProject(id: string): Promise<ApiResponse<void>>;

  // ====================================================================
  // METRICS & ANALYTICS
  // ====================================================================

  /**
   * Get comprehensive metrics for a specific project
   */
  getProjectMetrics(id: string): Promise<ApiResponse<ProjectMetrics>>;

  /**
   * Get real-time metrics stream for a project
   */
  subscribeToProjectMetrics(id: string, callback: (metrics: ProjectMetrics) => void): () => void;

  /**
   * Get aggregated metrics across all projects
   */
  getAggregatedMetrics(filters?: ProjectFilters): Promise<ApiResponse<ProjectMetrics>>;

  // ====================================================================
  // AGENT MANAGEMENT
  // ====================================================================

  /**
   * Get all available agents
   */
  getAvailableAgents(filters?: AgentFilters): Promise<PaginatedResponse<Agent>>;

  /**
   * Get specific agent information
   */
  getAgent(id: string): Promise<ApiResponse<Agent>>;

  /**
   * Get current status of an agent
   */
  getAgentStatus(id: string): Promise<ApiResponse<AgentStatus>>;

  /**
   * Subscribe to agent status updates
   */
  subscribeToAgentStatus(id: string, callback: (status: AgentStatus) => void): () => void;

  // ====================================================================
  // REAL-TIME FEATURES
  // ====================================================================

  /**
   * Subscribe to real-time events
   */
  subscribeToEvents<T = any>(eventType: string, callback: (event: RealTimeEvent<T>) => void): () => void;

  /**
   * Unsubscribe from real-time events
   */
  unsubscribeFromEvents(eventType: string, callback: Function): void;

  /**
   * Check connection status
   */
  checkConnection(): Promise<ConnectionStatus>;

  /**
   * Manually trigger a data refresh
   */
  refresh(): Promise<void>;

  // ====================================================================
  // CACHE MANAGEMENT
  // ====================================================================

  /**
   * Clear cache for specific resource
   */
  clearCache(resource?: string): void;

  /**
   * Prefetch data for better performance
   */
  prefetch(resources: string[]): Promise<void>;
}

// ====================================================================
// PROVIDER FACTORY
// ====================================================================

export interface DataProviderFactory {
  create(mode: DataMode, config?: any): DataProvider;
  getCurrentProvider(): DataProvider;
  switchMode(mode: DataMode): Promise<DataProvider>;
}

// ====================================================================
// PROVIDER CONFIGURATION
// ====================================================================

export interface ProviderConfig {
  mode: DataMode;
  apiBaseUrl?: string;
  websocketUrl?: string;
  apiKey?: string;
  fallbackToDemo?: boolean;
  cacheEnabled?: boolean;
  retryAttempts?: number;
  timeout?: number;
}

// ====================================================================
// ERROR HANDLING
// ====================================================================

export class DataProviderError extends Error {
  constructor(
    message: string,
    public code: string,
    public statusCode?: number,
    public details?: any
  ) {
    super(message);
    this.name = 'DataProviderError';
  }
}

export class ConnectionError extends DataProviderError {
  constructor(message: string, details?: any) {
    super(message, 'CONNECTION_ERROR', 0, details);
    this.name = 'ConnectionError';
  }
}

export class ValidationError extends DataProviderError {
  constructor(message: string, details?: any) {
    super(message, 'VALIDATION_ERROR', 400, details);
    this.name = 'ValidationError';
  }
}

// ====================================================================
// UTILITY TYPES
// ====================================================================

export type ProviderEventType =
  | 'connection:status'
  | 'data:updated'
  | 'cache:cleared'
  | 'mode:switched';

export interface ProviderEvent {
  type: ProviderEventType;
  data: any;
  timestamp: string;
}
/**
 * Core API Types for Data-Driven Architecture
 *
 * This file defines the unified API types that work with both demo and real data,
 * ensuring type safety across the entire application.
 */

// ====================================================================
// CORE API RESPONSE TYPES
// ====================================================================

export interface ApiResponse<T> {
  data: T;
  status: 'success' | 'error';
  message?: string;
  timestamp: string;
}

export interface PaginatedResponse<T> extends ApiResponse<T[]> {
  pagination: {
    page: number;
    limit: number;
    total: number;
    hasNext: boolean;
    hasPrevious: boolean;
  };
}

export interface ErrorResponse {
  status: 'error';
  message: string;
  code?: string;
  timestamp: string;
  details?: Record<string, any>;
}

// ====================================================================
// FILTER AND QUERY TYPES
// ====================================================================

export interface BaseFilters {
  search?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ProjectFilters extends BaseFilters {
  industry?: string;
  complexity?: 'Simple' | 'Medium' | 'Complex';
  isRealProject?: boolean;
  status?: 'active' | 'completed' | 'planning' | 'paused';
}

export interface AgentFilters extends BaseFilters {
  type?: string;
  status?: 'available' | 'busy' | 'offline';
  capability?: string;
}

// ====================================================================
// PROJECT DATA TYPES
// ====================================================================

export interface CreateProjectRequest {
  name: string;
  description: string;
  industry: string;
  complexity: 'Simple' | 'Medium' | 'Complex';
  workflowType?: string;
  metadata?: Record<string, any>;
}

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {
  id: string;
}

export interface ProjectMetrics {
  timeReduction: string;
  costSavings: string;
  accuracyTarget: string;
  throughputIncrease: string;
  automationLevel: string;
  qualityScore?: number;
  completionRate?: number;
  errorRate?: number;
}

// ====================================================================
// AGENT DATA TYPES
// ====================================================================

export interface Agent {
  id: string;
  name: string;
  type: string;
  description: string;
  capabilities: string[];
  status: 'available' | 'busy' | 'offline';
  version: string;
  metadata?: Record<string, any>;
}

export interface AgentStatus {
  id: string;
  status: 'available' | 'busy' | 'offline';
  currentTask?: string;
  lastActivity: string;
  performance: {
    tasksCompleted: number;
    averageResponseTime: number;
    successRate: number;
  };
}

// ====================================================================
// REAL-TIME UPDATE TYPES
// ====================================================================

export interface RealTimeEvent<T = any> {
  type: string;
  data: T;
  timestamp: string;
  source: string;
}

export interface ProjectUpdateEvent extends RealTimeEvent {
  type: 'project:update' | 'project:metrics' | 'project:status';
  projectId: string;
  data: any;
}

export interface AgentUpdateEvent extends RealTimeEvent {
  type: 'agent:status' | 'agent:task' | 'agent:performance';
  agentId: string;
  data: any;
}

// ====================================================================
// VALIDATION TYPES
// ====================================================================

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResponse {
  isValid: boolean;
  errors: ValidationError[];
}

// ====================================================================
// UTILITY TYPES
// ====================================================================

export type DataMode = 'demo' | 'api' | 'hybrid';

export interface ConnectionStatus {
  mode: DataMode;
  connected: boolean;
  lastSync?: string;
  error?: string;
}

// ====================================================================
// EXPORT ALL TYPES
// ====================================================================

export type {
  // Re-export existing types from clientDemoData for compatibility
} from '../data/clientDemoData';
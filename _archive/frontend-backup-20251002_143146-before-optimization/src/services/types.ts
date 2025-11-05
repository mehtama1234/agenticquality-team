/**
 * API Types for AgenticQuality Backend
 * ===================================
 *
 * Type definitions that match the backend API responses.
 * These will gradually replace the hardcoded data types.
 */

// API Response Types
export interface ApiClientProject {
  id: string;
  name: string;
  description: string;
  industry: string;
  complexity: 'Simple' | 'Medium' | 'Complex';
  is_real_project: boolean;

  // Business metrics from API
  business_metrics: {
    time_reduction: string;
    cost_savings: string;
    accuracy_target: string;
    throughput_increase: string;
    automation_level: string;
  };

  // Workflow configuration from API
  workflow: {
    total_duration: number;
    expected_agents: number;
    expected_steps: number;
    estimated_time: string;
    accuracy: string;
  };

  // Metadata from API
  metadata: {
    source_page: number;
    confidence: number;
    text_length: number;
    guideline_quote: string;
    extraction_date: string;
    last_updated: string;
  };

  // Timestamps
  created_at: string;
  updated_at: string;
}

export interface ApiClientProjectSummary {
  id: string;
  name: string;
  industry: string;
  complexity: 'Simple' | 'Medium' | 'Complex';
  is_real_project: boolean;
  time_reduction: string;
  cost_savings: string;
  created_at: string;
}

export interface ApiProjectStats {
  total_projects: number;
  real_projects: number;
  demo_projects: number;
  by_industry: Record<string, number>;
  by_complexity: Record<string, number>;
  last_updated: string;
}

// API Request Types
export interface CreateProjectRequest {
  name: string;
  description: string;
  industry: string;
  complexity: 'Simple' | 'Medium' | 'Complex';
  is_real_project?: boolean;
  business_metrics?: Partial<ApiClientProject['business_metrics']>;
  workflow?: Partial<ApiClientProject['workflow']>;
  metadata?: Partial<ApiClientProject['metadata']>;
}

export interface UpdateProjectRequest extends Partial<CreateProjectRequest> {}

export interface ListProjectsParams {
  industry?: string;
  complexity?: 'Simple' | 'Medium' | 'Complex';
  real_projects_only?: boolean;
  limit?: number;
  offset?: number;
}

// API Error Types
export interface ApiError {
  detail: string;
  status?: number;
}

// Loading States
export type LoadingState = 'idle' | 'loading' | 'success' | 'error';

export interface ApiState<T> {
  data: T | null;
  loading: LoadingState;
  error: string | null;
}

// Conversion Utilities (from API to Frontend types)
export interface LegacyClientProject {
  id: string;
  name: string;
  description: string;
  industry: string;
  complexity: 'Simple' | 'Medium' | 'Complex';
  isRealProject?: boolean;

  businessMetrics: {
    timeReduction: string;
    costSavings: string;
    accuracyTarget: string;
    throughputIncrease: string;
    automationLevel: string;
  };

  workflow: {
    totalDuration: number;
    expectedAgents: number;
    expectedSteps: number;
    estimatedTime: string;
    accuracy: string;
  };
}

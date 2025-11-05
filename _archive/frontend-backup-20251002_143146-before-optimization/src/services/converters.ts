/**
 * Data Converters
 * ===============
 *
 * Utility functions to convert between API types and legacy frontend types.
 * This allows gradual migration while maintaining backward compatibility.
 */
import { ClientProject } from '../data/clientDemoData';

import { ApiClientProject, ApiClientProjectSummary, LegacyClientProject } from './types';

// Legacy type

/**
 * Convert API project to legacy frontend format
 * This maintains compatibility with existing components during migration
 */
export function apiProjectToLegacy(apiProject: ApiClientProject): ClientProject {
  return {
    id: apiProject.id,
    name: apiProject.name,
    description: apiProject.description,
    industry: apiProject.industry,
    complexity: apiProject.complexity,
    isRealProject: apiProject.is_real_project,

    businessMetrics: {
      timeReduction: apiProject.business_metrics.time_reduction,
      costSavings: apiProject.business_metrics.cost_savings,
      accuracyTarget: apiProject.business_metrics.accuracy_target,
      throughputIncrease: apiProject.business_metrics.throughput_increase,
      automationLevel: apiProject.business_metrics.automation_level,
    },

    workflow: {
      totalDuration: apiProject.workflow.total_duration,
      expectedAgents: apiProject.workflow.expected_agents,
      expectedSteps: apiProject.workflow.expected_steps,
      estimatedTime: apiProject.workflow.estimated_time,
      accuracy: apiProject.workflow.accuracy,
      steps: [], // Will be populated later when needed
    },

    // Map additional API fields to legacy format
    extractedSections: {
      workflowSteps: [],
      qualityRequirements: [],
      agentRequirements: [],
      businessRequirements: [],
    },

    metadata: {
      sourcePage: apiProject.metadata.source_page,
      confidence: apiProject.metadata.confidence,
      textLength: apiProject.metadata.text_length,
      guidelineQuote: apiProject.metadata.guideline_quote,
      extractionDate: apiProject.metadata.extraction_date,
    },
  };
}

/**
 * Convert API project summary to legacy format
 */
export function apiSummaryToLegacy(summary: ApiClientProjectSummary): Partial<ClientProject> {
  return {
    id: summary.id,
    name: summary.name,
    industry: summary.industry,
    complexity: summary.complexity,
    isRealProject: summary.is_real_project,
    businessMetrics: {
      timeReduction: summary.time_reduction,
      costSavings: summary.cost_savings,
      accuracyTarget: '90%', // Default values for missing fields
      throughputIncrease: '0%',
      automationLevel: '50%',
    },
    workflow: {
      totalDuration: 120,
      expectedAgents: 5,
      expectedSteps: 3,
      estimatedTime: '2 hours',
      accuracy: '90%',
      steps: [],
    },
  };
}

/**
 * Convert legacy project to API format for creation/updates
 */
export function legacyProjectToApi(
  legacyProject: Partial<ClientProject>
): Partial<ApiClientProject> {
  const apiProject: Partial<ApiClientProject> = {};

  if (legacyProject.id) apiProject.id = legacyProject.id;
  if (legacyProject.name) apiProject.name = legacyProject.name;
  if (legacyProject.description) apiProject.description = legacyProject.description;
  if (legacyProject.industry) apiProject.industry = legacyProject.industry;
  if (legacyProject.complexity) apiProject.complexity = legacyProject.complexity;
  if (legacyProject.isRealProject !== undefined) {
    apiProject.is_real_project = legacyProject.isRealProject;
  }

  if (legacyProject.businessMetrics) {
    apiProject.business_metrics = {
      time_reduction: legacyProject.businessMetrics.timeReduction,
      cost_savings: legacyProject.businessMetrics.costSavings,
      accuracy_target: legacyProject.businessMetrics.accuracyTarget,
      throughput_increase: legacyProject.businessMetrics.throughputIncrease,
      automation_level: legacyProject.businessMetrics.automationLevel,
    };
  }

  if (legacyProject.workflow) {
    apiProject.workflow = {
      total_duration: legacyProject.workflow.totalDuration,
      expected_agents: legacyProject.workflow.expectedAgents,
      expected_steps: legacyProject.workflow.expectedSteps,
      estimated_time: legacyProject.workflow.estimatedTime,
      accuracy: legacyProject.workflow.accuracy,
    };
  }

  if (legacyProject.metadata) {
    apiProject.metadata = {
      source_page: legacyProject.metadata.sourcePage,
      confidence: legacyProject.metadata.confidence,
      text_length: legacyProject.metadata.textLength,
      guideline_quote: legacyProject.metadata.guidelineQuote,
      extraction_date: legacyProject.metadata.extractionDate,
      last_updated: new Date().toISOString(),
    };
  }

  return apiProject;
}

/**
 * Convert multiple API projects to legacy format
 */
export function apiProjectsToLegacy(apiProjects: ApiClientProject[]): ClientProject[] {
  return apiProjects.map(apiProjectToLegacy);
}

/**
 * Convert multiple API summaries to legacy format
 */
export function apiSummariesToLegacy(
  summaries: ApiClientProjectSummary[]
): Partial<ClientProject>[] {
  return summaries.map(apiSummaryToLegacy);
}

/**
 * Validate API response data
 */
export function validateApiProject(data: any): data is ApiClientProject {
  return (
    data &&
    typeof data.id === 'string' &&
    typeof data.name === 'string' &&
    typeof data.description === 'string' &&
    typeof data.industry === 'string' &&
    ['Simple', 'Medium', 'Complex'].includes(data.complexity) &&
    typeof data.is_real_project === 'boolean' &&
    data.business_metrics &&
    data.workflow &&
    data.metadata
  );
}

/**
 * Validate API project summary
 */
export function validateApiProjectSummary(data: any): data is ApiClientProjectSummary {
  return (
    data &&
    typeof data.id === 'string' &&
    typeof data.name === 'string' &&
    typeof data.industry === 'string' &&
    ['Simple', 'Medium', 'Complex'].includes(data.complexity) &&
    typeof data.is_real_project === 'boolean' &&
    typeof data.time_reduction === 'string' &&
    typeof data.cost_savings === 'string'
  );
}

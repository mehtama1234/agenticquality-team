/**
 * Client Project Data Types and Utilities
 *
 * This file now provides type definitions and utility functions that work
 * with the new JSON-based data loading system. The actual data is stored
 * in JSON files and loaded via the DataLoader abstraction layer.
 */

// ===== TYPE DEFINITIONS =====

export interface ClientProject {
  id: string;
  name: string;
  description: string;
  industry: string;
  complexity: 'Simple' | 'Medium' | 'Complex';
  isRealProject?: boolean;

  // Business Metrics
  businessMetrics: {
    timeReduction: string;
    costSavings: string;
    accuracyTarget: string;
    throughputIncrease: string;
    automationLevel: string;
  };

  // Workflow Configuration
  workflow: {
    totalDuration: number; // minutes
    expectedAgents: number;
    expectedSteps: number;
    estimatedTime: string;
    accuracy: string;
    steps: WorkflowStep[];
  };

  // Extracted Intelligence
  extractedSections: {
    workflowSteps: ExtractedWorkflowStep[];
    qualityRequirements: QualityRequirement[];
    agentRequirements: AgentRequirement[];
    businessRequirements: BusinessRequirement[];
  };

  // Project Metadata
  metadata: {
    sourcePage: number;
    confidence: number;
    textLength: number;
    guidelineQuote: string;
    extractionDate: string;
    lastUpdated?: string;
  };
}

export interface WorkflowStep {
  name: string;
  type: string;
  duration: number; // minutes
  automationLevel: number; // percentage
  agents: Agent[];
  inputs: string[];
  outputs: string[];
  currentTask?: string;
  queueSize?: number;
}

export interface Agent {
  name: string;
  type: 'ai' | 'human';
  status: 'active' | 'idle' | 'processing';
  specialization?: string;
}

export interface ExtractedWorkflowStep {
  id: string;
  type?: 'workflow';
  title: string;
  content: string;
  sourcePage: number;
  confidence: number;
  validated: boolean;
  guidelineQuote?: string;
  rationale?: string;
}

export interface QualityRequirement {
  id: string;
  type?: 'quality';
  title: string;
  content: string;
  sourcePage: number;
  confidence?: number;
  validated?: boolean;
  guidelineQuote?: string;
  rationale?: string;
}

export interface AgentRequirement {
  id: string;
  type?: 'agent';
  title: string;
  content: string;
  sourcePage: number;
  confidence?: number;
  validated?: boolean;
  guidelineQuote?: string;
  rationale?: string;
  name?: string;
}

export interface BusinessRequirement {
  id: string;
  type?: 'requirement';
  title: string;
  content: string;
  sourcePage: number;
  confidence?: number;
  validated?: boolean;
  guidelineQuote?: string;
  rationale?: string;
  priority?: string;
}

// ===== DATA LOADING =====

// Import the new data loader system
import {
  getProjects,
  getProject,
  getRealProjects,
  getDemoProjects,
  getProjectsIndex
} from './dataLoader';

// ===== UTILITY FUNCTIONS =====

/**
 * Get all available client projects
 * Now uses the new async data loading system
 */
export const getClientProjects = async (): Promise<ClientProject[]> => {
  return await getProjects();
};

/**
 * Get a specific client project by ID
 * Now uses the new async data loading system
 */
export const getClientProject = async (projectId: string): Promise<ClientProject | null> => {
  return await getProject(projectId);
};

/**
 * Get all real projects (non-demo)
 * Now uses the new async data loading system
 */
export const getRealProjectsData = async (): Promise<ClientProject[]> => {
  return await getRealProjects();
};

/**
 * Get all demo projects
 * Now uses the new async data loading system
 */
export const getDemoProjectsData = async (): Promise<ClientProject[]> => {
  return await getDemoProjects();
};

/**
 * Convert client project to legacy sample guideline format
 * (for backward compatibility with existing components)
 */
export const toLegacySampleGuideline = (project: ClientProject) => {
  return {
    id: project.id,
    title: project.name,
    description: project.description,
    industry: project.industry,
    complexity: project.complexity,
    expectedAgents: project.workflow.expectedAgents,
    expectedSteps: project.workflow.expectedSteps,
    estimatedTime: project.workflow.estimatedTime,
    accuracy: project.workflow.accuracy,
    isRealProject: project.isRealProject,
    businessMetrics: project.businessMetrics,
  };
};

/**
 * Generate extracted sections data for a project
 * (for use in GuidelinesIntelligence component)
 */
export const generateExtractedSections = (projectId: string) => {
  const project = getClientProject(projectId);
  if (!project) return [];

  const sections = [
    ...project.extractedSections.workflowSteps,
    ...project.extractedSections.qualityRequirements,
    ...project.extractedSections.agentRequirements,
    ...project.extractedSections.businessRequirements,
  ];

  return sections;
};

/**
 * Default project ID for initial load
 * This value is now also defined in the projects-index.json file
 */
export const DEFAULT_PROJECT_ID = 'amazon-retail-q4';

/**
 * Get the default project ID from the data source
 */
export const getDefaultProjectId = async (): Promise<string> => {
  try {
    const index = await getProjectsIndex();
    return index.meta.defaultProjectId;
  } catch (error) {
    console.warn('Failed to get default project ID from data source, using fallback:', error);
    return DEFAULT_PROJECT_ID;
  }
};

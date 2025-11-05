// Comprehensive TypeScript types for pipeline showcase data
// Auto-generated from data migration - Do not edit manually

export interface Metadata {
  version: string;
  lastUpdated: string;
  description: string;
  totalDataPoints?: number;
  categories?: string[];
  totalAgents?: number;
  totalStages?: number;
}

// Enhanced Document Processing Types
export interface BackendFeatures {
  agents: string[];
  outputMetrics: string;
  confidence: number;
}

export interface EnhancedDocumentProcessingStage {
  id: string;
  name: string;
  shortName: string;
  description: string;
  icon: string;
  duration: string;
  backendFeatures: BackendFeatures;
}

// Sample Documents Types
export interface TeamImpact {
  [role: string]: string;
}

export interface SampleDocument {
  id: string;
  name: string;
  domain: string;
  size: string;
  type: string;
  icon: string;
  description: string;
  version: string;
  lastUpdated: string;
  changesSinceLastVersion: string[];
  relatedGuidelines: string[];
  semanticTags: string[];
  complianceFrameworks: string[];
  teamImpact: TeamImpact;
}

// Quality Requirements Types
export interface SourceTrace {
  extractedElement: string;
  sourceDocument: string;
  pageNumber: number;
  paragraph: string;
  confidence: number;
  extractionMethod: string;
  validationStatus: string;
  reviewerNotes?: string;
}

export interface QualityRequirement {
  id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  confidence: number;
  automationLevel: number;
  estimatedImpact: string;
  implementationNotes: string[];
  sourceTraces: SourceTrace[];
}

// Workflow Types
export interface WorkflowStage {
  id: string;
  name: string;
  hasGate: boolean;
  threshold?: number;
}

// Quality Rubrics Types
export interface QualityCriterion {
  metric: string;
  threshold: string;
  current: string;
  status: 'pass' | 'fail';
}

export interface QualityRubric {
  id: string;
  name: string;
  description: string;
  type: 'threshold' | 'binary' | 'multi-criteria';
  criteria: QualityCriterion[];
  scoring: string;
  source: string;
}

// Requirement Categories Types
export interface RequirementCategory {
  id: string;
  name: string;
  count: number;
  icon: string;
  color: string;
}

// Main Pipeline Showcase Data Structure
export interface PipelineShowcaseData {
  metadata: Metadata;
  enhancedDocumentProcessingStages: EnhancedDocumentProcessingStage[];
  sampleDocuments: SampleDocument[];
  qualityRequirements: QualityRequirement[];
  workflowStages: WorkflowStage[];
  qualityRubrics: QualityRubric[];
  requirementCategories: RequirementCategory[];
}

// AI Agents Types
export interface ProcessingCapability {
  name: string;
  description: string;
  icon: string;
  performance: {
    speed: number;
    accuracy: number;
  };
}

export interface AgentIntegrations {
  inputs: string[];
  outputs: string[];
  linkedRubrics: string[];
}

export interface PerformanceDataPoint {
  timestamp: string;
  value: number;
}

export interface ResourceUsage {
  cpu: number;
  memory: number;
  storage: number;
  bandwidth: number;
}

export interface SLA {
  availability: number;
  responseTime: number;
  errorRate: number;
  throughput: number;
  compliance: 'green' | 'yellow' | 'red';
}

export interface PerformanceMetrics {
  uptime: number;
  processedToday: number;
  avgProcessingTime: number;
  successRate: number;
  trend?: 'up' | 'down' | 'stable';
  last24Hours?: PerformanceDataPoint[];
  last7Days?: PerformanceDataPoint[];
  resourceUsage?: ResourceUsage;
  sla?: SLA;
  alerts?: number;
  warningsCount?: number;
}

export interface LearningMetrics {
  learningVelocity: number;
  adaptability: number;
  knowledgeTransfer: number;
  errorReduction: number;
  humanFeedbackIncorporation: number;
}

export interface CrossProjectPerformance {
  projectsUsed: number;
  averageImpact: number;
  successRate: number;
  commonUseCase: string;
}

export interface Collaboration {
  worksWellWith: string[];
  conflictsWith: string[];
  handoffEfficiency: number;
  teamImpact: number;
}

export interface Explainability {
  decisionTransparency: number;
  assumptionClarity: number;
  confidenceCalibration: number;
  humanInterpretability: number;
}

export interface AgentConfiguration {
  model: string;
  threshold: number;
  batchSize: number;
}

export interface AIAgent {
  id: string;
  name: string;
  type: 'processing' | 'quality' | 'orchestrator';
  description: string;
  icon: string;
  status: 'active' | 'idle' | 'training';
  featured?: boolean;
  rating?: number;
  uses?: number;
  downloads?: number;
  capabilities: ProcessingCapability[];
  integrations: AgentIntegrations;
  performance: PerformanceMetrics;
  configuration: AgentConfiguration;
  roi?: string;
  costSavings?: string;
  learningMetrics?: LearningMetrics;
  crossProjectPerformance?: CrossProjectPerformance;
  collaboration?: Collaboration;
  explainability?: Explainability;
}

export interface QualityCheck {
  name: string;
  type: 'automated' | 'manual' | 'hybrid';
  frequency: string;
}

export interface QualityAgent {
  id: string;
  name: string;
  validationFunction: string;
  description: string;
  triggeredBy: string[];
  qualityChecks: QualityCheck[];
}

// AI Agents Enhanced Data Structure
export interface AIAgentsEnhancedData {
  metadata: Metadata;
  enhancedMockAgents: AIAgent[];
  mockAgents: AIAgent[];
  mockQualityAgents: QualityAgent[];
}

// Pipeline Stages Types
export interface UIComponent {
  id: string;
  name: string;
  description: string;
  type: 'form' | 'checklist' | 'dashboard' | 'workflow' | 'report';
  purpose: string;
  whoUses: string;
  complexity: 'simple' | 'medium' | 'complex';
  confidence: 'very_sure' | 'pretty_sure' | 'please_check';
  features: string[];
  source: string;
}

export interface DesignSystem {
  colors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
  };
  typography: {
    heading: string;
    body: string;
    caption: string;
  };
  spacing: string;
  borderRadius: string;
}

export interface WorkflowNode {
  id: string;
  type: 'start' | 'ai-agent' | 'human-review' | 'quality-gate' | 'decision' | 'end';
  title: string;
  description: string;
  icon: string;
  position: { x: number; y: number };
  connections: string[];
  config?: any;
  status?: 'idle' | 'running' | 'completed' | 'error';
  performance?: {
    avgTime: number;
    successRate: number;
    throughput: number;
  };
}

export interface NodeTypeConfig {
  [key: string]: {
    color: string;
    bgColor: string;
  };
}

export interface StatusConfig {
  [key: string]: {
    color: string;
    pulse: boolean;
  };
}

export interface InterfaceTemplate {
  id: string;
  name: string;
  description: string;
  category: 'form' | 'dashboard' | 'review' | 'mobile';
  marketplaceUseCase: string;
  features: string[];
  generatedFrom: string[];
  automationLevel: number;
  userRole: string;
  complexity: 'simple' | 'medium' | 'complex';
  previewImage?: string;
}

export interface TeamRole {
  id: string;
  title: string;
  category: 'core' | 'specialist' | 'qa' | 'technical';
  description: string;
  skills: string[];
  automationLevel: number;
  demand: 'high' | 'medium' | 'low';
  experienceRequired: string;
  keyResponsibilities: string[];
  amazonSpecific: string[];
  estimatedHours: string;
  icon: string;
}

// Pipeline Stages Data Structure
export interface PipelineStagesData {
  metadata: Metadata;
  uiComponents: UIComponent[];
  designSystem: DesignSystem;
  amazonMarketplaceNodes: WorkflowNode[];
  nodeTypeConfig: NodeTypeConfig;
  statusConfig: StatusConfig;
  marketplaceInterfaceTemplates: InterfaceTemplate[];
  amazonTeamRoles: TeamRole[];
}

// Utility types for React components
export type ComplexityVariant = 'success' | 'warning' | 'error';
export type ConfidenceVariant = 'success' | 'warning' | 'error';
export type AgentStatus = 'active' | 'idle' | 'training';
export type AgentType = 'processing' | 'quality' | 'orchestrator';
export type NodeStatus = 'idle' | 'running' | 'completed' | 'error';
export type ViewMode = 'grid' | 'orchestration' | 'details' | 'overview';

// Search and filtering interfaces
export interface SearchFilters {
  category?: string;
  type?: string;
  complexity?: string;
  status?: string;
  domain?: string;
}

export interface SearchResult<T> {
  items: T[];
  totalCount: number;
  filteredCount: number;
  facets: Record<string, number>;
}

// Statistics and analytics types
export interface DataStatistics {
  totalLinesOfCode: number;
  totalDataStructures: number;
  jsonFilesCreated: number;
  typescriptInterfacesDefined: number;
  migrationCompleteness: number;
  dataCategories: string[];
  keyMetrics: {
    agentsExtracted: number;
    workflowNodesExtracted: number;
    uiComponentsExtracted: number;
    teamRolesExtracted: number;
    qualityRequirementsExtracted: number;
  };
}

// Error handling types
export interface DataError {
  code: string;
  message: string;
  details?: any;
  timestamp: string;
}

export interface LoadingState {
  isLoading: boolean;
  error: DataError | null;
  progress?: number;
}

// Data loader configuration types
export interface DataLoaderConfig {
  baseUrl: string;
  timeout: number;
  retryAttempts: number;
  cacheEnabled: boolean;
  cacheDuration: number;
}

// Icon mapping types (for React icon conversion)
export interface IconMapping {
  [iconName: string]: React.ComponentType<any>;
}

// Export all data structures for easy importing
export type {
  PipelineShowcaseData,
  AIAgentsEnhancedData,
  PipelineStagesData,
  DataStatistics,
  LoadingState,
  DataError,
  DataLoaderConfig,
  IconMapping,
  SearchFilters,
  SearchResult
};
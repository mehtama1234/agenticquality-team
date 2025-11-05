// Enhanced Existing Components - Frontend-MoE Integration
// These components enhance existing frontend-main-new components with learning intelligence

// Enhanced Workflow Components
// Temporarily disabled due to missing explainability dependencies
// export { EnhancedWorkflowDashboard } from './EnhancedWorkflowDashboard';
// export type {
//   EnhancedWorkflowStep,
//   EnhancedWorkflow
// } from './EnhancedWorkflowDashboard';

// Enhanced Guideline Intelligence
export { default as EnhancedGuidelineIntelligenceCenter } from './EnhancedGuidelineIntelligenceCenterWithClientData';
export type {
  EnhancedUploadStatus,
  EnhancedExtractionResult,
} from './EnhancedGuidelineIntelligenceCenterWithClientData';

// Enhanced Agent Marketplace
// Temporarily disabled due to missing dependencies
// export { EnhancedAgentMarketplace } from './EnhancedAgentMarketplace';
// export type {
//   EnhancedMarketplaceAgent,
//   AgentLearningMetrics,
//   CrossProjectPerformance,
//   PatternInvolvement,
//   AgentRecommendation
// } from './EnhancedAgentMarketplace';

// Enhanced Quality Management Designer
// Temporarily disabled due to missing explainability dependencies
// export { EnhancedQMDesigner } from './EnhancedQMDesigner';
// export type {
//   EnhancedQualityRule,
//   EnhancedQualityRubric,
//   EnhancedQualityGate,
//   QualityDesignInsight
// } from './EnhancedQMDesigner';

// Component categories for enhanced existing components
export type EnhancedExistingComponentCategory = 'workflow' | 'guidelines' | 'agents' | 'quality';

// Integration metadata
export const ENHANCED_COMPONENT_METADATA = {
  EnhancedWorkflowDashboard: {
    category: 'workflow' as const,
    enhances: 'WorkflowExecutionDashboard',
    addedCapabilities: [
      'Learning intelligence tracking',
      '17-agent ensemble visualization',
      'Decision tracing integration',
      'Pattern learning analytics',
      'Real-time explainability',
    ],
  },
  EnhancedGuidelineIntelligenceCenter: {
    category: 'guidelines' as const,
    enhances: 'GuidelineUploadInterface',
    addedCapabilities: [
      'Cross-project learning analysis',
      'Decision trace visualization',
      'Confidence breakdown',
      'Assumption validation',
      'Pattern transfer capabilities',
    ],
  },
  EnhancedAgentMarketplace: {
    category: 'agents' as const,
    enhances: 'AgentMarketplace',
    addedCapabilities: [
      'Learning velocity tracking',
      'Cross-project performance analysis',
      'Pattern involvement tracking',
      'Intelligent recommendations',
      'Collaboration optimization',
    ],
  },
  EnhancedQMDesigner: {
    category: 'quality' as const,
    enhances: 'QualityManagementDesigner',
    addedCapabilities: [
      'AI-powered quality insights',
      'Pattern-based rule optimization',
      'Cross-project quality learning',
      'Adaptive threshold management',
      'Learning intelligence integration',
    ],
  },
} as const;

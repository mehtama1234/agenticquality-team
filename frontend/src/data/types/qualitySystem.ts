/**
 * Quality System Types
 *
 * TypeScript definitions for Quality system rules, suggestions, and project templates.
 */

export interface QualityRuleExample {
  scenario: string;
  result: string;
  reason: string;
}

export interface QualityRule {
  id: string;
  source: string;
  name: string;
  userFriendlyName: string;
  userFriendlyDescription: string;
  description: string;
  whatItChecks: string;
  whenItApplies: string;
  businessImpact: string;
  validationType: string;
  automationLevel: string;
  simpleRule: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  category: string;
  domain: string;
  userFeedback: 'approve' | 'needs_work' | 'confused' | null;
  examples: QualityRuleExample[];
}

export interface SmartSuggestion {
  id: string;
  name: string;
  description: string;
  category: string;
  icon: string;
  businessImpact: string;
  reasoning: string;
  confidence: 'Low' | 'Medium' | 'High';
  industryStandard: boolean;
  automationLevel: string;
  components: string[];
}

export interface ProjectContextTemplate {
  id: string;
  name: string;
  type: string;
  clientName: string;
  domain: string;
  guidelinesProcessed: boolean;
}

export interface QualitySystemData {
  aiExtractedRules: QualityRule[];
  smartSuggestions: SmartSuggestion[];
  projectContextTemplates: ProjectContextTemplate[];
  meta: {
    version: string;
    lastUpdated: string;
    description: string;
  };
}

export type QualityStage = 'discovery' | 'completion' | 'refinement' | 'deploy';

export type QualityRulePriority = 'low' | 'medium' | 'high' | 'critical';
export type QualityRuleCategory = 'image_quality' | 'compliance' | 'accuracy' | 'completeness' | 'communication';
export type QualityValidationType = 'Binary (Pass/Fail)' | 'Threshold-based' | 'Multi-criteria';
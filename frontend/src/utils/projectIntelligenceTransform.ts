/**
 * Data transformation utilities for ProjectIntelligence outputs
 * Converts raw ProjectIntelligence JSON to frontend-compatible formats
 */

export interface ProjectIntelligenceRawOutput {
  metadata: {
    projectId: string;
    timestamp: string;
    version: string;
    overallConfidence: number;
    analysisType: string;
    guidelineSources: string[];
  };
  phases: Array<{
    id: string;
    name: string;
    description: string;
    status: string;
    confidence: number;
    processingTime: string;
    output: any;
    explainability: {
      reasoning: string;
      evidence: Array<{
        text: string;
        source: string;
        confidence: number;
        position?: { start: number; end: number };
      }>;
      alternatives: Array<{
        option: string;
        reasoning: string;
        confidence: number;
      }>;
    };
  }>;
  summary: {
    workflowSteps: number;
    aiAgentsRecommended: number;
    qualityCriteria: number;
    riskLevel: string;
    estimatedTimeline: string;
    teamSize: number;
    budgetRange?: string;
    keyRecommendations: string[];
  };
  qualityMetrics?: {
    overallConfidence: number;
    evidenceStrength: number;
    reasoningClarity: number;
    alternativeConsideration: number;
    riskAssessmentAccuracy: number;
  };
}

export interface ProjectIntelligenceTransformed {
  metadata: {
    projectId: string;
    timestamp: string;
    version: string;
    overallConfidence: number;
  };
  phases: Array<{
    id: string;
    name: string;
    description: string;
    status: 'completed' | 'in_progress' | 'pending';
    confidence: number;
    output: any;
    explainability: {
      reasoning: string;
      evidence: Array<{
        text: string;
        source: string;
        confidence: number;
        position?: { start: number; end: number };
      }>;
      alternatives: Array<{
        option: string;
        reasoning: string;
        confidence: number;
      }>;
    };
  }>;
  summary: {
    workflowSteps: number;
    aiAgentsRecommended: number;
    qualityCriteria: number;
    riskLevel: 'low' | 'medium' | 'high';
    estimatedTimeline: string;
    teamSize: number;
  };
}

/**
 * Transform raw ProjectIntelligence output to frontend format
 */
export function transformProjectIntelligenceOutput(
  rawData: ProjectIntelligenceRawOutput
): ProjectIntelligenceTransformed {
  return {
    metadata: {
      projectId: rawData.metadata.projectId,
      timestamp: rawData.metadata.timestamp,
      version: rawData.metadata.version,
      overallConfidence: rawData.metadata.overallConfidence
    },
    phases: rawData.phases.map(phase => ({
      id: phase.id,
      name: phase.name,
      description: phase.description,
      status: mapStatus(phase.status),
      confidence: phase.confidence,
      output: phase.output,
      explainability: {
        reasoning: phase.explainability.reasoning,
        evidence: phase.explainability.evidence,
        alternatives: phase.explainability.alternatives
      }
    })),
    summary: {
      workflowSteps: rawData.summary.workflowSteps,
      aiAgentsRecommended: rawData.summary.aiAgentsRecommended,
      qualityCriteria: rawData.summary.qualityCriteria,
      riskLevel: mapRiskLevel(rawData.summary.riskLevel),
      estimatedTimeline: rawData.summary.estimatedTimeline,
      teamSize: rawData.summary.teamSize
    }
  };
}

/**
 * Map string status to typed status
 */
function mapStatus(status: string): 'completed' | 'in_progress' | 'pending' {
  switch (status.toLowerCase()) {
    case 'completed':
    case 'complete':
      return 'completed';
    case 'in_progress':
    case 'in-progress':
    case 'running':
      return 'in_progress';
    case 'pending':
    case 'waiting':
      return 'pending';
    default:
      return 'completed'; // Default to completed for unknown statuses
  }
}

/**
 * Map string risk level to typed risk level
 */
function mapRiskLevel(riskLevel: string): 'low' | 'medium' | 'high' {
  switch (riskLevel.toLowerCase()) {
    case 'low':
    case 'low_risk':
      return 'low';
    case 'medium':
    case 'medium_risk':
    case 'moderate':
      return 'medium';
    case 'high':
    case 'high_risk':
      return 'high';
    default:
      return 'medium'; // Default to medium for unknown risk levels
  }
}

/**
 * Extract AI agent recommendations from phases
 */
export function extractAIAgentRecommendations(
  phases: ProjectIntelligenceTransformed['phases']
): Array<{
  agent: string;
  justification: string;
  confidence: number;
  source: string;
}> {
  const agents: Array<{
    agent: string;
    justification: string;
    confidence: number;
    source: string;
  }> = [];

  phases.forEach(phase => {
    if (phase.output && phase.output.aiAgentRecommendations) {
      phase.output.aiAgentRecommendations.forEach((rec: any) => {
        agents.push({
          agent: rec.agent,
          justification: rec.justification,
          confidence: rec.confidence,
          source: phase.name
        });
      });
    }
  });

  return agents;
}

/**
 * Extract quality requirements from phases
 */
export function extractQualityRequirements(
  phases: ProjectIntelligenceTransformed['phases']
): Array<{
  requirement: string;
  source: string;
  confidence: number;
  evidence: string;
}> {
  const requirements: Array<{
    requirement: string;
    source: string;
    confidence: number;
    evidence: string;
  }> = [];

  phases.forEach(phase => {
    phase.explainability.evidence.forEach(evidence => {
      if (evidence.text.toLowerCase().includes('accuracy') ||
          evidence.text.toLowerCase().includes('quality') ||
          evidence.text.toLowerCase().includes('requirement')) {
        requirements.push({
          requirement: evidence.text,
          source: evidence.source,
          confidence: evidence.confidence,
          evidence: evidence.text
        });
      }
    });
  });

  return requirements;
}

/**
 * Extract risk factors from phases
 */
export function extractRiskFactors(
  phases: ProjectIntelligenceTransformed['phases']
): Array<{
  type: string;
  level: string;
  description: string;
  mitigation?: string;
}> {
  const risks: Array<{
    type: string;
    level: string;
    description: string;
    mitigation?: string;
  }> = [];

  phases.forEach(phase => {
    if (phase.output && phase.output.riskFactors) {
      phase.output.riskFactors.forEach((risk: any) => {
        risks.push({
          type: risk.type,
          level: risk.level,
          description: risk.description,
          mitigation: risk.mitigation
        });
      });
    }
  });

  return risks;
}

/**
 * Calculate overall analysis statistics
 */
export function calculateAnalysisStatistics(
  data: ProjectIntelligenceTransformed
): {
  avgConfidence: number;
  totalEvidence: number;
  totalAlternatives: number;
  completedPhases: number;
  totalPhases: number;
} {
  const confidences = data.phases.map(p => p.confidence);
  const avgConfidence = confidences.reduce((sum, conf) => sum + conf, 0) / confidences.length;

  const totalEvidence = data.phases.reduce((sum, phase) =>
    sum + phase.explainability.evidence.length, 0);

  const totalAlternatives = data.phases.reduce((sum, phase) =>
    sum + phase.explainability.alternatives.length, 0);

  const completedPhases = data.phases.filter(p => p.status === 'completed').length;

  return {
    avgConfidence: Math.round(avgConfidence * 100) / 100,
    totalEvidence,
    totalAlternatives,
    completedPhases,
    totalPhases: data.phases.length
  };
}
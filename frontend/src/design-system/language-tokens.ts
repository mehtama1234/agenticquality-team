/**
 * Language Tokens - Global Design System for Human-Friendly Terminology
 *
 * Central source of truth for all user-facing language throughout the application.
 * Provides simple, technical, and everyday variants for different user contexts.
 */

import {
  Brain,
  Users,
  Target,
  BarChart3,
  Shield,
  Zap,
  Clock,
  TrendingUp,
  CheckCircle2,
  Settings,
  Activity,
  AlertTriangle,
  Eye,
  ChevronRight,
  Scale,
  BookOpen,
  Lightbulb,
  Gauge
} from 'lucide-react';

// ====================================================================
// LANGUAGE MODES & USER TYPES
// ====================================================================

export type LanguageMode = 'simple' | 'technical' | 'everyday';
export type UserType = 'executive' | 'developer' | 'enduser';
export type ContextType = 'navigation' | 'explanation' | 'tooltip' | 'help';

// ====================================================================
// CORE SYSTEM TERMINOLOGY
// ====================================================================

export const systemNames = {
  routing: {
    simple: "Smart Task Matching",
    technical: "Router Intelligence",
    everyday: "Finds the right person for each job",
    description: "Automatically figures out which expert or AI is best suited for each specific task",
    example: "Like having a smart assistant that knows exactly who to ask for help",
    icon: Brain,
    color: "purple"
  },

  aggregation: {
    simple: "Team Decision Making",
    technical: "Aggregation Quality",
    everyday: "Combines different opinions into one great answer",
    description: "Takes multiple expert opinions and creates one high-quality final result",
    example: "Like having a team meeting where everyone's best ideas get combined",
    icon: Users,
    color: "blue"
  },

  evaluation: {
    simple: "Quality Checking",
    technical: "Evaluation Excellence",
    everyday: "Measures how good the work is",
    description: "Automatically checks work quality and measures real business impact",
    example: "Like having a quality inspector that never misses anything",
    icon: Target,
    color: "green"
  }
} as const;

// ====================================================================
// STRATEGY & METHOD TERMINOLOGY
// ====================================================================

export const strategies = {
  weightedConsensus: {
    simple: "Balanced Decision",
    technical: "Weighted Consensus",
    everyday: "Takes everyone's opinion into account",
    description: "Considers all expert opinions and balances them based on expertise",
    example: "Like a team vote where senior experts' votes count a bit more",
    icon: Scale,
    color: "blue"
  },

  conservative: {
    simple: "Safe Approach",
    technical: "Conservative Strategy",
    everyday: "Chooses the safest option",
    description: "Picks proven solutions with the lowest risk",
    example: "Like choosing the tried-and-true method over something experimental",
    icon: Shield,
    color: "green"
  },

  creative: {
    simple: "Fresh Ideas",
    technical: "Creative Strategy",
    everyday: "Tries new and bold approaches",
    description: "Explores innovative solutions and creative thinking",
    example: "Like brainstorming session where wild ideas are encouraged",
    icon: Lightbulb,
    color: "purple"
  },

  evidenceBased: {
    simple: "Fact-Based",
    technical: "Evidence-Based Strategy",
    everyday: "Uses real data to decide",
    description: "Makes decisions based on concrete evidence and data",
    example: "Like a detective who only follows the facts",
    icon: BookOpen,
    color: "orange"
  },

  domainSpecific: {
    simple: "Expert-Focused",
    technical: "Domain-Specific Strategy",
    everyday: "Uses specialized knowledge",
    description: "Leverages deep expertise in specific fields or areas",
    example: "Like asking a heart surgeon about heart problems, not a dentist",
    icon: Eye,
    color: "pink"
  }
} as const;

// ====================================================================
// METRICS & MEASUREMENTS
// ====================================================================

export const metrics = {
  accuracy: {
    simple: "How Often It's Right",
    technical: "Accuracy Rate",
    everyday: "Gets it right most of the time",
    description: "Percentage of correct decisions or predictions",
    example: "Like a weather forecast that's accurate 9 out of 10 times",
    icon: Target,
    unit: "%",
    goodThreshold: 90
  },

  responseTime: {
    simple: "How Fast It Works",
    technical: "Response Time",
    everyday: "Answers in seconds",
    description: "How quickly the system provides results",
    example: "Like asking a question and getting an instant answer",
    icon: Zap,
    unit: "ms",
    goodThreshold: 200
  },

  consensusLevel: {
    simple: "Team Agreement",
    technical: "Consensus Level",
    everyday: "How much everyone agrees",
    description: "Level of agreement between different experts or systems",
    example: "Like when most of the team agrees on the best solution",
    icon: CheckCircle2,
    unit: "%",
    goodThreshold: 85
  },

  qualityImprovement: {
    simple: "Getting Better",
    technical: "Quality Improvement Rate",
    everyday: "Keeps improving over time",
    description: "How much the system improves its performance",
    example: "Like getting better at a skill with practice",
    icon: TrendingUp,
    unit: "%",
    goodThreshold: 10
  },

  evidenceStrength: {
    simple: "How Sure We Are",
    technical: "Evidence Strength",
    everyday: "Confidence in the answer",
    description: "How strong the supporting evidence is for a decision",
    example: "Like having lots of proof that something is true",
    icon: Activity,
    unit: "/10",
    goodThreshold: 7
  },

  conflictResolution: {
    simple: "Solving Disagreements",
    technical: "Conflict Resolution Rate",
    everyday: "Handles disagreements well",
    description: "Successfully resolves conflicting opinions or data",
    example: "Like a good mediator who helps people agree",
    icon: Settings,
    unit: "%",
    goodThreshold: 90
  }
} as const;

// ====================================================================
// STATUS & STATE TERMINOLOGY
// ====================================================================

export const statuses = {
  active: {
    simple: "Working",
    technical: "Active",
    everyday: "Busy doing work",
    icon: Activity,
    color: "green"
  },

  idle: {
    simple: "Waiting",
    technical: "Idle",
    everyday: "Ready for work",
    icon: Clock,
    color: "yellow"
  },

  learning: {
    simple: "Getting Smarter",
    technical: "Training/Learning",
    everyday: "Learning new things",
    icon: Brain,
    color: "blue"
  },

  error: {
    simple: "Having Issues",
    technical: "Error State",
    everyday: "Something went wrong",
    icon: AlertTriangle,
    color: "red"
  },

  optimal: {
    simple: "Working Great",
    technical: "Optimal Performance",
    everyday: "Running perfectly",
    icon: CheckCircle2,
    color: "green"
  }
} as const;

// ====================================================================
// ACTION & PROCESS TERMINOLOGY
// ====================================================================

export const actions = {
  analyzing: {
    simple: "Checking",
    technical: "Analyzing",
    everyday: "Looking at the details",
    icon: Eye
  },

  routing: {
    simple: "Finding the Right Person",
    technical: "Routing Decision",
    everyday: "Picking who should handle this",
    icon: ChevronRight
  },

  aggregating: {
    simple: "Combining Ideas",
    technical: "Aggregating Results",
    everyday: "Putting all opinions together",
    icon: BarChart3
  },

  evaluating: {
    simple: "Checking Quality",
    technical: "Evaluating Performance",
    everyday: "Seeing how good it is",
    icon: Gauge
  }
} as const;

// ====================================================================
// HELPER FUNCTIONS
// ====================================================================

export const getLanguageForContext = (
  tokenCategory: keyof typeof languageTokens,
  tokenKey: string,
  mode: LanguageMode = 'simple'
): string => {
  const token = languageTokens[tokenCategory]?.[tokenKey];
  return token?.[mode] || token?.simple || tokenKey;
};

export const getLanguageForUser = (
  tokenCategory: keyof typeof languageTokens,
  tokenKey: string,
  userType: UserType = 'executive'
): string => {
  const modeMap: Record<UserType, LanguageMode> = {
    executive: 'simple',
    developer: 'technical',
    enduser: 'everyday'
  };

  return getLanguageForContext(tokenCategory, tokenKey, modeMap[userType]);
};

export const getIconForToken = (
  tokenCategory: keyof typeof languageTokens,
  tokenKey: string
) => {
  const token = languageTokens[tokenCategory]?.[tokenKey];
  return token?.icon;
};

export const getColorForToken = (
  tokenCategory: keyof typeof languageTokens,
  tokenKey: string
): string => {
  const token = languageTokens[tokenCategory]?.[tokenKey];
  return token?.color || 'gray';
};

export const getExampleForToken = (
  tokenCategory: keyof typeof languageTokens,
  tokenKey: string
): string => {
  const token = languageTokens[tokenCategory]?.[tokenKey];
  return token?.example || '';
};

export const getDescriptionForToken = (
  tokenCategory: keyof typeof languageTokens,
  tokenKey: string
): string => {
  const token = languageTokens[tokenCategory]?.[tokenKey];
  return token?.description || '';
};

// ====================================================================
// COMPLETE LANGUAGE TOKENS EXPORT
// ====================================================================

export const languageTokens = {
  systemNames,
  strategies,
  metrics,
  statuses,
  actions
} as const;

export default languageTokens;
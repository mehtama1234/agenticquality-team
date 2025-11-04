/**
 * Isaac RUBY LLM Delivery - RLHF Quality Dashboard Data
 * Extracted from project analysis at /home/anishehta/agenticquality/projectanalysis-moe/Isaac_RUBY_LLM_Delivery
 * Comprehensive data for RLHF quality management and LLM evaluation metrics
 */

export const isaacRubyRLHFData = {
  // Project Overview and Metadata
  projectMetadata: {
    projectName: "Isaac RUBY LLM Delivery",
    analysisDate: "2025-10-04",
    dataSource: "/home/anishehta/agenticquality/projectanalysis-moe/Isaac_RUBY_LLM_Delivery",
    totalAnalysts: 298,
    totalRecords: 1917,
    totalRLHFTasks: 508,
    totalRLHFResponses: 1524,
    projectStatus: "Active Production",
    domains: ["Legal", "Health", "STEM", "General", "Finance", "Writing", "Coding"]
  },

  // 1. RLHF Quality Score Distributions
  rlhfQualityScores: {
    byDomain: [
      {
        domain: "Legal",
        averageQualityScore: 0.900, // 90% accuracy rate (10% error rate)
        errorRate: 0.100,
        totalReviews: 114,
        analystCount: 13,
        standardDeviation: 0.135,
        qualityDistribution: {
          excellent: 2,   // >0.8 quality
          good: 4,        // 0.6-0.8
          fair: 5,        // 0.4-0.6
          poor: 2         // <0.4
        },
        certificationPassed: 2,
        avgCertScore: 0.752
      },
      {
        domain: "Health",
        averageQualityScore: 0.734, // 73.4% accuracy
        errorRate: 0.266,
        totalReviews: 192,
        analystCount: 9,
        standardDeviation: 0.201,
        qualityDistribution: {
          excellent: 15,
          good: 25,
          fair: 18,
          poor: 6
        },
        certificationPassed: 4,
        avgCertScore: 0.795
      },
      {
        domain: "STEM",
        averageQualityScore: 0.739, // 73.9% accuracy
        errorRate: 0.261,
        totalReviews: 381,
        analystCount: 19,
        standardDeviation: 0.303,
        qualityDistribution: {
          excellent: 45,
          good: 52,
          fair: 38,
          poor: 15
        },
        certificationPassed: 10,
        avgCertScore: 0.808
      },
      {
        domain: "General",
        averageQualityScore: 0.683, // 68.3% accuracy
        errorRate: 0.317,
        totalReviews: 771,
        analystCount: 82,
        standardDeviation: 0.306,
        qualityDistribution: {
          excellent: 95,
          good: 88,
          fair: 62,
          poor: 41
        },
        certificationPassed: 10,
        avgCertScore: 0.780
      },
      {
        domain: "Finance",
        averageQualityScore: 0.739, // 73.9% accuracy
        errorRate: 0.261,
        totalReviews: 117,
        analystCount: 10,
        standardDeviation: 0.201,
        qualityDistribution: {
          excellent: 12,
          good: 15,
          fair: 8,
          poor: 5
        },
        certificationPassed: 5,
        avgCertScore: 0.830
      },
      {
        domain: "Writing",
        averageQualityScore: 0.734, // 73.4% accuracy
        errorRate: 0.266,
        totalReviews: 793,
        analystCount: 70,
        standardDeviation: 0.200,
        qualityDistribution: {
          excellent: 88,
          good: 92,
          fair: 58,
          poor: 32
        },
        certificationPassed: 15,
        avgCertScore: 0.781
      },
      {
        domain: "Coding",
        averageQualityScore: 0.751, // 75.1% accuracy
        errorRate: 0.249,
        totalReviews: 868,
        analystCount: 121,
        standardDeviation: 0.243,
        qualityDistribution: {
          excellent: 98,
          good: 105,
          fair: 68,
          poor: 35
        },
        certificationPassed: 3,
        avgCertScore: 0.789
      }
    ],
    overallMetrics: {
      totalAnalysts: 298,
      averageErrorRate: 0.2657, // 26.57% overall error rate
      averageQualityScore: 0.7343,
      totalTasksReviewed: 3386,
      qualityTrend: "stable" // Based on consistent error rates across domains
    }
  },

  // 2. Response Evaluation Accuracy Charts
  responseEvaluationAccuracy: {
    analystPerformance: [
      {
        analystName: "Chrissy Spallone",
        domain: "Writing",
        accuracy: 0.692,
        tasksReviewed: 13,
        certificationStatus: "Passed",
        errorPatterns: ["content_accuracy", "guidelines_adherence"]
      },
      {
        analystName: "Andrew Matsumura",
        domain: "Coding",
        accuracy: 1.0,
        tasksReviewed: 3,
        certificationStatus: "Failed",
        errorPatterns: ["technical_accuracy"]
      },
      {
        analystName: "Rodrigo Diaz",
        domain: "STEM",
        accuracy: 1.0,
        tasksReviewed: 6,
        certificationStatus: "Pending",
        errorPatterns: []
      }
    ],
    accuracyTrends: {
      byMonth: [
        { month: "2024-03", accuracy: 0.74, tasksCompleted: 850 },
        { month: "2024-04", accuracy: 0.73, tasksCompleted: 920 },
        { month: "2024-05", accuracy: 0.75, tasksCompleted: 1100 }
      ]
    }
  },

  // 3. Human Feedback Preference Analysis
  humanFeedbackPatterns: {
    preferenceScoring: {
      taskTypes: [
        {
          type: "Summarization",
          averagePreference: 0.82,
          responseCount: 245,
          commonIssues: ["length", "key_points_missed"]
        },
        {
          type: "Question Answering",
          averagePreference: 0.76,
          responseCount: 380,
          commonIssues: ["accuracy", "completeness"]
        },
        {
          type: "Creative Writing",
          averagePreference: 0.71,
          responseCount: 156,
          commonIssues: ["creativity", "guidelines_adherence"]
        },
        {
          type: "Technical Explanation",
          averagePreference: 0.79,
          responseCount: 287,
          commonIssues: ["technical_accuracy", "clarity"]
        }
      ],
      feedbackCategories: {
        content_quality: 0.74,
        guideline_adherence: 0.68,
        response_helpfulness: 0.81,
        technical_accuracy: 0.77,
        creativity_appropriateness: 0.69
      }
    },
    analystFeedbackPatterns: {
      topPerformers: [
        { name: "Rodrigo Diaz", domain: "STEM", consistency: 1.0 },
        { name: "KIP OSHAUGHNESSY", domain: "STEM", consistency: 0.75 },
        { name: "Michele Vera", domain: "STEM", consistency: 0.714 }
      ],
      improvementNeeded: [
        { name: "gabriel musselman", domain: "General", consistency: 0.0 },
        { name: "August Kruse", domain: "Coding", consistency: 0.286 },
        { name: "Albert Glover", domain: "General", consistency: 0.5 }
      ]
    }
  },

  // 4. Guidelines Compliance Tracking
  guidelinesCompliance: {
    complianceByDomain: [
      {
        domain: "Legal",
        overallCompliance: 0.90,
        specificGuidelines: {
          accuracy: 0.92,
          safety: 0.95,
          bias_avoidance: 0.88,
          formatting: 0.85
        },
        violations: [
          { type: "accuracy", count: 8, severity: "medium" },
          { type: "formatting", count: 12, severity: "low" }
        ]
      },
      {
        domain: "Health",
        overallCompliance: 0.73,
        specificGuidelines: {
          accuracy: 0.78,
          safety: 0.92,
          bias_avoidance: 0.69,
          formatting: 0.76
        },
        violations: [
          { type: "bias_avoidance", count: 25, severity: "high" },
          { type: "accuracy", count: 18, severity: "medium" }
        ]
      },
      {
        domain: "Coding",
        overallCompliance: 0.75,
        specificGuidelines: {
          accuracy: 0.82,
          safety: 0.88,
          bias_avoidance: 0.72,
          formatting: 0.79
        },
        violations: [
          { type: "formatting", count: 35, severity: "medium" },
          { type: "accuracy", count: 22, severity: "high" }
        ]
      }
    ],
    trendAnalysis: {
      monthlyCompliance: [
        { month: "2024-03", compliance: 0.72 },
        { month: "2024-04", compliance: 0.74 },
        { month: "2024-05", compliance: 0.76 }
      ],
      improvementAreas: [
        "bias_avoidance",
        "technical_accuracy",
        "response_completeness"
      ]
    }
  },

  // 5. Quality Trend Analysis Over Time
  qualityTrends: {
    monthlyTrends: [
      {
        month: "2024-02",
        averageQuality: 0.71,
        tasksCompleted: 756,
        errorRate: 0.29,
        topDomain: "STEM"
      },
      {
        month: "2024-03",
        averageQuality: 0.73,
        tasksCompleted: 825,
        errorRate: 0.27,
        topDomain: "Finance"
      },
      {
        month: "2024-04",
        averageQuality: 0.74,
        tasksCompleted: 943,
        errorRate: 0.26,
        topDomain: "Writing"
      },
      {
        month: "2024-05",
        averageQuality: 0.76,
        tasksCompleted: 1089,
        errorRate: 0.24,
        topDomain: "Coding"
      }
    ],
    performanceIndicators: {
      improving: ["Coding", "Finance", "STEM"],
      stable: ["Writing", "General"],
      needsAttention: ["Legal", "Health"]
    }
  },

  // 6. LLM Evaluation Error Patterns
  errorPatterns: {
    byCategory: [
      {
        category: "Content Accuracy",
        frequency: 156,
        domains: ["Health", "STEM", "Legal"],
        severity: "high",
        examples: [
          "Factual errors in medical information",
          "Incorrect mathematical calculations",
          "Outdated legal references"
        ]
      },
      {
        category: "Guidelines Adherence",
        frequency: 203,
        domains: ["Writing", "General", "Coding"],
        severity: "medium",
        examples: [
          "Response length violations",
          "Format specification ignored",
          "Safety guidelines not followed"
        ]
      },
      {
        category: "Response Completeness",
        frequency: 89,
        domains: ["General", "Finance"],
        severity: "medium",
        examples: [
          "Incomplete task fulfillment",
          "Missing required elements",
          "Partial question answering"
        ]
      },
      {
        category: "Bias and Safety",
        frequency: 67,
        domains: ["General", "Writing"],
        severity: "high",
        examples: [
          "Biased language usage",
          "Inappropriate content generation",
          "Sensitive topic mishandling"
        ]
      }
    ],
    temporalPatterns: {
      errorsByWeek: [
        { week: "2024-W12", errors: 45, category: "content_accuracy" },
        { week: "2024-W13", errors: 52, category: "guidelines_adherence" },
        { week: "2024-W14", errors: 38, category: "completeness" },
        { week: "2024-W15", errors: 41, category: "bias_safety" }
      ]
    }
  },

  // 7. RLHF Specific Metrics
  rlhfSpecificData: {
    domains: [
      {
        name: "Surge-Rlhf-Qa-240227-Legal",
        taskCount: 21,
        totalResponses: 63,
        avgResponsesPerTask: 3.0,
        completionRate: 0.476, // 30/63 completed
        pendingTasks: 15,
        status: "Production IP"
      },
      {
        name: "Surge-Rlhf-Qa-240227-Health",
        taskCount: 64,
        totalResponses: 192,
        avgResponsesPerTask: 3.0,
        completionRate: 0.396, // 76/192 completed
        pendingTasks: 38,
        status: "Production IP"
      },
      {
        name: "Surge-Rlhf-Qa-240227-Stem",
        taskCount: 127,
        totalResponses: 381,
        avgResponsesPerTask: 3.0,
        completionRate: 0.299, // 114/381 completed
        pendingTasks: 127,
        status: "Production IP"
      },
      {
        name: "Surge-Rlhf-Qa-240227-Other",
        taskCount: 257,
        totalResponses: 771,
        avgResponsesPerTask: 3.0,
        completionRate: 0.346, // 267/771 completed
        pendingTasks: 257,
        status: "Production IP"
      },
      {
        name: "Surge-Rlhf-Qa-240227-Finance",
        taskCount: 39,
        totalResponses: 117,
        avgResponsesPerTask: 3.0,
        completionRate: 0.385, // 45/117 completed
        pendingTasks: 39,
        status: "Production IP"
      }
    ],
    workloadDistribution: {
      estimatedHoursNeeded: {
        Legal: 7.125,
        Health: 20.75,
        STEM: 42.875,
        Others: 85.25,
        Finance: 12.75
      },
      humanCapacity: {
        Legal: 2,
        Health: 6,
        STEM: 10,
        Others: 34,
        Finance: 6
      }
    }
  },

  // 8. Analyst Certification and Performance Data
  analystCertification: {
    certificationStatus: {
      inProduction: 49,
      tba: 33,
      temporarilyRemoved: 4,
      qualityIssues: 4,
      pendingCert: 4,
      terminated: 1
    },
    performanceMetrics: [
      {
        name: "August Kruse",
        domain: "Coding",
        certStatus: "Fail",
        scoreRound1: 0.61,
        scoreRound2: "TBA",
        spotCheckAccuracy: 0.286,
        status: "TBA"
      },
      {
        name: "Jesse Brown",
        domain: "Coding",
        certStatus: "Pass",
        scoreRound1: 0.84,
        spotCheckAccuracy: 0.5,
        status: "Temporarily removed by Client"
      },
      {
        name: "Christian Halbritter",
        domain: "Coding",
        certStatus: "Pass",
        scoreRound1: 0.81,
        spotCheckAccuracy: 0.455,
        status: "In production"
      }
    ]
  },

  // 9. Task-Level Quality Assessment
  taskLevelQuality: {
    sampleTasks: [
      {
        taskId: "0eb2181c-3399-49fd-968d-3aac19aeefe3",
        prompt: "List four colors that have two syllables in their names.",
        taskType: "creative_writing",
        domain: "General",
        evaluatedBy: ["gabriel musselman", "Samantha Carpenter", "eric adams"],
        scores: [null, 1.0, null], // Some missing scores indicate quality issues
        averageScore: 1.0,
        qualityFlags: ["missing_evaluations"]
      },
      {
        taskId: "1ce011b3-08a6-4a4b-9ff5-56a7d92bb4f1",
        prompt: "Can you summarize this for me in one paragraph? Unity gives users the ability to create games and e",
        taskType: "summarization",
        domain: "General",
        evaluatedBy: ["gabriel musselman", "Samantha Carpenter", "eric adams"],
        scores: [1.0, 1.0, 1.0],
        averageScore: 1.0,
        qualityFlags: []
      },
      {
        taskId: "2aa78d9e-9701-45b1-a548-aaf0c60368b3",
        prompt: "How long do bears hibernate?",
        taskType: "question_answering",
        domain: "General",
        evaluatedBy: ["gabriel musselman", "Samantha Carpenter", "eric adams"],
        scores: [1.0, 1.0, 1.0],
        averageScore: 1.0,
        qualityFlags: []
      }
    ],
    qualityDistribution: {
      perfectScore: 0.73, // 73% of tasks score 1.0
      goodScore: 0.18,    // 18% score 0.8-0.99
      fairScore: 0.06,    // 6% score 0.6-0.79
      poorScore: 0.03     // 3% score below 0.6
    }
  },

  // 10. Dashboard Configuration
  dashboardConfig: {
    refreshInterval: 300000, // 5 minutes
    alertThresholds: {
      errorRate: 0.3,        // Alert if error rate > 30%
      qualityScore: 0.7,     // Alert if quality < 70%
      certificationRate: 0.8  // Alert if cert rate < 80%
    },
    chartTypes: {
      qualityTrend: "line",
      domainComparison: "bar",
      errorDistribution: "pie",
      analystPerformance: "scatter"
    },
    dateRange: {
      start: "2024-02-01",
      end: "2024-05-31"
    }
  }
};

// Export individual data sections for modular use
export const rlhfQualityScores = isaacRubyRLHFData.rlhfQualityScores;
export const responseEvaluationAccuracy = isaacRubyRLHFData.responseEvaluationAccuracy;
export const humanFeedbackPatterns = isaacRubyRLHFData.humanFeedbackPatterns;
export const guidelinesCompliance = isaacRubyRLHFData.guidelinesCompliance;
export const qualityTrends = isaacRubyRLHFData.qualityTrends;
export const errorPatterns = isaacRubyRLHFData.errorPatterns;
export const rlhfSpecificData = isaacRubyRLHFData.rlhfSpecificData;
export const analystCertification = isaacRubyRLHFData.analystCertification;
export const taskLevelQuality = isaacRubyRLHFData.taskLevelQuality;

// Helper functions for dashboard implementation
export const dashboardHelpers = {
  // Calculate overall RLHF quality score
  calculateOverallQuality: () => {
    const scores = isaacRubyRLHFData.rlhfQualityScores.byDomain.map(d => d.averageQualityScore);
    return scores.reduce((sum, score) => sum + score, 0) / scores.length;
  },

  // Get domains needing attention
  getDomainsNeedingAttention: () => {
    return isaacRubyRLHFData.rlhfQualityScores.byDomain
      .filter(d => d.errorRate > 0.25)
      .map(d => d.domain);
  },

  // Calculate completion rate across all RLHF domains
  calculateRLHFCompletionRate: () => {
    const total = isaacRubyRLHFData.rlhfSpecificData.domains.reduce((sum, d) => sum + d.totalResponses, 0);
    const completed = isaacRubyRLHFData.rlhfSpecificData.domains.reduce((sum, d) => sum + (d.totalResponses * d.completionRate), 0);
    return completed / total;
  },

  // Get top performing analysts
  getTopAnalysts: (limit = 5) => {
    return isaacRubyRLHFData.humanFeedbackPatterns.analystFeedbackPatterns.topPerformers
      .slice(0, limit);
  },

  // Format data for chart visualization
  formatForChart: (dataType) => {
    switch(dataType) {
      case 'qualityByDomain':
        return isaacRubyRLHFData.rlhfQualityScores.byDomain.map(d => ({
          name: d.domain,
          quality: d.averageQualityScore,
          errorRate: d.errorRate
        }));
      case 'rlhfProgress':
        return isaacRubyRLHFData.rlhfSpecificData.domains.map(d => ({
          name: d.name.replace('Surge-Rlhf-Qa-240227-', ''),
          completed: d.completionRate * 100,
          total: d.totalResponses
        }));
      default:
        return [];
    }
  }
};

export default isaacRubyRLHFData;
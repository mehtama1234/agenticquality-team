/**
 * Ruby RLHF Worker Lifecycle Dashboard Data
 * Extracted from Isaac RUBY LLM Delivery Project
 * React-compatible data structure for comprehensive workforce development tracking
 */

export const workerLifecycleData = {
  // ==================== WORKER JOURNEY DATA ====================
  workerJourney: {
    totalSignups: 432,
    stages: [
      {
        stage: "signup",
        name: "Initial Signup",
        totalWorkers: 432,
        completionRate: 100,
        timeRange: "2024-01-12 to 2024-01-13",
        description: "Workers complete initial registration form"
      },
      {
        stage: "certification",
        name: "Domain Certification",
        totalWorkers: 211,
        completionRate: 48.8,
        timeRange: "2024-01-15 to 2024-03-05",
        description: "Workers pass domain-specific certification exams"
      },
      {
        stage: "practice",
        name: "Practice Tasks",
        totalWorkers: 93,
        completionRate: 44.1,
        timeRange: "2024-02-01 to 2024-03-20",
        description: "Workers complete practice tasks successfully"
      },
      {
        stage: "production",
        name: "Production Work",
        totalWorkers: 91,
        completionRate: 97.8,
        timeRange: "2024-03-01 to 2024-06-30",
        description: "Workers actively completing production tasks"
      }
    ],
    conversionFunnel: [
      { stage: "Signup", count: 432, percentage: 100 },
      { stage: "Apple Connect Verified", count: 387, percentage: 89.6 },
      { stage: "Domain Selected", count: 211, percentage: 48.8 },
      { stage: "Certification Passed", count: 176, percentage: 40.7 },
      { stage: "Practice Complete", count: 93, percentage: 21.5 },
      { stage: "Production Active", count: 91, percentage: 21.1 }
    ]
  },

  // ==================== CERTIFICATION DATA ====================
  certificationData: {
    overallPassRate: 75.4,
    totalCertifications: 211,
    passingThreshold: 0.8,

    domainPassRates: [
      {
        domain: "Writing",
        totalCandidates: 48,
        passed: 38,
        failed: 10,
        passRate: 79.2,
        averageScore: 0.81,
        targetHC: 25,
        certifiedHC: 31,
        status: "exceeded"
      },
      {
        domain: "Coding",
        totalCandidates: 92,
        passed: 75,
        failed: 17,
        passRate: 81.5,
        averageScore: 0.83,
        targetHC: 2,
        certifiedHC: 10,
        status: "exceeded"
      },
      {
        domain: "STEM",
        totalCandidates: 49,
        passed: 44,
        failed: 5,
        passRate: 89.8,
        averageScore: 0.82,
        targetHC: 7,
        certifiedHC: 14,
        status: "exceeded"
      },
      {
        domain: "General",
        totalCandidates: 22,
        passed: 18,
        failed: 4,
        passRate: 81.8,
        averageScore: 0.78,
        targetHC: 13,
        certifiedHC: 18,
        status: "met"
      },
      {
        domain: "Health",
        totalCandidates: 11,
        passed: 8,
        failed: 3,
        passRate: 72.7,
        averageScore: 0.80,
        targetHC: 5,
        certifiedHC: 9,
        status: "exceeded"
      },
      {
        domain: "Finance",
        totalCandidates: 8,
        passed: 7,
        failed: 1,
        passRate: 87.5,
        averageScore: 0.84,
        targetHC: 4,
        certifiedHC: 7,
        status: "exceeded"
      },
      {
        domain: "Legal",
        totalCandidates: 16,
        passed: 12,
        failed: 4,
        passRate: 75.0,
        averageScore: 0.76,
        targetHC: 1,
        certifiedHC: 4,
        status: "exceeded"
      }
    ],

    certificationTimeline: [
      { month: "Jan 2024", newCertifications: 45, cumulative: 45 },
      { month: "Feb 2024", newCertifications: 67, cumulative: 112 },
      { month: "Mar 2024", newCertifications: 89, cumulative: 201 },
      { month: "Apr 2024", newCertifications: 10, cumulative: 211 }
    ],

    multiStageCertification: {
      bumblebeeGuidelines: {
        totalTaken: 191,
        passed: 153,
        passRate: 80.1,
        passingScore: 0.8,
        averageScore: 0.84
      },
      domainSpecific: {
        totalTaken: 211,
        passed: 176,
        passRate: 83.4,
        averageScoreByDomain: {
          "Writing": 0.81,
          "Coding": 0.83,
          "STEM": 0.82,
          "General": 0.78,
          "Health": 0.80,
          "Finance": 0.84,
          "Legal": 0.76
        }
      }
    }
  },

  // ==================== WORKER PERFORMANCE PROGRESSION ====================
  performanceProgression: {
    taskCompletionRates: [
      { workerId: "2701156316", name: "Rita Lee", domain: "Health", tasksCompleted: 48, hours: 8.2, efficiency: 5.85, progressionWeeks: 12 },
      { workerId: "2701156405", name: "Duncan Brennan", domain: "General", tasksCompleted: 91, hours: 6.84, efficiency: 13.3, progressionWeeks: 8 },
      { workerId: "2701156420", name: "Aisha Garrison", domain: "Coding", tasksCompleted: 38, hours: 5.24, efficiency: 7.25, progressionWeeks: 10 },
      { workerId: "2701157609", name: "David Oscar", domain: "Coding", tasksCompleted: 37, hours: 7.67, efficiency: 4.82, progressionWeeks: 6 }
    ],

    skillDevelopmentMetrics: [
      {
        domain: "Writing",
        averageImprovementRate: 15.2,
        timeToCompetency: "6-8 weeks",
        retentionRate: 94.7,
        crossTrainingSuccess: 12.5
      },
      {
        domain: "Coding",
        averageImprovementRate: 22.4,
        timeToCompetency: "4-6 weeks",
        retentionRate: 96.0,
        crossTrainingSuccess: 31.0
      },
      {
        domain: "STEM",
        averageImprovementRate: 18.7,
        timeToCompetency: "5-7 weeks",
        retentionRate: 91.8,
        crossTrainingSuccess: 28.5
      }
    ],

    productivityTrends: [
      { week: "Week 1", averageTasksPerHour: 2.1, qualityScore: 0.72 },
      { week: "Week 2", averageTasksPerHour: 3.4, qualityScore: 0.78 },
      { week: "Week 4", averageTasksPerHour: 4.8, qualityScore: 0.83 },
      { week: "Week 8", averageTasksPerHour: 6.2, qualityScore: 0.87 },
      { week: "Week 12", averageTasksPerHour: 7.1, qualityScore: 0.89 }
    ]
  },

  // ==================== APPLE CONNECT INTEGRATION ====================
  appleConnectData: {
    totalAccounts: 432,
    activeAccounts: 387,
    inactiveAccounts: 45,
    authenticationSuccessRate: 89.6,

    accountStatusDistribution: [
      { status: "Active & Verified", count: 387, percentage: 89.6 },
      { status: "Inactive", count: 32, percentage: 7.4 },
      { status: "Flagged/Issues", count: 13, percentage: 3.0 }
    ],

    commonIssues: [
      { issue: "VPN Issues", count: 15, percentage: 3.5 },
      { issue: "Account Flagged", count: 8, percentage: 1.9 },
      { issue: "High Fraud Score", count: 6, percentage: 1.4 },
      { issue: "Login Issues", count: 4, percentage: 0.9 }
    ],

    dsidIntegration: {
      totalDSIDs: 387,
      successfulMappings: 387,
      mappingAccuracy: 100,
      averageSetupTime: "2.5 minutes"
    }
  },

  // ==================== TRAINING SESSION DATA ====================
  trainingSessionData: {
    liveSessionAttendance: [
      {
        session: "Project Ruby Introduction & Tool UI",
        date: "2024-02-27",
        totalInvited: 432,
        attended: 287,
        attendanceRate: 66.4,
        effectiveness: 8.2,
        duration: "2 hours"
      },
      {
        session: "Project Ruby - Q&A and Certification",
        date: "2024-02-28",
        totalInvited: 287,
        attended: 203,
        attendanceRate: 70.7,
        effectiveness: 8.7,
        duration: "1.5 hours"
      },
      {
        session: "Ranking and Practice + Live Certification",
        date: "2024-02-28",
        totalInvited: 203,
        attended: 176,
        attendanceRate: 86.7,
        effectiveness: 9.1,
        duration: "2.5 hours"
      }
    ],

    trainingEffectiveness: {
      preTrainingCertRate: 45.2,
      postTrainingCertRate: 83.4,
      improvementRate: 84.5,
      correlationStrength: 0.87
    },

    materialEngagement: [
      { material: "RLHF Guidelines", completionRate: 94.2, averageScore: 0.84 },
      { material: "Domain Specific Training", completionRate: 87.8, averageScore: 0.81 },
      { material: "Practice Tasks", completionRate: 76.3, averageScore: 0.83 }
    ]
  },

  // ==================== DOMAIN SPECIALIZATION PATTERNS ====================
  domainSpecialization: {
    primaryDomainDistribution: [
      { domain: "Writing", workers: 48, percentage: 22.7 },
      { domain: "Coding", workers: 92, percentage: 43.6 },
      { domain: "STEM", workers: 49, percentage: 23.2 },
      { domain: "General", workers: 22, percentage: 10.4 }
    ],

    crossTrainingPatterns: [
      {
        primaryDomain: "Coding",
        secondaryDomains: ["STEM", "General"],
        crossTrainingRate: 31.0,
        successRate: 87.5
      },
      {
        primaryDomain: "STEM",
        secondaryDomains: ["Coding", "General"],
        crossTrainingRate: 28.5,
        successRate: 91.2
      },
      {
        primaryDomain: "Writing",
        secondaryDomains: ["General"],
        crossTrainingRate: 12.5,
        successRate: 95.0
      }
    ],

    domainTransitionMatrix: {
      "Coding→STEM": 31,
      "STEM→Coding": 31,
      "Writing→General": 6,
      "General→Writing": 4,
      "Health→General": 2,
      "Finance→General": 1
    }
  },

  // ==================== WORKER STATUS TRACKING ====================
  workerStatusTracking: {
    currentStatuses: [
      { status: "Active Production", count: 91, percentage: 21.1 },
      { status: "Certified - Pending Production", count: 85, percentage: 19.7 },
      { status: "In Certification", count: 35, percentage: 8.1 },
      { status: "Practice Phase", count: 23, percentage: 5.3 },
      { status: "Removed/Inactive", count: 198, percentage: 45.8 }
    ],

    lifecycleStages: [
      {
        stage: "Onboarding",
        duration: "1-2 weeks",
        activities: ["Registration", "Apple Connect Setup", "Initial Training"],
        completionRate: 89.6
      },
      {
        stage: "Certification",
        duration: "2-4 weeks",
        activities: ["Domain Training", "Practice Tasks", "Certification Exam"],
        completionRate: 83.4
      },
      {
        stage: "Production Readiness",
        duration: "1 week",
        activities: ["Practice Task Completion", "Quality Review"],
        completionRate: 97.8
      },
      {
        stage: "Active Production",
        duration: "Ongoing",
        activities: ["Task Completion", "Quality Maintenance", "Skill Development"],
        retentionRate: 94.5
      }
    ]
  },

  // ==================== TIMELINE AND HISTORICAL DATA ====================
  historicalTimeline: [
    {
      date: "2024-01-12",
      event: "Mass Worker Signup Event",
      workers: 432,
      milestone: "Project Launch"
    },
    {
      date: "2024-01-15",
      event: "Certification Phase Begins",
      workers: 387,
      milestone: "Training Start"
    },
    {
      date: "2024-02-27",
      event: "First Live Training Session",
      workers: 287,
      milestone: "Training Enhancement"
    },
    {
      date: "2024-03-01",
      event: "Production Phase Launch",
      workers: 91,
      milestone: "Production Start"
    },
    {
      date: "2024-06-30",
      event: "Project Milestone Review",
      workers: 91,
      milestone: "Current State"
    }
  ],

  // ==================== PERFORMANCE METRICS SUMMARY ====================
  performanceMetrics: {
    overallKPIs: {
      workerRetentionRate: 21.1,
      averageCertificationTime: "3.2 weeks",
      productionReadinessRate: 97.8,
      qualityScoreAverage: 0.82,
      trainingEffectiveness: 84.5,
      crossTrainingSuccessRate: 89.2
    },

    domainMetrics: {
      highestPerformingDomain: "Finance",
      lowestPerformingDomain: "Legal",
      mostPopularDomain: "Coding",
      fastestCertificationDomain: "Coding",
      highestRetentionDomain: "Writing"
    },

    productivityMetrics: {
      averageTasksPerWorkerPerWeek: 12.4,
      averageHoursPerWorkerPerWeek: 3.2,
      taskCompletionRate: 94.7,
      qualityMaintenance: 89.2,
      efficiencyImprovement: 238.1
    }
  }
};

// ==================== DASHBOARD COMPONENT CONFIGURATIONS ====================
export const dashboardConfig = {
  charts: {
    workerFunnel: {
      type: "funnel",
      data: "workerJourney.conversionFunnel",
      title: "Worker Lifecycle Funnel"
    },
    domainPerformance: {
      type: "bar",
      data: "certificationData.domainPassRates",
      title: "Certification Pass Rates by Domain"
    },
    timeline: {
      type: "timeline",
      data: "historicalTimeline",
      title: "Project Timeline & Milestones"
    },
    productivity: {
      type: "line",
      data: "performanceProgression.productivityTrends",
      title: "Worker Productivity Over Time"
    },
    domainDistribution: {
      type: "pie",
      data: "domainSpecialization.primaryDomainDistribution",
      title: "Domain Specialization Distribution"
    }
  },

  filters: [
    { name: "domain", type: "select", options: ["All", "Writing", "Coding", "STEM", "General", "Health", "Finance", "Legal"] },
    { name: "timeRange", type: "dateRange", default: "2024-01-01_2024-06-30" },
    { name: "workerStatus", type: "select", options: ["All", "Active", "Certified", "In Training", "Removed"] }
  ]
};

export default workerLifecycleData;
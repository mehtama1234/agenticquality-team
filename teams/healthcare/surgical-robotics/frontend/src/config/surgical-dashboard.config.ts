// Surgical Robotics Dashboard Configuration
// Following standardization framework patterns

export const surgicalRoboticsDashboardConfig = {
  team: 'surgical-robotics',
  displayName: 'Surgical Robotics Analysis',

  // Tier 1: Required KPIs (mandatory)
  kpis: [
    {
      key: 'surgical_precision',
      title: 'Surgical Precision',
      dataKey: 'surgicalPrecision',
      format: 'percentage',
      icon: 'Target',
      getStatus: (value: number) =>
        value > 95 ? 'success' : value > 85 ? 'warning' : 'error'
    },
    {
      key: 'instruments_tracked',
      title: 'Instruments Tracked',
      dataKey: 'instrumentsTracked',
      format: 'number',
      icon: 'User'
    },
    {
      key: 'risk_level',
      title: 'Patient Risk Level',
      dataKey: 'riskLevel',
      format: 'text',
      icon: 'AlertTriangle',
      getStatus: (value: string) =>
        value === 'high' || value === 'critical' ? 'error' :
        value === 'medium' ? 'warning' : 'success'
    },
    {
      key: 'surgeon_review_status',
      title: 'Surgeon Review',
      dataKey: 'surgeonReviewStatus',
      format: 'text',
      icon: 'Users'
    }
  ],

  // Quality validation configuration
  quality: {
    dimensions: [
      {
        key: 'instrument_tracking_accuracy',
        name: 'Instrument Tracking Accuracy',
        weight: 0.35,
        threshold: 0.95
      },
      {
        key: 'temporal_consistency',
        name: 'Procedure Consistency',
        weight: 0.25,
        threshold: 0.98
      },
      {
        key: 'surgical_technique_assessment',
        name: 'Surgical Technique Quality',
        weight: 0.25,
        threshold: 0.90
      },
      {
        key: 'completeness',
        name: 'Procedure Completeness',
        weight: 0.15,
        threshold: 0.98
      }
    ],
    escalationTriggers: [
      'precision_below_threshold',
      'multiple_complications_detected',
      'unusual_technique_pattern',
      'safety_validation_failed'
    ]
  },

  // Agent pipeline stages
  pipeline: {
    stages: [
      {
        key: 'instrument_detection',
        name: 'Detect Surgical Instruments',
        type: 'ai',
        icon: '🤖'
      },
      {
        key: 'instrument_quality_validation',
        name: 'Validate Instrument Position',
        type: 'quality',
        icon: 'Search'
      },
      {
        key: 'technique_classification',
        name: 'Analyze Surgical Technique',
        type: 'ai',
        icon: '🤖'
      },
      {
        key: 'technique_quality_validation',
        name: 'Validate Technique Quality',
        type: 'quality',
        icon: 'Search'
      },
      {
        key: 'surgeon_review_assessment',
        name: 'Determine Surgeon Review Need',
        type: 'routing',
        icon: 'RefreshCw'
      },
      {
        key: 'surgeon_review',
        name: 'Surgeon Reviews Procedure',
        type: 'human',
        icon: 'Users'
      },
      {
        key: 'final_integration',
        name: 'Save Procedure Results',
        type: 'system',
        icon: 'FileText'
      }
    ]
  },

  // Tier 3: Domain-specific customizations
  customSections: [
    {
      id: 'procedure-preview',
      title: 'Live Procedure Feed',
      component: 'SurgicalRobotics_ProcedurePlayer',
      position: 'bottom-left'
    },
    {
      id: 'risk-timeline',
      title: 'Risk Assessment Timeline',
      component: 'SurgicalRobotics_RiskDetector',
      position: 'bottom-right'
    },
    {
      id: 'compliance-panel',
      title: 'Medical Compliance',
      component: 'SurgicalRobotics_CompliancePanel',
      position: 'sidebar'
    }
  ]
} as const;
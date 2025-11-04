// Security Video Dashboard Configuration
// Following standardization framework patterns

export const securityVideoDashboardConfig = {
  team: 'security-video',
  displayName: 'Security Video Analysis',

  // Tier 1: Required KPIs (mandatory)
  kpis: [
    {
      key: 'overall_confidence',
      title: 'How Sure Are We?',
      dataKey: 'overallConfidence',
      format: 'percentage',
      icon: 'Target',
      getStatus: (value: number) =>
        value > 85 ? 'success' : value > 70 ? 'warning' : 'error'
    },
    {
      key: 'faces_detected',
      title: 'People Found',
      dataKey: 'facesDetected',
      format: 'number',
      icon: 'User'
    },
    {
      key: 'threat_level',
      title: 'Safety Status',
      dataKey: 'threatLevel',
      format: 'text',
      icon: 'AlertTriangle',
      getStatus: (value: string) =>
        value === 'high' || value === 'critical' ? 'error' :
        value === 'medium' ? 'warning' : 'success'
    },
    {
      key: 'human_review_status',
      title: 'Person Checking',
      dataKey: 'humanReviewStatus',
      format: 'text',
      icon: 'Users'
    }
  ],

  // Quality validation configuration
  quality: {
    dimensions: [
      {
        key: 'bbox_accuracy',
        name: 'Face Box Accuracy',
        weight: 0.35,
        threshold: 0.85
      },
      {
        key: 'temporal_consistency',
        name: 'Tracking Over Time',
        weight: 0.25,
        threshold: 0.95
      },
      {
        key: 'behavior_accuracy',
        name: 'Behavior Detection Quality',
        weight: 0.25,
        threshold: 0.80
      },
      {
        key: 'completeness',
        name: 'Nothing Missed',
        weight: 0.15,
        threshold: 0.95
      }
    ],
    escalationTriggers: [
      'confidence_below_threshold',
      'multiple_faces_detected',
      'suspicious_behavior_found',
      'quality_validation_failed'
    ]
  },

  // Agent pipeline stages
  pipeline: {
    stages: [
      {
        key: 'face_detection',
        name: 'Find People in Video',
        type: 'ai',
        icon: '🤖'
      },
      {
        key: 'face_quality_validation',
        name: 'Check Picture Quality',
        type: 'quality',
        icon: 'Search'
      },
      {
        key: 'behavior_classification',
        name: 'See What People Are Doing',
        type: 'ai',
        icon: '🤖'
      },
      {
        key: 'behavior_quality_validation',
        name: 'Double-Check Behavior',
        type: 'quality',
        icon: 'Search'
      },
      {
        key: 'human_review_assessment',
        name: 'Should a Person Look?',
        type: 'routing',
        icon: 'RefreshCw'
      },
      {
        key: 'human_review',
        name: 'Person Reviews It',
        type: 'human',
        icon: 'Users'
      },
      {
        key: 'final_integration',
        name: 'Save the Results',
        type: 'system',
        icon: 'FileText'
      }
    ]
  },

  // Tier 3: Domain-specific customizations
  customSections: [
    {
      id: 'video-preview',
      title: 'Live Video Feed',
      component: 'SecurityVideo_VideoPlayer',
      position: 'bottom-left'
    },
    {
      id: 'threat-timeline',
      title: 'Threat Detection Timeline',
      component: 'SecurityVideo_ThreatDetector',
      position: 'bottom-right'
    },
    {
      id: 'compliance-panel',
      title: 'Privacy Compliance',
      component: 'SecurityVideo_CompliancePanel',
      position: 'sidebar'
    }
  ]
} as const;
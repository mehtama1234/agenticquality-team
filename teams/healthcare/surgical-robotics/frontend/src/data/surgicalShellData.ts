/**
 * Comprehensive Surgical Robotics Shell Data
 * ==========================================
 *
 * This file contains all the data needed to populate the universal shell
 * components with surgical robotics-specific content. The shell components
 * remain data-independent and simply consume this structured data.
 */

export const surgicalRoboticsShellData = {
  // Dashboard overview metrics
  dashboard: {
    keyMetrics: [
      { id: 'procedures', label: 'Total Procedures', value: '1,247', change: '+8.2%', trend: 'up', icon: 'activity' },
      { id: 'precision', label: 'Robotic Precision', value: '98.5%', change: '+1.2%', trend: 'up', icon: 'target' },
      { id: 'recovery', label: 'Avg Recovery Time', value: '12.4 days', change: '-15%', trend: 'down', icon: 'heart' },
      { id: 'cost', label: 'Cost Reduction', value: '42%', change: '+5%', trend: 'up', icon: 'trending-down' }
    ],
    recentActivity: [
      {
        id: 'act-001',
        type: 'procedure_completed',
        message: 'Mitral valve repair completed successfully',
        timestamp: '2024-10-05T14:30:00Z',
        severity: 'success',
        details: 'Patient P-2024-0156, Duration: 2h 15m, Dr. Sarah Chen'
      },
      {
        id: 'act-002',
        type: 'system_maintenance',
        message: 'Robot Arm 2 scheduled maintenance reminder',
        timestamp: '2024-10-05T12:00:00Z',
        severity: 'info',
        details: 'Maintenance due in 2 days - October 7th, 9:00 AM'
      },
      {
        id: 'act-003',
        type: 'quality_alert',
        message: 'Minor calibration adjustment needed',
        timestamp: '2024-10-05T10:15:00Z',
        severity: 'warning',
        details: 'Robotic arm precision drifted 0.3% - auto-corrected'
      }
    ],
    systemStatus: {
      overall: 'operational',
      systems: [
        { name: 'Robotic Arms', status: 'active', count: 8, utilization: 0.73 },
        { name: 'Imaging Systems', status: 'active', count: 4, utilization: 0.68 },
        { name: 'AI Processors', status: 'active', count: 6, utilization: 0.84 },
        { name: 'Monitoring Systems', status: 'active', count: 12, utilization: 0.56 }
      ]
    }
  },

  // Patient monitoring data
  patientMonitoring: {
    activeProcedures: [
      {
        id: 'P-2024-0156',
        patientName: 'Sarah Johnson',
        age: 58,
        procedure: 'Mitral Valve Repair',
        surgeon: 'Dr. Sarah Chen',
        status: 'in-surgery',
        phase: 'Valve Repair',
        progress: 0.75,
        timeElapsed: 135, // minutes
        estimatedRemaining: 45,
        vitalSigns: {
          heartRate: { value: 72, normal: true, unit: 'bpm' },
          bloodPressure: { value: '120/80', normal: true, unit: 'mmHg' },
          oxygenSaturation: { value: 98, normal: true, unit: '%' },
          temperature: { value: 98.6, normal: true, unit: '°F' },
          respiratoryRate: { value: 16, normal: true, unit: '/min' }
        },
        riskLevel: 'low',
        complications: [],
        notes: 'Procedure progressing normally, excellent patient stability'
      },
      {
        id: 'P-2024-0157',
        patientName: 'Michael Rodriguez',
        age: 42,
        procedure: 'Spinal Fusion L4-L5',
        surgeon: 'Dr. James Liu',
        status: 'prep',
        phase: 'Pre-operative Setup',
        progress: 0.15,
        timeElapsed: 30,
        estimatedRemaining: 200,
        vitalSigns: {
          heartRate: { value: 68, normal: true, unit: 'bpm' },
          bloodPressure: { value: '118/75', normal: true, unit: 'mmHg' },
          oxygenSaturation: { value: 99, normal: true, unit: '%' },
          temperature: { value: 98.2, normal: true, unit: '°F' },
          respiratoryRate: { value: 14, normal: true, unit: '/min' }
        },
        riskLevel: 'medium',
        complications: [],
        notes: 'Patient prepared, robotic system calibrated'
      }
    ],
    queuedProcedures: [
      {
        id: 'P-2024-0158',
        patientName: 'Elena Martinez',
        procedure: 'Gallbladder Removal',
        surgeon: 'Dr. Amanda Foster',
        scheduledTime: '2024-10-05T16:00:00Z',
        estimatedDuration: 90,
        priority: 'routine'
      }
    ]
  },

  // Medical imaging analysis
  medicalImaging: {
    summary: {
      totalScans: 342,
      processingQueue: 5,
      completedToday: 28,
      averageProcessingTime: 240, // seconds
      accuracy: 0.947
    },
    recentAnalysis: [
      {
        id: 'IMG-2024-1024',
        patientId: 'P-2024-0156',
        patientName: 'Sarah Johnson',
        type: 'CT Cardiac',
        timestamp: '2024-10-05T14:30:00Z',
        status: 'completed',
        findings: [
          'Mitral valve regurgitation confirmed',
          'Normal left ventricle function',
          'No signs of coronary artery disease',
          'Optimal anatomy for robotic approach'
        ],
        confidence: 0.94,
        processingTime: 185,
        reviewer: 'Dr. Sarah Chen',
        aiRecommendations: [
          'Proceed with planned robotic repair',
          'Standard approach via right thoracotomy',
          'Monitor for potential chordae tendineae involvement'
        ]
      },
      {
        id: 'IMG-2024-1025',
        patientId: 'P-2024-0157',
        patientName: 'Michael Rodriguez',
        type: 'MRI Spine L4-L5',
        timestamp: '2024-10-05T13:45:00Z',
        status: 'completed',
        findings: [
          'Grade 2 spondylolisthesis L4 on L5',
          'Bilateral pars defects',
          'Moderate neural foraminal stenosis',
          'Preserved disc height'
        ],
        confidence: 0.91,
        processingTime: 298,
        reviewer: 'Dr. James Liu',
        aiRecommendations: [
          'Robotic-assisted TLIF recommended',
          'Bilateral decompression indicated',
          'Consider minimally invasive approach'
        ]
      }
    ],
    queuedScans: [
      {
        id: 'IMG-2024-1026',
        patientId: 'P-2024-0158',
        type: 'CT Abdomen',
        priority: 'routine',
        estimatedCompletion: '2024-10-05T16:30:00Z'
      }
    ]
  },

  // Quality analysis metrics
  qualityAnalysis: {
    overview: {
      overallScore: 95.2,
      trend: 'improving',
      lastUpdated: '2024-10-05T15:00:00Z'
    },
    dimensions: [
      {
        name: 'Surgical Precision',
        score: 98.5,
        change: +1.2,
        target: 98.0,
        status: 'excellent',
        details: 'Sub-millimeter accuracy in robotic movements'
      },
      {
        name: 'Patient Safety',
        score: 99.7,
        change: +0.1,
        target: 99.5,
        status: 'excellent',
        details: 'Zero safety incidents in last 30 days'
      },
      {
        name: 'Procedure Efficiency',
        score: 92.3,
        change: +3.4,
        target: 90.0,
        status: 'good',
        details: 'Average procedure time reduced by 15%'
      },
      {
        name: 'Equipment Reliability',
        score: 96.8,
        change: -0.5,
        target: 97.0,
        status: 'good',
        details: 'Minor calibration adjustments needed'
      }
    ],
    recentIssues: [
      {
        id: 'QI-2024-1012',
        type: 'calibration_drift',
        severity: 'low',
        description: 'Robotic arm 2 precision drift detected',
        timestamp: '2024-10-05T12:30:00Z',
        status: 'resolved',
        resolution: 'Automated recalibration completed successfully',
        impact: 'No impact on active procedures'
      }
    ],
    improvements: [
      {
        area: 'Image Processing',
        description: 'AI accuracy improved by 2.3% with latest model update',
        impact: 'Faster diagnosis and better surgical planning',
        implementedDate: '2024-10-01T00:00:00Z'
      }
    ]
  },

  // System health monitoring
  systemHealth: {
    overallStatus: 'operational',
    uptime: 99.7,
    lastIncident: '2024-09-28T14:20:00Z',
    systems: [
      {
        id: 'robot-arm-1',
        name: 'Primary Robotic Arm',
        category: 'surgical',
        status: 'active',
        uptime: 99.8,
        lastMaintenance: '2024-09-28T09:00:00Z',
        nextMaintenance: '2024-10-12T09:00:00Z',
        metrics: {
          precision: 98.7,
          temperature: 42.3,
          vibration: 0.02,
          cycles: 15247
        },
        alerts: []
      },
      {
        id: 'imaging-system-1',
        name: '3D Imaging System',
        category: 'imaging',
        status: 'active',
        uptime: 99.5,
        lastMaintenance: '2024-09-30T15:00:00Z',
        nextMaintenance: '2024-10-15T15:00:00Z',
        metrics: {
          resolution: '4K Ultra HD',
          latency: 12,
          processingLoad: 67,
          frameRate: 60
        },
        alerts: []
      },
      {
        id: 'ai-processor-1',
        name: 'AI Processing Unit',
        category: 'compute',
        status: 'active',
        uptime: 99.9,
        lastMaintenance: '2024-10-01T08:00:00Z',
        nextMaintenance: '2024-11-01T08:00:00Z',
        metrics: {
          cpuUsage: 73,
          memoryUsage: 68,
          gpuUsage: 84,
          temperature: 65
        },
        alerts: []
      },
      {
        id: 'robot-arm-3',
        name: 'Secondary Robotic Arm',
        category: 'surgical',
        status: 'maintenance_due',
        uptime: 99.2,
        lastMaintenance: '2024-09-20T10:00:00Z',
        nextMaintenance: '2024-10-07T09:00:00Z',
        metrics: {
          precision: 97.8,
          temperature: 44.1,
          vibration: 0.04,
          cycles: 18923
        },
        alerts: [
          {
            type: 'maintenance_due',
            severity: 'medium',
            message: 'Scheduled maintenance due in 2 days'
          }
        ]
      }
    ],
    networkHealth: {
      latency: 8.2,
      bandwidth: 95.6,
      packetLoss: 0.01,
      connections: 45
    }
  },

  // Performance analytics
  performanceMetrics: {
    surgeonPerformance: [
      {
        id: 'DR-001',
        name: 'Dr. Sarah Chen',
        specialty: 'Cardiac Surgery',
        level: 'Senior',
        avatar: '/avatars/dr-chen.jpg',
        stats: {
          totalProcedures: 145,
          successRate: 98.9,
          averageTime: 118,
          complicationRate: 1.4,
          patientRating: 4.9,
          roboticProficiency: 96.8
        },
        recentProcedures: [
          { date: '2024-10-05', procedure: 'Mitral Valve Repair', outcome: 'success', duration: 135 },
          { date: '2024-10-03', procedure: 'Aortic Valve Replacement', outcome: 'success', duration: 142 },
          { date: '2024-10-01', procedure: 'Coronary Bypass', outcome: 'success', duration: 165 }
        ]
      },
      {
        id: 'DR-002',
        name: 'Dr. James Liu',
        specialty: 'Spinal Surgery',
        level: 'Senior',
        avatar: '/avatars/dr-liu.jpg',
        stats: {
          totalProcedures: 98,
          successRate: 97.9,
          averageTime: 205,
          complicationRate: 2.1,
          patientRating: 4.8,
          roboticProficiency: 94.2
        },
        recentProcedures: [
          { date: '2024-10-04', procedure: 'Lumbar Fusion', outcome: 'success', duration: 198 },
          { date: '2024-10-02', procedure: 'Cervical Discectomy', outcome: 'success', duration: 156 },
          { date: '2024-09-30', procedure: 'Spinal Decompression', outcome: 'success', duration: 189 }
        ]
      }
    ],
    procedureAnalytics: {
      totalProcedures: 1247,
      successRate: 98.2,
      averageDuration: 142,
      complicationRate: 1.8,
      patientSatisfaction: 4.8,
      costEfficiency: 73.4,
      trends: {
        successRate: { change: +0.8, period: '30d' },
        duration: { change: -12.3, period: '30d' },
        satisfaction: { change: +0.2, period: '30d' }
      }
    },
    equipmentUtilization: [
      { equipment: 'Robotic Arms', utilization: 73.2, efficiency: 96.8 },
      { equipment: 'Imaging Systems', utilization: 68.4, efficiency: 94.2 },
      { equipment: 'AI Processors', utilization: 84.1, efficiency: 97.5 },
      { equipment: 'OR Suites', utilization: 56.7, efficiency: 89.3 }
    ]
  },

  // Live data feeds (for real-time components)
  liveFeeds: {
    activeProcedureCount: 3,
    queuedProcedureCount: 5,
    systemAlerts: 1,
    criticalAlerts: 0,
    averageSystemLoad: 72.3,
    networkLatency: 8.2,
    lastUpdate: new Date().toISOString()
  }
};

// Helper functions to access data in a structured way
export const getSurgicalDashboardData = () => surgicalRoboticsShellData.dashboard;
export const getPatientMonitoringData = () => surgicalRoboticsShellData.patientMonitoring;
export const getMedicalImagingData = () => surgicalRoboticsShellData.medicalImaging;
export const getQualityAnalysisData = () => surgicalRoboticsShellData.qualityAnalysis;
export const getSystemHealthData = () => surgicalRoboticsShellData.systemHealth;
export const getPerformanceMetricsData = () => surgicalRoboticsShellData.performanceMetrics;
export const getLiveFeedsData = () => surgicalRoboticsShellData.liveFeeds;

export default surgicalRoboticsShellData;
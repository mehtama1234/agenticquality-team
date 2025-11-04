/**
 * Mock Data for Security Video Showcase
 * ====================================
 *
 * Pre-loaded demo data that simulates real processing results
 * without requiring actual video uploads or API calls.
 */

export interface MockVideoScenario {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: number;
  fileSize: string;
  processingResults: {
    faces: MockFaceDetection[];
    threats: MockThreatEvent[];
    compliance: MockComplianceStatus;
    quality: MockQualityMetrics;
    timeline: MockTimelineEvent[];
  };
}

export interface MockFaceDetection {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  status: 'safe' | 'threat' | 'unknown';
  trackingId: string;
  firstSeen: number; // timestamp
  lastSeen: number;
}

export interface MockThreatEvent {
  id: string;
  timestamp: Date;
  type: 'detection' | 'alert' | 'resolved' | 'escalated';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  confidence: number;
  location: string;
  resolved: boolean;
}

export interface MockComplianceStatus {
  overallScore: number;
  checks: Array<{
    id: string;
    name: string;
    status: 'compliant' | 'warning' | 'violation' | 'checking';
    lastChecked: Date;
    details: string;
  }>;
}

export interface MockQualityMetrics {
  overallScore: number;
  dimensions: Array<{
    name: string;
    value: number;
    threshold: number;
    status: 'pass' | 'warning' | 'fail';
  }>;
}

export interface MockTimelineEvent {
  id: string;
  timestamp: Date;
  action: string;
  agent: string;
  result: string;
  confidence: number;
}

// Comprehensive mock scenarios
export const MOCK_SCENARIOS: MockVideoScenario[] = [
  {
    id: 'normal-shopping',
    title: 'Normal Shopping Activity',
    description: 'People browsing and shopping normally in a retail environment',
    videoUrl: '/demo/normal-shopping.mp4',
    duration: 45,
    fileSize: '12.3 MB',
    processingResults: {
      faces: [
        {
          id: 'face_1',
          x: 120,
          y: 80,
          width: 80,
          height: 100,
          confidence: 0.94,
          status: 'safe',
          trackingId: 'person_001',
          firstSeen: Date.now() - 30000,
          lastSeen: Date.now() - 5000
        },
        {
          id: 'face_2',
          x: 280,
          y: 140,
          width: 75,
          height: 95,
          confidence: 0.91,
          status: 'safe',
          trackingId: 'person_002',
          firstSeen: Date.now() - 25000,
          lastSeen: Date.now() - 1000
        },
        {
          id: 'face_3',
          x: 180,
          y: 200,
          width: 70,
          height: 90,
          confidence: 0.87,
          status: 'safe',
          trackingId: 'person_003',
          firstSeen: Date.now() - 15000,
          lastSeen: Date.now() - 2000
        }
      ],
      threats: [
        {
          id: 'event_1',
          timestamp: new Date(Date.now() - 8 * 60 * 1000),
          type: 'resolved',
          severity: 'low',
          title: 'False Alarm - All Clear',
          description: 'Initial motion detection was normal customer behavior',
          confidence: 0.98,
          location: 'Camera 1 - Main Entrance',
          resolved: true
        }
      ],
      compliance: {
        overallScore: 98,
        checks: [
          {
            id: 'gdpr_1',
            name: 'Auto-Delete Old Videos',
            status: 'compliant',
            lastChecked: new Date(Date.now() - 5 * 60 * 1000),
            details: 'All videos older than 30 days automatically removed'
          },
          {
            id: 'privacy_1',
            name: 'Hide Personal Details',
            status: 'compliant',
            lastChecked: new Date(Date.now() - 10 * 60 * 1000),
            details: 'Face data anonymized, no personal information stored'
          }
        ]
      },
      quality: {
        overallScore: 96,
        dimensions: [
          { name: 'Face Detection Quality', value: 0.94, threshold: 0.85, status: 'pass' },
          { name: 'Tracking Over Time', value: 0.97, threshold: 0.95, status: 'pass' },
          { name: 'Behavior Detection Quality', value: 0.96, threshold: 0.90, status: 'pass' },
          { name: 'Nothing Missed', value: 0.98, threshold: 0.95, status: 'pass' }
        ]
      },
      timeline: [
        {
          id: 'step_1',
          timestamp: new Date(Date.now() - 45000),
          action: 'Started video analysis',
          agent: 'Request Handler',
          result: 'Video validated and prepared',
          confidence: 1.0
        },
        {
          id: 'step_2',
          timestamp: new Date(Date.now() - 40000),
          action: 'Found people in video',
          agent: 'Face Detection AI',
          result: '3 people detected with high confidence',
          confidence: 0.94
        },
        {
          id: 'step_3',
          timestamp: new Date(Date.now() - 35000),
          action: 'Checked behavior patterns',
          agent: 'Behavior Analysis AI',
          result: 'All behavior classified as normal',
          confidence: 0.96
        },
        {
          id: 'step_4',
          timestamp: new Date(Date.now() - 30000),
          action: 'Quality validation passed',
          agent: 'Quality Checker',
          result: 'All metrics above thresholds',
          confidence: 0.98
        }
      ]
    }
  },
  {
    id: 'suspicious-behavior',
    title: 'Suspicious Behavior Detection',
    description: 'Person exhibiting suspicious behavior near restricted area',
    videoUrl: '/demo/suspicious-behavior.mp4',
    duration: 32,
    fileSize: '8.7 MB',
    processingResults: {
      faces: [
        {
          id: 'face_1',
          x: 200,
          y: 100,
          width: 85,
          height: 110,
          confidence: 0.89,
          status: 'threat',
          trackingId: 'person_001',
          firstSeen: Date.now() - 20000,
          lastSeen: Date.now() - 1000
        },
        {
          id: 'face_2',
          x: 350,
          y: 180,
          width: 70,
          height: 85,
          confidence: 0.92,
          status: 'safe',
          trackingId: 'person_002',
          firstSeen: Date.now() - 15000,
          lastSeen: Date.now() - 3000
        }
      ],
      threats: [
        {
          id: 'threat_1',
          timestamp: new Date(Date.now() - 2 * 60 * 1000),
          type: 'alert',
          severity: 'high',
          title: 'Someone Acting Strange',
          description: 'Person showing rapid head movements and avoiding camera eye contact',
          confidence: 0.87,
          location: 'Camera 3 - North Entrance',
          resolved: false
        },
        {
          id: 'detection_1',
          timestamp: new Date(Date.now() - 8 * 60 * 1000),
          type: 'detection',
          severity: 'medium',
          title: 'New Person Spotted',
          description: 'Unknown individual entered monitoring zone',
          confidence: 0.89,
          location: 'Camera 3 - North Entrance',
          resolved: true
        }
      ],
      compliance: {
        overallScore: 94,
        checks: [
          {
            id: 'access_1',
            name: 'Who Can See What',
            status: 'warning',
            lastChecked: new Date(Date.now() - 2 * 60 * 60 * 1000),
            details: 'Elevated access detected - requires security review'
          },
          {
            id: 'gdpr_1',
            name: 'European Privacy Rules',
            status: 'compliant',
            lastChecked: new Date(Date.now() - 30 * 60 * 1000),
            details: 'All data processing follows GDPR requirements'
          }
        ]
      },
      quality: {
        overallScore: 87,
        dimensions: [
          { name: 'Face Detection Quality', value: 0.89, threshold: 0.85, status: 'pass' },
          { name: 'Tracking Over Time', value: 0.94, threshold: 0.95, status: 'warning' },
          { name: 'Behavior Detection Quality', value: 0.87, threshold: 0.90, status: 'warning' },
          { name: 'Nothing Missed', value: 0.91, threshold: 0.95, status: 'warning' }
        ]
      },
      timeline: [
        {
          id: 'escalation_1',
          timestamp: new Date(Date.now() - 15000),
          action: 'Escalated to human expert',
          agent: 'Quality Router',
          result: 'Human review required for suspicious behavior',
          confidence: 0.87
        }
      ]
    }
  },
  {
    id: 'crowded-scene',
    title: 'Crowded Scene Analysis',
    description: 'Multiple people in busy environment with complex interactions',
    videoUrl: '/demo/crowded-scene.mp4',
    duration: 68,
    fileSize: '19.1 MB',
    processingResults: {
      faces: [
        { id: 'face_1', x: 80, y: 60, width: 60, height: 75, confidence: 0.91, status: 'safe', trackingId: 'person_001', firstSeen: Date.now() - 60000, lastSeen: Date.now() - 5000 },
        { id: 'face_2', x: 200, y: 80, width: 65, height: 80, confidence: 0.88, status: 'safe', trackingId: 'person_002', firstSeen: Date.now() - 55000, lastSeen: Date.now() - 3000 },
        { id: 'face_3', x: 320, y: 120, width: 58, height: 72, confidence: 0.85, status: 'unknown', trackingId: 'person_003', firstSeen: Date.now() - 45000, lastSeen: Date.now() - 8000 },
        { id: 'face_4', x: 150, y: 180, width: 62, height: 78, confidence: 0.90, status: 'safe', trackingId: 'person_004', firstSeen: Date.now() - 40000, lastSeen: Date.now() - 2000 },
        { id: 'face_5', x: 280, y: 200, width: 55, height: 70, confidence: 0.83, status: 'safe', trackingId: 'person_005', firstSeen: Date.now() - 35000, lastSeen: Date.now() - 6000 },
        { id: 'face_6', x: 380, y: 160, width: 68, height: 85, confidence: 0.92, status: 'safe', trackingId: 'person_006', firstSeen: Date.now() - 30000, lastSeen: Date.now() - 1000 },
        { id: 'face_7', x: 120, y: 220, width: 59, height: 74, confidence: 0.86, status: 'safe', trackingId: 'person_007', firstSeen: Date.now() - 25000, lastSeen: Date.now() - 4000 },
        { id: 'face_8', x: 350, y: 90, width: 63, height: 79, confidence: 0.89, status: 'safe', trackingId: 'person_008', firstSeen: Date.now() - 20000, lastSeen: Date.now() - 7000 }
      ],
      threats: [
        {
          id: 'crowd_1',
          timestamp: new Date(Date.now() - 15 * 60 * 1000),
          type: 'detection',
          severity: 'medium',
          title: 'Busy Scene Detected',
          description: 'High number of people in area - monitoring closely',
          confidence: 0.92,
          location: 'Camera 1 - Main Lobby',
          resolved: true
        }
      ],
      compliance: {
        overallScore: 96,
        checks: [
          {
            id: 'capacity_1',
            name: 'Crowd Size Monitoring',
            status: 'compliant',
            lastChecked: new Date(Date.now() - 5 * 60 * 1000),
            details: 'Crowd density within acceptable limits'
          }
        ]
      },
      quality: {
        overallScore: 89,
        dimensions: [
          { name: 'Face Detection Quality', value: 0.88, threshold: 0.85, status: 'pass' },
          { name: 'Tracking Over Time', value: 0.91, threshold: 0.95, status: 'warning' },
          { name: 'Behavior Detection Quality', value: 0.89, threshold: 0.90, status: 'warning' },
          { name: 'Nothing Missed', value: 0.87, threshold: 0.95, status: 'warning' }
        ]
      },
      timeline: [
        {
          id: 'crowd_analysis',
          timestamp: new Date(Date.now() - 25000),
          action: 'Analyzed crowded scene',
          agent: 'Crowd Analysis AI',
          result: '8 people tracked successfully',
          confidence: 0.89
        }
      ]
    }
  }
];

// Real-time simulation helpers
export const generateRealtimeUpdate = (scenarioId: string) => {
  const scenario = MOCK_SCENARIOS.find(s => s.id === scenarioId);
  if (!scenario) return null;

  // Simulate new threat detection
  if (Math.random() > 0.7) {
    return {
      type: 'threat_update',
      data: {
        id: `threat_${Date.now()}`,
        timestamp: new Date(),
        type: 'detection',
        severity: Math.random() > 0.8 ? 'high' : 'medium',
        title: 'Something Just Happened',
        description: 'New security event detected right now',
        confidence: 0.8 + Math.random() * 0.2,
        location: `Camera ${Math.floor(Math.random() * 4) + 1}`,
        resolved: false
      }
    };
  }

  // Simulate quality metric update
  return {
    type: 'quality_update',
    data: {
      dimension: 'Face Detection Quality',
      newValue: Math.max(0.8, Math.min(1.0, 0.9 + (Math.random() - 0.5) * 0.1))
    }
  };
};

// Get mock data for a specific scenario
export const getMockDataForScenario = (scenarioId: string) => {
  return MOCK_SCENARIOS.find(s => s.id === scenarioId)?.processingResults || null;
};

// Simulate processing delay
export const simulateProcessingStep = async (stepIndex: number) => {
  const delays = [1000, 1500, 2000, 1800, 1200, 1600, 1000]; // Realistic processing times
  await new Promise(resolve => setTimeout(resolve, delays[stepIndex] || 1000));

  return {
    stepComplete: true,
    timestamp: new Date(),
    processingTime: delays[stepIndex] || 1000
  };
};
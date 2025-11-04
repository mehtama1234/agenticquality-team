import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { SecurityVideoData } from '../types/securityVideo.types';

// Following standardization framework data fetching patterns

export interface UseSecurityVideoDataOptions {
  videoId?: string;
  realTime?: boolean;
  refreshInterval?: number;
}

export const useSecurityVideoData = (options: UseSecurityVideoDataOptions = {}) => {
  const { videoId = 'current', realTime = true, refreshInterval = 5000 } = options;

  // Base data fetching following Tier 1 requirements
  const query = useQuery({
    queryKey: ['security-video', videoId],
    queryFn: () => fetchSecurityVideoData(videoId),
    refetchInterval: realTime ? refreshInterval : false,
    staleTime: 30000,
  });

  // Enhance data with computed properties (security-specific)
  const enhancedData = React.useMemo(() => {
    if (!query.data) return null;

    return {
      ...query.data,
      // Computed threat score
      threatScore: calculateThreatScore(query.data),
      // Compliance summary
      complianceScore: calculateComplianceScore(query.data),
      // Recommended actions
      recommendedActions: getRecommendedActions(query.data)
    };
  }, [query.data]);

  return {
    ...query,
    data: enhancedData,
    // Helper methods following standards
    refetchData: query.refetch,
    isRealTime: realTime
  };
};

// Mock data fetcher - in production this would call actual API
const fetchSecurityVideoData = async (_videoId: string): Promise<SecurityVideoData> => {
  // Simulate API call
  await new Promise(resolve => setTimeout(resolve, 500));

  return {
    overallConfidence: 88.5,
    facesDetected: 2,
    threatLevel: 'medium',
    humanReviewStatus: 'triggered',
    humanReviewReason: 'Multiple faces detected with suspicious behavior',

    pipeline: {
      currentStage: 'behavior_classification',
      stages: [
        {
          key: 'face_detection',
          name: 'Face Detection',
          type: 'ai',
          icon: '🤖',
          status: 'completed',
          processingTime: 450
        },
        {
          key: 'face_quality_validation',
          name: 'Face Quality Check',
          type: 'quality',
          icon: 'Search',
          status: 'completed',
          processingTime: 120
        },
        {
          key: 'behavior_classification',
          name: 'Behavior Analysis',
          type: 'ai',
          icon: '🤖',
          status: 'running'
        }
      ],
      stageResults: {
        face_detection: {
          agentName: 'SecurityVideoFaceDetector',
          confidence: 0.92,
          processingTimeMs: 450,
          output: { faces: 2, totalArea: 0.15 }
        },
        face_quality_validation: {
          agentName: 'SecurityVideoBboxValidator',
          confidence: 0.88,
          processingTimeMs: 120,
          output: { overallQuality: 0.88 }
        }
      }
    },

    quality: {
      dimensions: [
        {
          key: 'bbox_accuracy',
          name: 'Bbox Accuracy',
          weight: 0.35,
          threshold: 0.85,
          score: 0.92,
          status: 'pass'
        },
        {
          key: 'temporal_consistency',
          name: 'Temporal Consistency',
          weight: 0.25,
          threshold: 0.95,
          score: 0.96,
          status: 'pass'
        },
        {
          key: 'behavior_accuracy',
          name: 'Behavior Accuracy',
          weight: 0.25,
          threshold: 0.80,
          score: 0.83,
          status: 'pass'
        },
        {
          key: 'completeness',
          name: 'Completeness',
          weight: 0.15,
          threshold: 0.95,
          score: 0.87,
          status: 'fail'
        }
      ],
      scores: {
        bbox_accuracy: 0.92,
        temporal_consistency: 0.96,
        behavior_accuracy: 0.83,
        completeness: 0.87
      },
      thresholds: {
        bbox_accuracy: 0.85,
        temporal_consistency: 0.95,
        behavior_accuracy: 0.80,
        completeness: 0.95
      },
      overallScore: 0.88
    },

    aiResults: {
      faceDetection: {
        faces: [
          {
            id: 'face_1',
            boundingBox: { x: 100, y: 150, width: 80, height: 100 },
            confidence: 0.94,
            features: { age: 35, gender: 'male', emotion: 'neutral' }
          },
          {
            id: 'face_2',
            boundingBox: { x: 300, y: 120, width: 75, height: 95 },
            confidence: 0.89,
            features: { age: 28, gender: 'female', emotion: 'suspicious' }
          }
        ],
        confidence: 0.92,
        processingTime: 450
      },
      behaviorClassification: {
        behavior: 'suspicious_looking',
        confidence: 0.76,
        reasoning: 'Subject exhibiting avoidance behavior and unusual movement patterns'
      }
    },

    humanReview: {
      assignedTo: '[SIMULATED] SecurityVideoReviewSpecialist',
      status: 'pending',
      findings: undefined,
      recommendations: undefined
    },

    currentVideo: {
      url: '/api/video/stream/camera_01',
      timestamp: new Date().toISOString(),
      annotations: [
        {
          id: 'ann_1',
          type: 'face',
          coordinates: { x: 100, y: 150, width: 80, height: 100 },
          label: 'Person 1',
          confidence: 0.94,
          color: '#22c55e'
        },
        {
          id: 'ann_2',
          type: 'face',
          coordinates: { x: 300, y: 120, width: 75, height: 95 },
          label: 'Person 2 (Suspicious)',
          confidence: 0.89,
          color: '#f59e0b'
        }
      ]
    },

    threats: [
      {
        id: 'threat_1',
        type: 'behavior',
        level: 'medium',
        description: 'Suspicious looking behavior detected',
        timestamp: new Date().toISOString(),
        location: { x: 300, y: 120 },
        confidence: 0.76,
        status: 'active'
      }
    ],

    complianceStatus: {
      overall: 'warning',
      checks: {
        privacyMasking: true,
        dataRetention: true,
        accessControl: true,
        auditTrail: false
      },
      lastAudit: '2024-10-04T10:30:00Z',
      concerns: ['Audit trail logging disabled']
    }
  };
};

// Helper functions for security-specific calculations
const calculateThreatScore = (data: SecurityVideoData): number => {
  const threatWeights = {
    low: 0.2,
    medium: 0.5,
    high: 0.8,
    critical: 1.0
  };

  const baseThreat = threatWeights[data.threatLevel];
  const behaviorFactor = data.aiResults.behaviorClassification.behavior === 'normal' ? 0 : 0.3;
  const faceFactor = data.facesDetected > 3 ? 0.2 : 0;

  return Math.min(baseThreat + behaviorFactor + faceFactor, 1.0);
};

const calculateComplianceScore = (data: SecurityVideoData): number => {
  const checks = data.complianceStatus.checks;
  const total = Object.keys(checks).length;
  const passed = Object.values(checks).filter(Boolean).length;
  return passed / total;
};

const getRecommendedActions = (data: SecurityVideoData): string[] => {
  const actions: string[] = [];

  if (data.threatLevel === 'high' || data.threatLevel === 'critical') {
    actions.push('Alert security personnel immediately');
  }

  if (data.facesDetected > 3) {
    actions.push('Review crowd control protocols');
  }

  if (data.complianceStatus.overall === 'violation') {
    actions.push('Address compliance violations before proceeding');
  }

  if (data.quality.overallScore < 0.8) {
    actions.push('Improve video quality settings');
  }

  return actions;
};
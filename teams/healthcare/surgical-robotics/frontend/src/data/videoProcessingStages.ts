/**
 * Video Processing Stages Configuration
 *
 * Defines the 7-step security video processing workflow with:
 * - Simple everyday language explanations
 * - Quality controls for each stage
 * - Real-time metrics and automation levels
 */

import {
  Upload,
  Navigation,
  Bot,
  CheckCircle,
  Package,
  FileText,
  Send,
  Camera,
  Shield,
  Activity,
  Users,
  Eye
} from 'lucide-react';
import type { ProcessingStage } from '../shared/components/WorkflowShowcase/WorkflowShowcase';

// Video processing stages tailored for security video analysis
export const VIDEO_PROCESSING_STAGES: ProcessingStage[] = [
  {
    id: 'video-upload',
    name: 'Get Video Ready',
    icon: Upload,
    duration: '0.5s',
    description: 'Upload and prepare your video for analysis',
    details: [
      'Accept video file from security camera or upload',
      'Check video format and quality',
      'Extract basic information like duration and resolution',
      'Ensure video is ready for AI analysis'
    ],
    qualityControls: [
      'Video format supported (MP4, AVI, MOV)',
      'File size within processing limits',
      'Video duration acceptable (max 2 hours)',
      'Video quality sufficient for analysis'
    ],
    automation: 0.95,
    humanInvolvement: 'None - fully automated',
    liveMetrics: {
      'Upload Speed': '50 MB/s',
      'Format Support': '99.8%',
      'Queue Time': '< 1s'
    }
  },
  {
    id: 'agent-routing',
    name: 'Find AI Helpers',
    icon: Navigation,
    duration: '0.2s',
    description: 'Choose the best AI agents for this specific job',
    details: [
      'Analyze video characteristics (indoor/outdoor, lighting, etc.)',
      'Select specialized AI models for face detection',
      'Choose behavior analysis algorithms',
      'Route to fastest available processing resources'
    ],
    qualityControls: [
      'Agent availability and performance',
      'Capability matching for video type',
      'Load balancing across AI resources',
      'Backup agent assignment'
    ],
    automation: 1.0,
    humanInvolvement: 'None - intelligent routing',
    liveMetrics: {
      'Active Agents': '12',
      'Routing Time': '0.15s',
      'Success Rate': '99.9%'
    }
  },
  {
    id: 'face-detection',
    name: 'Find People',
    icon: Users,
    duration: '8-15s',
    description: 'AI looks through video to find all people',
    details: [
      'Scan every frame to detect human faces',
      'Track people as they move through the scene',
      'Count total number of unique individuals',
      'Create face thumbnails for review'
    ],
    qualityControls: [
      'Detection accuracy above 85%',
      'Tracking consistency across frames',
      'False positive rate below 5%',
      'Face quality scoring'
    ],
    automation: 1.0,
    humanInvolvement: 'None - AI handles everything',
    liveMetrics: {
      'Detection Rate': '94.2%',
      'Processing FPS': '30',
      'People Found': '8',
      'Tracking Quality': '96.1%'
    }
  },
  {
    id: 'behavior-analysis',
    name: 'Check Behavior',
    icon: Eye,
    duration: '5-10s',
    description: 'AI analyzes if anyone is acting suspicious',
    details: [
      'Analyze body language and movement patterns',
      'Detect unusual or suspicious behavior',
      'Flag potential security threats',
      'Classify behavior types (normal, alert, suspicious)'
    ],
    qualityControls: [
      'Behavior accuracy above 90%',
      'Context awareness for different scenarios',
      'Multi-class threat classification',
      'Confidence scoring for each detection'
    ],
    automation: 0.9,
    humanInvolvement: 'Expert review for high-risk detections',
    liveMetrics: {
      'Behavior Models': '6',
      'Analysis Speed': '2.1x realtime',
      'Threat Alerts': '0',
      'Confidence Avg': '89.7%'
    }
  },
  {
    id: 'quality-validation',
    name: 'Quality Double-Check',
    icon: CheckCircle,
    duration: '1-2s',
    description: 'Make sure all AI results are accurate',
    details: [
      'Cross-validate results between multiple AI models',
      'Check confidence scores meet thresholds',
      'Verify face detection and tracking consistency',
      'Flag any results that need human review'
    ],
    qualityControls: [
      'IoU (overlap) validation above 0.7',
      'Confidence scoring consistency',
      'Temporal consistency checks',
      'Edge case detection'
    ],
    automation: 0.95,
    humanInvolvement: 'Review only flagged cases',
    liveMetrics: {
      'Quality Score': '96.3%',
      'Validation Time': '1.2s',
      'Cases Flagged': '2%'
    }
  },
  {
    id: 'result-aggregation',
    name: 'Combine Results',
    icon: Package,
    duration: '0.5s',
    description: 'Put together findings from all AI helpers',
    details: [
      'Merge face detection results from all frames',
      'Combine behavior analysis findings',
      'Resolve any conflicts between AI models',
      'Calculate overall confidence scores'
    ],
    qualityControls: [
      'Conflict resolution algorithms',
      'Evidence synthesis validation',
      'Final confidence calculation',
      'Result completeness check'
    ],
    automation: 0.9,
    humanInvolvement: 'Minimal - automated synthesis',
    liveMetrics: {
      'Merge Success': '99.1%',
      'Conflicts Resolved': '4',
      'Final Confidence': '91.8%'
    }
  },
  {
    id: 'report-generation',
    name: 'Create Report',
    icon: FileText,
    duration: '0.3s',
    description: 'Package everything in simple, easy-to-understand format',
    details: [
      'Generate summary of all people found',
      'List any suspicious behavior detected',
      'Create timeline of events',
      'Format results for easy reading'
    ],
    qualityControls: [
      'Privacy compliance (no personal data stored)',
      'Report format validation',
      'Audit trail generation',
      'Export compatibility check'
    ],
    automation: 0.95,
    humanInvolvement: 'None - automated reporting',
    liveMetrics: {
      'Report Time': '0.28s',
      'Format Success': '100%',
      'Privacy Score': '100%'
    }
  }
];

// Quality checks configuration for each stage
export const VIDEO_QUALITY_CHECKS: Record<string, Array<{ name: string; threshold?: number }>> = {
  'video-upload': [
    { name: 'Format Validation', threshold: 100 },
    { name: 'File Size Check', threshold: 100 },
    { name: 'Duration Validation', threshold: 100 },
    { name: 'Quality Assessment', threshold: 85 }
  ],
  'agent-routing': [
    { name: 'Agent Availability', threshold: 95 },
    { name: 'Capability Matching', threshold: 90 },
    { name: 'Load Balancing', threshold: 85 },
    { name: 'Routing Speed', threshold: 95 }
  ],
  'face-detection': [
    { name: 'Detection Accuracy', threshold: 85 },
    { name: 'Tracking Consistency', threshold: 90 },
    { name: 'False Positive Rate', threshold: 95 },
    { name: 'Face Quality Score', threshold: 80 }
  ],
  'behavior-analysis': [
    { name: 'Behavior Accuracy', threshold: 90 },
    { name: 'Context Awareness', threshold: 85 },
    { name: 'Threat Classification', threshold: 88 },
    { name: 'Confidence Scoring', threshold: 85 }
  ],
  'quality-validation': [
    { name: 'IoU Validation', threshold: 70 },
    { name: 'Confidence Consistency', threshold: 90 },
    { name: 'Temporal Checks', threshold: 85 },
    { name: 'Edge Case Detection', threshold: 80 }
  ],
  'result-aggregation': [
    { name: 'Conflict Resolution', threshold: 95 },
    { name: 'Evidence Synthesis', threshold: 90 },
    { name: 'Confidence Calculation', threshold: 85 },
    { name: 'Completeness Check', threshold: 100 }
  ],
  'report-generation': [
    { name: 'Privacy Compliance', threshold: 100 },
    { name: 'Format Validation', threshold: 100 },
    { name: 'Audit Trail', threshold: 100 },
    { name: 'Export Compatibility', threshold: 95 }
  ]
};
/**
 * Surgical Processing Stages Configuration
 *
 * Defines the 7-step surgical robotics processing workflow with:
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
  Eye,
  Activity,
  Users
} from 'lucide-react';
import type { ProcessingStage } from '../shared/components/WorkflowShowcase/WorkflowShowcase';

export const SURGICAL_PROCESSING_STAGES: ProcessingStage[] = [
  {
    id: 'procedure-ingestion',
    name: 'Get Procedure Data',
    icon: Upload,
    description: 'Receive live surgical procedure feed from robotic systems',
    details: [
      'Connect to surgical robot camera feeds',
      'Receive instrument position data',
      'Get patient vital signs',
      'Sync with OR scheduling system'
    ],
    qualityControls: [
      'Signal quality check',
      'Data integrity validation',
      'Timestamp synchronization'
    ],
    duration: '< 30 seconds',
    automation: 1.0,
    humanInvolvement: 'Minimal - automated data ingestion'
  },
  {
    id: 'agent-routing',
    name: 'Find AI Helpers',
    icon: Navigation,
    description: 'Choose the best AI agents for this specific surgical procedure',
    details: [
      'Analyze procedure characteristics (laparoscopic, robotic, etc.)',
      'Route to fastest available processing resources',
      'Load specialized surgical AI models',
      'Initialize quality validation systems'
    ],
    qualityControls: [
      'Agent availability check',
      'Model compatibility validation',
      'Resource allocation optimization'
    ],
    duration: '2-5 min',
    automation: 0.95,
    humanInvolvement: 'Low - automated agent selection'
  },
  {
    id: 'instrument-detection',
    name: 'Find Surgical Instruments',
    icon: Bot,
    description: 'Use AI to identify and track all surgical instruments in the procedure',
    details: [
      'Detect laparoscopes, graspers, and other tools',
      'Track instrument positions in 3D space',
      'Monitor instrument entry and exit points',
      'Identify potential instrument conflicts'
    ],
    qualityControls: [
      'Detection accuracy validation',
      'Tracking consistency check',
      'False positive rate monitoring'
    ],
    duration: '2-5 min',
    automation: 0.85,
    humanInvolvement: 'Moderate - AI detection with human oversight'
  },
  {
    id: 'instrument-validation',
    name: 'Check Instrument Quality',
    icon: CheckCircle,
    description: 'Verify that instruments are properly identified and positioned',
    details: [
      'Validate instrument classifications',
      'Check positioning accuracy',
      'Verify sterile field integrity',
      'Assess surgical technique quality'
    ],
    qualityControls: [
      'Position accuracy validation',
      'Classification confidence check',
      'Sterile field monitoring'
    ],
    duration: '2-5 min',
    automation: 0.75,
    humanInvolvement: 'Moderate - validation with surgical expert review'
  },
  {
    id: 'technique-analysis',
    name: 'Analyze Surgical Technique',
    icon: Bot,
    description: 'Evaluate surgical techniques and identify potential improvements',
    details: [
      'Assess surgical approach and methodology',
      'Monitor procedure efficiency',
      'Identify deviation from best practices',
      'Evaluate patient safety factors'
    ],
    qualityControls: [
      'Technique classification validation',
      'Safety assessment monitoring',
      'Efficiency metrics tracking'
    ],
    duration: '2-5 min',
    automation: 0.70,
    humanInvolvement: 'High - surgical technique requires expert analysis'
  },
  {
    id: 'surgeon-review',
    name: 'Surgeon Review Decision',
    icon: Package,
    description: 'Determine if a surgeon needs to review any aspects of the procedure',
    details: [
      'Analyze overall procedure quality',
      'Check for unusual patterns or risks',
      'Evaluate need for immediate intervention',
      'Route to appropriate surgical specialist'
    ],
    qualityControls: [
      'Risk assessment validation',
      'Escalation criteria evaluation',
      'Specialist routing optimization'
    ],
    duration: '2-5 min',
    automation: 0.95,
    humanInvolvement: 'Low - automated routing with surgeon approval'
  },
  {
    id: 'final-documentation',
    name: 'Save Procedure Results',
    icon: FileText,
    description: 'Compile all findings into comprehensive surgical documentation',
    details: [
      'Generate procedure summary report',
      'Document any risks or complications',
      'Create quality metrics dashboard',
      'Archive for medical records'
    ],
    qualityControls: [
      'Report completeness validation',
      'Medical record compliance check',
      'Quality metrics finalization'
    ],
    duration: '2-5 min',
    automation: 1.0,
    humanInvolvement: 'Minimal - automated documentation and archival'
  }
];

export const SURGICAL_QUALITY_CHECKS = [
  {
    id: 'instrument-tracking',
    name: 'Instrument Tracking Accuracy',
    description: 'Verify precise tracking of all surgical instruments',
    threshold: 95,
    currentScore: 97.2,
    status: 'excellent' as const
  },
  {
    id: 'technique-assessment',
    name: 'Surgical Technique Quality',
    description: 'Evaluate adherence to surgical best practices',
    threshold: 90,
    currentScore: 94.8,
    status: 'excellent' as const
  },
  {
    id: 'patient-safety',
    name: 'Patient Safety Metrics',
    description: 'Monitor vital signs and safety indicators',
    threshold: 98,
    currentScore: 98.5,
    status: 'excellent' as const
  },
  {
    id: 'sterile-field',
    name: 'Sterile Field Integrity',
    description: 'Ensure surgical sterility is maintained',
    threshold: 99,
    currentScore: 97.1,
    status: 'warning' as const
  },
  {
    id: 'procedure-efficiency',
    name: 'Procedure Efficiency',
    description: 'Assess surgical workflow and timing',
    threshold: 85,
    currentScore: 91.3,
    status: 'excellent' as const
  }
];
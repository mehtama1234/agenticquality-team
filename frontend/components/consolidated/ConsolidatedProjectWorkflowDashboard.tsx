import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Users,
  Bot,
  Shield,
  TrendingUp,
  Clock,
  CheckCircle,
  AlertCircle,
  Settings,
  BarChart3,
  Workflow,
  Target,
  Zap,
  Image,
  MessageSquare,
  ShoppingCart,
  Activity,
  Headphones,
  Brain,
  Cog,
  UserCheck,
  Camera,
  Mic
} from 'lucide-react';

interface WorkflowStep {
  id: string;
  name: string;
  type: 'automated' | 'ai-assisted' | 'human-led';
  duration: number;
  automationLevel: number;
  status: 'pending' | 'active' | 'completed';
  agents: {
    ai: string[];
    human: string[];
  };
}

interface QualityRubric {
  id: string;
  category: string;
  metric: string;
  target: string;
  current: string;
  status: 'excellent' | 'good' | 'needs-improvement';
}

interface QualityPrediction {
  id: string;
  metric: string;
  currentValue: number;
  predictedValue: number;
  confidence: number;
  trend: 'improving' | 'stable' | 'declining';
  factors: string[];
}

interface AgentPerformance {
  id: string;
  name: string;
  type: 'ai' | 'human';
  tasksCompleted: number;
  accuracyScore: number;
  averageTime: number;
  specializations: string[];
  collaborationScore: number;
}

interface QualityAggregation {
  id: string;
  stepName: string;
  aiAgentContribution: number;
  humanAgentContribution: number;
  qualityAgentEvaluation: number;
  finalQualityScore: number;
  aggregationMethod: string;
  confidenceLevel: number;
}

interface ErrorPattern {
  id: string;
  category: string;
  type: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  frequency: number;
  detectionRate: number;
  autoResolvable: boolean;
  impactScore: number;
  trend: 'increasing' | 'stable' | 'decreasing';
  commonCauses: string[];
  preventionStrategies: string[];
}

interface QualityAgentMetrics {
  agentId: string;
  agentName: string;
  errorDetectionRate: number;
  falsePositiveRate: number;
  processingTime: number;
  specializations: string[];
  collaborationEfficiency: number;
  recentPerformance: {
    last7Days: number;
    last30Days: number;
    trend: 'improving' | 'stable' | 'declining';
  };
}

interface WorkflowProject {
  id: string;
  name: string;
  description: string;
  useCase: string;
  category: string;
  icon: any;
  color: string;
  workflow: {
    steps: WorkflowStep[];
    totalDuration: number;
    automationLevel: number;
    throughput: string;
  };
  businessMetrics: {
    accuracy: string;
    costSavings: string;
    timeReduction: string;
    automationLevel: string;
  };
  qualityRubrics: QualityRubric[];
  aiAgents: string[];
  qualityAgents: string[];
  qualityPredictions: QualityPrediction[];
  agentPerformance: AgentPerformance[];
  qualityAggregations: QualityAggregation[];
  errorPatterns: ErrorPattern[];
  qualityAgentMetrics: QualityAgentMetrics[];
}

const ConsolidatedProjectWorkflowDashboard = () => {
  const [activeTab, setActiveTab] = useState('overview');
  const [selectedProject, setSelectedProject] = useState('ecommerce-categorization');

  const workflowProjects: WorkflowProject[] = [
    {
      id: 'ecommerce-categorization',
      name: 'E-Commerce Product Categorization',
      description: 'AI-driven product categorization across 12,000+ categories',
      useCase: 'Product Classification',
      category: 'Content Processing',
      icon: ShoppingCart,
      color: 'bg-gradient-to-r from-purple-500 to-purple-600',
      workflow: {
        steps: [
          {
            id: 'extraction',
            name: 'Product Attribute Extraction',
            type: 'automated',
            duration: 18,
            automationLevel: 92,
            status: 'completed',
            agents: {
              ai: ['NLP Attribute Extractor', 'Computer Vision Processor'],
              human: []
            }
          },
          {
            id: 'classification',
            name: 'Multi-Level Category Prediction',
            type: 'ai-assisted',
            duration: 35,
            automationLevel: 87,
            status: 'active',
            agents: {
              ai: ['Category ML Classifier'],
              human: ['Taxonomy Specialist']
            }
          },
          {
            id: 'quality-review',
            name: 'Quality Assurance Review',
            type: 'human-led',
            duration: 42,
            automationLevel: 35,
            status: 'pending',
            agents: {
              ai: ['QA Pattern Analyzer'],
              human: ['Senior Category Manager']
            }
          }
        ],
        totalDuration: 156,
        automationLevel: 78,
        throughput: '14K products/day'
      },
      businessMetrics: {
        accuracy: '96.8%',
        costSavings: '$45M annually',
        timeReduction: '78%',
        automationLevel: '78%'
      },
      qualityRubrics: [
        { id: 'cat-accuracy', category: 'Classification', metric: 'Category Accuracy', target: '96.8%', current: '96.2%', status: 'good' },
        { id: 'img-quality', category: 'Visual', metric: 'Image Quality', target: '94%', current: '95.1%', status: 'excellent' }
      ],
      aiAgents: ['NLP Attribute Extractor', 'Computer Vision Processor', 'Category ML Classifier', 'QA Pattern Analyzer'],
      qualityAgents: ['Taxonomy Specialist', 'Senior Category Manager', 'Category Auditor'],
      qualityPredictions: [
        { id: 'accuracy-pred', metric: 'Category Accuracy', currentValue: 96.2, predictedValue: 97.1, confidence: 87, trend: 'improving', factors: ['Enhanced NLP Model', 'Taxonomy Specialist Training', 'Feedback Loop Optimization'] },
        { id: 'throughput-pred', metric: 'Daily Throughput', currentValue: 14000, predictedValue: 16200, confidence: 82, trend: 'improving', factors: ['Automation Increases', 'Process Optimization', 'AI Model Efficiency'] },
        { id: 'cost-pred', metric: 'Cost per Product', currentValue: 0.18, predictedValue: 0.14, confidence: 79, trend: 'improving', factors: ['Increased Automation', 'Reduced Human Review', 'Scale Efficiency'] }
      ],
      agentPerformance: [
        { id: 'nlp-extractor', name: 'NLP Attribute Extractor', type: 'ai', tasksCompleted: 52340, accuracyScore: 92.4, averageTime: 0.8, specializations: ['Text Processing', 'Attribute Extraction'], collaborationScore: 94 },
        { id: 'cv-processor', name: 'Computer Vision Processor', type: 'ai', tasksCompleted: 48920, accuracyScore: 94.1, averageTime: 1.2, specializations: ['Image Analysis', 'Feature Extraction'], collaborationScore: 91 },
        { id: 'taxonomy-spec', name: 'Taxonomy Specialist', type: 'human', tasksCompleted: 3420, accuracyScore: 98.7, averageTime: 8.5, specializations: ['Complex Categorization', 'Edge Cases'], collaborationScore: 96 },
        { id: 'category-mgr', name: 'Senior Category Manager', type: 'human', tasksCompleted: 1240, accuracyScore: 97.3, averageTime: 12.4, specializations: ['Final Approval', 'Quality Oversight'], collaborationScore: 92 }
      ],
      qualityAggregations: [
        { id: 'extraction-agg', stepName: 'Product Attribute Extraction', aiAgentContribution: 85, humanAgentContribution: 15, qualityAgentEvaluation: 92, finalQualityScore: 89.2, aggregationMethod: 'Weighted Average', confidenceLevel: 94 },
        { id: 'classification-agg', stepName: 'Multi-Level Category Prediction', aiAgentContribution: 70, humanAgentContribution: 30, qualityAgentEvaluation: 96, finalQualityScore: 91.8, aggregationMethod: 'Human Override', confidenceLevel: 89 },
        { id: 'qa-review-agg', stepName: 'Quality Assurance Review', aiAgentContribution: 25, humanAgentContribution: 75, qualityAgentEvaluation: 98, finalQualityScore: 94.5, aggregationMethod: 'Human-Led', confidenceLevel: 97 }
      ],
      errorPatterns: [
        { id: 'parameter-extraction', category: 'Parameter Extraction', type: 'Attribute Extraction Errors', severity: 'high', frequency: 342, detectionRate: 89, autoResolvable: false, impactScore: 85, trend: 'stable', commonCauses: ['Complex Product Descriptions', 'Missing Attribute Fields', 'Ambiguous Specifications'], preventionStrategies: ['Enhanced NLP Training', 'Structured Templates', 'Validation Rules'] },
        { id: 'category-misclassification', category: 'Content Understanding', type: 'Category Misclassification', severity: 'medium', frequency: 134, detectionRate: 70, autoResolvable: false, impactScore: 75, trend: 'improving', commonCauses: ['"learning games for kids" = User Group not Genre', 'Platform vs studio confusion', 'Cross-category ambiguity'], preventionStrategies: ['Human Specialist Review', 'Clear Guidelines', 'Regular Taxonomy Updates'] },
        { id: 'data-validation', category: 'Data Validation', type: 'Format & Structure Issues', severity: 'low', frequency: 156, detectionRate: 96, autoResolvable: true, impactScore: 45, trend: 'decreasing', commonCauses: ['Spelling Errors', 'Missing Required Fields', 'Wrong Data Format'], preventionStrategies: ['Automated Quality Checks', 'Format Validation', 'Required Field Enforcement'] },
        { id: 'tool-call-logic', category: 'Tool Call Logic', type: 'API Call Issues', severity: 'medium', frequency: 234, detectionRate: 92, autoResolvable: true, impactScore: 60, trend: 'stable', commonCauses: ['Incorrect Parameters', 'Sequence Errors', 'Timeout Issues'], preventionStrategies: ['Parameter Validation', 'Retry Logic', 'Error Handling'] }
      ],
      qualityAgentMetrics: [
        { agentId: 'format-structure-qa', agentName: 'Format & Structure Quality Agent', errorDetectionRate: 95, falsePositiveRate: 2.5, processingTime: 1.2, specializations: ['Spelling Detection', 'Format Validation', 'Required Fields'], collaborationEfficiency: 98, recentPerformance: { last7Days: 96, last30Days: 95, trend: 'improving' } },
        { agentId: 'content-understanding-qa', agentName: 'Content Understanding Agent', errorDetectionRate: 70, falsePositiveRate: 8.5, processingTime: 4.2, specializations: ['Category Classification', 'Semantic Analysis'], collaborationEfficiency: 85, recentPerformance: { last7Days: 72, last30Days: 70, trend: 'improving' } },
        { agentId: 'live-monitoring-qa', agentName: 'Live Quality Monitoring Agent', errorDetectionRate: 89, falsePositiveRate: 4.1, processingTime: 0.8, specializations: ['Real-time Detection', 'Queue Management', 'Performance Tracking'], collaborationEfficiency: 92, recentPerformance: { last7Days: 91, last30Days: 89, trend: 'stable' } }
      ]
    },
    {
      id: 'medical-imaging',
      name: 'Medical Image Analysis',
      description: 'Clinical-grade pneumonia detection from X-ray analysis',
      useCase: 'Medical Diagnosis',
      category: 'Intelligence & Analysis',
      icon: Activity,
      color: 'bg-gradient-to-r from-purple-600 to-purple-700',
      workflow: {
        steps: [
          {
            id: 'preprocessing',
            name: 'DICOM Processing & Enhancement',
            type: 'automated',
            duration: 12,
            automationLevel: 95,
            status: 'completed',
            agents: {
              ai: ['DICOM Parser AI', 'Image Enhancement AI'],
              human: []
            }
          },
          {
            id: 'detection',
            name: 'Pneumonia Detection Analysis',
            type: 'ai-assisted',
            duration: 25,
            automationLevel: 85,
            status: 'active',
            agents: {
              ai: ['Pneumonia Detection AI'],
              human: ['Radiologist']
            }
          },
          {
            id: 'validation',
            name: 'Clinical Validation',
            type: 'human-led',
            duration: 18,
            automationLevel: 25,
            status: 'pending',
            agents: {
              ai: ['Clinical Decision Support'],
              human: ['Senior Radiologist', 'Medical Quality Specialist']
            }
          }
        ],
        totalDuration: 55,
        automationLevel: 68,
        throughput: '213 scans/day'
      },
      businessMetrics: {
        accuracy: '98.5%',
        costSavings: '$18M annually',
        timeReduction: '65%',
        automationLevel: '68%'
      },
      qualityRubrics: [
        { id: 'clinical-accuracy', category: 'Diagnosis', metric: 'Clinical Accuracy', target: '98.5%', current: '98.7%', status: 'excellent' },
        { id: 'safety-protocol', category: 'Safety', metric: 'Safety Compliance', target: '100%', current: '99.8%', status: 'excellent' }
      ],
      aiAgents: ['DICOM Parser AI', 'Image Enhancement AI', 'Pneumonia Detection AI', 'Clinical Decision Support'],
      qualityAgents: ['Radiologist', 'Senior Radiologist', 'Medical Quality Specialist'],
      qualityPredictions: [
        { id: 'clinical-accuracy-pred', metric: 'Clinical Accuracy', currentValue: 98.7, predictedValue: 99.2, confidence: 94, trend: 'improving', factors: ['Advanced AI Model Training', 'Radiologist Feedback Loop', 'Enhanced DICOM Processing'] },
        { id: 'scan-throughput-pred', metric: 'Daily Scan Throughput', currentValue: 213, predictedValue: 285, confidence: 88, trend: 'improving', factors: ['Automation Optimization', 'Workflow Streamlining', 'AI Processing Speed'] },
        { id: 'diagnostic-time-pred', metric: 'Avg Diagnostic Time', currentValue: 55, predictedValue: 42, confidence: 85, trend: 'improving', factors: ['AI Pre-screening', 'Radiologist Efficiency', 'Process Optimization'] }
      ],
      agentPerformance: [
        { id: 'dicom-parser', name: 'DICOM Parser AI', type: 'ai', tasksCompleted: 18240, accuracyScore: 95.2, averageTime: 2.1, specializations: ['DICOM Processing', 'Image Preprocessing'], collaborationScore: 96 },
        { id: 'image-enhancer', name: 'Image Enhancement AI', type: 'ai', tasksCompleted: 17890, accuracyScore: 94.8, averageTime: 1.8, specializations: ['Image Enhancement', 'Noise Reduction'], collaborationScore: 93 },
        { id: 'pneumonia-detector', name: 'Pneumonia Detection AI', type: 'ai', tasksCompleted: 15670, accuracyScore: 85.4, averageTime: 3.2, specializations: ['Pattern Recognition', 'Pneumonia Detection'], collaborationScore: 89 },
        { id: 'radiologist', name: 'Clinical Radiologist', type: 'human', tasksCompleted: 2140, accuracyScore: 99.1, averageTime: 18.5, specializations: ['Clinical Diagnosis', 'Complex Cases'], collaborationScore: 95 },
        { id: 'senior-radiologist', name: 'Senior Radiologist', type: 'human', tasksCompleted: 890, accuracyScore: 99.4, averageTime: 22.3, specializations: ['Final Validation', 'Critical Cases'], collaborationScore: 97 }
      ],
      qualityAggregations: [
        { id: 'preprocessing-agg', stepName: 'DICOM Processing & Enhancement', aiAgentContribution: 95, humanAgentContribution: 5, qualityAgentEvaluation: 94, finalQualityScore: 94.8, aggregationMethod: 'AI-Dominant', confidenceLevel: 96 },
        { id: 'detection-agg', stepName: 'Pneumonia Detection Analysis', aiAgentContribution: 60, humanAgentContribution: 40, qualityAgentEvaluation: 98, finalQualityScore: 96.3, aggregationMethod: 'Human-AI Collaboration', confidenceLevel: 92 },
        { id: 'validation-agg', stepName: 'Clinical Validation', aiAgentContribution: 15, humanAgentContribution: 85, qualityAgentEvaluation: 99, finalQualityScore: 98.1, aggregationMethod: 'Human-Led', confidenceLevel: 98 }
      ]
    },
    {
      id: 'content-moderation',
      name: 'Content Safety Moderation',
      description: 'Multi-stage content review for marketplace safety',
      useCase: 'Content Safety',
      category: 'Content Processing',
      icon: Shield,
      color: 'bg-gradient-to-r from-purple-700 to-purple-800',
      workflow: {
        steps: [
          {
            id: 'screening',
            name: 'Automated Content Screening',
            type: 'automated',
            duration: 8,
            automationLevel: 98,
            status: 'completed',
            agents: {
              ai: ['Content Safety AI', 'Image Classifier'],
              human: []
            }
          },
          {
            id: 'policy-check',
            name: 'Policy Compliance Check',
            type: 'ai-assisted',
            duration: 12,
            automationLevel: 87,
            status: 'active',
            agents: {
              ai: ['Policy Engine'],
              human: ['Content Policy Specialist']
            }
          },
          {
            id: 'expert-review',
            name: 'Human Expert Review',
            type: 'human-led',
            duration: 15,
            automationLevel: 25,
            status: 'pending',
            agents: {
              ai: ['Content Review AI Assistant'],
              human: ['Senior Content Moderator', 'Policy Expert']
            }
          }
        ],
        totalDuration: 38,
        automationLevel: 92,
        throughput: '1.8M items/day'
      },
      businessMetrics: {
        accuracy: '98.1%',
        costSavings: '$67M annually',
        timeReduction: '92%',
        automationLevel: '92%'
      },
      qualityRubrics: [
        { id: 'safety-accuracy', category: 'Safety', metric: 'Safety Detection', target: '98%', current: '98.3%', status: 'excellent' },
        { id: 'policy-compliance', category: 'Policy', metric: 'Policy Adherence', target: '98.1%', current: '97.9%', status: 'good' }
      ],
      aiAgents: ['Content Safety AI', 'Image Classifier', 'Policy Engine', 'Content Review AI Assistant'],
      qualityAgents: ['Content Policy Specialist', 'Senior Content Moderator', 'Policy Expert'],
      qualityPredictions: [
        { id: 'safety-detection-pred', metric: 'Safety Detection Rate', currentValue: 98.3, predictedValue: 98.9, confidence: 91, trend: 'improving', factors: ['Enhanced AI Models', 'Policy Database Updates', 'Cultural Context Training'] },
        { id: 'content-throughput-pred', metric: 'Daily Content Volume', currentValue: 1800000, predictedValue: 2250000, confidence: 86, trend: 'improving', factors: ['Automation Scaling', 'Process Optimization', 'AI Efficiency Gains'] },
        { id: 'false-positive-pred', metric: 'False Positive Rate', currentValue: 2.1, predictedValue: 1.6, confidence: 83, trend: 'improving', factors: ['AI Model Refinement', 'Human Feedback Integration', 'Context Understanding'] }
      ],
      agentPerformance: [
        { id: 'content-safety-ai', name: 'Content Safety AI', type: 'ai', tasksCompleted: 1650000, accuracyScore: 98.1, averageTime: 0.3, specializations: ['Safety Screening', 'Risk Assessment'], collaborationScore: 94 },
        { id: 'image-classifier-ai', name: 'Image Classifier', type: 'ai', tasksCompleted: 890000, accuracyScore: 96.7, averageTime: 0.5, specializations: ['Image Analysis', 'Visual Content'], collaborationScore: 92 },
        { id: 'policy-engine-ai', name: 'Policy Engine', type: 'ai', tasksCompleted: 780000, accuracyScore: 87.2, averageTime: 0.8, specializations: ['Policy Compliance', 'Rule Matching'], collaborationScore: 88 },
        { id: 'policy-specialist', name: 'Content Policy Specialist', type: 'human', tasksCompleted: 8920, accuracyScore: 97.8, averageTime: 4.2, specializations: ['Policy Edge Cases', 'Cultural Context'], collaborationScore: 96 },
        { id: 'senior-moderator', name: 'Senior Content Moderator', type: 'human', tasksCompleted: 5460, accuracyScore: 98.5, averageTime: 6.8, specializations: ['Complex Reviews', 'Appeals'], collaborationScore: 94 },
        { id: 'policy-expert', name: 'Policy Expert', type: 'human', tasksCompleted: 2340, accuracyScore: 99.2, averageTime: 12.5, specializations: ['Safety-Critical Decisions', 'Policy Updates'], collaborationScore: 97 }
      ],
      qualityAggregations: [
        { id: 'screening-agg', stepName: 'Automated Content Screening', aiAgentContribution: 98, humanAgentContribution: 2, qualityAgentEvaluation: 96, finalQualityScore: 96.8, aggregationMethod: 'AI-Dominant', confidenceLevel: 98 },
        { id: 'policy-check-agg', stepName: 'Policy Compliance Check', aiAgentContribution: 75, humanAgentContribution: 25, qualityAgentEvaluation: 94, finalQualityScore: 93.2, aggregationMethod: 'AI-Assisted', confidenceLevel: 87 },
        { id: 'expert-review-agg', stepName: 'Human Expert Review', aiAgentContribution: 20, humanAgentContribution: 80, qualityAgentEvaluation: 98, finalQualityScore: 97.4, aggregationMethod: 'Human-Led', confidenceLevel: 95 }
      ]
    },
    {
      id: 'image-localization',
      name: 'Image Localization Pipeline',
      description: 'Multi-step image processing for global advertising content',
      useCase: 'Content Localization',
      category: 'Media & Synthesis',
      icon: Image,
      color: 'bg-gradient-to-r from-purple-500 to-purple-700',
      workflow: {
        steps: [
          {
            id: 'extraction',
            name: 'Text Extraction',
            type: 'ai-assisted',
            duration: 15,
            automationLevel: 95,
            status: 'completed',
            agents: {
              ai: ['Text Extraction AI'],
              human: ['Translation Specialist']
            }
          },
          {
            id: 'inpainting',
            name: 'Image In-painting',
            type: 'ai-assisted',
            duration: 20,
            automationLevel: 90,
            status: 'active',
            agents: {
              ai: ['Image In-painting AI'],
              human: ['Image Quality Specialist']
            }
          },
          {
            id: 'translation',
            name: 'Translation & MQM',
            type: 'ai-assisted',
            duration: 25,
            automationLevel: 85,
            status: 'pending',
            agents: {
              ai: ['Translation AI'],
              human: ['Localization Expert']
            }
          },
          {
            id: 'rendering',
            name: 'Final Rendering',
            type: 'ai-assisted',
            duration: 18,
            automationLevel: 88,
            status: 'pending',
            agents: {
              ai: ['Image Rendering AI'],
              human: ['Quality Validator']
            }
          }
        ],
        totalDuration: 78,
        automationLevel: 85,
        throughput: 'Variable batch'
      },
      businessMetrics: {
        accuracy: '95%',
        costSavings: '$12M annually',
        timeReduction: '70%',
        automationLevel: '85%'
      },
      qualityRubrics: [
        { id: 'loc-quality', category: 'Localization', metric: 'Translation Quality', target: '95%', current: '94.8%', status: 'good' },
        { id: 'visual-quality', category: 'Visual', metric: 'Image Quality', target: '90%', current: '92.1%', status: 'excellent' }
      ],
      aiAgents: ['Text Extraction AI', 'Image In-painting AI', 'Translation AI', 'Image Rendering AI'],
      qualityAgents: ['Translation Specialist', 'Image Quality Specialist', 'Localization Expert', 'Quality Validator'],
      qualityPredictions: [
        { id: 'localization-quality-pred', metric: 'Localization Quality', currentValue: 94.8, predictedValue: 96.5, confidence: 89, trend: 'improving', factors: ['Enhanced Translation Models', 'Cultural Context Training', 'Quality Feedback Integration'] },
        { id: 'image-quality-pred', metric: 'Image Quality Score', currentValue: 92.1, predictedValue: 94.2, confidence: 85, trend: 'improving', factors: ['Advanced In-painting', 'Rendering Optimization', 'Quality Validation'] },
        { id: 'processing-time-pred', metric: 'Avg Processing Time', currentValue: 78, predictedValue: 65, confidence: 81, trend: 'improving', factors: ['Pipeline Optimization', 'AI Efficiency', 'Workflow Automation'] }
      ],
      agentPerformance: [
        { id: 'text-extraction-ai', name: 'Text Extraction AI', type: 'ai', tasksCompleted: 4280, accuracyScore: 95.1, averageTime: 3.2, specializations: ['Text Detection', 'Layout Analysis'], collaborationScore: 93 },
        { id: 'inpainting-ai', name: 'Image In-painting AI', type: 'ai', tasksCompleted: 4180, accuracyScore: 90.3, averageTime: 8.5, specializations: ['Background Reconstruction', 'Seamless Filling'], collaborationScore: 87 },
        { id: 'translation-ai', name: 'Translation AI', type: 'ai', tasksCompleted: 4120, accuracyScore: 85.6, averageTime: 4.1, specializations: ['Multi-language Translation', 'Context Preservation'], collaborationScore: 90 },
        { id: 'rendering-ai', name: 'Image Rendering AI', type: 'ai', tasksCompleted: 3980, accuracyScore: 88.4, averageTime: 6.3, specializations: ['Text Integration', 'Typography Matching'], collaborationScore: 85 },
        { id: 'translation-spec', name: 'Translation Specialist', type: 'human', tasksCompleted: 1240, accuracyScore: 97.8, averageTime: 12.4, specializations: ['Cultural Adaptation', 'Complex Translations'], collaborationScore: 95 },
        { id: 'image-quality-spec', name: 'Image Quality Specialist', type: 'human', tasksCompleted: 890, accuracyScore: 96.5, averageTime: 8.7, specializations: ['Visual Quality', 'Brand Consistency'], collaborationScore: 92 },
        { id: 'localization-expert', name: 'Localization Expert', type: 'human', tasksCompleted: 670, accuracyScore: 98.2, averageTime: 18.5, specializations: ['Cultural Context', 'Final Approval'], collaborationScore: 96 }
      ],
      qualityAggregations: [
        { id: 'extraction-agg', stepName: 'Text Extraction', aiAgentContribution: 90, humanAgentContribution: 10, qualityAgentEvaluation: 93, finalQualityScore: 92.4, aggregationMethod: 'AI-Dominant', confidenceLevel: 95 },
        { id: 'inpainting-agg', stepName: 'Image In-painting', aiAgentContribution: 85, humanAgentContribution: 15, qualityAgentEvaluation: 91, finalQualityScore: 89.7, aggregationMethod: 'AI-Assisted', confidenceLevel: 90 },
        { id: 'translation-agg', stepName: 'Translation & MQM', aiAgentContribution: 70, humanAgentContribution: 30, qualityAgentEvaluation: 95, finalQualityScore: 94.2, aggregationMethod: 'Human-AI Collaboration', confidenceLevel: 85 },
        { id: 'rendering-agg', stepName: 'Final Rendering', aiAgentContribution: 80, humanAgentContribution: 20, qualityAgentEvaluation: 93, finalQualityScore: 91.8, aggregationMethod: 'AI-Assisted', confidenceLevel: 88 }
      ]
    },
    {
      id: 'conversational-ai-quality',
      name: 'Conversational AI Quality Assurance',
      description: 'Continuous monitoring and quality assessment of chatbot interactions',
      useCase: 'Chatbot QA',
      category: 'Intelligence & Analysis',
      icon: MessageSquare,
      color: 'bg-gradient-to-r from-purple-600 to-purple-800',
      workflow: {
        steps: [
          {
            id: 'agent-audit',
            name: 'Knowledge Agent Audit',
            type: 'ai-assisted',
            duration: 20,
            automationLevel: 80,
            status: 'active',
            agents: {
              ai: ['Response Quality Analyzer'],
              human: ['Knowledge Agent Auditor']
            }
          },
          {
            id: 'aspect-review',
            name: 'Aspect Evaluation',
            type: 'human-led',
            duration: 35,
            automationLevel: 45,
            status: 'pending',
            agents: {
              ai: ['Aspect Classification AI'],
              human: ['Aspect Evaluation Specialist']
            }
          },
          {
            id: 'quality-validation',
            name: 'Quality Validation',
            type: 'human-led',
            duration: 25,
            automationLevel: 30,
            status: 'pending',
            agents: {
              ai: ['Knowledge Base Validator'],
              human: ['Quality Assurance Manager']
            }
          }
        ],
        totalDuration: 80,
        automationLevel: 55,
        throughput: 'Real-time'
      },
      businessMetrics: {
        accuracy: '90%',
        costSavings: '$8M annually',
        timeReduction: '60%',
        automationLevel: '55%'
      },
      qualityRubrics: [
        { id: 'response-quality', category: 'Response', metric: 'Response Quality', target: '90%', current: '89.5%', status: 'good' },
        { id: 'knowledge-accuracy', category: 'Knowledge', metric: 'Knowledge Accuracy', target: '95%', current: '94.2%', status: 'good' }
      ],
      aiAgents: ['Response Quality Analyzer', 'Aspect Classification AI', 'Knowledge Base Validator'],
      qualityAgents: ['Knowledge Agent Auditor', 'Aspect Evaluation Specialist', 'Quality Assurance Manager'],
      qualityPredictions: [
        { id: 'response-quality-pred', metric: 'Response Quality Score', currentValue: 89.5, predictedValue: 92.1, confidence: 87, trend: 'improving', factors: ['Knowledge Base Enhancement', 'Response Pattern Learning', 'Human Feedback Integration'] },
        { id: 'knowledge-accuracy-pred', metric: 'Knowledge Accuracy', currentValue: 94.2, predictedValue: 96.3, confidence: 84, trend: 'improving', factors: ['Database Updates', 'Fact Verification', 'Domain Expertise'] },
        { id: 'user-satisfaction-pred', metric: 'User Satisfaction', currentValue: 87.3, predictedValue: 90.5, confidence: 79, trend: 'improving', factors: ['Response Relevance', 'Interaction Quality', 'Problem Resolution'] }
      ],
      agentPerformance: [
        { id: 'response-analyzer', name: 'Response Quality Analyzer', type: 'ai', tasksCompleted: 45600, accuracyScore: 80.4, averageTime: 1.2, specializations: ['Response Analysis', 'Quality Scoring'], collaborationScore: 88 },
        { id: 'aspect-classifier', name: 'Aspect Classification AI', type: 'ai', tasksCompleted: 38920, accuracyScore: 85.7, averageTime: 0.8, specializations: ['Aspect Identification', 'Category Mapping'], collaborationScore: 85 },
        { id: 'knowledge-validator', name: 'Knowledge Base Validator', type: 'ai', tasksCompleted: 34780, accuracyScore: 91.2, averageTime: 2.1, specializations: ['Fact Checking', 'Knowledge Verification'], collaborationScore: 92 },
        { id: 'knowledge-auditor', name: 'Knowledge Agent Auditor', type: 'human', tasksCompleted: 2840, accuracyScore: 96.5, averageTime: 15.2, specializations: ['Response Evaluation', 'Quality Assessment'], collaborationScore: 94 },
        { id: 'aspect-specialist', name: 'Aspect Evaluation Specialist', type: 'human', tasksCompleted: 1920, accuracyScore: 97.8, averageTime: 12.8, specializations: ['Aspect Validation', 'Multi-language Review'], collaborationScore: 95 },
        { id: 'qa-manager', name: 'Quality Assurance Manager', type: 'human', tasksCompleted: 1240, accuracyScore: 98.1, averageTime: 22.5, specializations: ['Overall Quality', 'Performance Oversight'], collaborationScore: 97 }
      ],
      qualityAggregations: [
        { id: 'agent-audit-agg', stepName: 'Knowledge Agent Audit', aiAgentContribution: 75, humanAgentContribution: 25, qualityAgentEvaluation: 92, finalQualityScore: 90.8, aggregationMethod: 'AI-Assisted', confidenceLevel: 80 },
        { id: 'aspect-review-agg', stepName: 'Aspect Evaluation', aiAgentContribution: 40, humanAgentContribution: 60, qualityAgentEvaluation: 96, finalQualityScore: 94.2, aggregationMethod: 'Human-Led', confidenceLevel: 85 },
        { id: 'quality-validation-agg', stepName: 'Quality Validation', aiAgentContribution: 25, humanAgentContribution: 75, qualityAgentEvaluation: 98, finalQualityScore: 95.7, aggregationMethod: 'Human-Led', confidenceLevel: 90 }
      ]
    },
    {
      id: 'meeting-intelligence',
      name: 'Meeting Intelligence & Analysis',
      description: 'Real-time meeting transcription and intelligent analysis',
      useCase: 'Meeting Analytics',
      category: 'Intelligence & Analysis',
      icon: Mic,
      color: 'bg-gradient-to-r from-purple-500 to-purple-600',
      workflow: {
        steps: [
          {
            id: 'transcription',
            name: 'Real-time Transcription',
            type: 'automated',
            duration: 5,
            automationLevel: 95,
            status: 'active',
            agents: {
              ai: ['Speech-to-Text AI', 'Speaker Identification AI'],
              human: []
            }
          },
          {
            id: 'analysis',
            name: 'Content Analysis',
            type: 'ai-assisted',
            duration: 10,
            automationLevel: 85,
            status: 'pending',
            agents: {
              ai: ['Meeting Analytics AI', 'Sentiment Analysis AI'],
              human: ['Meeting Analyst']
            }
          },
          {
            id: 'insights',
            name: 'Insights Generation',
            type: 'ai-assisted',
            duration: 8,
            automationLevel: 80,
            status: 'pending',
            agents: {
              ai: ['Insights Generator AI'],
              human: ['Business Intelligence Specialist']
            }
          }
        ],
        totalDuration: 23,
        automationLevel: 87,
        throughput: 'Real-time'
      },
      businessMetrics: {
        accuracy: '94%',
        costSavings: '$5M annually',
        timeReduction: '85%',
        automationLevel: '87%'
      },
      qualityRubrics: [
        { id: 'transcript-accuracy', category: 'Transcription', metric: 'Transcript Accuracy', target: '94%', current: '93.8%', status: 'good' },
        { id: 'insight-relevance', category: 'Analysis', metric: 'Insight Relevance', target: '90%', current: '91.2%', status: 'excellent' }
      ],
      aiAgents: ['Speech-to-Text AI', 'Speaker Identification AI', 'Meeting Analytics AI', 'Sentiment Analysis AI', 'Insights Generator AI'],
      qualityAgents: ['Meeting Analyst', 'Business Intelligence Specialist'],
      qualityPredictions: [
        { id: 'transcript-accuracy-pred', metric: 'Transcript Accuracy', currentValue: 93.8, predictedValue: 95.4, confidence: 88, trend: 'improving', factors: ['Speech Recognition Enhancement', 'Speaker Identification', 'Noise Reduction'] },
        { id: 'insight-relevance-pred', metric: 'Insight Relevance', currentValue: 91.2, predictedValue: 93.8, confidence: 85, trend: 'improving', factors: ['Analytics Model Training', 'Context Understanding', 'Business Intelligence'] },
        { id: 'processing-speed-pred', metric: 'Real-time Processing', currentValue: 98.2, predictedValue: 99.1, confidence: 92, trend: 'improving', factors: ['Infrastructure Optimization', 'Algorithm Efficiency', 'Parallel Processing'] }
      ],
      agentPerformance: [
        { id: 'speech-to-text', name: 'Speech-to-Text AI', type: 'ai', tasksCompleted: 15600, accuracyScore: 95.2, averageTime: 0.1, specializations: ['Speech Recognition', 'Audio Processing'], collaborationScore: 94 },
        { id: 'speaker-id', name: 'Speaker Identification AI', type: 'ai', tasksCompleted: 14890, accuracyScore: 91.8, averageTime: 0.2, specializations: ['Voice Recognition', 'Speaker Separation'], collaborationScore: 90 },
        { id: 'meeting-analytics', name: 'Meeting Analytics AI', type: 'ai', tasksCompleted: 12340, accuracyScore: 85.6, averageTime: 2.8, specializations: ['Content Analysis', 'Topic Extraction'], collaborationScore: 88 },
        { id: 'sentiment-analysis', name: 'Sentiment Analysis AI', type: 'ai', tasksCompleted: 11920, accuracyScore: 82.4, averageTime: 1.5, specializations: ['Emotion Detection', 'Tone Analysis'], collaborationScore: 86 },
        { id: 'insights-generator', name: 'Insights Generator AI', type: 'ai', tasksCompleted: 10450, accuracyScore: 80.7, averageTime: 3.2, specializations: ['Pattern Recognition', 'Summary Generation'], collaborationScore: 85 },
        { id: 'meeting-analyst', name: 'Meeting Analyst', type: 'human', tasksCompleted: 1840, accuracyScore: 96.8, averageTime: 18.4, specializations: ['Meeting Context', 'Business Relevance'], collaborationScore: 95 },
        { id: 'bi-specialist', name: 'Business Intelligence Specialist', type: 'human', tasksCompleted: 1120, accuracyScore: 97.5, averageTime: 25.6, specializations: ['Strategic Insights', 'Business Analytics'], collaborationScore: 96 }
      ],
      qualityAggregations: [
        { id: 'transcription-agg', stepName: 'Real-time Transcription', aiAgentContribution: 95, humanAgentContribution: 5, qualityAgentEvaluation: 93, finalQualityScore: 93.8, aggregationMethod: 'AI-Dominant', confidenceLevel: 95 },
        { id: 'analysis-agg', stepName: 'Content Analysis', aiAgentContribution: 80, humanAgentContribution: 20, qualityAgentEvaluation: 88, finalQualityScore: 87.4, aggregationMethod: 'AI-Assisted', confidenceLevel: 85 },
        { id: 'insights-agg', stepName: 'Insights Generation', aiAgentContribution: 70, humanAgentContribution: 30, qualityAgentEvaluation: 95, finalQualityScore: 92.6, aggregationMethod: 'Human-AI Collaboration', confidenceLevel: 80 }
      ]
    }
  ];

  // Add default empty arrays for projects missing the new data structures
  const projectsWithDefaults = workflowProjects.map(project => ({
    ...project,
    qualityPredictions: project.qualityPredictions || [],
    agentPerformance: project.agentPerformance || [],
    qualityAggregations: project.qualityAggregations || [],
    errorPatterns: project.errorPatterns || [],
    qualityAgentMetrics: project.qualityAgentMetrics || []
  }));

  const currentProject = projectsWithDefaults.find(p => p.id === selectedProject) || projectsWithDefaults[0];

  const getStepStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'active': return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'pending': return 'bg-gray-100 text-gray-600 border-gray-200';
      default: return 'bg-gray-100 text-gray-600 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'automated': return <Bot className="w-4 h-4" />;
      case 'ai-assisted': return <Zap className="w-4 h-4" />;
      case 'human-led': return <Users className="w-4 h-4" />;
      default: return <Settings className="w-4 h-4" />;
    }
  };

  const getRubricStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-purple-600 bg-purple-50';
      case 'good': return 'text-purple-600 bg-purple-50';
      case 'needs-improvement': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="min-h-screen bg-white">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center gap-3 mb-4">
            <Workflow className="w-8 h-8" />
            <h1 className="text-3xl font-bold">Project Workflow Intelligence</h1>
          </div>
          <p className="text-purple-100 text-lg">
            Client-neutral workflow visualization and quality management across AI-human collaboration domains
          </p>
        </div>
      </div>

      {/* Project Selector */}
      <div className="bg-white border-b border-gray-200 p-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Select Workflow Project</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {projectsWithDefaults.map((project) => (
              <motion.button
                key={project.id}
                onClick={() => setSelectedProject(project.id)}
                className={`p-4 rounded-lg border-2 text-left transition-all ${
                  selectedProject === project.id
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 bg-white hover:border-purple-300 hover:bg-gray-50'
                }`}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${project.color} text-white`}>
                    <project.icon className="w-5 h-5" />
                  </div>
                  <div className="flex-1">
                    <h3 className="font-medium text-gray-900">{project.name}</h3>
                    <p className="text-sm text-gray-600 mt-1">{project.description}</p>
                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                        {project.category}
                      </span>
                      <span className="text-xs text-gray-500">{project.workflow.automationLevel}% automated</span>
                    </div>
                  </div>
                </div>
              </motion.button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Dashboard */}
      <div className="max-w-7xl mx-auto p-6">
        {/* Tabs */}
        <div className="flex space-x-1 bg-gray-100 p-1 rounded-lg mb-6">
          {[
            { id: 'overview', label: 'Workflow Overview', icon: Workflow },
            { id: 'quality', label: 'Quality Rubrics', icon: Target },
            { id: 'agents', label: 'Agent Matrix', icon: Users },
            { id: 'metrics', label: 'Performance Metrics', icon: BarChart3 },
            { id: 'predictions', label: 'Predictive Analytics', icon: Brain },
            { id: 'quality-intelligence', label: 'Quality Intelligence', icon: Zap },
            { id: 'error-intelligence', label: 'Error Intelligence', icon: AlertCircle }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-md font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              {tab.label}
            </button>
          ))}
        </div>

        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Project Header */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-start gap-4">
                  <div className={`p-3 rounded-lg ${currentProject.color} text-white`}>
                    <currentProject.icon className="w-8 h-8" />
                  </div>
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold text-gray-900">{currentProject.name}</h2>
                    <p className="text-gray-600 mt-1">{currentProject.description}</p>
                    <div className="flex items-center gap-6 mt-4">
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-purple-600" />
                        <span className="text-sm text-gray-600">{currentProject.workflow.totalDuration} min total</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <TrendingUp className="w-4 h-4 text-purple-600" />
                        <span className="text-sm text-gray-600">{currentProject.workflow.throughput}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <Zap className="w-4 h-4 text-purple-600" />
                        <span className="text-sm text-gray-600">{currentProject.workflow.automationLevel}% automated</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Detailed Workflow Steps - Horizontal Layout */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <Workflow className="w-6 h-6 text-purple-600" />
                    <h3 className="text-lg font-semibold text-gray-900">Workflow Process Visualization</h3>
                  </div>
                  <div className="text-sm text-gray-600">
                    {currentProject.workflow.steps.length} Steps • {currentProject.workflow.totalDuration} min total • {currentProject.workflow.automationLevel}% automated
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
                  {currentProject.workflow.steps.map((step, index) => (
                    <motion.div
                      key={step.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="relative"
                    >
                      {/* Connection Line to Next Step */}
                      {index < currentProject.workflow.steps.length - 1 && (
                        <div className="hidden xl:block absolute top-8 -right-3 w-6 h-0.5 bg-gradient-to-r from-purple-300 to-purple-200"></div>
                      )}

                      <div className={`bg-white border-2 rounded-lg p-4 hover:shadow-lg transition-all duration-200 ${
                        step.status === 'active' ? 'border-purple-400 shadow-md' :
                        step.status === 'completed' ? 'border-purple-400' : 'border-gray-200'
                      }`}>

                        {/* Step Header */}
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`p-2 rounded-lg ${
                            step.status === 'active' ? 'bg-purple-100' :
                            step.status === 'completed' ? 'bg-purple-100' : 'bg-gray-100'
                          }`}>
                            {getTypeIcon(step.type)}
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium text-gray-900 text-sm">Step {index + 1}</h4>
                              <span className={`text-xs px-2 py-1 rounded-full ${getStepStatusColor(step.status)}`}>
                                {step.status}
                              </span>
                            </div>
                            <p className="text-sm text-gray-600 font-medium">{step.name}</p>
                          </div>
                        </div>

                        {/* Step Metrics */}
                        <div className="grid grid-cols-2 gap-2 mb-4 p-2 bg-gray-50 rounded">
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-700">{step.duration}</div>
                            <div className="text-xs text-gray-600">minutes</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-700">{step.automationLevel}%</div>
                            <div className="text-xs text-gray-600">automated</div>
                          </div>
                        </div>

                        {/* AI Agents Section */}
                        {step.agents.ai.length > 0 && (
                          <div className="mb-3">
                            <h5 className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                              <Bot className="w-3 h-3" />
                              AI Agents
                            </h5>
                            <div className="space-y-1">
                              {step.agents.ai.map((agent) => (
                                <div key={agent} className="text-xs bg-purple-50 text-purple-800 px-2 py-1 rounded border border-purple-200 flex items-center gap-1">
                                  <div className="w-1.5 h-1.5 bg-purple-500 rounded-full"></div>
                                  {agent}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Human Specialists Section */}
                        {step.agents.human.length > 0 && (
                          <div className="mb-3">
                            <h5 className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-2 flex items-center gap-1">
                              <Users className="w-3 h-3" />
                              Human Specialists
                            </h5>
                            <div className="space-y-1">
                              {step.agents.human.map((agent) => (
                                <div key={agent} className="text-xs bg-gray-50 text-gray-800 px-2 py-1 rounded border border-gray-200 flex items-center gap-1">
                                  <div className="w-1.5 h-1.5 bg-gray-500 rounded-full"></div>
                                  {agent}
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Step Type Indicator */}
                        <div className="mt-3 pt-3 border-t border-gray-100">
                          <div className={`text-xs px-2 py-1 rounded text-center font-medium ${
                            step.type === 'automated' ? 'bg-purple-100 text-purple-800' :
                            step.type === 'ai-assisted' ? 'bg-purple-100 text-purple-800' :
                            'bg-purple-100 text-purple-400'
                          }`}>
                            {step.type === 'automated' ? '🤖 Fully Automated' :
                             step.type === 'ai-assisted' ? '🤝 AI-Human Collaboration' :
                             '👥 Human-Led Process'}
                          </div>
                        </div>

                        {/* Progress Indicator */}
                        <div className="mt-3">
                          <div className="w-full bg-gray-200 rounded-full h-1.5">
                            <div className={`h-1.5 rounded-full transition-all duration-500 ${
                              step.status === 'completed' ? 'w-full bg-purple-500' :
                              step.status === 'active' ? 'w-3/4 bg-purple-500' :
                              'w-0 bg-gray-400'
                            }`}></div>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>

                {/* Workflow Summary */}
                <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg border border-purple-200">
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                    <div>
                      <div className="text-lg font-bold text-purple-700">{currentProject.workflow.steps.length}</div>
                      <div className="text-sm text-purple-600">Total Steps</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-purple-700">{currentProject.workflow.totalDuration}m</div>
                      <div className="text-sm text-purple-600">Duration</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-purple-700">{currentProject.aiAgents.length}</div>
                      <div className="text-sm text-purple-600">AI Agents</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-purple-700">{currentProject.qualityAgents.length}</div>
                      <div className="text-sm text-purple-600">Quality Agents</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Business Metrics */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                {Object.entries(currentProject.businessMetrics).map(([key, value]) => (
                  <div key={key} className="bg-white rounded-lg border border-gray-200 p-4">
                    <h4 className="text-sm font-medium text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1')}</h4>
                    <p className="text-2xl font-bold text-purple-700 mt-1">{value}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {activeTab === 'quality' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Rubrics & Standards</h3>
                <div className="space-y-4">
                  {currentProject.qualityRubrics.map((rubric) => (
                    <div key={rubric.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-medium text-gray-900">{rubric.metric}</h4>
                          <p className="text-sm text-gray-600">{rubric.category}</p>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-500">Target: {rubric.target}</span>
                            <span className="text-sm font-medium text-gray-900">Current: {rubric.current}</span>
                          </div>
                          <span className={`inline-block text-xs px-2 py-1 rounded mt-1 ${getRubricStatusColor(rubric.status)}`}>
                            {rubric.status.replace('-', ' ')}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'agents' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <Bot className="w-5 h-5 text-purple-600" />
                    AI Agents Required
                  </h3>
                  <div className="space-y-2">
                    {currentProject.aiAgents.map((agent) => (
                      <div key={agent} className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                        <Bot className="w-4 h-4 text-purple-600" />
                        <span className="text-sm text-gray-900">{agent}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <UserCheck className="w-5 h-5 text-purple-600" />
                    Quality Agents Required
                  </h3>
                  <div className="space-y-2">
                    {currentProject.qualityAgents.map((agent) => (
                      <div key={agent} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <UserCheck className="w-4 h-4 text-gray-600" />
                        <span className="text-sm text-gray-900">{agent}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'metrics' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Metrics Overview</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Target className="w-8 h-8 text-purple-600" />
                    </div>
                    <h4 className="font-medium text-gray-900">Accuracy</h4>
                    <p className="text-2xl font-bold text-purple-700">{currentProject.businessMetrics.accuracy}</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <TrendingUp className="w-8 h-8 text-purple-600" />
                    </div>
                    <h4 className="font-medium text-gray-900">Cost Savings</h4>
                    <p className="text-2xl font-bold text-purple-700">{currentProject.businessMetrics.costSavings}</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Clock className="w-8 h-8 text-purple-600" />
                    </div>
                    <h4 className="font-medium text-gray-900">Time Reduction</h4>
                    <p className="text-2xl font-bold text-purple-700">{currentProject.businessMetrics.timeReduction}</p>
                  </div>
                  <div className="text-center">
                    <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
                      <Zap className="w-8 h-8 text-purple-400" />
                    </div>
                    <h4 className="font-medium text-gray-900">Automation</h4>
                    <p className="text-2xl font-bold text-purple-400">{currentProject.businessMetrics.automationLevel}</p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'predictions' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Quality Forecasting */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Brain className="w-6 h-6 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Quality Forecasting & Predictive Analytics</h3>
                </div>

                {currentProject.qualityPredictions ? (
                  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {currentProject.qualityPredictions.map((prediction) => (
                      <div key={prediction.id} className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-5 border border-purple-200">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-medium text-gray-900">{prediction.metric}</h4>
                          <span className={`text-xs px-2 py-1 rounded-full ${
                            prediction.trend === 'improving' ? 'bg-purple-100 text-purple-800' :
                            prediction.trend === 'stable' ? 'bg-purple-100 text-purple-800' :
                            'bg-purple-100 text-purple-800'
                          }`}>
                            {prediction.trend}
                          </span>
                        </div>

                        <div className="space-y-3">
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Current</span>
                            <span className="font-bold text-gray-900">{prediction.currentValue}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Predicted</span>
                            <span className="font-bold text-purple-700">{prediction.predictedValue}</span>
                          </div>
                          <div className="flex justify-between items-center">
                            <span className="text-sm text-gray-600">Confidence</span>
                            <span className="font-bold text-purple-700">{prediction.confidence}%</span>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-purple-200">
                          <h5 className="text-xs font-medium text-gray-600 mb-2">Key Improvement Factors</h5>
                          <div className="space-y-1">
                            {prediction.factors.slice(0, 3).map((factor, idx) => (
                              <div key={idx} className="text-xs text-gray-700 flex items-center gap-2">
                                <div className="w-1 h-1 bg-purple-500 rounded-full"></div>
                                {factor}
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Predictive analytics data not available for this project.
                  </div>
                )}
              </div>

              {/* MoE Backend Integration Preview */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Cog className="w-6 h-6 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Backend MoE Integration Preview</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-5 border border-purple-200">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <Users className="w-4 h-4 text-purple-600" />
                      Expert Router
                    </h4>
                    <div className="text-sm text-gray-700 space-y-2">
                      <div>• Confidence-based routing</div>
                      <div>• Domain expertise matching</div>
                      <div>• Workload balancing</div>
                      <div>• Real-time agent selection</div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-5 border border-purple-200">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4 text-purple-600" />
                      Quality Aggregator
                    </h4>
                    <div className="text-sm text-gray-700 space-y-2">
                      <div>• Multi-agent output fusion</div>
                      <div>• Weighted scoring system</div>
                      <div>• Conflict resolution</div>
                      <div>• Final quality assessment</div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-5 border border-purple-200">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-purple-400" />
                      Quality Assessment
                    </h4>
                    <div className="text-sm text-gray-700 space-y-2">
                      <div>• Continuous evaluation</div>
                      <div>• Performance optimization</div>
                      <div>• Feedback loops</div>
                      <div>• Model improvement</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'quality-intelligence' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Agent Performance Comparison */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Zap className="w-6 h-6 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Agent Performance & Collaboration Analysis</h3>
                </div>

                {currentProject.agentPerformance ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {currentProject.agentPerformance.map((agent) => (
                        <div key={agent.id} className={`rounded-lg p-5 border-2 ${
                          agent.type === 'ai' ? 'bg-purple-50 border-purple-200' : 'bg-gray-50 border-gray-200'
                        }`}>
                          <div className="flex items-center gap-3 mb-4">
                            {agent.type === 'ai' ? (
                              <Bot className="w-5 h-5 text-purple-600" />
                            ) : (
                              <UserCheck className="w-5 h-5 text-gray-600" />
                            )}
                            <div>
                              <h4 className="font-medium text-gray-900">{agent.name}</h4>
                              <span className={`text-xs px-2 py-1 rounded ${
                                agent.type === 'ai' ? 'bg-purple-100 text-purple-800' : 'bg-gray-100 text-gray-800'
                              }`}>
                                {agent.type === 'ai' ? 'AI Agent' : 'Human Specialist'}
                              </span>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-4 mb-4">
                            <div className="text-center">
                              <div className="text-lg font-bold text-purple-700">{agent.accuracyScore}%</div>
                              <div className="text-xs text-gray-600">Accuracy</div>
                            </div>
                            <div className="text-center">
                              <div className="text-lg font-bold text-purple-700">{agent.collaborationScore}%</div>
                              <div className="text-xs text-gray-600">Collaboration</div>
                            </div>
                          </div>

                          <div className="text-sm text-gray-700 space-y-1">
                            <div>Tasks: {agent.tasksCompleted.toLocaleString()}</div>
                            <div>Avg Time: {agent.averageTime} min</div>
                          </div>

                          <div className="mt-3 pt-3 border-t border-gray-200">
                            <div className="text-xs font-medium text-gray-600 mb-2">Specializations</div>
                            <div className="flex flex-wrap gap-1">
                              {agent.specializations.map((spec) => (
                                <span key={spec} className="text-xs bg-white px-2 py-1 rounded border">
                                  {spec}
                                </span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Agent performance data not available for this project.
                  </div>
                )}
              </div>

              {/* Quality Aggregation Analysis */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Settings className="w-6 h-6 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">MoE Quality Aggregation Analysis</h3>
                </div>

                {currentProject.qualityAggregations ? (
                  <div className="space-y-4">
                    {currentProject.qualityAggregations.map((agg) => (
                      <div key={agg.id} className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-lg p-5 border border-purple-200">
                        <div className="flex items-center justify-between mb-4">
                          <h4 className="font-medium text-gray-900">{agg.stepName}</h4>
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">Final Score:</span>
                            <span className="text-lg font-bold text-purple-700">{agg.finalQualityScore}%</span>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-600">{agg.aiAgentContribution}%</div>
                            <div className="text-xs text-gray-600">AI Contribution</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-400">{agg.humanAgentContribution}%</div>
                            <div className="text-xs text-gray-600">Human Contribution</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-600">{agg.qualityAgentEvaluation}%</div>
                            <div className="text-xs text-gray-600">Quality Evaluation</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-600">{agg.confidenceLevel}%</div>
                            <div className="text-xs text-gray-600">Confidence</div>
                          </div>
                        </div>

                        <div className="flex items-center justify-between">
                          <span className="text-sm text-gray-600">Aggregation Method:</span>
                          <span className="text-sm font-medium text-purple-700">{agg.aggregationMethod}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Quality aggregation data not available for this project.
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {activeTab === 'error-intelligence' && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-6"
            >
              {/* Error Pattern Analysis */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <AlertCircle className="w-6 h-6 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Error Pattern Intelligence & Detection</h3>
                </div>

                {currentProject.errorPatterns && currentProject.errorPatterns.length > 0 ? (
                  <div className="space-y-4">
                    {currentProject.errorPatterns.map((error) => (
                      <div key={error.id} className={`rounded-lg p-5 border-2 ${
                        error.severity === 'critical' ? 'bg-purple-50 border-purple-200' :
                        error.severity === 'high' ? 'bg-purple-50 border-purple-200' :
                        error.severity === 'medium' ? 'bg-purple-50 border-purple-200' :
                        'bg-purple-50 border-purple-200'
                      }`}>
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <h4 className="font-medium text-gray-900">{error.type}</h4>
                            <span className={`text-xs px-2 py-1 rounded-full ${
                              error.severity === 'critical' ? 'bg-purple-100 text-purple-800' :
                              error.severity === 'high' ? 'bg-purple-100 text-purple-400' :
                              error.severity === 'medium' ? 'bg-purple-100 text-purple-400' :
                              'bg-purple-100 text-purple-800'
                            }`}>
                              {error.severity}
                            </span>
                            <span className={`text-xs px-2 py-1 rounded ${
                              error.trend === 'decreasing' ? 'bg-purple-100 text-purple-800' :
                              error.trend === 'stable' ? 'bg-gray-100 text-gray-800' :
                              'bg-purple-100 text-purple-800'
                            }`}>
                              {error.trend}
                            </span>
                          </div>
                          <div className="text-right">
                            <div className="text-sm text-gray-600">Frequency: {error.frequency}</div>
                            <div className="text-sm font-medium text-purple-700">Detection: {error.detectionRate}%</div>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                          <div>
                            <h5 className="text-sm font-medium text-gray-700 mb-2">Common Causes</h5>
                            <div className="space-y-1">
                              {error.commonCauses.map((cause, idx) => (
                                <div key={idx} className="text-sm text-gray-600 flex items-center gap-2">
                                  <div className="w-1 h-1 bg-purple-500 rounded-full"></div>
                                  {cause}
                                </div>
                              ))}
                            </div>
                          </div>
                          <div>
                            <h5 className="text-sm font-medium text-gray-700 mb-2">Prevention Strategies</h5>
                            <div className="space-y-1">
                              {error.preventionStrategies.map((strategy, idx) => (
                                <div key={idx} className="text-sm text-gray-600 flex items-center gap-2">
                                  <div className="w-1 h-1 bg-purple-500 rounded-full"></div>
                                  {strategy}
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        <div className="mt-4 pt-4 border-t border-gray-200 flex items-center justify-between">
                          <div className="flex items-center gap-4">
                            <span className="text-sm text-gray-600">Impact Score: <span className="font-medium">{error.impactScore}/100</span></span>
                            <span className={`text-sm px-2 py-1 rounded ${
                              error.autoResolvable ? 'bg-purple-100 text-purple-800' : 'bg-purple-100 text-purple-400'
                            }`}>
                              {error.autoResolvable ? '🤖 Auto-Resolvable' : '👥 Requires Human Review'}
                            </span>
                          </div>
                          <div className="text-sm text-gray-600">Category: {error.category}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Error pattern data not available for this project.
                  </div>
                )}
              </div>

              {/* Quality Agent Performance */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <Shield className="w-6 h-6 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Quality Agent Performance & Error Detection</h3>
                </div>

                {currentProject.qualityAgentMetrics && currentProject.qualityAgentMetrics.length > 0 ? (
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {currentProject.qualityAgentMetrics.map((agent) => (
                      <div key={agent.agentId} className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-5 border border-purple-200">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="p-2 bg-purple-600 rounded-lg">
                            <Shield className="w-4 h-4 text-white" />
                          </div>
                          <div>
                            <h4 className="font-medium text-gray-900">{agent.agentName}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className={`text-xs px-2 py-1 rounded ${
                                agent.recentPerformance.trend === 'improving' ? 'bg-purple-100 text-purple-800' :
                                agent.recentPerformance.trend === 'stable' ? 'bg-purple-100 text-purple-800' :
                                'bg-purple-100 text-purple-800'
                              }`}>
                                {agent.recentPerformance.trend}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4 mb-4">
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-700">{agent.errorDetectionRate}%</div>
                            <div className="text-xs text-gray-600">Detection Rate</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-bold text-purple-700">{agent.falsePositiveRate}%</div>
                            <div className="text-xs text-gray-600">False Positives</div>
                          </div>
                        </div>

                        <div className="space-y-2 mb-4">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Processing Time:</span>
                            <span className="font-medium">{agent.processingTime}s</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Collaboration Efficiency:</span>
                            <span className="font-medium">{agent.collaborationEfficiency}%</span>
                          </div>
                        </div>

                        <div className="mb-4">
                          <div className="text-xs font-medium text-gray-600 mb-2">Recent Performance</div>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            <div>7 Days: <span className="font-medium">{agent.recentPerformance.last7Days}%</span></div>
                            <div>30 Days: <span className="font-medium">{agent.recentPerformance.last30Days}%</span></div>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-purple-200">
                          <div className="text-xs font-medium text-gray-600 mb-2">Specializations</div>
                          <div className="flex flex-wrap gap-1">
                            {agent.specializations.map((spec) => (
                              <span key={spec} className="text-xs bg-white px-2 py-1 rounded border">
                                {spec}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-gray-500">
                    Quality agent metrics not available for this project.
                  </div>
                )}
              </div>

              {/* Cross-Project Error Insights */}
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <div className="flex items-center gap-3 mb-6">
                  <TrendingUp className="w-6 h-6 text-purple-600" />
                  <h3 className="text-lg font-semibold text-gray-900">Cross-Project Error Intelligence</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="bg-gradient-to-br from-red-50 to-red-100 rounded-lg p-4 border border-purple-200">
                    <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-purple-600" />
                      Today's Errors
                    </h4>
                    <div className="text-sm text-gray-700 space-y-1">
                      <div>Spelling: <span className="font-medium">234</span></div>
                      <div>Categories: <span className="font-medium">67</span></div>
                      <div>Format: <span className="font-medium">89</span></div>
                      <div>Inappropriate: <span className="font-medium">12</span></div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-blue-100 rounded-lg p-4 border border-purple-200">
                    <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                      <Users className="w-4 h-4 text-purple-600" />
                      Human Workload
                    </h4>
                    <div className="text-sm text-gray-700 space-y-1">
                      <div>Reviewers: <span className="font-medium">3 active</span></div>
                      <div>Avg Cases: <span className="font-medium">15/reviewer</span></div>
                      <div>Queue: <span className="font-medium">47 pending</span></div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-4 border border-purple-200">
                    <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                      <Bot className="w-4 h-4 text-purple-600" />
                      Agent Performance
                    </h4>
                    <div className="text-sm text-gray-700 space-y-1">
                      <div>Accuracy: <span className="font-medium">89%</span></div>
                      <div>Confidence: <span className="font-medium">92%</span></div>
                      <div>Uptime: <span className="font-medium">99.8%</span></div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4 border border-purple-200">
                    <h4 className="font-medium text-gray-900 mb-2 flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-purple-600" />
                      Pipeline Stats
                    </h4>
                    <div className="text-sm text-gray-700 space-y-1">
                      <div>Auto: <span className="font-medium">450/1000</span></div>
                      <div>AI Review: <span className="font-medium">340/1000</span></div>
                      <div>Human: <span className="font-medium">210/1000</span></div>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="bg-gradient-to-br from-orange-50 to-orange-100 rounded-lg p-5 border border-purple-200">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-purple-400" />
                      Critical Error Types
                    </h4>
                    <div className="text-sm text-gray-700 space-y-2">
                      <div>• Cultural References (70% human-only)</div>
                      <div>• Age Appropriateness (80% human-only)</div>
                      <div>• Rewrite Quality Issues (65% AI-assisted)</div>
                      <div>• Semantic Preservation (15% human-only)</div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 rounded-lg p-5 border border-purple-200">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-purple-400" />
                      Auto-Resolvable
                    </h4>
                    <div className="text-sm text-gray-700 space-y-2">
                      <div>• Spelling Errors (95% auto-detectable)</div>
                      <div>• Missing Fields (100% auto-detectable)</div>
                      <div>• Format Issues (92% auto-detectable)</div>
                      <div>• Data Validation (96% detection rate)</div>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg p-5 border border-purple-200">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <Target className="w-4 h-4 text-purple-600" />
                      Quality KPIs
                    </h4>
                    <div className="text-sm text-gray-700 space-y-2">
                      <div>• First Time Right: 84% (target 90%)</div>
                      <div>• Quality Cost Ratio: 15% (target 12%)</div>
                      <div>• Client Defect Rate: 4% (target 2%)</div>
                      <div>• Detection Rate: 89% avg</div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ConsolidatedProjectWorkflowDashboard;
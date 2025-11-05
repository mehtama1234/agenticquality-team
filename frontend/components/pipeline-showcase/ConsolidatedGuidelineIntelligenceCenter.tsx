import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';

import { Button } from '../ui/buttons/Button';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  BarChart3,
  BookOpen,
  Brain,
  Building2,
  CheckCircle,
  ChevronRight,
  Clock,
  Cpu,
  Database,
  ExternalLink,
  Eye,
  EyeOff,
  FileText,
  GitBranch,
  Info,
  Layers,
  Layout,
  Link,
  Loader2,
  MapPin,
  Network,
  Settings,
  Shield,
  Target,
  TrendingUp,
  Upload,
  Users,
  Workflow,
  Zap,
} from 'lucide-react';

// Import existing powerful components
import { QualityWorkflowExecutionWrapper } from '../quality/pipeline-components/QualityWorkflowExecutionWrapper';
import { EnhancedTraceabilityInterface } from '../pipeline/EnhancedTraceabilityInterface';
import { QualitySystemBuilder } from '../quality/QualitySystemBuilder';

// Import AI agents display
import { AIAgentsDisplay } from './displays/AIAgentsDisplay';
import { AIAgentsDisplayEnhanced } from './displays/AIAgentsDisplayEnhanced';


// Medical annotation workflow data
const medicalWorkflowData = {
  domain: "Medical Imaging Annotation",
  clientName: "RadiologyCenter Pro",
  guidelines: "Medical Imaging Annotation Guidelines v2.1",
  workflow: {
    name: "Medical Imaging Annotation Workflow",
    totalDuration: "90 minutes",
    expectedThroughput: "40 cases/day",
    stages: [
      {
        id: "data-upload",
        name: "DICOM Data Upload & Validation",
        description: "Upload and validate medical imaging data in DICOM format",
        estimatedDuration: "15 minutes",
        humanAgents: [
          { roleName: "Data Manager", skillLevel: "Expert", timeAllocation: "30%" }
        ],
        aiAgents: [
          { agentName: "DICOM Format Validator", accuracy: 98.5, automationLevel: 95 }
        ],
        qualityGates: [
          { name: "DICOM Compliance", threshold: 100 },
          { name: "Image Quality Check", threshold: 95 }
        ]
      },
      {
        id: "annotation",
        name: "Medical Image Annotation",
        description: "Professional annotation of medical images by qualified radiologists",
        estimatedDuration: "45 minutes",
        humanAgents: [
          { roleName: "Senior Radiologist", skillLevel: "Expert", timeAllocation: "80%" },
          { roleName: "Annotation Specialist", skillLevel: "Advanced", timeAllocation: "60%" }
        ],
        aiAgents: [
          { agentName: "Pre-annotation AI", accuracy: 92.3, automationLevel: 75 },
          { agentName: "Anomaly Detection AI", accuracy: 89.7, automationLevel: 85 }
        ],
        qualityGates: [
          { name: "Annotation Accuracy", threshold: 95 },
          { name: "Completeness Check", threshold: 98 }
        ]
      },
      {
        id: "quality-review",
        name: "Quality Review & Validation",
        description: "Comprehensive quality review of annotations for medical accuracy",
        estimatedDuration: "20 minutes",
        humanAgents: [
          { roleName: "Quality Reviewer", skillLevel: "Expert", timeAllocation: "50%" }
        ],
        aiAgents: [
          { agentName: "Quality Assessment AI", accuracy: 96.8, automationLevel: 90 }
        ],
        qualityGates: [
          { name: "Medical Accuracy", threshold: 98 },
          { name: "Consistency Check", threshold: 95 }
        ]
      },
      {
        id: "final-approval",
        name: "Final Approval & Export",
        description: "Final medical review and export of completed annotations",
        estimatedDuration: "10 minutes",
        humanAgents: [
          { roleName: "Chief Radiologist", skillLevel: "Expert", timeAllocation: "25%" }
        ],
        aiAgents: [
          { agentName: "Export Validator", accuracy: 99.2, automationLevel: 95 }
        ],
        qualityGates: [
          { name: "Final Review", threshold: 99 },
          { name: "Export Compliance", threshold: 100 }
        ]
      }
    ]
  }
};
import AmazonInterfaceDesign from './stages/AmazonInterfaceDesign';
// Import Amazon-specific components
import AmazonTeamComposition from './stages/AmazonTeamComposition';
// import AmazonAIAgentsDisplay from './displays/AmazonAIAgentsDisplay';
import AmazonWorkflowExecution from './stages/AmazonWorkflowExecution';
import BusinessIntelligenceShowcaseMinimal from './stages/BusinessIntelligenceShowcase-Minimal';
import SkillsExtractionShowcaseEnhanced from './stages/SkillsExtractionShowcase-Enhanced';
// Import team skills component
import SkillsExtractionShowcaseVisual from './stages/SkillsExtractionShowcase-Visual';
import UIGenerationShowcaseCLARITY from './stages/UIGenerationShowcase-CLARITY';

// Enhanced interfaces with backend features
interface SourceTraceability {
  extractedElement: string;
  sourceDocument: string;
  pageNumber: number;
  paragraph: string;
  confidence: number;
  extractionMethod: string;
  validationStatus: 'validated' | 'needs_review' | 'rejected';
  reviewerNotes?: string;
}

interface QualityRequirement {
  id: string;
  title: string;
  description: string;
  category: 'accuracy' | 'completeness' | 'consistency' | 'compliance';
  priority: 'critical' | 'high' | 'medium' | 'low';
  confidence: number;
  sourceTraces: SourceTraceability[];
  automationLevel: number;
  estimatedImpact: string;
  implementationNotes: string[];
}

interface DomainIntelligence {
  domain: string;
  confidence: number;
  keyTerminology: { term: string; definition: string; frequency: number }[];
  businessRules: { rule: string; source: string; impact: string }[];
  complianceFrameworks: string[];
  industryPatterns: string[];
  riskFactors: string[];
}

interface DocumentProcessingStage {
  id: string;
  name: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  progress: number;
  timeElapsed: string;
  agentsActive: string[];
  currentTask: string;
  confidence: number;
  outputPreview?: string;
}


// Pipeline stages configuration - simplified for now
const PIPELINE_STAGES = [];

// Advanced PDF Traceability component is now imported from EnhancedTraceabilityInterface

const KnowledgeGraphExplorer: React.FC<{ guidelineId: string }> = ({ guidelineId }) => (
  <div className="p-8 text-center bg-gray-50 rounded-lg">
    <Network className="w-16 h-16 mx-auto mb-4 text-gray-400" />
    <h3 className="text-lg font-semibold text-gray-700 mb-2">Knowledge Graph Explorer</h3>
    <p className="text-gray-500">
      Knowledge graph visualization temporarily disabled.
      <br />
      Guideline ID: {guidelineId}
    </p>
  </div>
);

// Enhanced Quality Framework component with backend integration
const QualityFrameworkConsolidatedEnhanced: React.FC = () => {
  const [expandedRubric, setExpandedRubric] = useState<string | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRequirement, setSelectedRequirement] = useState<QualityRequirement | null>(null);
  const [showTraceability, setShowTraceability] = useState(false);
  const [thresholds, setThresholds] = useState({
    accuracy: 95,
    completeness: 90,
    timeliness: 85,
    consistency: 92,
  });

  // Real Amazon marketplace quality requirements from backend analysis
  const qualityRequirements: QualityRequirement[] = [
    {
      id: 'req-001',
      title: 'Product Title Accuracy',
      description:
        'Product titles must accurately describe the item without misleading information or keyword stuffing',
      category: 'accuracy',
      priority: 'critical',
      confidence: 0.96,
      automationLevel: 85,
      estimatedImpact: '~$2.3M annual savings through automated validation',
      implementationNotes: [
        'AI model can detect 94% of misleading titles',
        'Requires human review for brand trademark issues',
        'Integration with existing catalog validation pipeline',
      ],
      sourceTraces: [
        {
          extractedElement: 'Product titles must accurately describe the item',
          sourceDocument: 'Amazon Marketplace Guidelines v3.2',
          pageNumber: 47,
          paragraph: 'Section 4.2.1 - Product Information Standards',
          confidence: 0.98,
          extractionMethod: 'Rule-based extraction + semantic validation',
          validationStatus: 'validated',
          reviewerNotes: 'Clear directive with measurable criteria',
        },
        {
          extractedElement: 'No misleading information or keyword stuffing allowed',
          sourceDocument: 'Amazon Marketplace Guidelines v3.2',
          pageNumber: 48,
          paragraph: 'Section 4.2.2 - Title Quality Standards',
          confidence: 0.94,
          extractionMethod: 'Pattern matching + policy extraction',
          validationStatus: 'validated',
        },
      ],
    },
    {
      id: 'req-002',
      title: 'Category Classification Consistency',
      description:
        'Products must be placed in the most specific appropriate category based on primary function',
      category: 'consistency',
      priority: 'high',
      confidence: 0.92,
      automationLevel: 78,
      estimatedImpact: '340% throughput increase (3.2K → 14K products/day)',
      implementationNotes: [
        'ML model achieves 96.8% accuracy on test dataset',
        'Handles 12,000+ category hierarchy',
        'Escalates ambiguous cases to human reviewers',
      ],
      sourceTraces: [
        {
          extractedElement: 'Products must be placed in the most specific appropriate category',
          sourceDocument: 'Amazon Marketplace Guidelines v3.2',
          pageNumber: 23,
          paragraph: 'Section 2.1.3 - Category Selection Criteria',
          confidence: 0.94,
          extractionMethod: 'Hierarchical pattern matching',
          validationStatus: 'validated',
        },
      ],
    },
    {
      id: 'req-003',
      title: 'Image Quality Standards',
      description:
        'Primary product images must be high resolution (1000x1000 min), white background, no text overlays',
      category: 'compliance',
      priority: 'high',
      confidence: 0.89,
      automationLevel: 95,
      estimatedImpact: '92% time reduction in image review process',
      implementationNotes: [
        'Computer vision model validates technical requirements',
        'Automated background color detection',
        'Text overlay detection with 98% accuracy',
      ],
      sourceTraces: [
        {
          extractedElement: 'Primary product images must be high resolution (1000x1000 minimum)',
          sourceDocument: 'Amazon Marketplace Guidelines v3.2',
          pageNumber: 156,
          paragraph: 'Section 8.4.1 - Image Technical Requirements',
          confidence: 0.99,
          extractionMethod: 'Technical specification extraction',
          validationStatus: 'validated',
        },
      ],
    },
  ];

  // Category-based requirements data
  const requirementCategories = [
    { id: 'quality', name: 'Quality Requirements', count: 12, icon: Shield, color: 'purple' },
    { id: 'performance', name: 'Performance', count: 8, icon: Zap, color: 'purple' },
    { id: 'compliance', name: 'Compliance', count: 15, icon: CheckCircle, color: 'purple' },
    { id: 'functional', name: 'Functional', count: 23, icon: Database, color: 'purple' },
    { id: 'security', name: 'Security', count: 7, icon: Shield, color: 'purple' },
  ];

  // Workflow stages with quality gates
  const workflowStages = [
    { id: 'input', name: 'Data Input', hasGate: false },
    { id: 'ai-process', name: 'AI Processing', hasGate: true, threshold: thresholds.accuracy },
    {
      id: 'quality-check',
      name: 'Quality Gate',
      hasGate: true,
      threshold: thresholds.completeness,
    },
    { id: 'human-review', name: 'Human Review', hasGate: false },
    {
      id: 'final-validation',
      name: 'Final Validation',
      hasGate: true,
      threshold: thresholds.consistency,
    },
    { id: 'output', name: 'Approved Output', hasGate: false },
  ];

  const qualityRubrics = [
    {
      id: 'accuracy',
      name: 'Accuracy Rubric',
      description: 'Measures correctness of annotations',
      type: 'threshold',
      criteria: [
        { metric: 'Overall Accuracy', threshold: '95%', current: '96.2%', status: 'pass' },
        { metric: 'Critical Fields', threshold: '99%', current: '99.1%', status: 'pass' },
        { metric: 'Edge Cases', threshold: '90%', current: '88%', status: 'fail' },
      ],
      scoring: 'Weighted average with critical fields at 2x weight',
      source: 'Page 12 - Quality Requirements Section',
    },
    {
      id: 'completeness',
      name: 'Completeness Rubric',
      description: 'Ensures all required fields are annotated',
      type: 'binary',
      criteria: [
        { metric: 'Required Fields', threshold: '100%', current: '100%', status: 'pass' },
        { metric: 'Optional Fields', threshold: '80%', current: '85%', status: 'pass' },
      ],
      scoring: 'All required fields must be present',
      source: 'Page 15 - Annotation Guidelines',
    },
    {
      id: 'compliance',
      name: 'Compliance Rubric',
      description: 'Validates regulatory requirements',
      type: 'multi-criteria',
      criteria: [
        { metric: 'HIPAA Compliance', threshold: 'Pass', current: 'Pass', status: 'pass' },
        { metric: 'Data Privacy', threshold: 'Pass', current: 'Pass', status: 'pass' },
        { metric: 'Audit Trail', threshold: '100%', current: '100%', status: 'pass' },
      ],
      scoring: 'All compliance checks must pass',
      source: 'Page 8 - Regulatory Requirements',
    },
  ];

  const filteredCategories =
    selectedCategory === 'all'
      ? requirementCategories
      : requirementCategories.filter((cat) => cat.id === selectedCategory);

  const totalRequirements = requirementCategories.reduce((sum, cat) => sum + cat.count, 0);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical':
        return 'text-purple-800 bg-purple-200';
      case 'high':
        return 'text-purple-700 bg-purple-100';
      case 'medium':
        return 'text-purple-600 bg-purple-50';
      case 'low':
        return 'text-purple-500 bg-purple-25';
      default:
        return 'text-gray-700 bg-gray-100';
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Unified Quality Dashboard */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mb-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Unified Quality Framework</h3>
        <div className="grid grid-cols-5 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{totalRequirements}</div>
            <div className="text-sm text-gray-600">Total Requirements</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">3</div>
            <div className="text-sm text-gray-600">Quality Rubrics</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">6</div>
            <div className="text-sm text-gray-600">Quality Gates</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">13</div>
            <div className="text-sm text-gray-600">Passing</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-gray-600">2</div>
            <div className="text-sm text-gray-600">Need Review</div>
          </div>
        </div>
      </div>

      {/* Enhanced: Backend Extracted Quality Requirements */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-lg font-semibold text-purple-900">Backend Extracted Requirements</h4>
          <Button
            onClick={() => setShowTraceability(!showTraceability)}
            variant="secondary"
            size="sm"
            leftIcon={<Link className="w-4 h-4" />}
            className="bg-purple-100 text-purple-700 hover:bg-purple-200"
          >
            {showTraceability ? 'Hide' : 'Show'} Source Traceability
          </Button>
        </div>

        <div className="space-y-4">
          {qualityRequirements.map((req) => (
            <div key={req.id} className="bg-white border border-purple-200 rounded-lg p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center space-x-2 mb-1">
                    <h5 className="font-medium text-gray-900">{req.title}</h5>
                    <span
                      className={`px-2 py-1 text-xs font-medium rounded-full ${getPriorityColor(req.priority)}`}
                    >
                      {req.priority}
                    </span>
                  </div>
                  <p className="text-gray-600 text-sm mb-2">{req.description}</p>
                  <div className="flex items-center space-x-4 text-sm text-gray-500">
                    <span>Confidence: {Math.round(req.confidence * 100)}%</span>
                    <span>Automation: {req.automationLevel}%</span>
                    <span>{req.sourceTraces.length} source citations</span>
                  </div>
                </div>
                <Button
                  onClick={() =>
                    setSelectedRequirement(selectedRequirement?.id === req.id ? null : req)
                  }
                  variant="outline"
                  size="sm"
                  className="ml-4"
                >
                  {selectedRequirement?.id === req.id ? 'Hide Details' : 'View Details'}
                </Button>
              </div>

              <div className="bg-purple-50 border border-purple-200 rounded p-3">
                <div className="text-sm font-medium text-purple-800 mb-1">Business Impact</div>
                <div className="text-sm text-purple-700">{req.estimatedImpact}</div>
              </div>

              {/* Enhanced: Source Traceability Panel */}
              {showTraceability && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="mt-4 border-t border-gray-200 pt-4"
                >
                  <h6 className="font-medium text-gray-900 mb-3">Source Traceability</h6>
                  <div className="space-y-3">
                    {req.sourceTraces.map((trace, index) => (
                      <div key={index} className="bg-gray-50 border border-gray-200 rounded p-3">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1">
                            <div className="text-sm font-medium text-gray-900 mb-1">
                              {trace.extractedElement}
                            </div>
                            <div className="text-sm text-gray-600 mb-1">
                              {trace.sourceDocument} • Page {trace.pageNumber} • {trace.paragraph}
                            </div>
                            <div className="text-xs text-gray-500">
                              Method: {trace.extractionMethod} • Confidence:{' '}
                              {Math.round(trace.confidence * 100)}%
                            </div>
                          </div>
                          <div className="ml-3 flex items-center space-x-2">
                            <span
                              className={`px-2 py-1 text-xs rounded-full ${
                                trace.validationStatus === 'validated'
                                  ? 'bg-purple-100 text-purple-700'
                                  : trace.validationStatus === 'needs_review'
                                    ? 'bg-purple-50 text-purple-600'
                                    : 'bg-purple-200 text-purple-800'
                              }`}
                            >
                              {trace.validationStatus.replace('_', ' ')}
                            </span>
                            <ExternalLink className="w-4 h-4 text-gray-400" />
                          </div>
                        </div>
                        {trace.reviewerNotes && (
                          <div className="text-xs text-gray-600 bg-white rounded p-2 border">
                            <span className="font-medium">Review Notes: </span>
                            {trace.reviewerNotes}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Category-Based Requirements Display */}
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-700">Requirements by Category</h4>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
          {requirementCategories.map((category) => {
            const Icon = category.icon;
            const isSelected = selectedCategory === category.id;
            return (
              <motion.button
                key={category.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedCategory(isSelected ? 'all' : category.id)}
                className={`p-4 rounded-lg border-2 transition-all ${
                  isSelected
                    ? 'border-purple-500 bg-purple-50 shadow-md'
                    : 'border-gray-200 bg-white hover:border-purple-300'
                }`}
              >
                <Icon
                  className={`w-6 h-6 mb-2 ${isSelected ? 'text-purple-600' : 'text-gray-500'}`}
                />
                <div className="text-2xl font-bold text-gray-900">{category.count}</div>
                <div className="text-xs text-gray-600">{category.name}</div>
                <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className="bg-purple-500 h-1.5 rounded-full transition-all"
                    style={{ width: `${(category.count / totalRequirements) * 100}%` }}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Visual Workflow with Quality Gates */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-sm font-medium text-gray-700 mb-4">Quality Gate Workflow</h4>
        <div className="overflow-x-auto pb-4">
          <div className="flex items-center gap-2 min-w-max">
            {workflowStages.map((stage, index) => (
              <React.Fragment key={stage.id}>
                <div className="relative">
                  <div
                    className={`
                    px-4 py-3 rounded-lg border-2 min-w-[140px] text-center
                    ${stage.hasGate ? 'border-purple-400 bg-purple-50' : 'border-gray-300 bg-white'}
                  `}
                  >
                    <div className="font-medium text-sm text-gray-900">{stage.name}</div>
                    {stage.hasGate && stage.threshold && (
                      <div className="text-xs text-purple-600 mt-1">
                        Threshold: {stage.threshold}%
                      </div>
                    )}
                  </div>
                  {stage.hasGate && (
                    <div className="absolute -top-2 -right-2 w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                      <Shield className="w-3 h-3 text-white" />
                    </div>
                  )}
                </div>
                {index < workflowStages.length - 1 && (
                  <ArrowRight className="w-5 h-5 text-gray-400" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Quality Thresholds */}
      <div className="bg-white rounded-lg border border-gray-200 p-6">
        <h4 className="text-sm font-medium text-gray-700 mb-4">Adjustable Quality Thresholds</h4>
        <div className="space-y-4">
          {Object.entries(thresholds).map(([key, value]) => (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-sm font-medium text-gray-700 capitalize">{key}</label>
                <span className="text-sm font-bold text-purple-700">{value}%</span>
              </div>
              <div className="relative">
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={value}
                  onChange={(e) =>
                    setThresholds((prev) => ({
                      ...prev,
                      [key]: parseInt(e.target.value),
                    }))
                  }
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer"
                  style={{
                    background: `linear-gradient(to right, #7c3aed 0%, #7c3aed ${value}%, #e5e7eb ${value}%, #e5e7eb 100%)`,
                  }}
                />
                <div className="absolute top-1/2 -translate-y-1/2 flex justify-between w-full px-2 pointer-events-none">
                  <span className="text-xs text-gray-500">0</span>
                  <span className="text-xs text-gray-500">100</span>
                </div>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-4 p-3 bg-purple-50 rounded-lg">
          <p className="text-xs text-purple-700">
            Adjusting thresholds will update quality gates in the workflow. Higher thresholds mean
            stricter quality control.
          </p>
        </div>
      </div>

      {/* Quality Rubrics - The Core */}
      <div className="space-y-4">
        <h4 className="text-sm font-medium text-gray-700">Quality Evaluation Rubrics</h4>
        {qualityRubrics.map((rubric) => {
          const isExpanded = expandedRubric === rubric.id;
          const failCount = rubric.criteria.filter((c) => c.status === 'fail').length;

          return (
            <div key={rubric.id} className="border border-gray-200 rounded-lg overflow-hidden">
              <Button
                onClick={() => setExpandedRubric(isExpanded ? null : rubric.id)}
                variant="ghost"
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 h-auto"
              >
                <div className="flex items-center gap-3">
                  <Shield className="w-5 h-5 text-purple-600" />
                  <div className="text-left">
                    <div className="font-medium text-gray-900">{rubric.name}</div>
                    <div className="text-sm text-gray-600">{rubric.description}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {failCount > 0 ? (
                    <span className="px-2 py-1 text-xs bg-gray-100 text-gray-700 rounded">
                      {failCount} issues
                    </span>
                  ) : (
                    <span className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded">
                      All passing
                    </span>
                  )}
                  <ChevronRight
                    className={`w-4 h-4 text-gray-400 transition-transform ${
                      isExpanded ? 'rotate-90' : ''
                    }`}
                  />
                </div>
              </Button>

              {isExpanded && (
                <div className="border-t border-gray-200 px-4 py-4 space-y-4">
                  {/* Rubric Type */}
                  <div className="flex items-center gap-2 text-sm">
                    <span className="text-gray-600">Type:</span>
                    <span className="px-2 py-0.5 bg-gray-100 text-gray-700 rounded capitalize">
                      {rubric.type.replace('_', ' ')}
                    </span>
                  </div>

                  {/* Criteria */}
                  <div className="space-y-2">
                    <div className="text-sm font-medium text-gray-700">Evaluation Criteria:</div>
                    {rubric.criteria.map((criterion, idx) => (
                      <div
                        key={idx}
                        className="flex items-center justify-between p-2 bg-gray-50 rounded"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-4 h-4 rounded-full ${
                              criterion.status === 'pass' ? 'bg-purple-600' : 'bg-gray-400'
                            }`}
                          >
                            {criterion.status === 'pass' && (
                              <CheckCircle className="w-4 h-4 text-white" />
                            )}
                          </div>
                          <span className="text-sm text-gray-700">{criterion.metric}</span>
                        </div>
                        <div className="flex items-center gap-3 text-sm">
                          <span className="text-gray-500">Target: {criterion.threshold}</span>
                          <span className="font-medium">{criterion.current}</span>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Scoring Method */}
                  <div>
                    <div className="text-sm font-medium text-gray-700 mb-1">Scoring Method:</div>
                    <div className="text-sm text-gray-600 bg-purple-50 p-2 rounded">
                      {rubric.scoring}
                    </div>
                  </div>

                  {/* Source */}
                  <div className="text-xs text-gray-500 flex items-center gap-2">
                    <Info className="w-3 h-3" />
                    Source: {rubric.source}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quality Gates in Workflow */}
      <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded-lg">
        <h4 className="text-sm font-medium text-gray-900 mb-2">How Rubrics Become Quality Gates</h4>
        <div className="text-sm text-gray-700 space-y-1">
          <div>• Each rubric automatically creates validation checkpoints in the workflow</div>
          <div>• Failing criteria trigger human review or rework loops</div>
          <div>• All rubrics must pass before final approval</div>
        </div>
      </div>
    </div>
  );
};

// Enhanced Document Processing Stages with backend visibility
const enhancedDocumentProcessingStages = [
  {
    id: 'document-analysis',
    name: 'Document Structure Analysis',
    shortName: 'Analysis',
    description: 'Extract and analyze document structure with confidence scoring',
    icon: FileText,
    duration: '2.3s',
    backendFeatures: {
      agents: ['Document Parser', 'Structure Analyzer'],
      outputMetrics: '847 sections, 12,000+ categories identified',
      confidence: 0.96,
    },
  },
  {
    id: 'domain-intelligence',
    name: 'Domain Intelligence Extraction',
    shortName: 'Domain',
    description: 'Extract domain-specific business rules and compliance patterns',
    icon: Brain,
    duration: '15.7s',
    backendFeatures: {
      agents: ['E-commerce Specialist', 'Compliance Analyzer', 'Pattern Detector'],
      outputMetrics: '47 business rules, 23 compliance frameworks',
      confidence: 0.94,
    },
  },
  {
    id: 'requirements-traceability',
    name: 'Requirements & Traceability',
    shortName: 'Requirements',
    description: 'Extract and trace quality requirements from guidelines',
    icon: Target,
    duration: '28.4s',
    backendFeatures: {
      agents: ['Quality Analyzer', 'Risk Assessor', 'Automation Evaluator'],
      outputMetrics: '89 requirements (67 automatable, 22 human-review)',
      confidence: 0.91,
    },
  },
  {
    id: 'source-mapping',
    name: 'Source Traceability Mapping',
    shortName: 'Mapping',
    description: 'Map all requirements to source locations with citations',
    icon: Link,
    duration: '12.1s',
    backendFeatures: {
      agents: ['Traceability Engine', 'Citation Validator'],
      outputMetrics: '312 source citations mapped across 89 requirements',
      confidence: 0.98,
    },
  },
  {
    id: 'quality-framework',
    name: 'Quality Framework',
    shortName: 'Quality',
    description: 'Build comprehensive quality rubrics and scoring systems',
    icon: Shield,
    duration: '6s',
    backendFeatures: {
      agents: ['Rubric Generator', 'Threshold Optimizer'],
      outputMetrics: '15 quality rubrics with automated thresholds',
      confidence: 0.93,
    },
  },
  {
    id: 'team-composition',
    name: 'Team Composition',
    shortName: 'Team',
    description: 'Identify roles and skills needed for annotation team',
    icon: Users,
    duration: '5s',
    backendFeatures: {
      agents: ['Skills Analyzer', 'Role Optimizer'],
      outputMetrics: '12 specialized roles with skill requirements',
      confidence: 0.89,
    },
  },
  {
    id: 'ai-quality-agents',
    name: 'AI & Quality Agents',
    shortName: 'AI Agents',
    description: 'Configure AI processing and quality validation agents',
    icon: Cpu,
    duration: '7s',
    backendFeatures: {
      agents: ['Agent Configurator', 'Pipeline Optimizer'],
      outputMetrics: '24 AI agents configured with quality checkpoints',
      confidence: 0.95,
    },
  },
  {
    id: 'workflow-execution',
    name: 'Workflow Execution',
    shortName: 'Workflow',
    description: 'Generate workflows with quality gates and checkpoints',
    icon: Workflow,
    duration: '6s',
    backendFeatures: {
      agents: ['Workflow Generator', 'Gate Optimizer'],
      outputMetrics: '9-step workflow with 6 quality gates',
      confidence: 0.92,
    },
  },
  {
    id: 'business-impact',
    name: 'Business Impact',
    shortName: 'Impact',
    description: 'Calculate ROI, time savings, and optimizations',
    icon: TrendingUp,
    duration: '4s',
    backendFeatures: {
      agents: ['ROI Analyzer', 'Performance Predictor'],
      outputMetrics: '$45M savings, 78% time reduction projected',
      confidence: 0.87,
    },
  },
];

// Sample documents with different domains (same as original)
const sampleDocuments = [
  {
    id: 'healthcare-radiology',
    name: 'Medical_Radiology_Guidelines_v2.1.pdf',
    domain: 'Healthcare',
    size: '2.4 MB',
    type: 'Radiology Annotation',
    icon: Building2,
    description:
      'Comprehensive guidelines for medical image annotation including X-rays, MRIs, and CT scans',
    version: '2.1',
    lastUpdated: '2024-03-15',
    changesSinceLastVersion: [
      'Added CT scan annotation standards',
      'Updated image quality requirements',
      'New radiologist approval workflow',
    ],
    relatedGuidelines: ['finance-kyc', 'automotive-damage'],
    semanticTags: ['medical-imaging', 'quality-control', 'radiologist-workflow', 'AI-assistance'],
    complianceFrameworks: ['HIPAA', 'FDA-510k', 'DICOM'],
    teamImpact: {
      radiologists: 'New approval requirements',
      annotators: 'Updated quality thresholds',
      reviewers: 'Enhanced review criteria',
    },
  },
  {
    id: 'finance-kyc',
    name: 'Financial_KYC_Document_Processing.pdf',
    domain: 'Finance',
    size: '1.8 MB',
    type: 'KYC Processing',
    icon: Shield,
    description: 'Know Your Customer document verification and data extraction requirements',
    version: '1.3',
    lastUpdated: '2024-02-28',
    changesSinceLastVersion: [
      'Enhanced fraud detection criteria',
      'New document types supported',
      'Updated risk scoring model',
    ],
    relatedGuidelines: ['healthcare-radiology', 'retail-product'],
    semanticTags: [
      'identity-verification',
      'fraud-detection',
      'regulatory-compliance',
      'risk-assessment',
    ],
    complianceFrameworks: ['KYC', 'AML', 'GDPR', 'SOX'],
    teamImpact: {
      analysts: 'New fraud indicators',
      reviewers: 'Updated verification steps',
      compliance: 'Enhanced reporting requirements',
    },
  },
  {
    id: 'retail-product',
    name: 'Ecommerce_Product_Categorization.pdf',
    domain: 'Retail',
    size: '3.1 MB',
    type: 'Product Classification',
    icon: BarChart3,
    description: 'Product attribute extraction and categorization for e-commerce platforms',
    version: '3.0',
    lastUpdated: '2024-04-02',
    changesSinceLastVersion: [
      'Major taxonomy restructure',
      'New AI-powered categorization',
      'Enhanced product image standards',
    ],
    relatedGuidelines: ['automotive-damage', 'healthcare-radiology'],
    semanticTags: [
      'product-taxonomy',
      'content-quality',
      'marketplace-compliance',
      'image-standards',
    ],
    complianceFrameworks: ['FTC Guidelines', 'Platform Policies', 'Consumer Protection'],
    teamImpact: {
      catalogers: 'New taxonomy structure',
      reviewers: 'Updated quality criteria',
      merchants: 'Enhanced listing requirements',
    },
  },
  {
    id: 'automotive-damage',
    name: 'Vehicle_Damage_Assessment_Guide.pdf',
    domain: 'Automotive',
    size: '4.2 MB',
    type: 'Damage Assessment',
    icon: Activity,
    description: 'Vehicle damage identification and severity classification guidelines',
    version: '2.0',
    lastUpdated: '2024-04-10',
    changesSinceLastVersion: [
      'Electric vehicle damage patterns',
      'Advanced sensor integration',
      'ML-enhanced severity scoring',
    ],
    relatedGuidelines: ['finance-kyc', 'retail-product'],
    semanticTags: [
      'damage-assessment',
      'vehicle-inspection',
      'insurance-claims',
      'severity-classification',
    ],
    complianceFrameworks: ['Insurance Standards', 'Safety Regulations', 'Repair Guidelines'],
    teamImpact: {
      adjusters: 'EV-specific damage criteria',
      inspectors: 'New sensor technology',
      estimators: 'Updated repair cost models',
    },
  },
];

// Enhanced Pipeline Stages Display with backend features
const EnhancedPipelineStagesDisplay: React.FC<{
  currentStage?: string;
  completedStages: string[];
  processing: boolean;
}> = ({ currentStage, completedStages, processing }) => {
  const [expandedStage, setExpandedStage] = useState<string | null>(null);
  const currentStageIndex = currentStage
    ? enhancedDocumentProcessingStages.findIndex((s) => s.id === currentStage)
    : -1;

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-6">
        Enhanced Quality Analysis Workflow
      </h3>

      {/* Progress Indicator */}
      <div className="flex items-center justify-between mb-8">
        <div className="text-sm text-gray-600">
          Stage {currentStageIndex + 1} of {enhancedDocumentProcessingStages.length}
        </div>
        <div className="flex-1 mx-6 bg-gray-200 rounded-full h-2">
          <motion.div
            className="bg-gradient-to-r from-purple-400 to-purple-500 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{
              width: `${((completedStages.length + (processing ? 0.5 : 0)) / enhancedDocumentProcessingStages.length) * 100}%`,
            }}
            transition={{ duration: 0.5, ease: 'easeOut' }}
          />
        </div>
        <div className="text-sm font-semibold text-purple-700">
          {Math.round((completedStages.length / enhancedDocumentProcessingStages.length) * 100)}%
        </div>
      </div>

      {/* Enhanced Stage Display with backend visibility */}
      <div className="space-y-4">
        {enhancedDocumentProcessingStages.map((stage, index) => {
          const isActive = currentStage === stage.id;
          const isCompleted = completedStages.includes(stage.id);
          const isPending = !isActive && !isCompleted;
          const isExpanded = expandedStage === stage.id;
          const Icon = stage.icon;

          return (
            <div
              key={stage.id}
              className={`border rounded-lg ${isActive ? 'border-purple-300 bg-purple-50' : 'border-gray-200'}`}
            >
              <div className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div
                      className={`p-2 rounded-full ${
                        isActive ? 'bg-purple-500' : isCompleted ? 'bg-purple-500' : 'bg-gray-300'
                      }`}
                    >
                      {isCompleted ? (
                        <CheckCircle className="w-5 h-5 text-white" />
                      ) : isActive ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        >
                          <Icon className="w-5 h-5 text-white" />
                        </motion.div>
                      ) : (
                        <Icon className="w-5 h-5 text-gray-600" />
                      )}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{stage.name}</h4>
                      <p className="text-sm text-gray-600">{stage.description}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <span className="text-sm text-gray-500">{stage.duration}</span>
                    {(isCompleted || isActive) && (
                      <Button
                        onClick={() => setExpandedStage(isExpanded ? null : stage.id)}
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8 hover:bg-gray-100"
                      >
                        <ChevronRight
                          className={`w-4 h-4 text-gray-400 transition-transform ${isExpanded ? 'rotate-90' : ''}`}
                        />
                      </Button>
                    )}
                  </div>
                </div>

                {/* Enhanced: Backend Features Panel */}
                {isExpanded && stage.backendFeatures && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-gray-200"
                  >
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-purple-50 rounded-lg p-3">
                        <h5 className="text-sm font-medium text-purple-900 mb-1">Active Agents</h5>
                        <div className="text-sm text-purple-700">
                          {stage.backendFeatures.agents.join(', ')}
                        </div>
                      </div>
                      <div className="bg-purple-100 rounded-lg p-3">
                        <h5 className="text-sm font-medium text-purple-900 mb-1">Output Metrics</h5>
                        <div className="text-sm text-purple-700">
                          {stage.backendFeatures.outputMetrics}
                        </div>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-3">
                        <h5 className="text-sm font-medium text-purple-900 mb-1">
                          Confidence Score
                        </h5>
                        <div className="text-sm text-purple-700">
                          {Math.round(stage.backendFeatures.confidence * 100)}%
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

type ViewMode = 'quality' | 'engineering' | 'all';

const ConsolidatedGuidelineIntelligenceCenter: React.FC = () => {
  const [viewMode, setViewMode] = useState<ViewMode>('quality');
  const [activeStage, setActiveStage] = useState(0);
  const [selectedDocument, setSelectedDocument] = useState<(typeof sampleDocuments)[0] | null>(
    null
  );
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [processing, setProcessing] = useState(false);
  const [currentPipelineStage, setCurrentPipelineStage] = useState<string>('');
  const [completedPipelineStages, setCompletedPipelineStages] = useState<string[]>([]);
  const [documentProcessed, setDocumentProcessed] = useState(false);
  const [showComparison, setShowComparison] = useState(false);

  // Real Amazon marketplace quality requirements from backend analysis
  const qualityRequirements = [
    {
      id: 'req-001',
      title: 'Product Title Accuracy',
      description: 'Product titles must accurately describe the item without misleading information or keyword stuffing',
      category: 'accuracy',
      priority: 'critical',
      confidence: 0.98,
      automationLevel: 92,
      estimatedImpact: '23% reduction in customer complaints',
      implementationNotes: [
        'ML model trained on 2M+ verified product listings',
        'Real-time validation against Amazon style guide',
        'Integration with seller feedback system',
      ],
      sourceTraces: [
        {
          extractedElement: 'Product titles must accurately describe the item',
          sourceDocument: 'Amazon Marketplace Guidelines v3.2',
          pageNumber: 15,
          paragraph: 'Section 1.2.1 - Title Requirements',
          confidence: 0.96,
          extractionMethod: 'NLP semantic analysis',
          validationStatus: 'validated',
        },
        {
          extractedElement: 'No misleading information or keyword stuffing',
          sourceDocument: 'FTC Truth-in-Advertising Guidelines',
          pageNumber: 8,
          paragraph: 'Misleading Claims Section',
          confidence: 0.94,
          extractionMethod: 'Regulatory pattern matching',
          validationStatus: 'validated',
        },
      ],
    },
    {
      id: 'req-002',
      title: 'Product Categorization Accuracy',
      description: 'Products must be placed in the most specific and appropriate category based on functionality and use case',
      category: 'consistency',
      priority: 'high',
      confidence: 0.92,
      automationLevel: 78,
      estimatedImpact: '340% throughput increase (3.2K → 14K products/day)',
      implementationNotes: [
        'ML model achieves 96.8% accuracy on test dataset',
        'Handles 12,000+ category hierarchy',
        'Escalates ambiguous cases to human reviewers',
      ],
      sourceTraces: [
        {
          extractedElement: 'Products must be placed in the most specific appropriate category',
          sourceDocument: 'Amazon Marketplace Guidelines v3.2',
          pageNumber: 23,
          paragraph: 'Section 2.1.3 - Category Selection Criteria',
          confidence: 0.94,
          extractionMethod: 'Hierarchical pattern matching',
          validationStatus: 'validated',
        },
      ],
    },
  ];

  // Quality Manager focused stages with enhanced Amazon-specific components
  const qualityStages = [
    {
      id: 'medical-traceability',
      name: 'Medical Requirements & Traceability',
      icon: FileText,
      component: <EnhancedTraceabilityInterface guidelineId="GL_MEDICAL_001" />,
      description: 'Medical annotation requirements traced to DICOM standards and clinical guidelines',
    },
    {
      id: 'medical-quality-framework',
      name: 'Medical Quality Framework',
      icon: Shield,
      component: <QualityFrameworkConsolidatedEnhanced />,
      description:
        'Medical accuracy thresholds, HIPAA compliance, and radiologist quality gates',
    },
    {
      id: 'medical-team-composition',
      name: 'Medical Team Composition',
      icon: Users,
      component: <SkillsExtractionShowcaseEnhanced />,
      description: 'Radiologists, annotation specialists, and medical experts needed for DICOM workflows',
    },
    {
      id: 'medical-ai-agents',
      name: 'Medical AI & Quality Agents',
      icon: Brain,
      component: <AIAgentsDisplayEnhanced showOrchestration={true} useMedicalAgents={true} />,
      description: 'DICOM validators, pre-annotation AI, and medical quality assessment agents',
    },
    {
      id: 'medical-workflow-execution',
      name: 'Medical Workflow Execution',
      icon: Workflow,
      component: <QualityWorkflowExecutionWrapper />,
      description: 'DICOM upload to final approval - complete medical annotation pipeline',
    },
    {
      id: 'medical-business-impact',
      name: 'Medical Business Impact',
      icon: TrendingUp,
      component: <BusinessIntelligenceShowcaseMinimal />,
      description: 'Medical workflow ROI, time savings, and radiologist productivity metrics',
    },
  ];

  // Technical implementation stages for medical workflows
  const engineeringStages = [
    {
      id: 'ai-quality-agents',
      name: 'AI & Quality Agents',
      icon: Brain,
      component: <AIAgentsDisplayEnhanced showOrchestration={true} />,
      description: 'Technical details of AI processing and quality validation agents',
    },
    {
      id: 'system-architecture',
      name: 'Knowledge Graph',
      icon: Activity,
      component: <KnowledgeGraphExplorer guidelineId="default" />,
      description: 'Knowledge entities and relationships',
    },
    {
      id: 'interface-design',
      name: 'Interface Design',
      icon: Layout,
      component: <UIGenerationShowcaseCLARITY />,
      description: 'Generated UIs for annotation and data collection',
    },
    {
      id: 'technical-metrics',
      name: 'Technical Metrics',
      icon: Database,
      component: <div className="p-6 text-center text-gray-500">Technical metrics dashboard</div>,
      description: 'Processing performance and system health',
    },
  ];

  // Rest of the component logic remains the same as original
  const getCombinedStages = () => {
    if (viewMode === 'quality') return qualityStages;
    if (viewMode === 'engineering') return engineeringStages;
    // For 'all' mode, combine stages but deduplicate by id
    const combined = [...qualityStages, ...engineeringStages];
    const seen = new Set();
    return combined.filter((stage) => {
      if (seen.has(stage.id)) {
        return false;
      }
      seen.add(stage.id);
      return true;
    });
  };

  const stages = getCombinedStages();

  // Handle document selection with enhanced processing
  const handleDocumentSelection = async (doc: (typeof sampleDocuments)[0]) => {
    setSelectedDocument(doc);
    setProcessing(true);
    setCompletedPipelineStages([]);

    // Simulate enhanced pipeline processing
    for (let i = 0; i < enhancedDocumentProcessingStages.length; i++) {
      const stage = enhancedDocumentProcessingStages[i];
      setCurrentPipelineStage(stage.id);
      await new Promise((resolve) => setTimeout(resolve, 1200)); // Slightly longer for backend visualization
      setCompletedPipelineStages((prev) => [...prev, stage.id]);
    }

    setCurrentPipelineStage('');
    setProcessing(false);
    setDocumentProcessed(true);
    // Switch to full orchestration view to show results
    setViewMode('all');
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      const customDoc = {
        id: 'custom',
        name: file.name,
        domain: 'Custom',
        size: `${(file.size / 1024 / 1024).toFixed(1)} MB`,
        type: 'Custom Document',
        icon: FileText,
        description: 'User uploaded document',
        version: '1.0',
        lastUpdated: new Date().toISOString().split('T')[0],
        changesSinceLastVersion: ['Initial upload'],
        relatedGuidelines: [],
        semanticTags: ['custom-upload'],
        complianceFrameworks: [],
        teamImpact: {
          radiologists: 'N/A',
          annotators: 'Custom document processing',
          reviewers: 'N/A',
        },
      };
      handleDocumentSelection(customDoc);
    }
  };

  return (
    <div className="max-w-7xl mx-auto p-6">

      {/* Document Selection (First Step) - Enhanced with medical context */}
      {!selectedDocument && (
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-4">
          <div className="bg-white border border-gray-200 rounded-lg p-6">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-lg font-semibold text-gray-900">Medical Annotation Guidelines</h3>
                <p className="text-sm text-gray-600 mt-1">Select a medical imaging guideline to analyze and create workflows</p>
              </div>
              <div className="flex items-center space-x-2 px-3 py-1 bg-purple-50 rounded-full">
                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                <span className="text-sm text-purple-700 font-medium">HIPAA Compliant</span>
              </div>
            </div>
            <div className="flex items-center gap-4 flex-wrap mb-4">
            <h4 className="text-sm font-medium text-gray-700">Available Guidelines:</h4>
            {sampleDocuments.map((doc) => (
              <motion.div
                key={doc.id}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => handleDocumentSelection(doc)}
                className="cursor-pointer group relative"
                title={`${doc.domain} v${doc.version} - ${doc.description}\nLast updated: ${doc.lastUpdated}\nChanges: ${doc.changesSinceLastVersion.join(', ')}`}
              >
                <div className="flex flex-col items-center gap-1">
                  <div className="w-8 h-8 rounded-full bg-purple-100 hover:bg-purple-200 flex items-center justify-center transition-colors relative">
                    <doc.icon className="w-4 h-4 text-purple-600" />
                    {/* Version indicator */}
                    <div className="absolute -top-1 -right-1 w-3 h-3 bg-purple-600 text-white text-2xs rounded-full flex items-center justify-center font-bold">
                      {doc.version.split('.')[0]}
                    </div>
                  </div>
                  <span className="text-xs text-gray-600 group-hover:text-purple-600 transition-colors max-w-16 text-center truncate">
                    {doc.domain}
                  </span>
                  {/* Recent changes indicator */}
                  {doc.changesSinceLastVersion.length > 0 && (
                    <div
                      className="w-1 h-1 bg-purple-400 rounded-full"
                      title="Recent changes available"
                    />
                  )}
                </div>
              </motion.div>
            ))}

            {/* Upload Option */}
            <motion.div
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="cursor-pointer group relative"
            >
              <div className="flex flex-col items-center gap-1">
                <div className="w-8 h-8 rounded-full bg-gray-100 hover:bg-purple-100 flex items-center justify-center transition-colors border-2 border-dashed border-gray-300 hover:border-purple-300">
                  <Upload className="w-4 h-4 text-gray-500 group-hover:text-purple-600" />
                </div>
                <span className="text-xs text-gray-600 group-hover:text-purple-600 transition-colors">
                  Upload
                </span>
              </div>
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={handleFileUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
              />
            </motion.div>
          </div>

          {/* Quick Insights Panel */}
          <div className="mt-4 p-3 bg-purple-50 rounded-lg border border-purple-200">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-xs font-medium text-purple-900">Guideline Insights</h4>
              <Button
                onClick={() => setShowComparison(!showComparison)}
                variant="link"
                size="sm"
                className="text-xs text-purple-600 hover:text-purple-800 font-medium p-0 h-auto"
              >
                {showComparison ? 'Hide Details' : 'Show Details'}
              </Button>
            </div>

            {/* Summary Stats */}
            <div className="grid grid-cols-4 gap-2 text-2xs">
              <div className="text-center">
                <div className="font-bold text-purple-700">{sampleDocuments.length}</div>
                <div className="text-purple-600">Guidelines</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-purple-700">
                  {sampleDocuments.filter((doc) => doc.changesSinceLastVersion.length > 0).length}
                </div>
                <div className="text-purple-600">Updated</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-purple-700">
                  {[...new Set(sampleDocuments.flatMap((doc) => doc.complianceFrameworks))].length}
                </div>
                <div className="text-purple-600">Frameworks</div>
              </div>
              <div className="text-center">
                <div className="font-bold text-purple-700">
                  {[...new Set(sampleDocuments.flatMap((doc) => doc.semanticTags))].length}
                </div>
                <div className="text-purple-600">Concepts</div>
              </div>
            </div>

            {/* Detailed Breakdown */}
            {showComparison && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-3 pt-3 border-t border-purple-200"
              >
                <div className="grid grid-cols-2 gap-3 text-2xs">
                  <div>
                    <div className="font-medium text-purple-800 mb-2">Recent Updates</div>
                    {sampleDocuments
                      .filter((doc) => doc.changesSinceLastVersion.length > 0)
                      .map((doc) => (
                        <div
                          key={doc.id}
                          className="flex items-center justify-between mb-1 p-1 bg-purple-100 rounded"
                        >
                          <div className="flex items-center gap-1">
                            <doc.icon className="w-3 h-3 text-purple-600" />
                            <span className="text-purple-700">{doc.domain}</span>
                          </div>
                          <span className="text-purple-600">v{doc.version}</span>
                        </div>
                      ))}
                  </div>
                  <div>
                    <div className="font-medium text-purple-800 mb-2">Key Themes</div>
                    <div className="flex flex-wrap gap-1">
                      {['AI-assistance', 'quality-control', 'regulatory-compliance'].map((tag) => (
                        <span
                          key={tag}
                          className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded text-2xs"
                        >
                          {tag}
                        </span>
                      ))}
                    </div>
                    <div className="mt-2">
                      <div className="font-medium text-purple-800 mb-1">Cross-Domain Standards</div>
                      <div className="text-purple-600">
                        All guidelines include quality gates and AI validation steps
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
          </div>
        </motion.div>
      )}

      {/* Medical Workflow Preview - Show expected workflow before processing */}
      {!selectedDocument && (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-gradient-to-r from-blue-50 to-green-50 border border-purple-200 rounded-lg p-6 mb-6"
        >
          <div className="flex items-center space-x-3 mb-4">
            <Activity className="w-6 h-6 text-purple-600" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Expected Medical Annotation Workflow</h3>
              <p className="text-sm text-gray-600">Preview of the 4-stage workflow that will be generated</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {medicalWorkflowData.workflow.stages.map((stage, index) => (
              <div key={stage.id} className="bg-white rounded-lg border border-gray-200 p-4">
                <div className="flex items-center space-x-2 mb-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-sm font-bold text-purple-600">{index + 1}</span>
                  </div>
                  <h4 className="font-medium text-gray-900 text-sm">{stage.name}</h4>
                </div>

                <p className="text-xs text-gray-600 mb-3">{stage.description}</p>

                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-gray-500">Duration:</span>
                    <span className="text-xs font-medium text-gray-700">{stage.estimatedDuration}</span>
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-gray-500">Human Agents:</div>
                    {stage.humanAgents.map((agent, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <Users className="w-3 h-3 text-purple-500" />
                        <span className="text-xs text-gray-700">{agent.roleName}</span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-1">
                    <div className="text-xs text-gray-500">AI Agents:</div>
                    {stage.aiAgents.map((agent, idx) => (
                      <div key={idx} className="flex items-center space-x-2">
                        <Brain className="w-3 h-3 text-purple-500" />
                        <span className="text-xs text-gray-700">{agent.agentName}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">Quality Gates:</span>
                      <span className="text-xs font-medium text-purple-600">{stage.qualityGates.length}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 p-3 bg-white rounded-lg border border-gray-100">
            <div className="flex items-center justify-between text-sm">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-1">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600">Total Duration: {medicalWorkflowData.workflow.totalDuration}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Target className="w-4 h-4 text-gray-500" />
                  <span className="text-gray-600">Throughput: {medicalWorkflowData.workflow.expectedThroughput}</span>
                </div>
              </div>
              <div className="flex items-center space-x-1 text-purple-600">
                <Shield className="w-4 h-4" />
                <span className="font-medium">DICOM Compliant</span>
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Show selected document and enhanced pipeline when document is selected but not yet processed */}
      {selectedDocument && !documentProcessed && (
        <>
          {/* Selected Document Info with Change Tracking */}
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="relative">
                  <selectedDocument.icon className="w-8 h-8 text-purple-700" />
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-purple-600 text-white text-xs rounded-full flex items-center justify-center font-bold">
                    {selectedDocument.version.split('.')[0]}
                  </div>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{selectedDocument.name}</h3>
                  <p className="text-sm text-gray-600">
                    {selectedDocument.domain} • {selectedDocument.type} • v
                    {selectedDocument.version}
                  </p>
                  <p className="text-xs text-purple-600">
                    Last updated: {selectedDocument.lastUpdated}
                  </p>
                </div>
              </div>
              <Button
                onClick={() => {
                  setSelectedDocument(null);
                  setCompletedPipelineStages([]);
                  setCurrentPipelineStage('');
                  setDocumentProcessed(false);
                }}
                variant="ghost"
                size="sm"
                className="text-gray-500 hover:text-gray-700 p-0 h-auto"
              >
                Change Document
              </Button>
            </div>

            {/* Change Summary */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <h4 className="text-xs font-medium text-purple-900 mb-2">Recent Changes</h4>
                <ul className="space-y-1">
                  {selectedDocument.changesSinceLastVersion.map((change, index) => (
                    <li key={index} className="text-xs text-purple-700 flex items-start gap-1">
                      <div className="w-1 h-1 bg-purple-400 rounded-full mt-1.5 flex-shrink-0" />
                      {change}
                    </li>
                  ))}
                </ul>
              </div>
              <div>
                <h4 className="text-xs font-medium text-purple-900 mb-2">Team Impact</h4>
                <div className="space-y-1">
                  {Object.entries(selectedDocument.teamImpact).map(([role, impact]) => (
                    <div key={role} className="text-xs">
                      <span className="font-medium text-purple-800 capitalize">{role}:</span>
                      <span className="text-purple-700 ml-1">{impact}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Semantic Tags */}
            <div className="mt-3 pt-3 border-t border-purple-200">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-purple-600">Tags:</span>
                {selectedDocument.semanticTags.map((tag) => (
                  <span
                    key={tag}
                    className="px-1.5 py-0.5 bg-purple-100 text-purple-700 rounded text-2xs"
                  >
                    {tag}
                  </span>
                ))}
              </div>
              <div className="flex items-center gap-2 flex-wrap mt-1">
                <span className="text-xs text-purple-600">Compliance:</span>
                {selectedDocument.complianceFrameworks.map((framework) => (
                  <span
                    key={framework}
                    className="px-1.5 py-0.5 bg-purple-200 text-purple-800 rounded text-2xs font-medium"
                  >
                    {framework}
                  </span>
                ))}
              </div>
            </div>

            {/* Team Alignment Dashboard */}
            <div className="mt-4 pt-3 border-t border-purple-200">
              <h4 className="text-xs font-medium text-purple-900 mb-3">Team Alignment Dashboard</h4>
              <div className="grid grid-cols-3 gap-3">
                {/* Change Impact */}
                <div className="bg-purple-100 rounded p-2">
                  <div className="text-xs font-medium text-purple-800 mb-1">Change Impact</div>
                  <div className="text-2xs text-purple-700">
                    <div className="flex items-center gap-1 mb-1">
                      <div className="w-2 h-2 bg-purple-400 rounded-full" />
                      High: {Object.keys(selectedDocument.teamImpact).length} roles affected
                    </div>
                    <div className="text-purple-600">
                      {selectedDocument.changesSinceLastVersion.length} changes since v
                      {parseFloat(selectedDocument.version) - 0.1}
                    </div>
                  </div>
                </div>

                {/* Training Required */}
                <div className="bg-purple-100 rounded p-2">
                  <div className="text-xs font-medium text-purple-800 mb-1">Training Status</div>
                  <div className="text-2xs text-purple-700">
                    <div className="flex items-center gap-1 mb-1">
                      <div className="w-2 h-2 bg-purple-400 rounded-full" />
                      Pending: 3 team members
                    </div>
                    <div className="text-purple-600">Est. 2h training required</div>
                  </div>
                </div>

                {/* Rollout Timeline */}
                <div className="bg-purple-100 rounded p-2">
                  <div className="text-xs font-medium text-purple-800 mb-1">Rollout Status</div>
                  <div className="text-2xs text-purple-700">
                    <div className="flex items-center gap-1 mb-1">
                      <div className="w-2 h-2 bg-purple-400 rounded-full" />
                      Ready for deployment
                    </div>
                    <div className="text-purple-600">Go-live: Next Monday</div>
                  </div>
                </div>
              </div>

              {/* Action Items */}
              <div className="mt-3">
                <div className="text-xs font-medium text-purple-800 mb-2">Action Items</div>
                <div className="space-y-1">
                  {[
                    'Schedule training session for annotators',
                    'Update quality thresholds in system',
                    'Notify compliance team of framework changes',
                  ].map((action, index) => (
                    <div key={index} className="flex items-start gap-2 text-2xs">
                      <div className="w-1 h-1 bg-purple-400 rounded-full mt-1.5 flex-shrink-0" />
                      <span className="text-purple-700">{action}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Show processed results when document processing is complete */}
      {selectedDocument && documentProcessed && (
        <div className="mb-6">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-purple-600" />
              <div>
                <h3 className="font-semibold text-gray-900">Enhanced Quality Analysis Complete</h3>
                <p className="text-sm text-gray-600">
                  {selectedDocument.name} analyzed with backend features: source traceability,
                  requirement extraction, and domain intelligence.
                </p>
              </div>
            </div>
            <Button
              onClick={() => {
                setSelectedDocument(null);
                setDocumentProcessed(false);
                setCompletedPipelineStages([]);
                setActiveStage(0);
              }}
              variant="ghost"
              size="sm"
              className="text-gray-600 hover:text-gray-800"
            >
              Analyze Another Document
            </Button>
          </div>
        </div>
      )}

      {/* Header with View Toggle - Same as original */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-4">
          Enhanced Guideline Intelligence Center
        </h1>

        {/* View Mode Toggle */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1 p-1 bg-gray-100 rounded-lg">
            <Button
              onClick={() => setViewMode('quality')}
              variant={viewMode === 'quality' ? 'outline' : 'ghost'}
              size="sm"
              className={`${
                viewMode === 'quality'
                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Quality Intelligence
            </Button>
            <Button
              onClick={() => setViewMode('engineering')}
              variant={viewMode === 'engineering' ? 'outline' : 'ghost'}
              size="sm"
              className={`${
                viewMode === 'engineering'
                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Technical Architecture
            </Button>
            <Button
              onClick={() => setViewMode('all')}
              variant={viewMode === 'all' ? 'outline' : 'ghost'}
              size="sm"
              className={`${
                viewMode === 'all'
                  ? 'bg-purple-50 text-purple-700 border-purple-200'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Full Orchestration
            </Button>
          </div>

          <div className="text-sm text-gray-600">
            {viewMode === 'quality' &&
              'Enhanced quality orchestration with backend traceability and requirement extraction'}
            {viewMode === 'engineering' && 'Technical architecture and implementation details'}
            {viewMode === 'all' && 'End-to-end enhanced quality intelligence platform'}
          </div>
        </div>
      </div>

      {/* Enhanced Stage Navigation - Same navigation as original but with enhanced components */}
      <div className="mb-6">
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              {viewMode === 'quality'
                ? 'Enhanced Quality Orchestration Workflow'
                : viewMode === 'engineering'
                  ? 'Technical Implementation Flow'
                  : 'Integrated Quality Platform with Backend Features'}
            </h3>
            <div className="text-sm text-gray-600">
              Step {activeStage + 1} of {stages.length}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="flex items-center gap-4 mb-6">
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <motion.div
                className="bg-gradient-to-r from-purple-400 to-purple-500 h-2 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${((activeStage + 1) / stages.length) * 100}%` }}
                transition={{ duration: 0.5, ease: 'easeOut' }}
              />
            </div>
            <span className="text-sm font-semibold text-purple-700">
              {Math.round(((activeStage + 1) / stages.length) * 100)}%
            </span>
          </div>

          {/* Horizontal Scrollable Pipeline - Same as original */}
          <div className="overflow-x-auto" style={{ scrollbarWidth: 'thin' }}>
            <div className="flex gap-6 pb-4 min-w-fit px-4">
              {stages.map((stage, idx) => {
                const Icon = stage.icon;
                const isActive = idx === activeStage;
                const isCompleted = idx < activeStage;
                const isPending = idx > activeStage;

                return (
                  <div key={stage.id} className="flex flex-col items-center relative">
                    {/* Connection Line */}
                    {idx < stages.length - 1 && (
                      <div
                        className={`absolute left-16 top-8 h-0.5 transition-all duration-500 ${
                          isCompleted || isActive ? 'bg-purple-500' : 'bg-gray-300'
                        }`}
                        style={{ width: '6rem' }}
                      />
                    )}

                    {/* Stage Button with animations */}
                    <motion.button
                      initial={{ scale: 0.9, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: idx * 0.05 }}
                      whileHover={!isPending ? { scale: 1.05 } : {}}
                      onClick={() => setActiveStage(idx)}
                      className={`
                        relative z-10 w-16 h-16 rounded-full flex items-center justify-center
                        transition-all duration-300 cursor-pointer
                        ${
                          isActive
                            ? 'bg-gradient-to-r from-purple-400 to-purple-500 shadow-lg scale-110'
                            : isCompleted
                              ? 'bg-gradient-to-r from-purple-400 to-purple-500'
                              : 'bg-gray-200 hover:bg-gray-300'
                        }
                      `}
                    >
                      {isActive ? (
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                          className="text-white"
                        >
                          <Icon className="w-7 h-7" />
                        </motion.div>
                      ) : (
                        <Icon
                          className={`w-6 h-6 ${
                            isCompleted
                              ? 'text-white'
                              : isPending
                                ? 'text-gray-400'
                                : 'text-gray-600'
                          }`}
                        />
                      )}

                      {/* Pulse Effect for Active Stage */}
                      {isActive && (
                        <motion.div
                          animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0, 0.3] }}
                          transition={{ duration: 2, repeat: Infinity }}
                          className="absolute inset-0 rounded-full bg-purple-400"
                        />
                      )}
                    </motion.button>

                    {/* Stage Label */}
                    <div className="text-center mt-3 max-w-28">
                      <p
                        className={`text-sm font-semibold ${
                          isActive
                            ? 'text-purple-700'
                            : isCompleted
                              ? 'text-purple-700'
                              : 'text-gray-600'
                        }`}
                      >
                        {stage.name}
                      </p>
                      {isActive && (
                        <motion.p
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-xs text-gray-500 mt-1"
                        >
                          Current Step
                        </motion.p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Current Stage Description */}
          {stages[activeStage] && (
            <motion.div
              key={activeStage}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mt-4 p-4 bg-purple-50 rounded-lg"
            >
              <p className="text-sm text-purple-800 text-center">
                {stages[activeStage].description}
              </p>
            </motion.div>
          )}
        </div>
      </div>

      {/* Stage Content - Enhanced components */}
      {stages[activeStage] && (
        <div className="bg-white border border-gray-200 rounded-lg shadow-sm overflow-hidden">
          {stages[activeStage].component}
        </div>
      )}

      {/* Enhanced Summary Stats */}
      {viewMode === 'quality' && (
        <div className="mt-6 grid grid-cols-5 gap-4">
          <div className="bg-purple-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-700">89</div>
            <div className="text-sm text-gray-600">Requirements Extracted</div>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-700">312</div>
            <div className="text-sm text-gray-600">Source Citations</div>
          </div>
          <div className="bg-purple-100 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-700">78%</div>
            <div className="text-sm text-gray-600">Automation Potential</div>
          </div>
          <div className="bg-purple-200 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-700">94%</div>
            <div className="text-sm text-gray-600">Avg Confidence</div>
          </div>
          <div className="bg-purple-300 p-4 rounded-lg text-center">
            <div className="text-2xl font-bold text-purple-700">$45M</div>
            <div className="text-sm text-gray-600">Projected Savings</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConsolidatedGuidelineIntelligenceCenter;

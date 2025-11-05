/**
 * Annotator Workflow VQI Dashboard
 *
 * Complete representation of the human annotator workflow for Isaac Amethyst VQI project
 * Including all 5 steps, UI interactions, quality standards, and common mistakes
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  BookOpen,
  Brain,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit,
  Eye,
  FileText,
  Filter,
  Flag,
  Hash,
  Heart,
  Layers,
  Lightbulb,
  MessageSquare,
  PieChart,
  Play,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Star,
  Target,
  TrendingDown,
  TrendingUp,
  Users,
  Video,
  Wand2,
  XCircle,
  Zap,
  ArrowRight,
  ArrowDown,
  ArrowUp,
  Minus,
  Award,
  Database,
  GitBranch,
  Code,
  Gauge,
  AlignLeft,
  Type,
  Tag,
  Globe,
  Calendar,
  Timer,
  Info,
  CheckSquare,
  Square,
  Headphones,
  Languages,
  Trophy,
  MapPin,
  Film,
  Tv,
  Music,
  Mic,
  MousePointer,
  Keyboard,
  Monitor,
  Highlighter,
  List,
  RotateCcw,
  Save,
  Send,
  Workflow,
  UserCheck,
  ClipboardList,
  Scissors,
  PenTool
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Annotator Workflow Interfaces
interface AnnotatorStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  requirements: string[];
  commonMistakes: string[];
  qualityStandards: string[];
  uiInteractions: string[];
  examples: AnnotationExample[];
}

interface AnnotationExample {
  originalQuery: string;
  rewrites?: string[];
  requiredFields?: any;
  contextualFields?: any;
  spanHighlights?: any;
  commonErrors?: string[];
}

interface AnnotatorPerformance {
  annotatorId: string;
  name: string;
  totalQueries: number;
  completedQueries: number;
  qualityScore: number;
  stepPerformance: {
    stepId: string;
    accuracy: number;
    commonIssues: string[];
  }[];
  recentActivity: {
    timestamp: string;
    action: string;
    queryText: string;
    status: 'completed' | 'flagged' | 'rejected';
  }[];
}

interface QualityMetric {
  stepId: string;
  stepName: string;
  overallAccuracy: number;
  target: number;
  commonErrors: {
    errorType: string;
    frequency: number;
    impact: 'high' | 'medium' | 'low';
  }[];
}

export const AnnotatorWorkflowDashboard: React.FC = () => {
  const [selectedStep, setSelectedStep] = useState('overview');
  const [selectedAnnotator, setSelectedAnnotator] = useState('all');
  const [expandedSections, setExpandedSections] = useState<string[]>(['workflow']);

  // Complete 5-Step Annotator Workflow
  const annotatorSteps: AnnotatorStep[] = [
    {
      id: 'step1-rewriting',
      stepNumber: 1,
      title: 'Query Rewriting',
      description: 'Create alternative versions of video search queries while preserving essential meaning',
      requirements: [
        'Generate minimum 2 rewrites per original query',
        'Preserve essential meaning and intent',
        'Avoid jargon - no technical video terms',
        'Use synonyms to replace keywords',
        'Rephrase structure (questions → statements)',
        'Adjust specificity (general ↔ specific)',
        'Maintain clarity with accessible language'
      ],
      commonMistakes: [
        'Changing the intent during rewriting',
        'Using technical jargon instead of simple language',
        'Not correcting spelling errors from original',
        'Creating rewrites that are too similar',
        'Losing important context or meaning'
      ],
      qualityStandards: [
        'Semantic preservation: Essential meaning retained',
        'Variety: At least 2 distinct reformulations',
        'Clarity: Accessible language, no jargon',
        'Grammar: Proper sentence structure'
      ],
      uiInteractions: [
        'Type rewrites in designated text boxes',
        'Review original query for context',
        'Validate meaning preservation',
        'Submit for quality check'
      ],
      examples: [
        {
          originalQuery: 'What are some of comedy TV shows where Brad Pitt made a guest appearances?',
          rewrites: [
            'Comedy shows with Brad Pitt as a guest star',
            'What are some funny TV shows guest starring Brad Pitt?'
          ],
          commonErrors: [
            'Original has grammar error: "guest appearances" should be "guest appearance"',
            'Rewrite should correct this error'
          ]
        },
        {
          originalQuery: 'Best 2000\'s Denzel movies',
          rewrites: [
            'Top Denzel Washington films from the 2000s',
            'Best movies starring Denzel from 2000-2009'
          ]
        }
      ]
    },
    {
      id: 'step2-field-identification',
      stepNumber: 2,
      title: 'Field Identification & Labeling',
      description: 'Analyze queries to identify relevant information fields from required and contextual categories',
      requirements: [
        'Complete ALL 3 required fields for every query',
        'Select only relevant contextual fields (34+ categories)',
        'Choose from predefined vocabularies',
        'Ensure accuracy of field-to-content mapping'
      ],
      commonMistakes: [
        'Marking "give me" queries as personalized=True when generic',
        'Inverting user_entitlement and personalized values',
        'Omitting required content_type field',
        'Using non-standard mood labels',
        'Over-annotating with irrelevant fields',
        'Under-annotating missing relevant fields'
      ],
      qualityStandards: [
        '100% completion of required fields',
        'Only select relevant contextual fields',
        'Use exact labels from approved vocabulary',
        'Maintain consistency across similar queries'
      ],
      uiInteractions: [
        'Select from dropdown menus for required fields',
        'Multi-select for contextual fields',
        'Boolean selection for true/false fields',
        'Free text entry for corrections'
      ],
      examples: [
        {
          originalQuery: 'give me a comedy to watch with audio descriptions',
          requiredFields: {
            query_type: ['Accessibility', 'Genre'],
            user_entitlement: 'false',
            personalized: 'false'  // Key: "give me" is generic, not personalized
          },
          contextualFields: {
            genres: ['comedy'],
            accessibility: ['audio descriptions'],
            content_type: ['Movies', 'TV shows']
          }
        }
      ]
    },
    {
      id: 'step3-span-highlighting',
      stepNumber: 3,
      title: 'Span Highlighting',
      description: 'Highlight exact text portions that correspond to identified fields and labels',
      requirements: [
        'Highlight exact text matching each field',
        'Map text spans to appropriate labels',
        'Ensure no overlapping or conflicting spans',
        'Cover all relevant portions of the query'
      ],
      commonMistakes: [
        'Highlighting wrong text portions',
        'Missing required span highlighting',
        'Creating overlapping highlight regions',
        'Inconsistent span-to-field mapping'
      ],
      qualityStandards: [
        'Precise text matching for each field',
        'Complete span coverage for all fields',
        'No overlapping or conflicting spans',
        'Accurate text-to-label correspondence'
      ],
      uiInteractions: [
        'Click and drag to select text spans',
        'Color-coded highlighting for different fields',
        'Assign labels to highlighted text',
        'Validate span accuracy before submission'
      ],
      examples: [
        {
          originalQuery: 'Best 2000\'s Denzel movies',
          spanHighlights: {
            'Best': 'query_type (Popularity/Trending)',
            '2000\'s': 'release_period',
            'Denzel': 'actors (Denzel Washington)',
            'movies': 'content_type (Movies)'
          }
        }
      ]
    },
    {
      id: 'step4-quality-control',
      stepNumber: 4,
      title: 'Quality Control',
      description: 'Review annotations for completeness and accuracy, identify missing elements',
      requirements: [
        'Identify spelling corrections needed',
        'Flag missing labels not in vocabulary',
        'Answer quality assessment questions',
        'Verify field completion and accuracy'
      ],
      commonMistakes: [
        'Not flagging obvious spelling errors',
        'Missing required quality questions',
        'Incomplete missing label identification',
        'Skipping verification steps'
      ],
      qualityStandards: [
        'All spelling errors identified and corrected',
        'Missing vocabulary items properly flagged',
        'Quality questions answered accurately',
        'Complete verification before submission'
      ],
      uiInteractions: [
        'Checkbox selections for quality questions',
        'Text input for spelling corrections',
        'Flag buttons for missing labels',
        'Review mode for verification'
      ],
      examples: [
        {
          originalQuery: 'Movies with closed cationing',
          commonErrors: [
            'Spelling error: "cationing" should be "captioning"',
            'Should flag for correction in rewrite'
          ]
        }
      ]
    },
    {
      id: 'step5-error-corrections',
      stepNumber: 5,
      title: 'Handle Error Corrections',
      description: 'Correct identified errors and validate final annotations before submission',
      requirements: [
        'Provide corrected labels in free text',
        'Select closest matches from dropdowns',
        'Double-check accuracy before submission',
        'Ensure all corrections are applied'
      ],
      commonMistakes: [
        'Not applying identified corrections',
        'Inconsistent correction application',
        'Missing final accuracy check',
        'Submitting with known errors'
      ],
      qualityStandards: [
        'All identified errors corrected',
        'Consistent correction application',
        'Final accuracy verification completed',
        'Clean submission without known issues'
      ],
      uiInteractions: [
        'Edit mode for corrections',
        'Save draft functionality',
        'Final review mode',
        'Submit button with validation'
      ],
      examples: [
        {
          originalQuery: 'Something scary that\'s free for me',
          commonErrors: [
            'Grammar needs attention',
            'Personalization classification unclear',
            'Focus on "free" content should be maintained'
          ]
        }
      ]
    }
  ];

  // Sample Annotator Performance Data
  const annotatorPerformance: AnnotatorPerformance[] = [
    {
      annotatorId: 'ann_v3.2',
      name: 'Senior Annotator v3.2',
      totalQueries: 58,
      completedQueries: 52,
      qualityScore: 78.4,
      stepPerformance: [
        { stepId: 'step1-rewriting', accuracy: 85.2, commonIssues: ['Intent changes in rewrites'] },
        { stepId: 'step2-field-identification', accuracy: 72.1, commonIssues: ['Personalization misclassification', 'Missing content_type'] },
        { stepId: 'step3-span-highlighting', accuracy: 89.3, commonIssues: ['Minor span boundary issues'] },
        { stepId: 'step4-quality-control', accuracy: 76.8, commonIssues: ['Missed spelling errors'] },
        { stepId: 'step5-error-corrections', accuracy: 82.4, commonIssues: ['Inconsistent corrections'] }
      ],
      recentActivity: [
        { timestamp: '15 min ago', action: 'Completed annotation', queryText: 'give me a comedy', status: 'flagged' },
        { timestamp: '32 min ago', action: 'Started annotation', queryText: 'Romance that\'s free for me', status: 'rejected' },
        { timestamp: '1 hr ago', action: 'Completed annotation', queryText: 'Sci-fi shows with audio description', status: 'completed' }
      ]
    },
    {
      annotatorId: 'ann_v2.1',
      name: 'Mid-level Annotator v2.1',
      totalQueries: 42,
      completedQueries: 38,
      qualityScore: 65.7,
      stepPerformance: [
        { stepId: 'step1-rewriting', accuracy: 79.1, commonIssues: ['Semantic preservation issues'] },
        { stepId: 'step2-field-identification', accuracy: 58.3, commonIssues: ['Field inversion errors', 'Non-standard labels'] },
        { stepId: 'step3-span-highlighting', accuracy: 74.2, commonIssues: ['Incorrect text selection'] },
        { stepId: 'step4-quality-control', accuracy: 62.1, commonIssues: ['Incomplete quality checks'] },
        { stepId: 'step5-error-corrections', accuracy: 71.8, commonIssues: ['Missing corrections'] }
      ],
      recentActivity: [
        { timestamp: '25 min ago', action: 'Flagged for review', queryText: 'Something scary that\'s free for me', status: 'rejected' },
        { timestamp: '1.2 hr ago', action: 'Completed annotation', queryText: 'Funny shows for deaf people', status: 'flagged' },
        { timestamp: '2 hr ago', action: 'Started annotation', queryText: 'Movies with closed cationing', status: 'completed' }
      ]
    },
    {
      annotatorId: 'ann_v1.8',
      name: 'Junior Annotator v1.8',
      totalQueries: 34,
      completedQueries: 29,
      qualityScore: 71.9,
      stepPerformance: [
        { stepId: 'step1-rewriting', accuracy: 82.4, commonIssues: ['Vocabulary choice'] },
        { stepId: 'step2-field-identification', accuracy: 69.2, commonIssues: ['Over-annotation', 'Missing fields'] },
        { stepId: 'step3-span-highlighting', accuracy: 76.8, commonIssues: ['Boundary precision'] },
        { stepId: 'step4-quality-control', accuracy: 73.1, commonIssues: ['Quality question gaps'] },
        { stepId: 'step5-error-corrections', accuracy: 74.3, commonIssues: ['Correction completeness'] }
      ],
      recentActivity: [
        { timestamp: '45 min ago', action: 'Completed annotation', queryText: 'Best new shows with sign language', status: 'completed' },
        { timestamp: '1.8 hr ago', action: 'Completed annotation', queryText: 'Comedies with cc and descriptions', status: 'flagged' },
        { timestamp: '2.5 hr ago', action: 'Started annotation', queryText: 'Movies with subtitles', status: 'completed' }
      ]
    }
  ];

  // Quality Metrics by Step
  const stepQualityMetrics: QualityMetric[] = [
    {
      stepId: 'step1-rewriting',
      stepName: 'Query Rewriting',
      overallAccuracy: 82.2,
      target: 90.0,
      commonErrors: [
        { errorType: 'Intent changes during rewriting', frequency: 23, impact: 'high' },
        { errorType: 'Grammar errors not corrected', frequency: 18, impact: 'medium' },
        { errorType: 'Insufficient variety in rewrites', frequency: 15, impact: 'medium' },
        { errorType: 'Technical jargon used', frequency: 8, impact: 'low' }
      ]
    },
    {
      stepId: 'step2-field-identification',
      stepName: 'Field Identification',
      overallAccuracy: 66.5,
      target: 95.0,
      commonErrors: [
        { errorType: 'Personalization misclassification', frequency: 34, impact: 'high' },
        { errorType: 'User entitlement field inversion', frequency: 28, impact: 'high' },
        { errorType: 'Missing content_type field', frequency: 25, impact: 'high' },
        { errorType: 'Non-standard mood labels', frequency: 19, impact: 'medium' },
        { errorType: 'Over-annotation with irrelevant fields', frequency: 12, impact: 'low' }
      ]
    },
    {
      stepId: 'step3-span-highlighting',
      stepName: 'Span Highlighting',
      overallAccuracy: 80.1,
      target: 95.0,
      commonErrors: [
        { errorType: 'Incorrect text portions highlighted', frequency: 21, impact: 'medium' },
        { errorType: 'Missing required spans', frequency: 16, impact: 'high' },
        { errorType: 'Overlapping highlight regions', frequency: 11, impact: 'medium' },
        { errorType: 'Inconsistent span boundaries', frequency: 9, impact: 'low' }
      ]
    },
    {
      stepId: 'step4-quality-control',
      stepName: 'Quality Control',
      overallAccuracy: 70.7,
      target: 90.0,
      commonErrors: [
        { errorType: 'Missed spelling error identification', frequency: 26, impact: 'medium' },
        { errorType: 'Incomplete quality questions', frequency: 22, impact: 'medium' },
        { errorType: 'Missing label flags', frequency: 14, impact: 'low' },
        { errorType: 'Skipped verification steps', frequency: 10, impact: 'high' }
      ]
    },
    {
      stepId: 'step5-error-corrections',
      stepName: 'Error Corrections',
      overallAccuracy: 76.2,
      target: 95.0,
      commonErrors: [
        { errorType: 'Inconsistent correction application', frequency: 18, impact: 'medium' },
        { errorType: 'Not applying identified corrections', frequency: 15, impact: 'high' },
        { errorType: 'Incomplete final review', frequency: 13, impact: 'medium' },
        { errorType: 'Missing correction documentation', frequency: 7, impact: 'low' }
      ]
    }
  ];

  const getStepStatusColor = (accuracy: number, target: number) => {
    const percentage = (accuracy / target) * 100;
    if (percentage >= 95) return 'text-purple-600 bg-purple-50 border-purple-200';
    if (percentage >= 80) return 'text-purple-400 bg-purple-50 border-purple-200';
    return 'text-purple-600 bg-purple-50 border-purple-200';
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'high': return <AlertTriangle className="w-4 h-4 text-purple-600" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-purple-400" />;
      case 'low': return <Info className="w-4 h-4 text-purple-600" />;
      default: return <Info className="w-4 h-4 text-gray-600" />;
    }
  };

  const getActivityStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-purple-600" />;
      case 'flagged': return <Flag className="w-4 h-4 text-purple-400" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-purple-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const filteredAnnotators = selectedAnnotator === 'all'
    ? annotatorPerformance
    : annotatorPerformance.filter(ann => ann.annotatorId === selectedAnnotator);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl">
            <Workflow className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Annotator Workflow Dashboard</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>Isaac Amethyst VQI Project</span>
              <span>•</span>
              <span>5-Step Annotation Process</span>
              <span>•</span>
              <span>Human-in-the-Loop Quality</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedAnnotator}
            onChange={(e) => setSelectedAnnotator(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Annotators</option>
            {annotatorPerformance.map(ann => (
              <option key={ann.annotatorId} value={ann.annotatorId}>{ann.name}</option>
            ))}
          </select>

          <Button
            onClick={() => setSelectedStep('overview')}
            variant={selectedStep === 'overview' ? 'default' : 'outline'}
            size="sm"
          >
            Overview
          </Button>
        </div>
      </div>

      {/* 5-Step Workflow Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-purple-600" />
            Complete Annotator Workflow (5 Steps)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
            {annotatorSteps.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedStep === step.id
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 bg-white hover:border-purple-300'
                }`}
                onClick={() => setSelectedStep(step.id)}
              >
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold">{step.stepNumber}</span>
                  </div>
                  <h3 className="font-semibold text-gray-900 text-sm">{step.title}</h3>
                </div>
                <p className="text-xs text-gray-600 mb-3">{step.description}</p>

                {/* Step Quality Score */}
                <div className="space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-gray-600">Accuracy</span>
                    <span className="font-medium">
                      {stepQualityMetrics.find(m => m.stepId === step.id)?.overallAccuracy.toFixed(1)}%
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        (stepQualityMetrics.find(m => m.stepId === step.id)?.overallAccuracy || 0) >= 85
                          ? 'bg-purple-500'
                          : (stepQualityMetrics.find(m => m.stepId === step.id)?.overallAccuracy || 0) >= 70
                          ? 'bg-purple-500'
                          : 'bg-purple-500'
                      }`}
                      style={{
                        width: `${stepQualityMetrics.find(m => m.stepId === step.id)?.overallAccuracy || 0}%`
                      }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Detailed Step View */}
      {selectedStep !== 'overview' && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <PenTool className="w-5 h-5 text-purple-600" />
              {annotatorSteps.find(s => s.id === selectedStep)?.title} - Detailed Requirements
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {(() => {
              const step = annotatorSteps.find(s => s.id === selectedStep);
              if (!step) return null;

              return (
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Requirements & Standards */}
                  <div className="space-y-4">
                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <h4 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                        <CheckSquare className="w-4 h-4" />
                        Requirements
                      </h4>
                      <ul className="space-y-2">
                        {step.requirements.map((req, idx) => (
                          <li key={idx} className="text-sm text-purple-800 flex items-start gap-2">
                            <CheckCircle className="w-3 h-3 text-purple-600 mt-0.5 flex-shrink-0" />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <h4 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                        <Monitor className="w-4 h-4" />
                        UI Interactions
                      </h4>
                      <ul className="space-y-2">
                        {step.uiInteractions.map((interaction, idx) => (
                          <li key={idx} className="text-sm text-purple-800 flex items-start gap-2">
                            <MousePointer className="w-3 h-3 text-purple-600 mt-0.5 flex-shrink-0" />
                            {interaction}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Common Mistakes & Quality Standards */}
                  <div className="space-y-4">
                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <h4 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                        <XCircle className="w-4 h-4" />
                        Common Mistakes
                      </h4>
                      <ul className="space-y-2">
                        {step.commonMistakes.map((mistake, idx) => (
                          <li key={idx} className="text-sm text-purple-800 flex items-start gap-2">
                            <AlertTriangle className="w-3 h-3 text-purple-600 mt-0.5 flex-shrink-0" />
                            {mistake}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                      <h4 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                        <Target className="w-4 h-4" />
                        Quality Standards
                      </h4>
                      <ul className="space-y-2">
                        {step.qualityStandards.map((standard, idx) => (
                          <li key={idx} className="text-sm text-purple-800 flex items-start gap-2">
                            <Star className="w-3 h-3 text-purple-600 mt-0.5 flex-shrink-0" />
                            {standard}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* Examples Section */}
            {(() => {
              const step = annotatorSteps.find(s => s.id === selectedStep);
              if (!step?.examples) return null;

              return (
                <div className="mt-6">
                  <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                    <BookOpen className="w-5 h-5 text-gray-600" />
                    Annotation Examples
                  </h4>
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                    {step.examples.map((example, idx) => (
                      <div key={idx} className="p-4 bg-white rounded-lg border">
                        <div className="mb-3">
                          <div className="text-sm font-medium text-gray-700 mb-1">Original Query:</div>
                          <code className="text-sm text-purple-600 bg-purple-50 p-2 rounded block">
                            "{example.originalQuery}"
                          </code>
                        </div>

                        {example.rewrites && (
                          <div className="mb-3">
                            <div className="text-sm font-medium text-gray-700 mb-1">Rewrites:</div>
                            {example.rewrites.map((rewrite, ridx) => (
                              <code key={ridx} className="text-sm text-purple-600 bg-purple-50 p-2 rounded block mb-1">
                                "{rewrite}"
                              </code>
                            ))}
                          </div>
                        )}

                        {example.requiredFields && (
                          <div className="mb-3">
                            <div className="text-sm font-medium text-gray-700 mb-1">Required Fields:</div>
                            <div className="text-xs bg-gray-50 p-2 rounded">
                              <pre className="text-gray-700">{JSON.stringify(example.requiredFields, null, 2)}</pre>
                            </div>
                          </div>
                        )}

                        {example.commonErrors && (
                          <div className="text-xs text-purple-400 bg-purple-50 p-2 rounded border border-purple-200">
                            <div className="font-medium mb-1">Common Issues:</div>
                            {example.commonErrors.map((error, eidx) => (
                              <div key={eidx}>• {error}</div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })()}
          </CardContent>
        </Card>
      )}

      {/* Annotator Performance Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Individual Annotator Performance */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Users className="w-5 h-5 text-purple-600" />
              Annotator Performance Analysis
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredAnnotators.map((annotator, index) => (
              <motion.div
                key={annotator.annotatorId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-semibold text-gray-900">{annotator.name}</h4>
                    <p className="text-sm text-gray-600">
                      {annotator.completedQueries}/{annotator.totalQueries} queries completed
                    </p>
                  </div>
                  <div className="text-right">
                    <div className={`text-2xl font-bold ${
                      annotator.qualityScore >= 85 ? 'text-purple-600' :
                      annotator.qualityScore >= 70 ? 'text-purple-400' : 'text-purple-600'
                    }`}>
                      {annotator.qualityScore.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500">Quality Score</div>
                  </div>
                </div>

                {/* Step Performance Breakdown */}
                <div className="grid grid-cols-5 gap-2">
                  {annotator.stepPerformance.map((stepPerf, idx) => (
                    <div key={stepPerf.stepId} className="text-center">
                      <div className="text-xs text-gray-600 mb-1">Step {idx + 1}</div>
                      <div className={`text-sm font-bold ${
                        stepPerf.accuracy >= 85 ? 'text-purple-600' :
                        stepPerf.accuracy >= 70 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {stepPerf.accuracy.toFixed(1)}%
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                        <div
                          className={`h-1 rounded-full ${
                            stepPerf.accuracy >= 85 ? 'bg-purple-500' :
                            stepPerf.accuracy >= 70 ? 'bg-purple-500' : 'bg-purple-500'
                          }`}
                          style={{ width: `${stepPerf.accuracy}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                {/* Recent Activity */}
                <div className="mt-4">
                  <div className="text-sm font-medium text-gray-700 mb-2">Recent Activity:</div>
                  <div className="space-y-1">
                    {annotator.recentActivity.slice(0, 3).map((activity, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        {getActivityStatusIcon(activity.status)}
                        <span className="text-gray-600">{activity.timestamp}</span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-700">{activity.action}</span>
                        <code className="text-purple-600 bg-purple-50 px-1 rounded">"{activity.queryText}"</code>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Quality Issues by Step */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-purple-400" />
              Quality Issues by Step
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {stepQualityMetrics.map((stepMetric, index) => (
              <motion.div
                key={stepMetric.stepId}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-3 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-2">
                  <h4 className="font-semibold text-gray-900 text-sm">{stepMetric.stepName}</h4>
                  <div className={`text-lg font-bold ${
                    stepMetric.overallAccuracy >= 85 ? 'text-purple-600' :
                    stepMetric.overallAccuracy >= 70 ? 'text-purple-400' : 'text-purple-600'
                  }`}>
                    {stepMetric.overallAccuracy.toFixed(1)}%
                  </div>
                </div>

                <div className="text-xs text-gray-600 mb-2">
                  Target: {stepMetric.target.toFixed(1)}%
                </div>

                <div className="space-y-2">
                  {stepMetric.commonErrors.slice(0, 3).map((error, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-xs">
                      {getImpactIcon(error.impact)}
                      <span className="flex-1 text-gray-700">{error.errorType}</span>
                      <span className="font-medium text-gray-900">{error.frequency}</span>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AnnotatorWorkflowDashboard;
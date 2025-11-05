/**
 * Aquamarine Annotator Workflow Dashboard
 *
 * Complete representation of the app store annotation workflow for Isaac Aquamarine project
 * Including 3-step process, dual rewriting, category classification, and quality metrics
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
  PenTool,
  Smartphone,
  Globe2,
  Store,
  AppWindow
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Aquamarine Workflow Interfaces
interface AquamarineStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  requirements: string[];
  commonMistakes: string[];
  qualityStandards: string[];
  examples: AquamarineExample[];
}

interface AquamarineExample {
  originalQuery: string;
  category?: string;
  webRewrite?: string;
  appStoreRewrite?: string;
  intendedGenre?: string;
  targetUsers?: string[];
  requestedAttributes?: string[];
  commonErrors?: string[];
  qaComment?: string;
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

interface CategoryMetrics {
  category: string;
  totalQueries: number;
  accuracy: number;
  commonErrors: {
    errorType: string;
    frequency: number;
    impact: 'high' | 'medium' | 'low';
  }[];
}

interface RewriteQualityMetrics {
  platform: 'web' | 'app_store';
  overallAccuracy: number;
  target: number;
  commonErrors: {
    errorType: string;
    frequency: number;
    impact: 'high' | 'medium' | 'low';
    example: string;
  }[];
}

export const AquamarineWorkflowDashboard: React.FC = () => {
  const [selectedStep, setSelectedStep] = useState('overview');
  const [selectedAnnotator, setSelectedAnnotator] = useState('all');
  const [expandedSections, setExpandedSections] = useState<string[]>(['workflow']);

  // 3-Step Aquamarine Workflow
  const aquamarineSteps: AquamarineStep[] = [
    {
      id: 'step1-categorization',
      stepNumber: 1,
      title: 'Query Analysis & Categorization',
      description: 'Analyze app store queries and classify them into the correct main category based on user intent',
      requirements: [
        'Choose primary category: Genre, Targeted User Group, Task Oriented, or Mixed Categories',
        'Identify intended genre (Game: Baseball, App: Music, etc.)',
        'Determine query class: Functional, App Navigational, or Developer Navigational',
        'Mark poor matches when query doesn\'t fit standard categories'
      ],
      commonMistakes: [
        'Confusing Genre vs Targeted User Group classification',
        'Missing poor match flags for unusual queries',
        'Wrong sub-category selection within main categories',
        'Not understanding app vs game distinctions'
      ],
      qualityStandards: [
        'Correct primary category selection',
        'Accurate intended genre identification',
        'Proper query class assignment',
        'Appropriate poor match flagging'
      ],
      examples: [
        {
          originalQuery: 'baby piano & kids music games',
          category: 'Targeted User Group',
          intendedGenre: 'App: Music',
          targetUsers: ['kids'],
          requestedAttributes: ['piano'],
          commonErrors: ['Could be misclassified as Genre instead of User Group']
        },
        {
          originalQuery: 'best car games puzzle & sounds',
          category: 'Genre',
          intendedGenre: 'Game: Puzzle',
          requestedAttributes: ['sound effects'],
          commonErrors: ['Grammar issues in original not flagged']
        },
        {
          originalQuery: 'big rigs over the road racing',
          category: 'Genre',
          intendedGenre: 'Game: Racing',
          commonErrors: ['Should be App Navigational - this is a specific game title']
        }
      ]
    },
    {
      id: 'step2-field-annotation',
      stepNumber: 2,
      title: 'Field Annotation & Metadata',
      description: 'Complete detailed field annotations including target users, features, constraints, and task identification',
      requirements: [
        'Fill target_user_groups when query specifies audience',
        'Identify requested_contents (specific apps, games, or content)',
        'Note requested_features (offline, no ads, customization, etc.)',
        'Mark time_constraints (2024, this year, recent, etc.)',
        'Specify intended_tasks for task-oriented queries'
      ],
      commonMistakes: [
        'Adding labels when not explicitly mentioned in query',
        'Missing obvious user group specifications',
        'Not capturing specific app/game references',
        'Forgetting to mark time-related constraints',
        'Grammar errors not corrected in intended_genre_free_text'
      ],
      qualityStandards: [
        'Only add fields that are explicitly mentioned or clearly implied',
        'Correct grammar and spelling in free text fields',
        'Complete coverage of all relevant metadata',
        'Accurate task identification for functional queries'
      ],
      examples: [
        {
          originalQuery: 'meditation apps for beginners to reduce stress',
          targetUsers: ['beginners'],
          requestedAttributes: ['meditation'],
          intendedGenre: 'App: Mindfulness Practices',
          qaComment: 'All fields correctly identified'
        },
        {
          originalQuery: 'games for kids with no adds',
          targetUsers: ['kids'],
          requestedAttributes: ['no ads'],
          commonErrors: ['Original has "adds" instead of "ads" - should be corrected']
        },
        {
          originalQuery: 'best workout trackers this year',
          requestedAttributes: ['workout trackers'],
          intendedGenre: 'App: Fitness',
          qaComment: 'Added time constraint: 2024'
        }
      ]
    },
    {
      id: 'step3-dual-rewriting',
      stepNumber: 3,
      title: 'Dual Platform Rewriting',
      description: 'Create optimized rewrites for both web search and app store search with platform-specific requirements',
      requirements: [
        'Web rewrite: Can be longer and more descriptive',
        'App store rewrite: Must be concise, keyword-focused',
        'Both must preserve original intent and meaning',
        'Fix grammar and spelling errors from original',
        'Use platform-appropriate language and structure'
      ],
      commonMistakes: [
        'Web rewrites being too verbose or wordy',
        'App store rewrites not being concise enough',
        'Changing the original meaning during rewriting',
        'Not correcting grammar/spelling from original query',
        'Using subjective adjectives like "best" or "top"'
      ],
      qualityStandards: [
        'Web: Clear, descriptive, search-engine friendly',
        'App Store: Concise, keyword-based, under 6 words typically',
        'Both preserve essential meaning and intent',
        'Grammar and spelling corrected from original',
        'No subjective or promotional language'
      ],
      examples: [
        {
          originalQuery: 'baby piano & kids music games',
          webRewrite: 'iOS kids\' music games',
          appStoreRewrite: 'kids piano music game',
          commonErrors: ['Web rewrite marked as ambiguous and overly verbose']
        },
        {
          originalQuery: 'best daily planner apps for college students',
          webRewrite: 'college student daily planner app iOS',
          appStoreRewrite: 'college daily planner',
          commonErrors: ['App store rewrite not specific enough']
        },
        {
          originalQuery: 'games by indie developers',
          webRewrite: 'iOS indie games app',
          appStoreRewrite: 'indie games',
          qaComment: 'Good concise rewrites preserving meaning'
        }
      ]
    }
  ];

  // Sample Annotator Performance Data
  const annotatorPerformance: AnnotatorPerformance[] = [
    {
      annotatorId: 'ann_001',
      name: 'Sarah Chen',
      totalQueries: 45,
      completedQueries: 42,
      qualityScore: 87.3,
      stepPerformance: [
        { stepId: 'step1-categorization', accuracy: 91.2, commonIssues: ['Genre vs User Group confusion'] },
        { stepId: 'step2-field-annotation', accuracy: 85.7, commonIssues: ['Missing time constraints'] },
        { stepId: 'step3-dual-rewriting', accuracy: 85.0, commonIssues: ['Web rewrites too verbose'] }
      ],
      recentActivity: [
        { timestamp: '2 hrs ago', action: 'Completed categorization', queryText: 'meditation apps for stress', status: 'completed' },
        { timestamp: '3 hrs ago', action: 'Flagged rewrite quality', queryText: 'best fitness trackers', status: 'flagged' },
        { timestamp: '4 hrs ago', action: 'Submitted annotation', queryText: 'kids drawing games', status: 'completed' }
      ]
    },
    {
      annotatorId: 'ann_002',
      name: 'Mike Rodriguez',
      totalQueries: 38,
      completedQueries: 35,
      qualityScore: 92.1,
      stepPerformance: [
        { stepId: 'step1-categorization', accuracy: 94.3, commonIssues: ['Poor match identification'] },
        { stepId: 'step2-field-annotation', accuracy: 91.4, commonIssues: ['Grammar corrections'] },
        { stepId: 'step3-dual-rewriting', accuracy: 90.6, commonIssues: ['App store length'] }
      ],
      recentActivity: [
        { timestamp: '1 hr ago', action: 'Completed dual rewrite', queryText: 'language learning apps', status: 'completed' },
        { timestamp: '2 hrs ago', action: 'Fixed categorization', queryText: 'puzzle games for seniors', status: 'completed' },
        { timestamp: '3 hrs ago', action: 'Rejected for review', queryText: 'productivity apps 2024', status: 'rejected' }
      ]
    },
    {
      annotatorId: 'ann_003',
      name: 'Lisa Wang',
      totalQueries: 41,
      completedQueries: 39,
      qualityScore: 79.8,
      stepPerformance: [
        { stepId: 'step1-categorization', accuracy: 82.5, commonIssues: ['Category selection', 'Poor match flags'] },
        { stepId: 'step2-field-annotation', accuracy: 78.2, commonIssues: ['Missing labels', 'Over-annotation'] },
        { stepId: 'step3-dual-rewriting', accuracy: 78.7, commonIssues: ['Meaning preservation', 'Conciseness'] }
      ],
      recentActivity: [
        { timestamp: '30 min ago', action: 'Completed annotation', queryText: 'photo editing tools', status: 'completed' },
        { timestamp: '1 hr ago', action: 'Flagged category', queryText: 'educational games kids', status: 'flagged' },
        { timestamp: '2 hrs ago', action: 'Submitted rewrite', queryText: 'music streaming apps', status: 'completed' }
      ]
    }
  ];

  // Category Performance Metrics
  const categoryMetrics: CategoryMetrics[] = [
    {
      category: 'Genre',
      totalQueries: 52,
      accuracy: 88.4,
      commonErrors: [
        { errorType: 'Game vs App distinction confusion', frequency: 8, impact: 'medium' },
        { errorType: 'Sub-category wrong selection', frequency: 4, impact: 'low' },
        { errorType: 'Missing poor match flag', frequency: 3, impact: 'medium' }
      ]
    },
    {
      category: 'Targeted User Group',
      totalQueries: 34,
      accuracy: 85.3,
      commonErrors: [
        { errorType: 'Age group specification missing', frequency: 5, impact: 'medium' },
        { errorType: 'Professional vs general users', frequency: 3, impact: 'low' },
        { errorType: 'Demographic assumptions added', frequency: 2, impact: 'high' }
      ]
    },
    {
      category: 'Task Oriented',
      totalQueries: 28,
      accuracy: 82.1,
      commonErrors: [
        { errorType: 'Task vs feature confusion', frequency: 4, impact: 'medium' },
        { errorType: 'Missing task specification', frequency: 3, impact: 'high' },
        { errorType: 'Too broad task definition', frequency: 2, impact: 'low' }
      ]
    },
    {
      category: 'Mixed Categories',
      totalQueries: 24,
      accuracy: 79.2,
      commonErrors: [
        { errorType: 'Should be single category', frequency: 4, impact: 'medium' },
        { errorType: 'Missing secondary aspect', frequency: 3, impact: 'medium' },
        { errorType: 'Category priority wrong', frequency: 2, impact: 'low' }
      ]
    }
  ];

  // Rewrite Quality Metrics
  const rewriteQualityMetrics: RewriteQualityMetrics[] = [
    {
      platform: 'web',
      overallAccuracy: 84.7,
      target: 90.0,
      commonErrors: [
        {
          errorType: 'Overly Verbose',
          frequency: 19,
          impact: 'medium',
          example: '"iOS app for hotel and resort reservation" → "hotel reservations"'
        },
        {
          errorType: 'Grammatical Errors',
          frequency: 7,
          impact: 'low',
          example: 'Not fixing "VR Chat" to "VRChat" in rewrite'
        },
        {
          errorType: 'Query Misinterpretation',
          frequency: 5,
          impact: 'high',
          example: '"driving game" → "racing game" (different meanings)'
        },
        {
          errorType: 'Subjective Adjectives',
          frequency: 3,
          impact: 'medium',
          example: 'Using "top ranked" or "best" in rewrites'
        }
      ]
    },
    {
      platform: 'app_store',
      overallAccuracy: 89.2,
      target: 95.0,
      commonErrors: [
        {
          errorType: 'Overly Verbose',
          frequency: 12,
          impact: 'high',
          example: '"kids archery games" → "archery kids games" (too many words)'
        },
        {
          errorType: 'Grammatical Errors',
          frequency: 10,
          impact: 'low',
          example: 'Spelling mistakes not corrected from original'
        },
        {
          errorType: 'Query Misinterpretation',
          frequency: 5,
          impact: 'high',
          example: 'Changing core meaning for brevity'
        },
        {
          errorType: 'Not App Store Format',
          frequency: 3,
          impact: 'medium',
          example: 'Using web search language instead of keywords'
        }
      ]
    }
  ];

  const getStepStatusColor = (accuracy: number) => {
    if (accuracy >= 90) return 'text-purple-600 bg-purple-50 border-purple-200';
    if (accuracy >= 80) return 'text-purple-400 bg-purple-50 border-purple-200';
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

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'Genre': return <Tag className="w-4 h-4 text-purple-600" />;
      case 'Targeted User Group': return <Users className="w-4 h-4 text-purple-600" />;
      case 'Task Oriented': return <Target className="w-4 h-4 text-purple-600" />;
      case 'Mixed Categories': return <Layers className="w-4 h-4 text-purple-400" />;
      default: return <Tag className="w-4 h-4 text-gray-600" />;
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform) {
      case 'web': return <Globe2 className="w-5 h-5 text-purple-600" />;
      case 'app_store': return <Smartphone className="w-5 h-5 text-purple-600" />;
      default: return <Globe className="w-5 h-5 text-gray-600" />;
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
          <div className="p-3 bg-gradient-to-br from-teal-500 to-blue-600 rounded-xl">
            <Store className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Aquamarine Workflow Dashboard</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>Isaac Aquamarine App Store Project</span>
              <span>•</span>
              <span>3-Step Annotation Process</span>
              <span>•</span>
              <span>Dual Platform Optimization</span>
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

      {/* 3-Step Workflow Overview */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ClipboardList className="w-5 h-5 text-purple-600" />
            App Store Annotation Workflow (3 Steps)
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {aquamarineSteps.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-6 rounded-lg border-2 cursor-pointer transition-all ${
                  selectedStep === step.id
                    ? 'border-purple-500 bg-purple-50'
                    : 'border-gray-200 bg-white hover:border-purple-300'
                }`}
                onClick={() => setSelectedStep(step.id)}
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                    <span className="text-purple-600 font-bold text-lg">{step.stepNumber}</span>
                  </div>
                  <h3 className="font-bold text-gray-900">{step.title}</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">{step.description}</p>

                {/* Step Quality Score */}
                <div className="mb-4">
                  <div className="flex items-center justify-between text-sm mb-1">
                    <span className="text-gray-600">Accuracy</span>
                    <span className="font-semibold">
                      {index === 0 ? '88.4%' : index === 1 ? '84.1%' : '86.9%'}
                    </span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        index === 0 ? 'bg-purple-500' : index === 1 ? 'bg-purple-500' : 'bg-purple-500'
                      }`}
                      style={{
                        width: `${index === 0 ? 88.4 : index === 1 ? 84.1 : 86.9}%`
                      }}
                    />
                  </div>
                </div>

                {/* Common Issues */}
                <div className="text-xs text-gray-500">
                  <div className="font-medium mb-1">Common Issues:</div>
                  <ul className="space-y-1">
                    {step.commonMistakes.slice(0, 2).map((mistake, idx) => (
                      <li key={idx} className="flex items-start gap-1">
                        <span className="text-purple-400 mt-0.5">•</span>
                        <span>{mistake}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Category Performance Analysis */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-purple-600" />
              Category Classification Performance
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {categoryMetrics.map((category, index) => (
              <motion.div
                key={category.category}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {getCategoryIcon(category.category)}
                    <h4 className="font-semibold text-gray-900">{category.category}</h4>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${
                      category.accuracy >= 85 ? 'text-purple-600' :
                      category.accuracy >= 80 ? 'text-purple-400' : 'text-purple-600'
                    }`}>
                      {category.accuracy.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500">{category.totalQueries} queries</div>
                  </div>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                  <div
                    className={`h-2 rounded-full ${
                      category.accuracy >= 85 ? 'bg-purple-500' :
                      category.accuracy >= 80 ? 'bg-purple-500' : 'bg-purple-500'
                    }`}
                    style={{ width: `${category.accuracy}%` }}
                  />
                </div>

                <div className="space-y-2">
                  {category.commonErrors.slice(0, 2).map((error, idx) => (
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

        {/* Dual Platform Rewrite Quality */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Edit className="w-5 h-5 text-purple-600" />
              Dual Platform Rewrite Quality
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {rewriteQualityMetrics.map((platform, index) => (
              <motion.div
                key={platform.platform}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getPlatformIcon(platform.platform)}
                    <div>
                      <h4 className="font-semibold text-gray-900 capitalize">
                        {platform.platform === 'app_store' ? 'App Store' : 'Web'} Rewrites
                      </h4>
                      <div className="text-xs text-gray-500">
                        Target: {platform.target}%
                      </div>
                    </div>
                  </div>
                  <div className={`text-xl font-bold ${
                    platform.overallAccuracy >= 85 ? 'text-purple-600' :
                    platform.overallAccuracy >= 80 ? 'text-purple-400' : 'text-purple-600'
                  }`}>
                    {platform.overallAccuracy.toFixed(1)}%
                  </div>
                </div>

                <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                  <div
                    className={`h-3 rounded-full ${
                      platform.overallAccuracy >= 85 ? 'bg-purple-500' :
                      platform.overallAccuracy >= 80 ? 'bg-purple-500' : 'bg-purple-500'
                    }`}
                    style={{ width: `${(platform.overallAccuracy / platform.target) * 100}%` }}
                  />
                </div>

                <div className="space-y-3">
                  {platform.commonErrors.slice(0, 3).map((error, idx) => (
                    <div key={idx} className="p-2 bg-gray-50 rounded text-xs">
                      <div className="flex items-center gap-2 mb-1">
                        {getImpactIcon(error.impact)}
                        <span className="font-medium text-gray-900">{error.errorType}</span>
                        <span className="text-gray-500">({error.frequency})</span>
                      </div>
                      <div className="text-gray-600 italic pl-6">
                        Example: {error.example}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Annotator Performance Tracking */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            Annotator Performance Tracking
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredAnnotators.map((annotator, index) => (
              <motion.div
                key={annotator.annotatorId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-6 bg-white rounded-lg border hover:shadow-lg transition-shadow"
              >
                {/* Annotator Header */}
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900">{annotator.name}</h3>
                    <div className="text-sm text-gray-500">
                      {annotator.completedQueries}/{annotator.totalQueries} completed
                    </div>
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
                <div className="grid grid-cols-3 gap-2 mb-4">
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
                <div>
                  <div className="text-sm font-medium text-gray-700 mb-2">Recent Activity:</div>
                  <div className="space-y-1">
                    {annotator.recentActivity.slice(0, 3).map((activity, idx) => (
                      <div key={idx} className="flex items-center gap-2 text-xs">
                        {getActivityStatusIcon(activity.status)}
                        <span className="text-gray-600">{activity.timestamp}</span>
                        <span className="text-gray-500">•</span>
                        <span className="text-gray-700">{activity.action}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Real Examples Section */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-purple-400" />
            Real Project Examples
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Good Examples */}
            <div>
              <h4 className="font-semibold text-purple-600 mb-4 flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Good Annotations
              </h4>
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="font-medium text-gray-900 mb-2">
                    Query: "meditation apps for beginners to reduce stress"
                  </div>
                  <div className="text-sm space-y-1">
                    <div><strong>Category:</strong> Genre</div>
                    <div><strong>Target Users:</strong> beginners</div>
                    <div><strong>Intended Genre:</strong> App: Mindfulness Practices</div>
                    <div><strong>Web Rewrite:</strong> meditation apps for stress reduction beginners</div>
                    <div><strong>App Store:</strong> meditation stress relief apps</div>
                  </div>
                  <div className="text-xs text-purple-700 mt-2">
                    ✓ All fields correctly identified and rewrites preserve meaning
                  </div>
                </div>

                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="font-medium text-gray-900 mb-2">
                    Query: "games by indie developers"
                  </div>
                  <div className="text-sm space-y-1">
                    <div><strong>Category:</strong> Genre</div>
                    <div><strong>Intended Developer:</strong> indie</div>
                    <div><strong>Web Rewrite:</strong> iOS indie games app</div>
                    <div><strong>App Store:</strong> indie games</div>
                  </div>
                  <div className="text-xs text-purple-700 mt-2">
                    ✓ Good concise rewrites preserving meaning, proper developer field usage
                  </div>
                </div>
              </div>
            </div>

            {/* Error Examples */}
            <div>
              <h4 className="font-semibold text-purple-600 mb-4 flex items-center gap-2">
                <XCircle className="w-4 h-4" />
                Common Errors
              </h4>
              <div className="space-y-4">
                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="font-medium text-gray-900 mb-2">
                    Query: "baby piano & kids music games"
                  </div>
                  <div className="text-sm space-y-1">
                    <div><strong>Error:</strong> Web rewrite too verbose and ambiguous</div>
                    <div><strong>Wrong:</strong> "iOS kids' music games with piano features"</div>
                    <div><strong>Better:</strong> "kids piano music games"</div>
                  </div>
                  <div className="text-xs text-purple-700 mt-2">
                    ✗ Web rewrite should be concise but descriptive, not overly wordy
                  </div>
                </div>

                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="font-medium text-gray-900 mb-2">
                    Query: "big rigs over the road racing"
                  </div>
                  <div className="text-sm space-y-1">
                    <div><strong>Error:</strong> Wrong category classification</div>
                    <div><strong>Wrong:</strong> Genre (Game: Racing)</div>
                    <div><strong>Better:</strong> App Navigational (specific game title)</div>
                  </div>
                  <div className="text-xs text-purple-700 mt-2">
                    ✗ "Big Rigs Over the Road Racing" is a specific game name, not a genre request
                  </div>
                </div>

                <div className="p-4 bg-purple-50 rounded-lg border border-purple-200">
                  <div className="font-medium text-gray-900 mb-2">
                    Query: "games for kids with no adds"
                  </div>
                  <div className="text-sm space-y-1">
                    <div><strong>Error:</strong> Spelling not corrected in annotation</div>
                    <div><strong>Wrong:</strong> "adds" left uncorrected</div>
                    <div><strong>Better:</strong> Should be "ads" in intended_genre_free_text</div>
                  </div>
                  <div className="text-xs text-purple-700 mt-2">
                    ✗ Always fix spelling and grammar errors from original query
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

    </div>
  );
};
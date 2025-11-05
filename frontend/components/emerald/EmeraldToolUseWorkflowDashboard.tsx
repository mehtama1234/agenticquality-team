/**
 * Emerald Tool Use Workflow Dashboard
 *
 * Complete representation of the LLM tool use fine-tuning workflow for Isaac Emerald project
 * Including 4-step tool use process, 35-category domain tracking, and penalty-based quality system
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
  AppWindow,
  Wrench,
  Cpu,
  Network,
  Terminal,
  Function,
  Calculator,
  Bot,
  Cog,
  Link,
  Sparkles,
  Briefcase,
  Circle,
  DollarSign
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Emerald Tool Use Interfaces
interface ToolUseStep {
  id: string;
  stepNumber: number;
  title: string;
  description: string;
  requirements: string[];
  commonMistakes: string[];
  qualityStandards: string[];
  examples: ToolUseExample[];
}

interface ToolUseExample {
  userQuery: string;
  toolSelected?: string;
  parameters?: any;
  reasoning?: string;
  response?: string;
  errorCategory?: string;
  penalty?: number;
  feedback?: string;
  isGoodExample: boolean;
}

interface DomainPerformance {
  domain: string;
  description: string;
  totalConversations: number;
  successRate: number;
  avgPenalty: number;
  commonErrors: {
    errorType: string;
    frequency: number;
    avgPenalty: number;
  }[];
  toolsUsed: string[];
}

interface QualityMetrics {
  errorCategory: string;
  totalOccurrences: number;
  avgPenalty: number;
  impactLevel: 'high' | 'medium' | 'low';
  examples: {
    issue: string;
    penalty: number;
    feedback: string;
  }[];
}

interface AnnotatorPerformance {
  annotatorId: string;
  name: string;
  totalConversations: number;
  completedConversations: number;
  avgQualityScore: number;
  totalPenalties: number;
  stepPerformance: {
    stepId: string;
    accuracy: number;
    avgPenalty: number;
  }[];
  recentActivity: {
    timestamp: string;
    action: string;
    query: string;
    status: 'approved' | 'penalized' | 'major_revision';
    penalty: number;
  }[];
}

export const EmeraldToolUseWorkflowDashboard: React.FC = () => {
  const [selectedStep, setSelectedStep] = useState('overview');
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [selectedAnnotator, setSelectedAnnotator] = useState('all');
  const [expandedSections, setExpandedSections] = useState<string[]>(['workflow']);

  // 4-Step Tool Use Workflow
  const toolUseSteps: ToolUseStep[] = [
    {
      id: 'step1-query-analysis',
      stepNumber: 1,
      title: 'Query Analysis & Understanding',
      description: 'Analyze user query to understand intent, domain, and required tool capabilities',
      requirements: [
        'Identify the core question or task in the user query',
        'Determine which domain(s) the query belongs to (Business, Finance, Entertainment, etc.)',
        'Assess complexity level and multi-step requirements',
        'Check for any ambiguous or unclear elements'
      ],
      commonMistakes: [
        'Misunderstanding the primary intent of complex queries',
        'Incorrectly categorizing cross-domain queries',
        'Missing implicit requirements in the question',
        'Not recognizing when clarification is needed'
      ],
      qualityStandards: [
        'Clear identification of user intent',
        'Accurate domain classification',
        'Recognition of complexity level',
        'Proper handling of ambiguous queries'
      ],
      examples: [
        {
          userQuery: 'Do marine biologists have a higher median salary in Seattle or Honolulu?',
          toolSelected: 'JSearch - Estimated Salary',
          reasoning: 'Need to compare salary data for marine biologists in two specific cities',
          isGoodExample: true
        },
        {
          userQuery: 'Which car has more acceleration, Toyota Rav4 or Ford Explorer?',
          toolSelected: 'Car API - Engines',
          reasoning: 'Need vehicle performance data to compare acceleration metrics',
          isGoodExample: false,
          errorCategory: 'Function - No errors',
          feedback: 'Confused acceleration with torque - need to clarify measurement units'
        }
      ]
    },
    {
      id: 'step2-tool-selection',
      stepNumber: 2,
      title: 'Tool Selection & Planning',
      description: 'Choose appropriate tools/APIs and plan the sequence of function calls needed',
      requirements: [
        'Select the most appropriate API(s) for the query domain',
        'Plan the sequence of tool calls for multi-step queries',
        'Consider data dependencies between different API calls',
        'Validate tool availability and capabilities'
      ],
      commonMistakes: [
        'Choosing wrong API for the query type',
        'Not planning multi-step tool sequences properly',
        'Missing dependencies between sequential API calls',
        'Using more tools than necessary for simple queries'
      ],
      qualityStandards: [
        'Optimal tool selection for query type',
        'Logical sequence planning for multi-step queries',
        'Efficient use of available APIs',
        'Proper consideration of tool limitations'
      ],
      examples: [
        {
          userQuery: 'Which movie is longer, Wonka or Charlie and the Chocolate Factory?',
          toolSelected: 'Online Movie Database - title/find',
          reasoning: 'Need to look up runtime information for both movies to compare',
          isGoodExample: true
        },
        {
          userQuery: 'What is 5 ^ 4?',
          toolSelected: 'Code Interpreter',
          reasoning: 'Mathematical calculation best handled with code execution',
          isGoodExample: true
        }
      ]
    },
    {
      id: 'step3-parameter-setting',
      stepNumber: 3,
      title: 'Parameter Configuration & Execution',
      description: 'Set correct parameters for selected tools and execute API calls properly',
      requirements: [
        'Extract relevant search terms and parameters from user query',
        'Format parameters according to API specifications',
        'Handle special characters and encoding properly',
        'Execute calls in the correct sequence for multi-step workflows'
      ],
      commonMistakes: [
        'Using incorrect parameter values or formats',
        'Missing required parameters for API calls',
        'Improper handling of special characters in queries',
        'Wrong execution order in multi-step workflows'
      ],
      qualityStandards: [
        'Accurate parameter extraction from queries',
        'Proper API parameter formatting',
        'Correct handling of special cases',
        'Optimal execution sequence'
      ],
      examples: [
        {
          userQuery: 'Toyota Rav4 engine specifications',
          parameters: { make: 'Toyota', model: 'Rav4' },
          reasoning: 'Extract make and model for Car API call',
          isGoodExample: true
        },
        {
          userQuery: 'Best restaurants near me',
          parameters: { location: 'user_location', type: 'restaurant' },
          reasoning: 'Need location context for local search',
          errorCategory: 'Parameter - Wrong parameter',
          penalty: 0.75,
          feedback: 'Missing specific location - "near me" needs geographic context',
          isGoodExample: false
        }
      ]
    },
    {
      id: 'step4-response-generation',
      stepNumber: 4,
      title: 'Response Generation & Quality Check',
      description: 'Generate coherent responses based on API results with proper reasoning and formatting',
      requirements: [
        'Synthesize information from multiple API calls if needed',
        'Provide clear reasoning for conclusions drawn',
        'Format responses with proper grammar and style',
        'Include appropriate units, currency symbols, and technical details'
      ],
      commonMistakes: [
        'Poor grammar or spelling in final responses',
        'Missing or incorrect units/currency formatting',
        'Unclear reasoning or logic in explanations',
        'Not synthesizing multi-step results properly'
      ],
      qualityStandards: [
        'Clear, well-structured responses',
        'Proper grammar and professional language',
        'Accurate formatting of numbers, units, currencies',
        'Logical reasoning explanations'
      ],
      examples: [
        {
          userQuery: 'Do marine biologists have a higher median salary in Seattle or Honolulu?',
          response: 'The median marine biologist salary is higher in Seattle than Honolulu. The median salary is $47,514 in Seattle, and $38,691 in Honolulu.',
          reasoning: 'Compared salary data from two cities and provided clear conclusion',
          isGoodExample: true
        },
        {
          userQuery: 'Same query as above',
          response: 'The median salary is 47514 in Seattle, and 38691 in Honolulu.',
          errorCategory: 'Comment - Bad grammar/spelling',
          penalty: 0.25,
          feedback: 'Currency symbol $ should come before the value, not after',
          isGoodExample: false
        }
      ]
    }
  ];

  // 35 Domain Categories (based on real Emerald data)
  const domainPerformance: DomainPerformance[] = [
    {
      domain: 'Business',
      description: 'E-Commerce, Data, Finance related queries',
      totalConversations: 45,
      successRate: 87.8,
      avgPenalty: 0.12,
      commonErrors: [
        { errorType: 'Prompt - Grammar', frequency: 3, avgPenalty: 0.5 },
        { errorType: 'Parameter formatting', frequency: 2, avgPenalty: 0.3 }
      ],
      toolsUsed: ['Business API', 'Finance Data', 'E-commerce Tools']
    },
    {
      domain: 'Entertainment',
      description: 'Movies, TV, Music, Sports, Games',
      totalConversations: 38,
      successRate: 92.1,
      avgPenalty: 0.08,
      commonErrors: [
        { errorType: 'Comment - Grammar/spelling', frequency: 2, avgPenalty: 0.25 },
        { errorType: 'Function selection', frequency: 1, avgPenalty: 0.0 }
      ],
      toolsUsed: ['Movie Database', 'Music API', 'Sports Data']
    },
    {
      domain: 'Finance',
      description: 'Stocks, General Finance, Cryptocurrency',
      totalConversations: 28,
      successRate: 85.7,
      avgPenalty: 0.18,
      commonErrors: [
        { errorType: 'Currency formatting', frequency: 4, avgPenalty: 0.25 },
        { errorType: 'Unit specification', frequency: 3, avgPenalty: 0.3 }
      ],
      toolsUsed: ['Stock API', 'Financial Data', 'Crypto API']
    },
    {
      domain: 'Education',
      description: 'Games, Language, Data, Tools',
      totalConversations: 22,
      successRate: 90.9,
      avgPenalty: 0.09,
      commonErrors: [
        { errorType: 'Prompt clarity', frequency: 2, avgPenalty: 0.4 },
        { errorType: 'Tool selection', frequency: 1, avgPenalty: 0.0 }
      ],
      toolsUsed: ['Education API', 'Language Tools', 'Learning Data']
    },
    {
      domain: 'Data & Analytics',
      description: 'General data processing and analysis',
      totalConversations: 35,
      successRate: 88.6,
      avgPenalty: 0.14,
      commonErrors: [
        { errorType: 'Parameter specification', frequency: 3, avgPenalty: 0.5 },
        { errorType: 'Code execution', frequency: 2, avgPenalty: 0.2 }
      ],
      toolsUsed: ['Code Interpreter', 'Data API', 'Analytics Tools']
    }
  ];

  // Quality Metrics (based on real 39 QA feedback records)
  const qualityMetrics: QualityMetrics[] = [
    {
      errorCategory: 'Prompt - Grammar',
      totalOccurrences: 8,
      avgPenalty: 0.5,
      impactLevel: 'medium',
      examples: [
        {
          issue: 'Incorrect verb tense or sentence structure',
          penalty: 0.5,
          feedback: 'Would not recommend using \' for feet. "ft" or feet would be better'
        }
      ]
    },
    {
      errorCategory: 'Comment - Bad grammar/spelling',
      totalOccurrences: 2,
      avgPenalty: 0.25,
      impactLevel: 'low',
      examples: [
        {
          issue: 'Currency symbol placement incorrect',
          penalty: 0.25,
          feedback: 'Currency symbol $ should come before the value, not after'
        }
      ]
    },
    {
      errorCategory: 'Function - No errors',
      totalOccurrences: 7,
      avgPenalty: 0.0,
      impactLevel: 'low',
      examples: [
        {
          issue: 'Technical clarification needed but function choice correct',
          penalty: 0.0,
          feedback: '5,000 and 3,500 of what? Acceleration vs torque units unclear'
        }
      ]
    },
    {
      errorCategory: 'Parameter - Wrong parameter',
      totalOccurrences: 1,
      avgPenalty: 0.75,
      impactLevel: 'high',
      examples: [
        {
          issue: 'Incorrect API parameter selection or formatting',
          penalty: 0.75,
          feedback: 'Wrong parameter type or missing required parameter'
        }
      ]
    },
    {
      errorCategory: 'Prompt - Overall prompt bad - rewritten',
      totalOccurrences: 1,
      avgPenalty: 1.75,
      impactLevel: 'high',
      examples: [
        {
          issue: 'Complete prompt overhaul required',
          penalty: 1.75,
          feedback: 'Prompt structure and intent completely unclear'
        }
      ]
    }
  ];

  // Sample Annotator Performance (LLM Training Data Creators)
  const annotatorPerformance: AnnotatorPerformance[] = [
    {
      annotatorId: 'conv_001',
      name: 'Michael Wien',
      totalConversations: 15,
      completedConversations: 14,
      avgQualityScore: 0.89,
      totalPenalties: 1.65,
      stepPerformance: [
        { stepId: 'step1-query-analysis', accuracy: 92.3, avgPenalty: 0.05 },
        { stepId: 'step2-tool-selection', accuracy: 90.0, avgPenalty: 0.10 },
        { stepId: 'step3-parameter-setting', accuracy: 85.7, avgPenalty: 0.15 },
        { stepId: 'step4-response-generation', accuracy: 88.9, avgPenalty: 0.12 }
      ],
      recentActivity: [
        { timestamp: '2 hrs ago', action: 'Completed conversation', query: 'Marine biologist salaries', status: 'penalized', penalty: 0.25 },
        { timestamp: '4 hrs ago', action: 'Tool use sequence', query: 'Movie runtime comparison', status: 'approved', penalty: 0.0 },
        { timestamp: '6 hrs ago', action: 'Multi-step reasoning', query: 'Car acceleration data', status: 'penalized', penalty: 0.0 }
      ]
    },
    {
      annotatorId: 'conv_002',
      name: 'Li Zhang',
      totalConversations: 12,
      completedConversations: 12,
      avgQualityScore: 0.94,
      totalPenalties: 0.75,
      stepPerformance: [
        { stepId: 'step1-query-analysis', accuracy: 95.8, avgPenalty: 0.02 },
        { stepId: 'step2-tool-selection', accuracy: 94.1, avgPenalty: 0.05 },
        { stepId: 'step3-parameter-setting', accuracy: 91.7, avgPenalty: 0.08 },
        { stepId: 'step4-response-generation', accuracy: 95.0, avgPenalty: 0.03 }
      ],
      recentActivity: [
        { timestamp: '1 hr ago', action: 'Code execution', query: 'Mathematical calculation', status: 'approved', penalty: 0.0 },
        { timestamp: '3 hrs ago', action: 'API parameter setup', query: 'Stock price lookup', status: 'approved', penalty: 0.0 },
        { timestamp: '5 hrs ago', action: 'Response generation', query: 'Restaurant search', status: 'penalized', penalty: 0.25 }
      ]
    },
    {
      annotatorId: 'conv_003',
      name: 'Akiko Yeckley',
      totalConversations: 18,
      completedConversations: 16,
      avgQualityScore: 0.82,
      totalPenalties: 3.25,
      stepPerformance: [
        { stepId: 'step1-query-analysis', accuracy: 83.3, avgPenalty: 0.18 },
        { stepId: 'step2-tool-selection', accuracy: 77.8, avgPenalty: 0.25 },
        { stepId: 'step3-parameter-setting', accuracy: 80.0, avgPenalty: 0.20 },
        { stepId: 'step4-response-generation', accuracy: 85.7, avgPenalty: 0.15 }
      ],
      recentActivity: [
        { timestamp: '30 min ago', action: 'Complex reasoning', query: 'Multi-domain analysis', status: 'major_revision', penalty: 1.75 },
        { timestamp: '2 hrs ago', action: 'Parameter correction', query: 'Location-based search', status: 'penalized', penalty: 0.5 },
        { timestamp: '4 hrs ago', action: 'Tool selection', query: 'Financial comparison', status: 'approved', penalty: 0.0 }
      ]
    }
  ];

  const getStepStatusColor = (accuracy: number) => {
    if (accuracy >= 90) return 'text-purple-600 bg-purple-50 border-purple-200';
    if (accuracy >= 80) return 'text-purple-400 bg-purple-50 border-purple-200';
    return 'text-purple-600 bg-purple-50 border-purple-200';
  };

  const getPenaltyColor = (penalty: number) => {
    if (penalty === 0) return 'text-purple-600';
    if (penalty <= 0.5) return 'text-purple-400';
    return 'text-purple-600';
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
      case 'approved': return <CheckCircle className="w-4 h-4 text-purple-600" />;
      case 'penalized': return <AlertTriangle className="w-4 h-4 text-purple-400" />;
      case 'major_revision': return <XCircle className="w-4 h-4 text-purple-600" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getDomainIcon = (domain: string) => {
    switch (domain) {
      case 'Business': return <Briefcase className="w-4 h-4 text-purple-600" />;
      case 'Entertainment': return <Film className="w-4 h-4 text-purple-600" />;
      case 'Finance': return <DollarSign className="w-4 h-4 text-purple-600" />;
      case 'Education': return <BookOpen className="w-4 h-4 text-purple-400" />;
      case 'Data & Analytics': return <Database className="w-4 h-4 text-purple-600" />;
      default: return <Tag className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStepIcon = (stepNumber: number) => {
    switch (stepNumber) {
      case 1: return <Search className="w-5 h-5" />;
      case 2: return <Wrench className="w-5 h-5" />;
      case 3: return <Settings className="w-5 h-5" />;
      case 4: return <MessageSquare className="w-5 h-5" />;
      default: return <Circle className="w-5 h-5" />;
    }
  };

  const filteredAnnotators = selectedAnnotator === 'all'
    ? annotatorPerformance
    : annotatorPerformance.filter(ann => ann.annotatorId === selectedAnnotator);

  const filteredDomains = selectedDomain === 'all'
    ? domainPerformance
    : domainPerformance.filter(domain => domain.domain === selectedDomain);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl">
            <Cpu className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Emerald Tool Use Workflow Dashboard</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>Isaac Emerald LLM Fine-Tuning Project</span>
              <span>•</span>
              <span>4-Step Tool Use Process</span>
              <span>•</span>
              <span>35+ API Domain Categories</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedDomain}
            onChange={(e) => setSelectedDomain(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Domains</option>
            {domainPerformance.map(domain => (
              <option key={domain.domain} value={domain.domain}>{domain.domain}</option>
            ))}
          </select>

          <select
            value={selectedAnnotator}
            onChange={(e) => setSelectedAnnotator(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Conversation Creators</option>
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

      {/* Key Metrics Summary */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <MessageSquare className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Conversations</p>
                <p className="text-2xl font-bold text-gray-900">
                  {domainPerformance.reduce((sum, d) => sum + d.totalConversations, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Average Success Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {(domainPerformance.reduce((sum, d) => sum + d.successRate, 0) / domainPerformance.length).toFixed(1)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Quality Issues</p>
                <p className="text-2xl font-bold text-gray-900">
                  {qualityMetrics.reduce((sum, q) => sum + q.totalOccurrences, 0)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Conversation Creators</p>
                <p className="text-2xl font-bold text-gray-900">
                  {annotatorPerformance.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* 4-Step Tool Use Workflow */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Workflow className="w-6 h-6 text-purple-600" />
              <CardTitle>4-Step Tool Use Workflow Process</CardTitle>
            </div>
            <div className="text-sm text-gray-600">
              Based on 39 QA Feedback Records
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-6">
            {toolUseSteps.map((step, index) => (
              <motion.div
                key={step.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="relative"
              >
                <div className="bg-white border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      {getStepIcon(step.stepNumber)}
                    </div>
                    <div>
                      <h3 className="font-medium text-gray-900">Step {step.stepNumber}</h3>
                      <p className="text-sm text-gray-600">{step.title}</p>
                    </div>
                  </div>

                  <p className="text-sm text-gray-700 mb-4">{step.description}</p>

                  <div className="space-y-3">
                    <div>
                      <h4 className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-2">Requirements</h4>
                      <ul className="space-y-1">
                        {step.requirements.slice(0, 2).map((req, i) => (
                          <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                            <CheckSquare className="w-3 h-3 text-purple-600 mt-0.5 flex-shrink-0" />
                            {req}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-2">Common Issues</h4>
                      <ul className="space-y-1">
                        {step.commonMistakes.slice(0, 2).map((mistake, i) => (
                          <li key={i} className="text-xs text-gray-600 flex items-start gap-2">
                            <XCircle className="w-3 h-3 text-purple-600 mt-0.5 flex-shrink-0" />
                            {mistake}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="text-xs font-medium text-gray-600 uppercase tracking-wide mb-2">Examples</h4>
                      <div className="space-y-2">
                        {step.examples.slice(0, 1).map((example, i) => (
                          <div key={i} className={`p-2 rounded text-xs ${
                            example.isGoodExample
                              ? 'bg-purple-50 border border-purple-200'
                              : 'bg-purple-50 border border-purple-200'
                          }`}>
                            <p className="font-medium mb-1">
                              {example.isGoodExample ? '✅ Good Example:' : '❌ Poor Example:'}
                            </p>
                            <p className="text-gray-700">Query: "{example.userQuery.slice(0, 60)}..."</p>
                            {example.feedback && (
                              <p className="text-gray-600 mt-1">Issue: {example.feedback.slice(0, 50)}...</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {index < toolUseSteps.length - 1 && (
                  <div className="hidden xl:block absolute top-1/2 -right-3 transform -translate-y-1/2">
                    <ArrowRight className="w-6 h-6 text-gray-400" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Domain Performance Analysis */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Globe className="w-6 h-6 text-purple-600" />
              <CardTitle>35-Category Domain Performance</CardTitle>
            </div>
            <div className="text-sm text-gray-600">
              {filteredDomains.length} domains shown
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredDomains.map((domain, index) => (
              <motion.div
                key={domain.domain}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center gap-3 mb-3">
                  {getDomainIcon(domain.domain)}
                  <div>
                    <h3 className="font-medium text-gray-900">{domain.domain}</h3>
                    <p className="text-xs text-gray-600">{domain.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-600">Conversations</p>
                    <p className="text-lg font-semibold text-gray-900">{domain.totalConversations}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Success Rate</p>
                    <p className={`text-lg font-semibold ${
                      domain.successRate >= 90 ? 'text-purple-600' :
                      domain.successRate >= 80 ? 'text-purple-400' : 'text-purple-600'
                    }`}>
                      {domain.successRate.toFixed(1)}%
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-gray-600 mb-2">Average Penalty</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          domain.avgPenalty <= 0.1 ? 'bg-purple-500' :
                          domain.avgPenalty <= 0.2 ? 'bg-purple-500' : 'bg-purple-500'
                        }`}
                        style={{ width: `${Math.min(domain.avgPenalty * 100, 100)}%` }}
                      />
                    </div>
                    <span className={`text-sm font-medium ${
                      domain.avgPenalty <= 0.1 ? 'text-purple-600' :
                      domain.avgPenalty <= 0.2 ? 'text-purple-400' : 'text-purple-600'
                    }`}>
                      {domain.avgPenalty.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-600 mb-2">Common Errors</p>
                  <div className="space-y-1">
                    {domain.commonErrors.slice(0, 2).map((error, i) => (
                      <div key={i} className="flex items-center justify-between text-xs">
                        <span className="text-gray-700">{error.errorType}</span>
                        <span className={getPenaltyColor(error.avgPenalty)}>
                          {error.frequency}x
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-600 mb-1">Tools Used</p>
                  <div className="flex flex-wrap gap-1">
                    {domain.toolsUsed.slice(0, 2).map((tool, i) => (
                      <span key={i} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                        {tool}
                      </span>
                    ))}
                    {domain.toolsUsed.length > 2 && (
                      <span className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                        +{domain.toolsUsed.length - 2}
                      </span>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quality Metrics & Error Analysis */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-purple-600" />
            <CardTitle>Penalty-Based Quality Scoring System</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Error Categories & Impact</h3>
              <div className="space-y-4">
                {qualityMetrics.map((metric, index) => (
                  <motion.div
                    key={metric.errorCategory}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="bg-white border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getImpactIcon(metric.impactLevel)}
                        <h4 className="font-medium text-gray-900">{metric.errorCategory}</h4>
                      </div>
                      <div className="text-right">
                        <div className="text-sm text-gray-600">{metric.totalOccurrences} issues</div>
                        <div className={`text-sm font-medium ${getPenaltyColor(metric.avgPenalty)}`}>
                          {metric.avgPenalty.toFixed(2)} avg penalty
                        </div>
                      </div>
                    </div>

                    <div className="text-sm text-gray-700 mb-3">
                      <span className={`inline-block px-2 py-1 rounded text-xs ${
                        metric.impactLevel === 'high' ? 'bg-purple-100 text-purple-700' :
                        metric.impactLevel === 'medium' ? 'bg-purple-100 text-purple-400' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {metric.impactLevel.charAt(0).toUpperCase() + metric.impactLevel.slice(1)} Impact
                      </span>
                    </div>

                    {metric.examples.slice(0, 1).map((example, i) => (
                      <div key={i} className="bg-gray-50 rounded p-3 text-sm">
                        <p className="text-gray-700 mb-1"><strong>Issue:</strong> {example.issue}</p>
                        <p className="text-gray-600 mb-1"><strong>Penalty:</strong> {example.penalty}</p>
                        <p className="text-gray-600"><strong>Feedback:</strong> {example.feedback}</p>
                      </div>
                    ))}
                  </motion.div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="font-medium text-gray-900 mb-4">Error Distribution</h3>
              <div className="bg-white border border-gray-200 rounded-lg p-4">
                <div className="space-y-3">
                  {qualityMetrics.map((metric) => (
                    <div key={metric.errorCategory}>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-sm text-gray-700">{metric.errorCategory}</span>
                        <span className="text-sm font-medium text-gray-900">
                          {metric.totalOccurrences} ({((metric.totalOccurrences / qualityMetrics.reduce((sum, q) => sum + q.totalOccurrences, 0)) * 100).toFixed(0)}%)
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            metric.impactLevel === 'high' ? 'bg-purple-500' :
                            metric.impactLevel === 'medium' ? 'bg-purple-500' :
                            'bg-purple-500'
                          }`}
                          style={{
                            width: `${(metric.totalOccurrences / qualityMetrics.reduce((sum, q) => sum + q.totalOccurrences, 0)) * 100}%`
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 pt-4 border-t border-gray-100">
                  <h4 className="font-medium text-gray-900 mb-3">Impact Legend</h4>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-purple-500 rounded"></div>
                      <span className="text-sm text-gray-700">High Impact ({'>'}0.5 penalty)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-purple-500 rounded"></div>
                      <span className="text-sm text-gray-700">Medium Impact (0.1-0.5 penalty)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-3 h-3 bg-purple-500 rounded"></div>
                      <span className="text-sm text-gray-700">Low Impact ({'<'}0.1 penalty)</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Conversation Creator Performance */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-purple-600" />
            <CardTitle>Conversation Creator Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
            {filteredAnnotators.map((annotator, index) => (
              <motion.div
                key={annotator.annotatorId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    <UserCheck className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-900">{annotator.name}</h3>
                    <p className="text-sm text-gray-600">{annotator.annotatorId}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-600">Completed</p>
                    <p className="text-lg font-semibold text-gray-900">
                      {annotator.completedConversations}/{annotator.totalConversations}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600">Quality Score</p>
                    <p className={`text-lg font-semibold ${
                      annotator.avgQualityScore >= 0.9 ? 'text-purple-600' :
                      annotator.avgQualityScore >= 0.8 ? 'text-purple-400' : 'text-purple-600'
                    }`}>
                      {(annotator.avgQualityScore * 100).toFixed(0)}%
                    </p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-gray-600 mb-2">Total Penalties</p>
                  <div className="flex items-center gap-2">
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          annotator.totalPenalties <= 1 ? 'bg-purple-500' :
                          annotator.totalPenalties <= 2 ? 'bg-purple-500' : 'bg-purple-500'
                        }`}
                        style={{ width: `${Math.min((annotator.totalPenalties / 5) * 100, 100)}%` }}
                      />
                    </div>
                    <span className={`text-sm font-medium ${
                      annotator.totalPenalties <= 1 ? 'text-purple-600' :
                      annotator.totalPenalties <= 2 ? 'text-purple-400' : 'text-purple-600'
                    }`}>
                      {annotator.totalPenalties.toFixed(2)}
                    </span>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-xs text-gray-600 mb-2">Step Performance</p>
                  <div className="space-y-2">
                    {annotator.stepPerformance.map((step) => {
                      const stepInfo = toolUseSteps.find(s => s.id === step.stepId);
                      return (
                        <div key={step.stepId} className="flex items-center justify-between">
                          <span className="text-xs text-gray-700">
                            Step {stepInfo?.stepNumber}: {stepInfo?.title.split(' ')[0]}
                          </span>
                          <div className="flex items-center gap-2">
                            <span className={`text-xs ${getStepStatusColor(step.accuracy).split(' ')[0]}`}>
                              {step.accuracy.toFixed(0)}%
                            </span>
                            <span className={`text-xs ${getPenaltyColor(step.avgPenalty)}`}>
                              {step.avgPenalty.toFixed(2)}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs text-gray-600 mb-2">Recent Activity</p>
                  <div className="space-y-2">
                    {annotator.recentActivity.slice(0, 3).map((activity, i) => (
                      <div key={i} className="flex items-center gap-2 text-xs">
                        {getActivityStatusIcon(activity.status)}
                        <span className="text-gray-700">{activity.timestamp}</span>
                        <span className="text-gray-600 truncate">{activity.query.slice(0, 30)}...</span>
                        {activity.penalty > 0 && (
                          <span className={getPenaltyColor(activity.penalty)}>
                            -{activity.penalty}
                          </span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Real Conversation Examples */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <MessageSquare className="w-6 h-6 text-purple-600" />
            <CardTitle>Real Conversation Examples with Tool Usage</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Good Example */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle className="w-5 h-5 text-purple-600" />
                <h3 className="font-medium text-purple-900">✅ High Quality Example</h3>
              </div>

              <div className="space-y-3">
                <div className="bg-white rounded p-3">
                  <p className="text-sm font-medium text-gray-900 mb-1">User Query:</p>
                  <p className="text-sm text-gray-700">"Do marine biologists have a higher median salary in Seattle or Honolulu?"</p>
                </div>

                <div className="bg-white rounded p-3">
                  <p className="text-sm font-medium text-gray-900 mb-1">Tool Selection:</p>
                  <p className="text-sm text-gray-700">JSearch - Estimated Salary API</p>
                </div>

                <div className="bg-white rounded p-3">
                  <p className="text-sm font-medium text-gray-900 mb-1">Parameters:</p>
                  <p className="text-sm text-gray-700 font-mono">
                    {`{
  job_title: "marine biologist",
  location: "Seattle, WA" | "Honolulu, HI"
}`}
                  </p>
                </div>

                <div className="bg-white rounded p-3">
                  <p className="text-sm font-medium text-gray-900 mb-1">Response:</p>
                  <p className="text-sm text-gray-700">"The median marine biologist salary is higher in Seattle than Honolulu. The median salary is $47,514 in Seattle, and $38,691 in Honolulu."</p>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  <Star className="w-4 h-4 text-purple-400" />
                  <span className="text-purple-700 font-medium">Quality Score: 100% (No penalties)</span>
                </div>
              </div>
            </div>

            {/* Poor Example */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <XCircle className="w-5 h-5 text-purple-600" />
                <h3 className="font-medium text-purple-900">❌ Quality Issues Example</h3>
              </div>

              <div className="space-y-3">
                <div className="bg-white rounded p-3">
                  <p className="text-sm font-medium text-gray-900 mb-1">User Query:</p>
                  <p className="text-sm text-gray-700">"Which car has more acceleration, Toyota Rav4 or Ford Explorer?"</p>
                </div>

                <div className="bg-white rounded p-3">
                  <p className="text-sm font-medium text-gray-900 mb-1">Tool Selection:</p>
                  <p className="text-sm text-gray-700">Car API - Engines ✅ <span className="text-purple-600">(Correct)</span></p>
                </div>

                <div className="bg-white rounded p-3">
                  <p className="text-sm font-medium text-gray-900 mb-1">Parameters:</p>
                  <p className="text-sm text-gray-700 font-mono">
                    {`{
  make: "Toyota", model: "Rav4"
  make: "Ford", model: "Explorer"
}`}
                  </p>
                </div>

                <div className="bg-white rounded p-3">
                  <p className="text-sm font-medium text-gray-900 mb-1">Response (Issue):</p>
                  <p className="text-sm text-gray-700">"Toyota Rav4 has 5,000 and Ford Explorer has 3,500"</p>
                  <p className="text-xs text-purple-600 mt-1">❌ Missing units and unclear measurement type</p>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded p-2">
                  <p className="text-sm font-medium text-gray-900 mb-1">QA Feedback:</p>
                  <p className="text-xs text-gray-700">"5,000 and 3,500 of what? Acceleration vs torque units unclear"</p>
                  <p className="text-xs text-purple-600">Penalty: 0.0 (Function correct, clarification needed)</p>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
/**
 * Error Categories & Quality Workflows Dashboard
 *
 * Comprehensive error classification, quality assurance workflows, and advanced rubrics processing
 * Systematic approach to quality management across all projects and domains
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle,
  XCircle,
  AlertCircle,
  Activity,
  BarChart3,
  Brain,
  Clock,
  Database,
  Eye,
  Filter,
  Flag,
  GitBranch,
  Hash,
  Info,
  Layers,
  LineChart,
  MapPin,
  Network,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Star,
  Target,
  TrendingUp,
  TrendingDown,
  Users,
  Workflow,
  Zap,
  Award,
  BookOpen,
  Calendar,
  ChevronDown,
  ChevronRight,
  FileText,
  Gauge,
  HelpCircle,
  Lightbulb,
  MessageSquare,
  Tag,
  Timer,
  Tool,
  Upload,
  ArrowRight,
  PieChart,
  RotateCw,
  ThumbsUp,
  ThumbsDown,
  Crosshair,
  ExternalLink
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
  Line,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Cell,
  Pie,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Treemap
} from 'recharts';

// UI Components
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Types
interface ErrorCategory {
  id: string;
  name: string;
  domain: string;
  severity: 'critical' | 'major' | 'minor' | 'cosmetic';
  frequency: number;
  impact: number;
  description: string;
  examples: string[];
  detectionMethods: string[];
  preventionStrategies: string[];
  avgResolutionTime: number;
  cost: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

interface QualityWorkflowStep {
  id: string;
  name: string;
  type: 'automated' | 'manual' | 'hybrid';
  duration: number;
  successRate: number;
  bottlenecks: string[];
  dependencies: string[];
  resources: string[];
  sla: number;
  status: 'active' | 'paused' | 'optimizing';
}

interface QualityWorkflow {
  id: string;
  name: string;
  domain: string;
  purpose: string;
  steps: QualityWorkflowStep[];
  overallEfficiency: number;
  throughput: number;
  errorReduction: number;
  stakeholders: string[];
  compliance: string[];
}

interface RubricProcessing {
  id: string;
  rubricName: string;
  project: string;
  status: 'processing' | 'completed' | 'failed' | 'pending';
  rulesProcessed: number;
  totalRules: number;
  errorsFound: number;
  qualityScore: number;
  processingTime: number;
  lastUpdated: string;
  validation: {
    passed: number;
    failed: number;
    warnings: number;
  };
}

interface ErrorPattern {
  pattern: string;
  frequency: number;
  domains: string[];
  severity: string;
  rootCause: string;
  recommendation: string;
  trend: number;
}

const ErrorCategoriesQualityWorkflowsDashboard: React.FC = () => {
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<string>('30d');
  const [expandedSections, setExpandedSections] = useState<string[]>(['error-categories', 'quality-workflows']);

  // Mock data - In real implementation, this would come from your data provider
  const errorCategories: ErrorCategory[] = [
    {
      id: 'cat-001',
      name: 'Data Validation Failures',
      domain: 'Legal Contract Annotation',
      severity: 'critical',
      frequency: 156,
      impact: 8.5,
      description: 'Failures in validating contract data against business rules',
      examples: ['Missing required fields', 'Invalid date formats', 'Incorrect entity relationships'],
      detectionMethods: ['Automated validation', 'Schema checking', 'Business rule engine'],
      preventionStrategies: ['Enhanced input validation', 'Real-time checking', 'Training improvements'],
      avgResolutionTime: 45,
      cost: 12500,
      trend: 'decreasing'
    },
    {
      id: 'cat-002',
      name: 'Annotation Consistency Errors',
      domain: 'Video Analysis',
      severity: 'major',
      frequency: 89,
      impact: 6.8,
      description: 'Inconsistencies in video annotation across different annotators',
      examples: ['Object tracking misalignment', 'Temporal annotation gaps', 'Classification discrepancies'],
      detectionMethods: ['Inter-annotator agreement', 'AI consistency checking', 'Quality sampling'],
      preventionStrategies: ['Standardized guidelines', 'Calibration sessions', 'Tool improvements'],
      avgResolutionTime: 32,
      cost: 8900,
      trend: 'stable'
    },
    {
      id: 'cat-003',
      name: 'Language Processing Errors',
      domain: 'Multi-Language Quality',
      severity: 'major',
      frequency: 134,
      impact: 7.2,
      description: 'Errors in processing multi-language content and code-switching',
      examples: ['Code-switching detection failures', 'Cultural context misinterpretation', 'Translation quality issues'],
      detectionMethods: ['Language model validation', 'Cultural expert review', 'Automated linguistic analysis'],
      preventionStrategies: ['Enhanced language models', 'Cultural training', 'Community feedback loops'],
      avgResolutionTime: 38,
      cost: 10200,
      trend: 'decreasing'
    },
    {
      id: 'cat-004',
      name: 'Tool Integration Failures',
      domain: 'Cross-Domain',
      severity: 'critical',
      frequency: 67,
      impact: 9.1,
      description: 'Failures in AI tool integration and workflow coordination',
      examples: ['API timeout errors', 'Data format mismatches', 'Workflow interruptions'],
      detectionMethods: ['System monitoring', 'Performance analytics', 'Error logging'],
      preventionStrategies: ['Robust error handling', 'Fallback mechanisms', 'Integration testing'],
      avgResolutionTime: 58,
      cost: 15600,
      trend: 'increasing'
    }
  ];

  const qualityWorkflows: QualityWorkflow[] = [
    {
      id: 'wf-001',
      name: 'Legal Document Quality Assurance',
      domain: 'Legal Contract Annotation',
      purpose: 'Ensure accuracy and completeness of legal document annotations',
      steps: [
        {
          id: 'step-001',
          name: 'Document Ingestion & Preprocessing',
          type: 'automated',
          duration: 5,
          successRate: 98.5,
          bottlenecks: ['Large file processing'],
          dependencies: ['OCR service', 'Text extraction'],
          resources: ['Document parser', 'Cloud storage'],
          sla: 10,
          status: 'active'
        },
        {
          id: 'step-002',
          name: 'Initial AI Annotation',
          type: 'automated',
          duration: 15,
          successRate: 94.2,
          bottlenecks: ['Complex clause detection'],
          dependencies: ['Legal NER model', 'Classification service'],
          resources: ['GPU compute', 'Legal knowledge base'],
          sla: 20,
          status: 'active'
        },
        {
          id: 'step-003',
          name: 'Human Expert Review',
          type: 'manual',
          duration: 45,
          successRate: 96.8,
          bottlenecks: ['Expert availability', 'Complex cases'],
          dependencies: ['Legal experts', 'Review interface'],
          resources: ['Review platform', 'Expert pool'],
          sla: 60,
          status: 'active'
        },
        {
          id: 'step-004',
          name: 'Quality Validation & Correction',
          type: 'hybrid',
          duration: 20,
          successRate: 99.1,
          bottlenecks: ['Edge case handling'],
          dependencies: ['QA team', 'Validation rules'],
          resources: ['Validation engine', 'QA specialists'],
          sla: 30,
          status: 'active'
        },
        {
          id: 'step-005',
          name: 'Client Delivery & Feedback',
          type: 'automated',
          duration: 8,
          successRate: 97.6,
          bottlenecks: ['Format conversion'],
          dependencies: ['Delivery system', 'Client portal'],
          resources: ['Export service', 'Notification system'],
          sla: 15,
          status: 'active'
        }
      ],
      overallEfficiency: 95.8,
      throughput: 156,
      errorReduction: 34.5,
      stakeholders: ['Legal experts', 'QA team', 'Client delivery', 'AI ops'],
      compliance: ['SOC2', 'GDPR', 'Legal industry standards']
    },
    {
      id: 'wf-002',
      name: 'Video Annotation Quality Pipeline',
      domain: 'Video Analysis',
      purpose: 'Comprehensive quality management for video annotation projects',
      steps: [
        {
          id: 'step-011',
          name: 'Video Preprocessing & Keyframe Extraction',
          type: 'automated',
          duration: 12,
          successRate: 97.8,
          bottlenecks: ['High-resolution processing'],
          dependencies: ['Video processing service', 'Storage system'],
          resources: ['GPU clusters', 'Video codecs'],
          sla: 20,
          status: 'active'
        },
        {
          id: 'step-012',
          name: 'AI-Assisted Object Detection',
          type: 'automated',
          duration: 25,
          successRate: 91.4,
          bottlenecks: ['Complex scene analysis'],
          dependencies: ['Object detection models', 'Tracking algorithms'],
          resources: ['Computer vision APIs', 'Model inference'],
          sla: 35,
          status: 'active'
        },
        {
          id: 'step-013',
          name: 'Human Annotation Verification',
          type: 'manual',
          duration: 60,
          successRate: 94.7,
          bottlenecks: ['Annotator expertise', 'Complex scenarios'],
          dependencies: ['Video annotators', 'Annotation tools'],
          resources: ['Annotation platform', 'Training materials'],
          sla: 90,
          status: 'active'
        },
        {
          id: 'step-014',
          name: 'Cross-Validation & Consistency Check',
          type: 'hybrid',
          duration: 18,
          successRate: 96.2,
          bottlenecks: ['Inter-annotator agreement'],
          dependencies: ['QA reviewers', 'Consistency algorithms'],
          resources: ['Validation tools', 'Statistical analysis'],
          sla: 25,
          status: 'active'
        }
      ],
      overallEfficiency: 92.3,
      throughput: 89,
      errorReduction: 28.7,
      stakeholders: ['Video annotators', 'QA reviewers', 'AI specialists', 'Project managers'],
      compliance: ['Video processing standards', 'Privacy regulations', 'Data retention policies']
    }
  ];

  const rubricProcessing: RubricProcessing[] = [
    {
      id: 'rp-001',
      rubricName: 'Legal Contract Accuracy Rubric v2.1',
      project: 'Enterprise Legal Processing',
      status: 'completed',
      rulesProcessed: 247,
      totalRules: 247,
      errorsFound: 12,
      qualityScore: 95.1,
      processingTime: 1420,
      lastUpdated: '2025-10-04T07:30:00Z',
      validation: {
        passed: 235,
        failed: 8,
        warnings: 4
      }
    },
    {
      id: 'rp-002',
      rubricName: 'Video Annotation Quality Standards',
      project: 'MangoTeA Video Processing',
      status: 'processing',
      rulesProcessed: 189,
      totalRules: 234,
      errorsFound: 7,
      qualityScore: 92.8,
      processingTime: 980,
      lastUpdated: '2025-10-04T07:45:00Z',
      validation: {
        passed: 182,
        failed: 5,
        warnings: 2
      }
    },
    {
      id: 'rp-003',
      rubricName: 'Multi-Language Quality Framework',
      project: 'Botanix Enhancement',
      status: 'completed',
      rulesProcessed: 156,
      totalRules: 156,
      errorsFound: 3,
      qualityScore: 98.1,
      processingTime: 750,
      lastUpdated: '2025-10-04T06:15:00Z',
      validation: {
        passed: 153,
        failed: 2,
        warnings: 1
      }
    },
    {
      id: 'rp-004',
      rubricName: 'Cross-Domain Integration Rules',
      project: 'Quality System Builder',
      status: 'failed',
      rulesProcessed: 78,
      totalRules: 198,
      errorsFound: 23,
      qualityScore: 76.4,
      processingTime: 1205,
      lastUpdated: '2025-10-04T05:20:00Z',
      validation: {
        passed: 55,
        failed: 18,
        warnings: 5
      }
    }
  ];

  const errorPatterns: ErrorPattern[] = [
    {
      pattern: 'Missing context validation in multi-step workflows',
      frequency: 45,
      domains: ['Legal', 'Video', 'Language'],
      severity: 'major',
      rootCause: 'Insufficient context passing between workflow steps',
      recommendation: 'Implement comprehensive context validation checkpoints',
      trend: 12.5
    },
    {
      pattern: 'Inconsistent quality scoring across similar tasks',
      frequency: 32,
      domains: ['All domains'],
      severity: 'minor',
      rootCause: 'Variance in rubric interpretation',
      recommendation: 'Standardize quality scoring mechanisms and training',
      trend: -8.3
    },
    {
      pattern: 'Tool timeout failures during peak processing',
      frequency: 28,
      domains: ['Video', 'Legal'],
      severity: 'critical',
      rootCause: 'Resource contention and scaling limitations',
      recommendation: 'Implement dynamic scaling and load balancing',
      trend: 15.7
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'major': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'minor': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'cosmetic': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-purple-600 bg-purple-50';
      case 'processing': return 'text-purple-600 bg-purple-50';
      case 'failed': return 'text-purple-600 bg-purple-50';
      case 'pending': return 'text-gray-600 bg-gray-50';
      case 'active': return 'text-purple-600 bg-purple-50';
      case 'paused': return 'text-purple-400 bg-purple-50';
      case 'optimizing': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrendColor = (trend: string | number) => {
    if (typeof trend === 'number') {
      return trend > 0 ? 'text-purple-600' : trend < 0 ? 'text-purple-600' : 'text-gray-600';
    }
    switch (trend) {
      case 'increasing': return 'text-purple-600';
      case 'decreasing': return 'text-purple-600';
      case 'stable': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  // Calculate metrics
  const totalErrors = errorCategories.reduce((sum, cat) => sum + cat.frequency, 0);
  const avgResolutionTime = errorCategories.reduce((sum, cat) => sum + cat.avgResolutionTime, 0) / errorCategories.length;
  const totalCost = errorCategories.reduce((sum, cat) => sum + cat.cost, 0);
  const avgWorkflowEfficiency = qualityWorkflows.reduce((sum, wf) => sum + wf.overallEfficiency, 0) / qualityWorkflows.length;

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Target className="w-8 h-8 text-purple-600" />
              Error Categories & Quality Workflows
            </h1>
            <p className="text-gray-600 mt-2">
              Comprehensive error classification, quality assurance workflows, and advanced rubrics processing
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="all">All Domains</option>
              <option value="Legal Contract Annotation">Legal Contract</option>
              <option value="Video Analysis">Video Analysis</option>
              <option value="Multi-Language Quality">Multi-Language</option>
              <option value="Cross-Domain">Cross-Domain</option>
            </select>
            <select
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="major">Major</option>
              <option value="minor">Minor</option>
              <option value="cosmetic">Cosmetic</option>
            </select>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Errors</p>
                <p className="text-2xl font-bold text-gray-900">{totalErrors.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-2 text-sm text-purple-600">
              +12% from last month
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Timer className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Resolution Time</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(avgResolutionTime)}m</p>
              </div>
            </div>
            <div className="mt-2 text-sm text-purple-600">
              -5% improvement
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Workflow className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Workflow Efficiency</p>
                <p className="text-2xl font-bold text-gray-900">{Math.round(avgWorkflowEfficiency)}%</p>
              </div>
            </div>
            <div className="mt-2 text-sm text-purple-600">
              +3.2% optimization
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Database className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Cost Impact</p>
                <p className="text-2xl font-bold text-gray-900">${(totalCost/1000).toFixed(1)}K</p>
              </div>
            </div>
            <div className="mt-2 text-sm text-purple-400">
              +$3.2K from targets
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Error Categories Analysis */}
      <Card>
        <CardHeader>
          <CardTitle
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => toggleSection('error-categories')}
          >
            {expandedSections.includes('error-categories') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
            <AlertTriangle className="w-5 h-5 text-purple-600" />
            Error Categories Analysis
          </CardTitle>
        </CardHeader>
        <AnimatePresence>
          {expandedSections.includes('error-categories') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent>
                <div className="space-y-6">
                  {errorCategories.map((category) => (
                    <div key={category.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{category.name}</h3>
                          <p className="text-sm text-gray-600">{category.domain}</p>
                          <p className="text-sm text-gray-700 mt-1">{category.description}</p>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-medium px-2 py-1 rounded border ${getSeverityColor(category.severity)}`}>
                            {category.severity.toUpperCase()}
                          </div>
                          <div className={`text-sm mt-1 ${getTrendColor(category.trend)}`}>
                            {category.trend === 'increasing' && <TrendingUp className="w-4 h-4 inline" />}
                            {category.trend === 'decreasing' && <TrendingDown className="w-4 h-4 inline" />}
                            {category.trend}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-4">
                        <div>
                          <p className="text-xs text-gray-600">Frequency</p>
                          <p className="text-lg font-bold text-gray-900">{category.frequency}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Impact Score</p>
                          <p className="text-lg font-bold text-gray-900">{category.impact}/10</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Avg Resolution</p>
                          <p className="text-lg font-bold text-gray-900">{category.avgResolutionTime}m</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Cost Impact</p>
                          <p className="text-lg font-bold text-gray-900">${(category.cost/1000).toFixed(1)}K</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Common Examples</h4>
                          <ul className="text-sm text-gray-700 space-y-1">
                            {category.examples.map((example, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <AlertCircle className="w-3 h-3 text-gray-400 mt-0.5 flex-shrink-0" />
                                {example}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Detection Methods</h4>
                          <ul className="text-sm text-gray-700 space-y-1">
                            {category.detectionMethods.map((method, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <Search className="w-3 h-3 text-purple-400 mt-0.5 flex-shrink-0" />
                                {method}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium text-gray-900 mb-2">Prevention Strategies</h4>
                          <ul className="text-sm text-gray-700 space-y-1">
                            {category.preventionStrategies.map((strategy, index) => (
                              <li key={index} className="flex items-start gap-2">
                                <Shield className="w-3 h-3 text-purple-400 mt-0.5 flex-shrink-0" />
                                {strategy}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Quality Workflows */}
      <Card>
        <CardHeader>
          <CardTitle
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => toggleSection('quality-workflows')}
          >
            {expandedSections.includes('quality-workflows') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
            <Workflow className="w-5 h-5 text-purple-600" />
            Quality Assurance Workflows
          </CardTitle>
        </CardHeader>
        <AnimatePresence>
          {expandedSections.includes('quality-workflows') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent>
                <div className="space-y-6">
                  {qualityWorkflows.map((workflow) => (
                    <div key={workflow.id} className="border border-gray-200 rounded-lg p-6">
                      <div className="flex items-start justify-between mb-4">
                        <div>
                          <h3 className="text-lg font-semibold text-gray-900">{workflow.name}</h3>
                          <p className="text-sm text-gray-600">{workflow.domain}</p>
                          <p className="text-sm text-gray-700 mt-1">{workflow.purpose}</p>
                        </div>
                        <div className="text-right">
                          <div className="text-lg font-bold text-purple-600">{workflow.overallEfficiency}%</div>
                          <div className="text-sm text-gray-600">Efficiency</div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                        <div>
                          <p className="text-xs text-gray-600">Throughput</p>
                          <p className="text-lg font-bold text-gray-900">{workflow.throughput}/day</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Error Reduction</p>
                          <p className="text-lg font-bold text-purple-600">{workflow.errorReduction}%</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Stakeholders</p>
                          <p className="text-lg font-bold text-gray-900">{workflow.stakeholders.length}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Compliance</p>
                          <p className="text-lg font-bold text-purple-600">{workflow.compliance.length}</p>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <h4 className="font-medium text-gray-900">Workflow Steps</h4>
                        {workflow.steps.map((step, index) => (
                          <div key={step.id} className="flex items-center gap-4 p-3 bg-gray-50 rounded-lg">
                            <div className="flex-shrink-0">
                              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-purple-600">{index + 1}</span>
                              </div>
                            </div>
                            <div className="flex-1">
                              <div className="flex items-center justify-between">
                                <h5 className="font-medium text-gray-900">{step.name}</h5>
                                <div className={`text-xs px-2 py-1 rounded ${getStatusColor(step.status)}`}>
                                  {step.status}
                                </div>
                              </div>
                              <div className="grid grid-cols-1 md:grid-cols-4 gap-2 mt-2 text-sm text-gray-600">
                                <div>Duration: {step.duration}m</div>
                                <div>Success: {step.successRate}%</div>
                                <div>SLA: {step.sla}m</div>
                                <div>Type: {step.type}</div>
                              </div>
                              {step.bottlenecks.length > 0 && (
                                <div className="mt-2">
                                  <span className="text-xs text-purple-400">Bottlenecks: </span>
                                  <span className="text-xs text-gray-600">{step.bottlenecks.join(', ')}</span>
                                </div>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Rubric Processing Status */}
      <Card>
        <CardHeader>
          <CardTitle
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => toggleSection('rubric-processing')}
          >
            {expandedSections.includes('rubric-processing') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
            <BookOpen className="w-5 h-5 text-purple-600" />
            Quality Rubrics Processing
          </CardTitle>
        </CardHeader>
        <AnimatePresence>
          {expandedSections.includes('rubric-processing') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {rubricProcessing.map((rubric) => (
                    <div key={rubric.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{rubric.rubricName}</h3>
                          <p className="text-sm text-gray-600">{rubric.project}</p>
                        </div>
                        <div className={`text-xs px-2 py-1 rounded ${getStatusColor(rubric.status)}`}>
                          {rubric.status}
                        </div>
                      </div>

                      <div className="mb-3">
                        <div className="flex items-center justify-between text-sm mb-1">
                          <span>Progress</span>
                          <span>{Math.round((rubric.rulesProcessed / rubric.totalRules) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-600 h-2 rounded-full"
                            style={{
                              width: `${(rubric.rulesProcessed / rubric.totalRules) * 100}%`
                            }}
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Quality Score</p>
                          <p className="font-bold text-gray-900">{rubric.qualityScore}%</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Errors Found</p>
                          <p className="font-bold text-purple-600">{rubric.errorsFound}</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Processing Time</p>
                          <p className="font-bold text-gray-900">{Math.round(rubric.processingTime/60)}m</p>
                        </div>
                        <div>
                          <p className="text-gray-600">Validation</p>
                          <div className="flex items-center gap-1">
                            <CheckCircle className="w-3 h-3 text-purple-600" />
                            <span className="text-purple-600">{rubric.validation.passed}</span>
                            <XCircle className="w-3 h-3 text-purple-600 ml-1" />
                            <span className="text-purple-600">{rubric.validation.failed}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Error Patterns Analysis */}
      <Card>
        <CardHeader>
          <CardTitle
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => toggleSection('error-patterns')}
          >
            {expandedSections.includes('error-patterns') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
            <Network className="w-5 h-5 text-purple-600" />
            Cross-Project Error Patterns
          </CardTitle>
        </CardHeader>
        <AnimatePresence>
          {expandedSections.includes('error-patterns') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent>
                <div className="space-y-4">
                  {errorPatterns.map((pattern, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{pattern.pattern}</h3>
                          <p className="text-sm text-gray-600 mt-1">
                            Domains: {pattern.domains.join(', ')}
                          </p>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-medium px-2 py-1 rounded border ${getSeverityColor(pattern.severity)}`}>
                            {pattern.severity}
                          </div>
                          <div className={`text-sm mt-1 flex items-center gap-1 ${getTrendColor(pattern.trend)}`}>
                            {pattern.trend > 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                            {Math.abs(pattern.trend)}%
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-xs text-gray-600">Frequency</p>
                          <p className="text-lg font-bold text-gray-900">{pattern.frequency}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Root Cause</p>
                          <p className="text-sm text-gray-700">{pattern.rootCause}</p>
                        </div>
                        <div>
                          <p className="text-xs text-gray-600">Recommendation</p>
                          <p className="text-sm text-purple-700">{pattern.recommendation}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </div>
  );
};

export default ErrorCategoriesQualityWorkflowsDashboard;
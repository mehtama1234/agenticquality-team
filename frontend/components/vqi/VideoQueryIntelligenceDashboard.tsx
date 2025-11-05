/**
 * Video Query Intelligence (VQI) Dashboard
 *
 * Specialized dashboard for monitoring Video Query Intelligence task performance
 * covering query rewriting, field extraction, and quality assurance metrics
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
  Square
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// VQI Specific Interfaces
interface VQIMetric {
  id: string;
  name: string;
  value: number;
  target: number;
  unit: string;
  trend: 'up' | 'down' | 'stable';
  changePercent: number;
  status: 'excellent' | 'good' | 'warning' | 'critical';
  description: string;
}

interface FieldMetric {
  fieldName: string;
  category: string;
  completionRate: number;
  accuracyRate: number;
  totalQueries: number;
  errors: number;
  missings: number;
  isRequired: boolean;
}

interface QueryError {
  id: string;
  queryText: string;
  errorType: string;
  errorCategory: string;
  description: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  timestamp: string;
  annotator: string;
  qaStatus: 'rejected' | 'accepted' | 'pending';
}

interface RewriteQuality {
  originalQuery: string;
  rewrites: string[];
  semanticPreservation: number;
  varietyScore: number;
  clarityScore: number;
  grammarScore: number;
  overallScore: number;
  issues: string[];
}

export const VideoQueryIntelligenceDashboard: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('today');
  const [selectedErrorType, setSelectedErrorType] = useState('all');
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview']);
  const [refreshing, setRefreshing] = useState(false);

  // Core VQI Metrics
  const vqiMetrics: VQIMetric[] = [
    {
      id: 'field-completion',
      name: 'Required Field Completion',
      value: 94.2,
      target: 100.0,
      unit: '%',
      trend: 'up',
      changePercent: 3.1,
      status: 'warning',
      description: 'Completion rate for all 4 required fields'
    },
    {
      id: 'label-accuracy',
      name: 'Label Accuracy',
      value: 87.8,
      target: 95.0,
      unit: '%',
      trend: 'down',
      changePercent: -2.3,
      status: 'warning',
      description: 'Accuracy of labels matching approved vocabulary'
    },
    {
      id: 'rewrite-quality',
      name: 'Rewrite Quality Score',
      value: 91.5,
      target: 90.0,
      unit: '%',
      trend: 'up',
      changePercent: 1.8,
      status: 'good',
      description: 'Semantic preservation + variety + clarity score'
    },
    {
      id: 'span-accuracy',
      name: 'Span Highlighting Accuracy',
      value: 89.3,
      target: 95.0,
      unit: '%',
      trend: 'stable',
      changePercent: 0.2,
      status: 'warning',
      description: 'Correct text highlighting percentage'
    },
    {
      id: 'qa-rejection-rate',
      name: 'QA Rejection Rate',
      value: 12.7,
      target: 5.0,
      unit: '%',
      trend: 'down',
      changePercent: -3.4,
      status: 'warning',
      description: 'Percentage of queries rejected by QA'
    },
    {
      id: 'annotator-agreement',
      name: 'Annotator Agreement',
      value: 83.2,
      target: 90.0,
      unit: '%',
      trend: 'up',
      changePercent: 2.1,
      status: 'warning',
      description: 'Cross-annotator consistency score'
    }
  ];

  // Required Fields Performance
  const requiredFields: FieldMetric[] = [
    {
      fieldName: 'query_type',
      category: 'Required',
      completionRate: 98.5,
      accuracyRate: 92.1,
      totalQueries: 1247,
      errors: 23,
      missings: 18,
      isRequired: true
    },
    {
      fieldName: 'user_entitlement',
      category: 'Required',
      completionRate: 87.3,
      accuracyRate: 78.9,
      totalQueries: 1247,
      errors: 89,
      missings: 158,
      isRequired: true
    },
    {
      fieldName: 'personalized',
      category: 'Required',
      completionRate: 91.8,
      accuracyRate: 81.4,
      totalQueries: 1247,
      errors: 67,
      missings: 102,
      isRequired: true
    },
    {
      fieldName: 'content_type',
      category: 'Required',
      completionRate: 85.2,
      accuracyRate: 94.7,
      totalQueries: 1247,
      errors: 12,
      missings: 184,
      isRequired: true
    }
  ];

  // Top Contextual Fields (showing most used)
  const contextualFields: FieldMetric[] = [
    {
      fieldName: 'mood',
      category: 'Emotional',
      completionRate: 67.3,
      accuracyRate: 74.2,
      totalQueries: 456,
      errors: 76,
      missings: 149,
      isRequired: false
    },
    {
      fieldName: 'setting_location',
      category: 'Contextual',
      completionRate: 78.9,
      accuracyRate: 88.1,
      totalQueries: 234,
      errors: 15,
      missings: 49,
      isRequired: false
    },
    {
      fieldName: 'audience_age',
      category: 'Demographics',
      completionRate: 83.4,
      accuracyRate: 91.7,
      totalQueries: 312,
      errors: 12,
      missings: 52,
      isRequired: false
    },
    {
      fieldName: 'source',
      category: 'Source',
      completionRate: 72.1,
      accuracyRate: 86.3,
      totalQueries: 198,
      errors: 18,
      missings: 55,
      isRequired: false
    }
  ];

  // Recent Quality Issues
  const recentErrors: QueryError[] = [
    {
      id: 'error-001',
      queryText: 'give me a comedy',
      errorType: 'Personalization Field Error',
      errorCategory: 'Field Classification',
      description: 'Query with "me" incorrectly marked as personalized=True when context is generalized',
      severity: 'high',
      timestamp: '15 minutes ago',
      annotator: 'Annotator_A_v3',
      qaStatus: 'rejected'
    },
    {
      id: 'error-002',
      queryText: 'free horror movies',
      errorType: 'User_Entitlement Confusion',
      errorCategory: 'Field Classification',
      description: 'Values inverted between user_entitlement and personalized fields',
      severity: 'critical',
      timestamp: '32 minutes ago',
      annotator: 'Annotator_B_v2',
      qaStatus: 'rejected'
    },
    {
      id: 'error-003',
      queryText: 'action movies from 2020',
      errorType: 'Missing Content_Type',
      errorCategory: 'Required Field',
      description: 'Required content_type field omitted - movie classification missing',
      severity: 'critical',
      timestamp: '1 hour ago',
      annotator: 'Annotator_C_v1',
      qaStatus: 'pending'
    },
    {
      id: 'error-004',
      queryText: 'something funny to watch',
      errorType: 'Mood Field Inconsistency',
      errorCategory: 'Label Vocabulary',
      description: 'Used "comic" instead of approved vocabulary "fun" or "laugh out loud"',
      severity: 'medium',
      timestamp: '1.5 hours ago',
      annotator: 'Annotator_A_v3',
      qaStatus: 'rejected'
    },
    {
      id: 'error-005',
      queryText: 'scary that\'s free for me',
      errorType: 'Query Misinterpretation',
      errorCategory: 'Rewrite Quality',
      description: 'Rewrite changed intent - original focus on "free" content lost',
      severity: 'high',
      timestamp: '2 hours ago',
      annotator: 'Annotator_B_v2',
      qaStatus: 'rejected'
    }
  ];

  // Sample Rewrite Quality Data
  const rewriteExamples: RewriteQuality[] = [
    {
      originalQuery: 'find me scary movies',
      rewrites: ['Show horror films', 'I want to watch frightening movies'],
      semanticPreservation: 95,
      varietyScore: 88,
      clarityScore: 92,
      grammarScore: 100,
      overallScore: 94,
      issues: []
    },
    {
      originalQuery: 'give me something funny',
      rewrites: ['I need comedy content', 'Show me humorous entertainment'],
      semanticPreservation: 89,
      varietyScore: 85,
      clarityScore: 90,
      grammarScore: 100,
      overallScore: 91,
      issues: ['Could be more specific about content type']
    },
    {
      originalQuery: 'scary that\'s free for me',
      rewrites: ['Free horror content for my account', 'Show frightening movies I can watch without cost'],
      semanticPreservation: 72,
      varietyScore: 78,
      clarityScore: 85,
      grammarScore: 100,
      overallScore: 79,
      issues: ['Original query has grammar issues', 'Focus shift in second rewrite']
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'good': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'warning': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'critical': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-purple-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-purple-600" />;
      default: return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical': return <XCircle className="w-4 h-4 text-purple-600" />;
      case 'high': return <AlertTriangle className="w-4 h-4 text-purple-400" />;
      case 'medium': return <AlertTriangle className="w-4 h-4 text-purple-400" />;
      case 'low': return <Info className="w-4 h-4 text-purple-600" />;
      default: return <Info className="w-4 h-4 text-gray-600" />;
    }
  };

  const getQAStatusIcon = (status: string) => {
    switch (status) {
      case 'accepted': return <CheckCircle className="w-4 h-4 text-purple-600" />;
      case 'rejected': return <XCircle className="w-4 h-4 text-purple-600" />;
      case 'pending': return <Clock className="w-4 h-4 text-purple-400" />;
      default: return <Clock className="w-4 h-4 text-gray-600" />;
    }
  };

  const getFieldCategoryIcon = (category: string) => {
    switch (category) {
      case 'Required': return <Flag className="w-4 h-4 text-purple-600" />;
      case 'Emotional': return <Heart className="w-4 h-4 text-purple-600" />;
      case 'Contextual': return <Globe className="w-4 h-4 text-purple-600" />;
      case 'Demographics': return <Users className="w-4 h-4 text-purple-600" />;
      case 'Source': return <Database className="w-4 h-4 text-purple-600" />;
      default: return <Tag className="w-4 h-4 text-gray-600" />;
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const errorCategories = ['all', 'Field Classification', 'Required Field', 'Label Vocabulary', 'Rewrite Quality'];
  const filteredErrors = selectedErrorType === 'all'
    ? recentErrors
    : recentErrors.filter(error => error.errorCategory === selectedErrorType);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
            <Video className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Video Query Intelligence Dashboard</h1>
            <p className="text-gray-600">Query rewriting, field extraction, and quality assurance monitoring</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="today">Today</option>
            <option value="week">This Week</option>
            <option value="month">This Month</option>
          </select>

          <Button
            onClick={() => setRefreshing(true)}
            variant="outline"
            size="sm"
            className="flex items-center gap-2"
            disabled={refreshing}
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Core VQI Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {vqiMetrics.map((metric) => (
          <motion.div
            key={metric.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.02 }}
          >
            <Card className={`hover:shadow-lg transition-all duration-300 border-l-4 ${
              metric.status === 'critical' ? 'border-purple-500' :
              metric.status === 'warning' ? 'border-purple-500' :
              metric.status === 'good' ? 'border-purple-500' : 'border-purple-500'
            }`}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <div className={`p-2 rounded-lg ${getStatusColor(metric.status)}`}>
                    <Target className="w-5 h-5" />
                  </div>
                  <div className="flex items-center gap-1 text-sm">
                    {getTrendIcon(metric.trend)}
                    <span className={`font-medium ${
                      metric.trend === 'up' ? 'text-purple-600' :
                      metric.trend === 'down' ? 'text-purple-600' : 'text-gray-600'
                    }`}>
                      {metric.changePercent > 0 ? '+' : ''}{metric.changePercent.toFixed(1)}%
                    </span>
                  </div>
                </div>

                <div className="space-y-2">
                  <h3 className="font-semibold text-gray-900 text-sm">{metric.name}</h3>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-bold text-gray-900">
                      {metric.value.toFixed(1)}
                    </span>
                    <span className="text-sm text-gray-500">{metric.unit}</span>
                  </div>
                  <div className="text-xs text-gray-600">
                    Target: {metric.target.toFixed(1)} {metric.unit}
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-1.5">
                    <div
                      className={`h-1.5 rounded-full transition-all duration-500 ${
                        metric.status === 'critical' ? 'bg-purple-500' :
                        metric.status === 'warning' ? 'bg-purple-500' :
                        metric.status === 'good' ? 'bg-purple-500' : 'bg-purple-500'
                      }`}
                      style={{ width: `${Math.min((metric.value / metric.target) * 100, 100)}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Required Fields Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Flag className="w-5 h-5 text-purple-600" />
              Required Fields Performance
              <span className="ml-auto text-sm text-gray-500">(4 fields, 100% completion required)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {requiredFields.map((field, index) => (
              <motion.div
                key={field.fieldName}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getFieldCategoryIcon(field.category)}
                    <div>
                      <h4 className="font-semibold text-gray-900">{field.fieldName}</h4>
                      <p className="text-xs text-gray-500">{field.totalQueries} queries processed</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900">
                      {field.completionRate.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500">completion</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-2 bg-purple-50 rounded border border-purple-200">
                    <div className="text-sm font-bold text-purple-600">{field.accuracyRate.toFixed(1)}%</div>
                    <div className="text-xs text-gray-600">Accuracy</div>
                  </div>
                  <div className="p-2 bg-purple-50 rounded border border-purple-200">
                    <div className="text-sm font-bold text-purple-600">{field.errors}</div>
                    <div className="text-xs text-gray-600">Errors</div>
                  </div>
                  <div className="p-2 bg-purple-50 rounded border border-purple-200">
                    <div className="text-sm font-bold text-purple-400">{field.missings}</div>
                    <div className="text-xs text-gray-600">Missing</div>
                  </div>
                </div>

                <div className="mt-3">
                  <div className="flex justify-between text-xs text-gray-600 mb-1">
                    <span>Completion Progress</span>
                    <span>{field.completionRate.toFixed(1)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full transition-all duration-500 ${
                        field.completionRate >= 95 ? 'bg-purple-500' :
                        field.completionRate >= 85 ? 'bg-purple-500' : 'bg-purple-500'
                      }`}
                      style={{ width: `${field.completionRate}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Top Contextual Fields */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Layers className="w-5 h-5 text-purple-600" />
              Top Contextual Fields
              <span className="ml-auto text-sm text-gray-500">(34+ available fields)</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {contextualFields.map((field, index) => (
              <motion.div
                key={field.fieldName}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getFieldCategoryIcon(field.category)}
                    <div>
                      <h4 className="font-semibold text-gray-900">{field.fieldName}</h4>
                      <p className="text-xs text-gray-500">{field.category} • {field.totalQueries} uses</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-sm font-bold text-gray-900">
                      {field.completionRate.toFixed(1)}%
                    </div>
                    <div className="text-xs text-gray-500">when relevant</div>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3 text-center">
                  <div className="p-2 bg-purple-50 rounded border border-purple-200">
                    <div className="text-sm font-bold text-purple-600">{field.accuracyRate.toFixed(1)}%</div>
                    <div className="text-xs text-gray-600">Accuracy</div>
                  </div>
                  <div className="p-2 bg-purple-50 rounded border border-purple-200">
                    <div className="text-sm font-bold text-purple-600">{field.errors}</div>
                    <div className="text-xs text-gray-600">Errors</div>
                  </div>
                  <div className="p-2 bg-purple-50 rounded border border-purple-200">
                    <div className="text-sm font-bold text-purple-400">{field.missings}</div>
                    <div className="text-xs text-gray-600">Missing</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>

      {/* Quality Issues and Rewrite Examples */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Quality Issues */}
        <Card className="lg:col-span-2">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-purple-400" />
                Recent Quality Issues
              </CardTitle>
              <select
                value={selectedErrorType}
                onChange={(e) => setSelectedErrorType(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded text-sm"
              >
                {errorCategories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {filteredErrors.map((error, index) => (
              <motion.div
                key={error.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 border rounded-lg bg-white hover:shadow-sm transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      {getSeverityIcon(error.severity)}
                      <h4 className="font-semibold text-gray-900">{error.errorType}</h4>
                      <span className={`px-2 py-1 text-xs font-medium rounded-full ${
                        error.severity === 'critical' ? 'bg-purple-100 text-purple-700' :
                        error.severity === 'high' ? 'bg-purple-100 text-purple-400' :
                        error.severity === 'medium' ? 'bg-purple-100 text-purple-400' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {error.severity}
                      </span>
                      <span className="px-2 py-1 text-xs bg-gray-100 text-gray-600 rounded">
                        {error.errorCategory}
                      </span>
                    </div>
                    <div className="bg-gray-50 p-3 rounded-lg mb-2">
                      <div className="text-sm font-medium text-gray-700 mb-1">Query:</div>
                      <code className="text-sm text-purple-600">"{error.queryText}"</code>
                    </div>
                    <p className="text-sm text-gray-700">{error.description}</p>
                  </div>
                  <div className="ml-4 text-right">
                    <div className="flex items-center gap-1 mb-1">
                      {getQAStatusIcon(error.qaStatus)}
                      <span className={`text-xs font-medium ${
                        error.qaStatus === 'accepted' ? 'text-purple-600' :
                        error.qaStatus === 'rejected' ? 'text-purple-600' : 'text-purple-400'
                      }`}>
                        {error.qaStatus}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">{error.timestamp}</div>
                    <div className="text-xs text-gray-500">{error.annotator}</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </CardContent>
        </Card>

        {/* Rewrite Quality Examples */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Wand2 className="w-5 h-5 text-purple-600" />
              Rewrite Quality Examples
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {rewriteExamples.map((example, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.2 }}
                className="p-4 bg-gray-50 rounded-lg"
              >
                <div className="mb-3">
                  <div className="text-xs font-medium text-gray-600 mb-1">Original Query:</div>
                  <code className="text-sm text-purple-600 bg-white p-2 rounded border block">
                    "{example.originalQuery}"
                  </code>
                </div>

                <div className="mb-3">
                  <div className="text-xs font-medium text-gray-600 mb-1">Rewrites:</div>
                  <div className="space-y-1">
                    {example.rewrites.map((rewrite, idx) => (
                      <code key={idx} className="text-sm text-purple-600 bg-white p-2 rounded border block">
                        "{rewrite}"
                      </code>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-center mb-3">
                  <div className="p-2 bg-white rounded border">
                    <div className="text-lg font-bold text-purple-600">{example.overallScore}%</div>
                    <div className="text-xs text-gray-600">Overall</div>
                  </div>
                  <div className="p-2 bg-white rounded border">
                    <div className="text-sm font-bold text-purple-600">{example.semanticPreservation}%</div>
                    <div className="text-xs text-gray-600">Semantic</div>
                  </div>
                </div>

                {example.issues.length > 0 && (
                  <div className="text-xs text-purple-400 bg-purple-50 p-2 rounded border border-purple-200">
                    <div className="font-medium mb-1">Issues:</div>
                    {example.issues.map((issue, idx) => (
                      <div key={idx}>• {issue}</div>
                    ))}
                  </div>
                )}
              </motion.div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default VideoQueryIntelligenceDashboard;
/**
 * Amazon Q Connectors Quality Dashboard
 *
 * Shows quality tracking for the Amazon Q Connectors Pilot project:
 * - 500 Confluence Q&A pairs (60% success rate)
 * - 600 JIRA Q&A pairs (85% success with STORM validation)
 * - 50 SharePoint Q&A pairs (55% success rate)
 * - Multiple correction cycles and error pattern analysis
 */
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Target,
  Eye,
  AlertCircle,
  CheckCircle,
  Calendar,
  FileText,
  Database,
  Lightbulb,
  Activity,
  Zap,
  Settings,
  Brain,
  Search,
  Tag,
  Crosshair,
  Flame,
  AlertOctagon,
  ChevronDown,
  ChevronUp,
  Clock,
  DollarSign,
  BarChart,
  Filter,
  MousePointer,
  Info,
  Shield,
  Star
} from 'lucide-react';

interface QualityMetric {
  platform: string;
  totalPairs: number;
  successRate: number;
  errorRate: number;
  mainIssues: string[];
  correctionCycles: number;
}

interface ErrorPattern {
  type: string;
  description: string;
  frequency: number;
  severity: 'critical' | 'high' | 'medium' | 'low';
  examples: string[];
  impact: string;
  realExamples?: RealExample[];
  platformBreakdown?: { [key: string]: number };
  resolutionTime?: number; // average days to fix
  reworkCost?: number; // estimated additional effort
}

interface RealExample {
  platform: string;
  original: string;
  corrected?: string;
  issue: string;
  context: string;
}

interface QualityGate {
  threshold: number;
  status: 'ready' | 'needs-improvement' | 'major-rework';
  label: string;
  color: string;
  description: string;
}

interface TrendForecast {
  platform: string;
  currentRate: number;
  projectedRate: number;
  confidence: 'high' | 'medium' | 'low';
  recommendation: string;
}

interface CorrectionCycle {
  date: string;
  platform: string;
  issuesFixed: number;
  qualityImprovement: number;
  description: string;
}

const qualityData: QualityMetric[] = [
  {
    platform: 'Confluence',
    totalPairs: 500,
    successRate: 60,
    errorRate: 40,
    mainIssues: ['Metadata field names wrong', 'Missing page IDs', 'Answer verification failed'],
    correctionCycles: 4
  },
  {
    platform: 'JIRA',
    totalPairs: 600,
    successRate: 85,
    errorRate: 15,
    mainIssues: ['Some comment formatting', 'Minor field mapping'],
    correctionCycles: 1
  },
  {
    platform: 'SharePoint',
    totalPairs: 50,
    successRate: 55,
    errorRate: 45,
    mainIssues: ['80% missing page IDs', 'Content not accessible', 'File verification failed'],
    correctionCycles: 3
  }
];

const errorPatterns: ErrorPattern[] = [
  {
    type: 'Metadata Structure Wrong',
    description: 'Field names do not match what Amazon Q expects',
    frequency: 40,
    severity: 'critical',
    examples: ['Expected "_authors" got "authors"', 'Expected "cf_attachment_document_title" got "fileName"'],
    impact: 'Breaks Amazon Q processing',
    platformBreakdown: { 'Confluence': 45, 'SharePoint': 38, 'JIRA': 12 },
    resolutionTime: 3.2,
    reworkCost: 8.5,
    realExamples: [
      {
        platform: 'Confluence',
        original: 'Page → authors',
        corrected: 'Page → _authors',
        issue: 'Wrong field name in metadata',
        context: 'Query asking "Who is the author of the EMR System Upgrade page?"'
      },
      {
        platform: 'SharePoint',
        original: 'Attachment → fileName',
        corrected: 'Attachment → cf_attachment_document_title',
        issue: 'Incorrect attachment field name',
        context: 'Query about "Optimization Strategy for Data Storage in EMR.pptx"'
      }
    ]
  },
  {
    type: 'Missing Page IDs',
    description: 'Cannot track which page the answer comes from',
    frequency: 35,
    severity: 'critical',
    examples: ['20+ Q&A pairs have no page identifier', 'SharePoint: 80% missing page IDs'],
    impact: 'Amazon Q cannot reference source',
    platformBreakdown: { 'Confluence': 15, 'SharePoint': 80, 'JIRA': 5 },
    resolutionTime: 2.8,
    reworkCost: 12.3,
    realExamples: [
      {
        platform: 'SharePoint',
        original: 'no page ID (none found in metadata)',
        corrected: 'Page ID: 01YHDOBRLOTEZBEMX5IFBLHHPHHKUZTVYC',
        issue: 'Missing page identifier completely',
        context: 'PostgreSQL Database Design for K-12 Educational Platform'
      }
    ]
  },
  {
    type: 'Answer Cannot Be Verified',
    description: 'Auditors cannot check if the answer is correct',
    frequency: 25,
    severity: 'high',
    examples: ['Cannot find source of answer', 'Referenced file not accessible', 'Content missing from metadata'],
    impact: 'Quality cannot be confirmed',
    platformBreakdown: { 'Confluence': 20, 'SharePoint': 35, 'JIRA': 8 },
    resolutionTime: 5.1,
    reworkCost: 15.7,
    realExamples: [
      {
        platform: 'SharePoint',
        original: 'Can\'t find source of the answer, not in referenced file (PostgreSQL Database Design)',
        issue: 'Answer doesn\'t match source document',
        context: 'Question about PostgreSQL features for K-12 platform'
      }
    ]
  },
  {
    type: 'Questions Too Vague',
    description: 'Questions lack specific context or are unclear',
    frequency: 15,
    severity: 'medium',
    examples: ['What does the project include? (which project?)', 'Who is the owner? (of what page?)'],
    impact: 'Confusing for Amazon Q users',
    platformBreakdown: { 'Confluence': 18, 'SharePoint': 12, 'JIRA': 10 },
    resolutionTime: 1.5,
    reworkCost: 4.2,
    realExamples: [
      {
        platform: 'Confluence',
        original: 'What does the project not include?',
        corrected: 'What are the exclusions of the EMR System Upgrade project?',
        issue: 'Too generic, lacks context',
        context: 'EMR System Upgrade project scope questions'
      }
    ]
  },
  {
    type: 'Files Not Accessible',
    description: 'Referenced attachments or images cannot be opened',
    frequency: 20,
    severity: 'high',
    examples: ['Images referenced but not available', 'Site page content missing', 'Attachment links broken'],
    impact: 'Incomplete knowledge base',
    platformBreakdown: { 'Confluence': 15, 'SharePoint': 30, 'JIRA': 8 },
    resolutionTime: 4.3,
    reworkCost: 9.8,
    realExamples: [
      {
        platform: 'SharePoint',
        original: 'blocked/pending, can\'t verify w/o access to image',
        issue: 'Referenced image not accessible for audit',
        context: 'Migration Test plan - image-20250301-041833.png'
      }
    ]
  }
];

// Quality Gates Configuration
const qualityGates: QualityGate[] = [
  {
    threshold: 80,
    status: 'ready',
    label: 'Ready for Production',
    color: 'green',
    description: 'High quality dataset suitable for Amazon Q deployment'
  },
  {
    threshold: 60,
    status: 'needs-improvement',
    label: 'Needs Improvement',
    color: 'yellow',
    description: 'Acceptable quality but requires enhancement before production'
  },
  {
    threshold: 0,
    status: 'major-rework',
    label: 'Major Rework Required',
    color: 'red',
    description: 'Significant quality issues must be addressed'
  }
];

// Trend Forecasts
const trendForecasts: TrendForecast[] = [
  {
    platform: 'JIRA',
    currentRate: 85,
    projectedRate: 90,
    confidence: 'high',
    recommendation: 'Use STORM validation method for all future projects'
  },
  {
    platform: 'Confluence',
    currentRate: 60,
    projectedRate: 75,
    confidence: 'medium',
    recommendation: 'Implement metadata standards before starting work'
  },
  {
    platform: 'SharePoint',
    currentRate: 55,
    projectedRate: 70,
    confidence: 'medium',
    recommendation: 'Ensure page ID mapping established upfront'
  }
];

const correctionCycles: CorrectionCycle[] = [
  {
    date: 'March 19',
    platform: 'Confluence',
    issuesFixed: 12,
    qualityImprovement: 8,
    description: 'Fixed metadata field naming issues'
  },
  {
    date: 'March 25',
    platform: 'Confluence',
    issuesFixed: 18,
    qualityImprovement: 15,
    description: 'Added missing page IDs and corrected titles'
  },
  {
    date: 'April 2',
    platform: 'Confluence',
    issuesFixed: 25,
    qualityImprovement: 22,
    description: 'Final corrections for field structure'
  },
  {
    date: 'April 23',
    platform: 'Confluence',
    issuesFixed: 8,
    qualityImprovement: 12,
    description: 'Fixed attachment and image issues'
  },
  {
    date: 'March 27',
    platform: 'SharePoint',
    issuesFixed: 15,
    qualityImprovement: 10,
    description: 'Updated Q&A pairs and fixed metadata'
  },
  {
    date: 'April 9',
    platform: 'SharePoint',
    issuesFixed: 20,
    qualityImprovement: 5,
    description: 'Final delivery with corrections'
  }
];

const AmazonQConnectorsQuality: React.FC = () => {
  const [selectedPlatform, setSelectedPlatform] = useState<string>('all');
  const [showRealExamples, setShowRealExamples] = useState<boolean>(false);
  const [selectedErrorType, setSelectedErrorType] = useState<string | null>(null);
  const [expandedErrors, setExpandedErrors] = useState<Set<string>>(new Set());
  const [activeView, setActiveView] = useState<'overview' | 'cost-analysis' | 'forecasting'>('overview');

  const getSeverityIcon = (severity: string) => {
    switch (severity) {
      case 'critical':
        return <Flame className="w-4 h-4 text-purple-600" />;
      case 'high':
        return <AlertOctagon className="w-4 h-4 text-purple-500" />;
      case 'medium':
        return <AlertCircle className="w-4 h-4 text-purple-400" />;
      case 'low':
        return <Eye className="w-4 h-4 text-purple-400" />;
      default:
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getPlatformIcon = (platform: string) => {
    switch (platform.toLowerCase()) {
      case 'confluence':
        return <FileText className="w-5 h-5 text-purple-600" />;
      case 'jira':
        return <Target className="w-5 h-5 text-purple-600" />;
      case 'sharepoint':
        return <Database className="w-5 h-5 text-purple-600" />;
      default:
        return <Activity className="w-5 h-5 text-gray-600" />;
    }
  };

  const getTrendIcon = (improvement: number) => {
    if (improvement > 15) return <TrendingUp className="w-4 h-4 text-purple-600" />;
    if (improvement > 5) return <TrendingUp className="w-4 h-4 text-purple-600" />;
    return <TrendingUp className="w-4 h-4 text-purple-400" />;
  };

  const filteredCycles = selectedPlatform === 'all'
    ? correctionCycles
    : correctionCycles.filter(cycle => cycle.platform.toLowerCase() === selectedPlatform.toLowerCase());

  // Helper functions
  const toggleErrorExpansion = (errorType: string) => {
    const newExpanded = new Set(expandedErrors);
    if (newExpanded.has(errorType)) {
      newExpanded.delete(errorType);
    } else {
      newExpanded.add(errorType);
    }
    setExpandedErrors(newExpanded);
  };

  const getCurrentQualityGate = () => {
    const overallSuccess = 67; // Calculated from the data
    return qualityGates.find(gate => overallSuccess >= gate.threshold) || qualityGates[qualityGates.length - 1];
  };

  const getQualityGateColor = (status: string) => {
    switch (status) {
      case 'ready': return 'text-purple-600';
      case 'needs-improvement': return 'text-purple-400';
      case 'major-rework': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const getTotalReworkCost = () => {
    return errorPatterns.reduce((total, error) => total + (error.reworkCost || 0), 0);
  };

  const getAverageResolutionTime = () => {
    const times = errorPatterns.map(error => error.resolutionTime || 0).filter(time => time > 0);
    return times.length > 0 ? times.reduce((sum, time) => sum + time, 0) / times.length : 0;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-8"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Brain className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Amazon Q Connectors Quality Tracking</h1>
              <p className="text-gray-600 text-lg">
                Quality results from building Q&A datasets for Amazon Q AI assistant
              </p>
            </div>
          </div>

          {/* View Toggle */}
          <div className="flex gap-2">
            <button
              onClick={() => setActiveView('overview')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'overview'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Overview
            </button>
            <button
              onClick={() => setActiveView('cost-analysis')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'cost-analysis'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Cost Analysis
            </button>
            <button
              onClick={() => setActiveView('forecasting')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                activeView === 'forecasting'
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Forecasting
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Project Stats */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="text-sm text-gray-500 mb-1">Project Overview</div>
            <div className="text-2xl font-bold text-gray-900">1,150 Q&A pairs</div>
            <div className="text-sm text-gray-600">3 platforms • 7 correction cycles • 98 issues fixed</div>
          </div>

          {/* Quality Gate Status */}
          <div className="bg-white rounded-lg p-4 border border-gray-200">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-sm text-gray-500 mb-1">Quality Status</div>
                <div className={`text-lg font-bold ${getQualityGateColor(getCurrentQualityGate().status)}`}>
                  {getCurrentQualityGate().label}
                </div>
                <div className="text-sm text-gray-600">67% overall success rate</div>
              </div>
              <div className="flex items-center gap-2">
                {getCurrentQualityGate().status === 'ready' && <Shield className="w-6 h-6 text-purple-600" />}
                {getCurrentQualityGate().status === 'needs-improvement' && <AlertCircle className="w-6 h-6 text-purple-400" />}
                {getCurrentQualityGate().status === 'major-rework' && <AlertOctagon className="w-6 h-6 text-purple-600" />}
              </div>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Platform Overview Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
        {qualityData.map((platform, index) => (
          <motion.div
            key={platform.platform}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 hover:shadow-xl transition-all duration-300"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                {getPlatformIcon(platform.platform)}
                <h3 className="text-xl font-semibold text-gray-900">{platform.platform}</h3>
              </div>
              <div className="text-sm text-gray-500">
                {platform.totalPairs} Q&A pairs
              </div>
            </div>

            {/* Success Rate */}
            <div className="mb-4">
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium text-gray-700">Quality Success Rate</span>
                <span className="text-lg font-bold text-gray-900">{platform.successRate}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${platform.successRate}%` }}
                  transition={{ duration: 1, delay: index * 0.2 }}
                  className={`h-3 rounded-full ${
                    platform.successRate >= 80 ? 'bg-purple-500' :
                    platform.successRate >= 60 ? 'bg-purple-500' : 'bg-purple-500'
                  }`}
                />
              </div>
            </div>

            {/* Main Issues */}
            <div className="space-y-2">
              <h4 className="text-sm font-medium text-gray-700">Main Problems Found:</h4>
              {platform.mainIssues.map((issue, issueIndex) => (
                <div key={issueIndex} className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-purple-400 mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-gray-600">{issue}</span>
                </div>
              ))}
            </div>

            {/* Correction Cycles */}
            <div className="mt-4 pt-4 border-t border-gray-100">
              <div className="flex items-center gap-2">
                <Settings className="w-4 h-4 text-gray-500" />
                <span className="text-sm text-gray-600">
                  Fixed through {platform.correctionCycles} correction rounds
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Error Patterns Analysis */}
      <AnimatePresence mode="wait">
        {activeView === 'overview' && (
          <motion.div
            key="error-patterns"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ delay: 0.4 }}
            className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mb-8"
          >
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Lightbulb className="w-6 h-6 text-purple-400" />
                <h2 className="text-2xl font-bold text-gray-900">Error Patterns We Found</h2>
                <div className="text-sm text-gray-500 ml-2">(Click to expand)</div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setShowRealExamples(!showRealExamples)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                    showRealExamples
                      ? 'bg-purple-100 text-purple-400 border border-purple-200'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  <MousePointer className="w-4 h-4" />
                  {showRealExamples ? 'Hide Real Examples' : 'Show Real Examples'}
                </button>

                <select
                  value={selectedPlatform}
                  onChange={(e) => setSelectedPlatform(e.target.value)}
                  className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                >
                  <option value="all">All Platforms</option>
                  <option value="confluence">Confluence Only</option>
                  <option value="sharepoint">SharePoint Only</option>
                  <option value="jira">JIRA Only</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {errorPatterns.map((error, index) => {
                const isExpanded = expandedErrors.has(error.type);
                const filteredPlatformData = selectedPlatform === 'all'
                  ? error.platformBreakdown
                  : { [selectedPlatform]: error.platformBreakdown?.[selectedPlatform] || 0 };

                return (
                  <motion.div
                    key={error.type}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.5 + index * 0.1 }}
                    className={`p-4 rounded-lg border-l-4 cursor-pointer hover:shadow-md transition-all duration-200 ${
                      error.severity === 'critical' ? 'border-purple-500 bg-purple-50 hover:bg-purple-100' :
                      error.severity === 'high' ? 'border-purple-500 bg-purple-50 hover:bg-purple-100' :
                      error.severity === 'medium' ? 'border-purple-500 bg-purple-50 hover:bg-purple-100' :
                      'border-purple-500 bg-purple-50 hover:bg-purple-100'
                    }`}
                    onClick={() => toggleErrorExpansion(error.type)}
                  >
                    <div className="flex items-start gap-3 mb-3">
                      {getSeverityIcon(error.severity)}
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-gray-900">{error.type}</h3>
                          {isExpanded ?
                            <ChevronUp className="w-4 h-4 text-gray-500" /> :
                            <ChevronDown className="w-4 h-4 text-gray-500" />
                          }
                        </div>
                        <p className="text-sm text-gray-600 mt-1">{error.description}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-900">{error.frequency}%</div>
                        <div className="text-xs text-gray-500">of issues</div>
                      </div>
                    </div>

                    <AnimatePresence>
                      {isExpanded && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.3 }}
                          className="overflow-hidden"
                        >
                          {/* Platform Breakdown */}
                          {error.platformBreakdown && (
                            <div className="mb-4 p-3 bg-white rounded-lg">
                              <h4 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                <BarChart className="w-4 h-4" />
                                Platform Breakdown:
                              </h4>
                              <div className="space-y-2">
                                {Object.entries(filteredPlatformData || {}).map(([platform, percentage]) => (
                                  <div key={platform} className="flex items-center gap-3">
                                    {getPlatformIcon(platform)}
                                    <span className="text-sm font-medium">{platform}</span>
                                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                                      <div
                                        className="h-2 rounded-full bg-purple-500"
                                        style={{ width: `${percentage}%` }}
                                      />
                                    </div>
                                    <span className="text-sm font-bold">{percentage}%</span>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Cost & Time Analysis */}
                          <div className="mb-4 grid grid-cols-2 gap-3">
                            <div className="p-3 bg-white rounded-lg">
                              <div className="flex items-center gap-2 mb-1">
                                <Clock className="w-4 h-4 text-purple-600" />
                                <span className="text-sm font-medium text-gray-700">Avg Fix Time</span>
                              </div>
                              <div className="text-lg font-bold text-purple-600">{error.resolutionTime} days</div>
                            </div>
                            <div className="p-3 bg-white rounded-lg">
                              <div className="flex items-center gap-2 mb-1">
                                <DollarSign className="w-4 h-4 text-purple-600" />
                                <span className="text-sm font-medium text-gray-700">Rework Cost</span>
                              </div>
                              <div className="text-lg font-bold text-purple-600">{error.reworkCost}h</div>
                            </div>
                          </div>

                          {/* Regular Examples */}
                          <div className="mb-3">
                            <h4 className="text-sm font-medium text-gray-700 mb-2">Pattern Examples:</h4>
                            <div className="space-y-2">
                              {error.examples.map((example, exampleIndex) => (
                                <div key={exampleIndex} className="text-sm text-gray-600 pl-2 border-l-2 border-gray-300 bg-white p-2 rounded">
                                  {example}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Real Examples from CSV */}
                          {showRealExamples && error.realExamples && (
                            <div className="mb-3">
                              <h4 className="text-sm font-medium text-purple-400 mb-2 flex items-center gap-2">
                                <Star className="w-4 h-4" />
                                Real Examples from CSV Files:
                              </h4>
                              <div className="space-y-3">
                                {error.realExamples.map((realExample, realIndex) => (
                                  <div key={realIndex} className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                                    <div className="flex items-center gap-2 mb-2">
                                      {getPlatformIcon(realExample.platform)}
                                      <span className="font-medium text-purple-400">{realExample.platform}</span>
                                      <span className="text-xs bg-purple-200 px-2 py-1 rounded">{realExample.issue}</span>
                                    </div>
                                    <div className="text-sm space-y-2">
                                      <div>
                                        <span className="font-medium text-purple-700">Before: </span>
                                        <span className="text-gray-700 italic">{realExample.original}</span>
                                      </div>
                                      {realExample.corrected && (
                                        <div>
                                          <span className="font-medium text-purple-700">After: </span>
                                          <span className="text-gray-700">{realExample.corrected}</span>
                                        </div>
                                      )}
                                      <div className="text-xs text-gray-600 bg-white p-2 rounded border">
                                        <span className="font-medium">Context: </span>{realExample.context}
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          <div className="p-2 bg-white rounded text-sm border-t">
                            <span className="font-medium text-gray-700">Why this matters: </span>
                            <span className="text-gray-600">{error.impact}</span>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {!isExpanded && (
                      <div className="mt-3 p-2 bg-white rounded text-sm">
                        <span className="font-medium text-gray-700">Why this matters: </span>
                        <span className="text-gray-600">{error.impact}</span>
                      </div>
                    )}
                  </motion.div>
                );
              })}
            </div>
          </motion.div>
        )}

        {/* Cost/Effort Analysis View */}
        {activeView === 'cost-analysis' && (
          <motion.div
            key="cost-analysis"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mb-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <DollarSign className="w-6 h-6 text-purple-600" />
              <h2 className="text-2xl font-bold text-gray-900">Cost & Effort Analysis</h2>
            </div>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
              <div className="bg-gradient-to-r from-red-50 to-red-100 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center gap-3 mb-2">
                  <Clock className="w-5 h-5 text-purple-600" />
                  <span className="text-sm font-medium text-purple-700">Total Rework Time</span>
                </div>
                <div className="text-2xl font-bold text-purple-800">{getTotalReworkCost()}h</div>
                <div className="text-sm text-purple-600">Estimated additional effort</div>
              </div>

              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center gap-3 mb-2">
                  <Activity className="w-5 h-5 text-purple-600" />
                  <span className="text-sm font-medium text-purple-700">Avg Resolution</span>
                </div>
                <div className="text-2xl font-bold text-purple-800">{getAverageResolutionTime().toFixed(1)} days</div>
                <div className="text-sm text-purple-600">Per error pattern</div>
              </div>

              <div className="bg-gradient-to-r from-orange-50 to-orange-100 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center gap-3 mb-2">
                  <Target className="w-5 h-5 text-purple-400" />
                  <span className="text-sm font-medium text-purple-400">Error Types</span>
                </div>
                <div className="text-2xl font-bold text-purple-400">{errorPatterns.length}</div>
                <div className="text-sm text-purple-400">Different patterns found</div>
              </div>

              <div className="bg-gradient-to-r from-purple-50 to-purple-100 p-4 rounded-lg border border-purple-200">
                <div className="flex items-center gap-3 mb-2">
                  <Settings className="w-5 h-5 text-purple-600" />
                  <span className="text-sm font-medium text-purple-700">Correction Rounds</span>
                </div>
                <div className="text-2xl font-bold text-purple-800">7</div>
                <div className="text-sm text-purple-600">Total cycles needed</div>
              </div>
            </div>

            {/* Detailed Cost Breakdown */}
            <div className="space-y-4">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Cost Breakdown by Error Type</h3>
              {errorPatterns
                .sort((a, b) => (b.reworkCost || 0) - (a.reworkCost || 0))
                .map((error, index) => (
                  <div key={error.type} className="bg-gray-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        {getSeverityIcon(error.severity)}
                        <h4 className="font-semibold text-gray-900">{error.type}</h4>
                        <span className="text-sm text-gray-500">({error.frequency}% of issues)</span>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-gray-900">{error.reworkCost}h</div>
                        <div className="text-sm text-gray-500">{error.resolutionTime} days avg</div>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="bg-white p-3 rounded border">
                        <div className="text-sm font-medium text-gray-700 mb-1">Impact Level</div>
                        <div className={`text-sm font-bold ${
                          error.severity === 'critical' ? 'text-purple-600' :
                          error.severity === 'high' ? 'text-purple-400' :
                          error.severity === 'medium' ? 'text-purple-400' : 'text-purple-600'
                        }`}>
                          {error.severity.toUpperCase()}
                        </div>
                      </div>

                      <div className="bg-white p-3 rounded border">
                        <div className="text-sm font-medium text-gray-700 mb-1">Business Impact</div>
                        <div className="text-sm text-gray-600">{error.impact}</div>
                      </div>

                      <div className="bg-white p-3 rounded border">
                        <div className="text-sm font-medium text-gray-700 mb-1">Most Affected Platform</div>
                        <div className="flex items-center gap-2">
                          {error.platformBreakdown && (
                            <>
                              {(() => {
                                const maxPlatform = Object.entries(error.platformBreakdown)
                                  .reduce((max, [platform, percentage]) =>
                                    percentage > max.percentage ? { platform, percentage } : max,
                                    { platform: '', percentage: 0 }
                                  );
                                return (
                                  <>
                                    {getPlatformIcon(maxPlatform.platform)}
                                    <span className="text-sm font-medium">{maxPlatform.platform}</span>
                                    <span className="text-sm text-gray-500">({maxPlatform.percentage}%)</span>
                                  </>
                                );
                              })()}
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>

            {/* Cost Recommendations */}
            <div className="mt-8 p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h3 className="text-lg font-bold text-purple-900 mb-3 flex items-center gap-2">
                <Lightbulb className="w-5 h-5" />
                Cost Reduction Recommendations
              </h3>
              <div className="space-y-2 text-sm text-purple-800">
                <div>• <strong>Implement metadata standards upfront</strong> - Could reduce 40% of rework costs</div>
                <div>• <strong>Use STORM validation</strong> - JIRA showed 85% success with this method</div>
                <div>• <strong>Establish page ID mapping early</strong> - Would prevent 35% of issues</div>
                <div>• <strong>Set up automated quality checks</strong> - Catch errors before manual review cycles</div>
              </div>
            </div>
          </motion.div>
        )}

        {/* Quality Trend Forecasting View */}
        {activeView === 'forecasting' && (
          <motion.div
            key="forecasting"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-xl shadow-lg p-6 border border-gray-200 mb-8"
          >
            <div className="flex items-center gap-3 mb-6">
              <TrendingUp className="w-6 h-6 text-purple-600" />
              <h2 className="text-2xl font-bold text-gray-900">Quality Trend Forecasting</h2>
            </div>

            {/* Platform Forecasts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              {trendForecasts.map((forecast, index) => (
                <div key={forecast.platform} className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 rounded-lg border border-gray-200">
                  <div className="flex items-center gap-3 mb-4">
                    {getPlatformIcon(forecast.platform)}
                    <h3 className="text-lg font-bold text-gray-900">{forecast.platform}</h3>
                    <span className={`text-xs px-2 py-1 rounded ${
                      forecast.confidence === 'high' ? 'bg-purple-100 text-purple-700' :
                      forecast.confidence === 'medium' ? 'bg-purple-100 text-purple-400' :
                      'bg-purple-100 text-purple-700'
                    }`}>
                      {forecast.confidence} confidence
                    </span>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Current Rate</span>
                      <span className="text-lg font-bold text-gray-800">{forecast.currentRate}%</span>
                    </div>

                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Projected Rate</span>
                      <span className="text-lg font-bold text-purple-600">{forecast.projectedRate}%</span>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div className="relative h-3 rounded-full">
                        <div
                          className="h-3 rounded-full bg-gray-400 absolute"
                          style={{ width: `${forecast.currentRate}%` }}
                        />
                        <div
                          className="h-3 rounded-full bg-purple-500 absolute opacity-60"
                          style={{ width: `${forecast.projectedRate}%` }}
                        />
                      </div>
                    </div>

                    <div className="text-center">
                      <span className={`text-sm font-medium ${
                        forecast.projectedRate > forecast.currentRate ? 'text-purple-600' : 'text-purple-600'
                      }`}>
                        {forecast.projectedRate > forecast.currentRate ? '+' : ''}
                        {forecast.projectedRate - forecast.currentRate}% improvement
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 p-3 bg-white rounded border">
                    <div className="text-sm font-medium text-gray-700 mb-1">Recommendation:</div>
                    <div className="text-sm text-gray-600">{forecast.recommendation}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Quality Trend Chart */}
            <div className="bg-gray-50 p-6 rounded-lg">
              <h3 className="text-lg font-bold text-gray-900 mb-4">Projected Quality Improvement Timeline</h3>
              <div className="space-y-4">
                <div className="grid grid-cols-5 gap-4 text-sm font-medium text-gray-700">
                  <div>Platform</div>
                  <div>Current (Month 0)</div>
                  <div>Month 3</div>
                  <div>Month 6</div>
                  <div>Target (Month 12)</div>
                </div>

                {trendForecasts.map((forecast) => {
                  const month3 = forecast.currentRate + (forecast.projectedRate - forecast.currentRate) * 0.25;
                  const month6 = forecast.currentRate + (forecast.projectedRate - forecast.currentRate) * 0.6;

                  return (
                    <div key={forecast.platform} className="grid grid-cols-5 gap-4 items-center py-2">
                      <div className="flex items-center gap-2">
                        {getPlatformIcon(forecast.platform)}
                        <span className="font-medium">{forecast.platform}</span>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold">{forecast.currentRate}%</div>
                        <div className="w-full bg-gray-300 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-gray-600"
                            style={{ width: `${forecast.currentRate}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold">{Math.round(month3)}%</div>
                        <div className="w-full bg-gray-300 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-purple-400"
                            style={{ width: `${month3}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold">{Math.round(month6)}%</div>
                        <div className="w-full bg-gray-300 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-purple-500"
                            style={{ width: `${month6}%` }}
                          />
                        </div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-bold text-purple-600">{forecast.projectedRate}%</div>
                        <div className="w-full bg-gray-300 rounded-full h-2">
                          <div
                            className="h-2 rounded-full bg-purple-500"
                            style={{ width: `${forecast.projectedRate}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Forecasting Insights */}
            <div className="mt-6 p-4 bg-purple-50 rounded-lg border border-purple-200">
              <h3 className="text-lg font-bold text-purple-900 mb-3 flex items-center gap-2">
                <CheckCircle className="w-5 h-5" />
                Key Forecasting Insights
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-purple-800">
                <div>
                  <div className="font-medium mb-1">Best Performer (JIRA)</div>
                  <div>• Already at 85% success rate with STORM validation</div>
                  <div>• Projected to reach 90% within 6 months</div>
                  <div>• This method should be adopted for other platforms</div>
                </div>
                <div>
                  <div className="font-medium mb-1">Biggest Opportunity (SharePoint)</div>
                  <div>• Currently at 55% but has potential for 70%</div>
                  <div>• Main issues: page ID mapping and accessibility</div>
                  <div>• Quick wins available through process improvements</div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Correction Timeline */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="bg-white rounded-xl shadow-lg p-6 border border-gray-200"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Calendar className="w-6 h-6 text-purple-600" />
            <h2 className="text-2xl font-bold text-gray-900">How We Fixed Problems Over Time</h2>
          </div>

          <select
            value={selectedPlatform}
            onChange={(e) => setSelectedPlatform(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
          >
            <option value="all">All Platforms</option>
            <option value="confluence">Confluence Only</option>
            <option value="sharepoint">SharePoint Only</option>
            <option value="jira">JIRA Only</option>
          </select>
        </div>

        <div className="space-y-4">
          {filteredCycles.map((cycle, index) => (
            <motion.div
              key={`${cycle.date}-${cycle.platform}`}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7 + index * 0.1 }}
              className="flex items-center gap-4 p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  {getPlatformIcon(cycle.platform)}
                  <span className="font-medium text-gray-900">{cycle.platform}</span>
                </div>
                <div className="text-sm text-gray-500">•</div>
                <div className="text-sm font-medium text-gray-700">{cycle.date}</div>
              </div>

              <div className="text-center">
                <div className="text-lg font-bold text-purple-600">{cycle.issuesFixed}</div>
                <div className="text-xs text-gray-500">issues fixed</div>
              </div>

              <div className="flex items-center gap-2">
                {getTrendIcon(cycle.qualityImprovement)}
                <span className="text-sm font-medium text-purple-600">+{cycle.qualityImprovement}%</span>
              </div>

              <div className="flex-1 text-right">
                <div className="text-sm text-gray-600">{cycle.description}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4 pt-6 border-t border-gray-200">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">7</div>
            <div className="text-sm text-gray-600">Total correction rounds</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">98</div>
            <div className="text-sm text-gray-600">Total issues fixed</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">72%</div>
            <div className="text-sm text-gray-600">Average quality improvement</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">67%</div>
            <div className="text-sm text-gray-600">Final overall success rate</div>
          </div>
        </div>

        <div className="mt-4 p-4 bg-purple-50 rounded-lg">
          <div className="flex items-start gap-3">
            <CheckCircle className="w-5 h-5 text-purple-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-purple-900">Key Learning</h3>
              <p className="text-sm text-purple-700 mt-1">
                JIRA performed best (85% success) because we used STORM validation method.
                Confluence and SharePoint had more issues because metadata field naming was not standardized from the start.
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default AmazonQConnectorsQuality;
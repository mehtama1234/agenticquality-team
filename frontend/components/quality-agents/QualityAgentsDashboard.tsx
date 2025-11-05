/**
 * Quality Agents Dashboard - Showcase QA Agent Performance
 *
 * Shows how AI quality agents help catch errors, save time, and improve quality
 * across different annotation projects like VQI and Aquamarine
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bot,
  Brain,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  DollarSign,
  Eye,
  Filter,
  Gauge,
  Users,
  Zap,
  TrendingUp,
  TrendingDown,
  Shield,
  Target,
  Cpu,
  Database,
  Settings,
  RefreshCw,
  Award,
  PieChart,
  ArrowRight,
  ArrowDown,
  Star,
  Lightbulb,
  CheckSquare,
  XCircle,
  Clock3,
  ThumbsUp,
  ThumbsDown
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Quality Agent Performance Interfaces
interface ErrorDetectionData {
  errorType: string;
  category: string;
  autoDetectable: number;
  aiAssisted: number;
  humanOnly: number;
  totalCount: number;
  examples: string[];
}

interface CostSavingsData {
  month: string;
  humanCost: number;
  agentCost: number;
  savings: number;
  cumulativeSavings: number;
}

interface AccuracyComplexityData {
  errorType: string;
  complexity: number;
  accuracy: number;
  frequency: number;
  phase: 1 | 2 | 3;
}

interface PipelineMetrics {
  totalQueries: number;
  autoApproved: number;
  aiReviewed: number;
  humanReviewed: number;
  phase1Resolved: number;
  phase2Resolved: number;
  phase3Resolved: number;
}

interface LiveMetrics {
  currentQueue: number;
  errorsToday: {
    spelling: number;
    categories: number;
    inappropriate: number;
    format: number;
  };
  humanWorkload: {
    reviewers: number;
    avgCasesPerReviewer: number;
  };
  agentPerformance: {
    accuracy: number;
    confidence: number;
    uptime: number;
  };
}

export const QualityAgentsDashboard: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('6months');
  const [selectedProject, setSelectedProject] = useState('all');
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview', 'detection-coverage']);
  const [refreshing, setRefreshing] = useState(false);

  // Sample data based on VQI and Aquamarine analysis
  const errorDetectionData: ErrorDetectionData[] = [
    {
      errorType: 'Spelling Errors',
      category: 'Format & Structure',
      autoDetectable: 95,
      aiAssisted: 4,
      humanOnly: 1,
      totalCount: 156,
      examples: ['"accesibility" → "accessibility"', '"cationing" → "captioning"']
    },
    {
      errorType: 'Missing Required Fields',
      category: 'Format & Structure',
      autoDetectable: 100,
      aiAssisted: 0,
      humanOnly: 0,
      totalCount: 89,
      examples: ['Empty user_entitlement field', 'Missing query_type']
    },
    {
      errorType: 'Wrong Data Format',
      category: 'Format & Structure',
      autoDetectable: 92,
      aiAssisted: 8,
      humanOnly: 0,
      totalCount: 67,
      examples: ['Array instead of object', 'Missing JSON properties']
    },
    {
      errorType: 'Category Misclassification',
      category: 'Content Understanding',
      autoDetectable: 15,
      aiAssisted: 70,
      humanOnly: 15,
      totalCount: 134,
      examples: ['"learning games for kids" = User Group not Genre', 'Platform vs studio confusion']
    },
    {
      errorType: 'Rewrite Quality Issues',
      category: 'Semantic Preservation',
      autoDetectable: 20,
      aiAssisted: 65,
      humanOnly: 15,
      totalCount: 98,
      examples: ['Lost "free for me" in rewrite', '"Hot releases" → "latest releases"']
    },
    {
      errorType: 'Cultural References',
      category: 'Knowledge Application',
      autoDetectable: 5,
      aiAssisted: 25,
      humanOnly: 70,
      totalCount: 45,
      examples: ['"Serena van der Woodsen" = Blake Lively', '"Voice of Dory" = Ellen DeGeneres']
    },
    {
      errorType: 'Age Appropriateness',
      category: 'Policy Decisions',
      autoDetectable: 0,
      aiAssisted: 20,
      humanOnly: 80,
      totalCount: 23,
      examples: ['"Period apps for kids under 13"', '"Dating apps for teenagers"']
    }
  ];

  const costSavingsData: CostSavingsData[] = [
    { month: 'Jan', humanCost: 50000, agentCost: 5000, savings: 0, cumulativeSavings: 0 },
    { month: 'Feb', humanCost: 48000, agentCost: 6000, savings: 2000, cumulativeSavings: 2000 },
    { month: 'Mar', humanCost: 42000, agentCost: 8000, savings: 8000, cumulativeSavings: 10000 },
    { month: 'Apr', humanCost: 35000, agentCost: 10000, savings: 15000, cumulativeSavings: 25000 },
    { month: 'May', humanCost: 25000, agentCost: 12000, savings: 25000, cumulativeSavings: 50000 },
    { month: 'Jun', humanCost: 15000, agentCost: 15000, savings: 35000, cumulativeSavings: 85000 }
  ];

  const accuracyComplexityData: AccuracyComplexityData[] = [
    { errorType: 'Spelling', complexity: 1, accuracy: 98, frequency: 156, phase: 1 },
    { errorType: 'Missing Fields', complexity: 2, accuracy: 100, frequency: 89, phase: 1 },
    { errorType: 'Format Errors', complexity: 3, accuracy: 92, frequency: 67, phase: 1 },
    { errorType: 'Category Mix-ups', complexity: 6, accuracy: 75, frequency: 134, phase: 2 },
    { errorType: 'Rewrite Quality', complexity: 7, accuracy: 68, frequency: 98, phase: 2 },
    { errorType: 'Cultural Knowledge', complexity: 9, accuracy: 25, frequency: 45, phase: 3 },
    { errorType: 'Age Appropriateness', complexity: 10, accuracy: 15, frequency: 23, phase: 3 }
  ];

  const pipelineMetrics: PipelineMetrics = {
    totalQueries: 1000,
    autoApproved: 450,
    aiReviewed: 340,
    humanReviewed: 210,
    phase1Resolved: 450,
    phase2Resolved: 280,
    phase3Resolved: 270
  };

  const liveMetrics: LiveMetrics = {
    currentQueue: 47,
    errorsToday: {
      spelling: 234,
      categories: 67,
      inappropriate: 12,
      format: 89
    },
    humanWorkload: {
      reviewers: 3,
      avgCasesPerReviewer: 15
    },
    agentPerformance: {
      accuracy: 89,
      confidence: 92,
      uptime: 99.8
    }
  };

  const getPhaseColor = (phase: number) => {
    switch (phase) {
      case 1: return 'text-purple-600 bg-purple-50 border-purple-200';
      case 2: return 'text-purple-400 bg-purple-50 border-purple-200';
      case 3: return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getPhaseLabel = (phase: number) => {
    switch (phase) {
      case 1: return 'Auto-Fix';
      case 2: return 'AI Review';
      case 3: return 'Human Only';
      default: return 'Unknown';
    }
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-blue-600 rounded-xl">
            <Bot className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quality Agents Dashboard</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>AI-Powered Quality Control</span>
              <span>•</span>
              <span>Real-time Error Detection</span>
              <span>•</span>
              <span>Human-AI Collaboration</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedProject}
            onChange={(e) => setSelectedProject(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Projects</option>
            <option value="vqi">Video Query Intelligence</option>
            <option value="aquamarine">App Store Annotation</option>
          </select>

          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="1month">Last Month</option>
            <option value="3months">Last 3 Months</option>
            <option value="6months">Last 6 Months</option>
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

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="border-l-4 border-purple-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Auto-Detection Rate</p>
                  <p className="text-3xl font-bold text-purple-600">74%</p>
                  <p className="text-xs text-gray-500 mt-1">
                    <TrendingUp className="w-3 h-3 inline mr-1" />
                    +12% from last month
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <CheckCircle className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <Card className="border-l-4 border-purple-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Monthly Savings</p>
                  <p className="text-3xl font-bold text-purple-600">$35K</p>
                  <p className="text-xs text-gray-500 mt-1">
                    <DollarSign className="w-3 h-3 inline mr-1" />
                    $85K total saved
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <DollarSign className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
        >
          <Card className="border-l-4 border-purple-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Human Time Saved</p>
                  <p className="text-3xl font-bold text-purple-600">85%</p>
                  <p className="text-xs text-gray-500 mt-1">
                    <Clock className="w-3 h-3 inline mr-1" />
                    6.8 hours per day
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Clock className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card className="border-l-4 border-purple-500">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Quality Score</p>
                  <p className="text-3xl font-bold text-purple-400">92%</p>
                  <p className="text-xs text-gray-500 mt-1">
                    <TrendingUp className="w-3 h-3 inline mr-1" />
                    +17% improvement
                  </p>
                </div>
                <div className="p-3 bg-purple-100 rounded-full">
                  <Award className="w-6 h-6 text-purple-400" />
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Error Detection Coverage */}
      <Card>
        <CardHeader
          className="cursor-pointer"
          onClick={() => toggleSection('detection-coverage')}
        >
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Target className="w-6 h-6 text-purple-600" />
              <span>What Quality Agents Can Handle</span>
            </div>
            {expandedSections.includes('detection-coverage') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
          </CardTitle>
        </CardHeader>

        <AnimatePresence>
          {expandedSections.includes('detection-coverage') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-6 text-sm">
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-purple-500 rounded"></div>
                      <span>Auto-Fix (Quality agents handle completely)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-purple-500 rounded"></div>
                      <span>AI Review (Smart agents help humans)</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <div className="w-4 h-4 bg-purple-500 rounded"></div>
                      <span>Human Only (People must decide)</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {errorDetectionData.map((error, index) => (
                      <motion.div
                        key={error.errorType}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 border border-gray-200 rounded-lg"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <h4 className="font-semibold text-gray-900">{error.errorType}</h4>
                          <span className="text-sm text-gray-500">{error.totalCount} cases</span>
                        </div>

                        {/* Progress bar showing detection capabilities */}
                        <div className="w-full bg-gray-200 rounded-full h-6 mb-3">
                          <div className="flex h-full rounded-full overflow-hidden">
                            <div
                              className="bg-purple-500 flex items-center justify-center text-xs text-white font-medium"
                              style={{ width: `${error.autoDetectable}%` }}
                            >
                              {error.autoDetectable > 15 && `${error.autoDetectable}%`}
                            </div>
                            <div
                              className="bg-purple-500 flex items-center justify-center text-xs text-white font-medium"
                              style={{ width: `${error.aiAssisted}%` }}
                            >
                              {error.aiAssisted > 15 && `${error.aiAssisted}%`}
                            </div>
                            <div
                              className="bg-purple-500 flex items-center justify-center text-xs text-white font-medium"
                              style={{ width: `${error.humanOnly}%` }}
                            >
                              {error.humanOnly > 15 && `${error.humanOnly}%`}
                            </div>
                          </div>
                        </div>

                        <div className="space-y-1">
                          {error.examples.slice(0, 2).map((example, i) => (
                            <p key={i} className="text-xs text-gray-600 bg-gray-50 p-2 rounded">
                              Example: {example}
                            </p>
                          ))}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Cost Savings Over Time */}
      <Card>
        <CardHeader
          className="cursor-pointer"
          onClick={() => toggleSection('cost-savings')}
        >
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <DollarSign className="w-6 h-6 text-purple-600" />
              <span>How Much Money We Save</span>
            </div>
            {expandedSections.includes('cost-savings') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
          </CardTitle>
        </CardHeader>

        <AnimatePresence>
          {expandedSections.includes('cost-savings') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Savings Timeline */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-4">Monthly Savings Growth</h4>
                    <div className="space-y-3">
                      {costSavingsData.map((month, index) => (
                        <motion.div
                          key={month.month}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
                        >
                          <div className="flex items-center gap-3">
                            <span className="font-medium text-gray-900">{month.month}</span>
                            <div className="flex items-center gap-2 text-sm">
                              <div className="w-3 h-3 bg-purple-400 rounded"></div>
                              <span className="text-gray-600">Human: ${month.humanCost.toLocaleString()}</span>
                            </div>
                            <div className="flex items-center gap-2 text-sm">
                              <div className="w-3 h-3 bg-purple-400 rounded"></div>
                              <span className="text-gray-600">Agent: ${month.agentCost.toLocaleString()}</span>
                            </div>
                          </div>
                          <div className="text-right">
                            <div className="text-lg font-bold text-purple-600">
                              ${month.savings.toLocaleString()}
                            </div>
                            <div className="text-xs text-gray-500">saved</div>
                          </div>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  {/* Cumulative Savings */}
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-4">Total Savings Impact</h4>
                    <div className="bg-gradient-to-br from-green-50 to-blue-50 p-6 rounded-lg">
                      <div className="text-center">
                        <div className="text-4xl font-bold text-purple-600 mb-2">
                          ${costSavingsData[costSavingsData.length - 1].cumulativeSavings.toLocaleString()}
                        </div>
                        <div className="text-gray-600 mb-4">Total Saved in 6 Months</div>

                        <div className="grid grid-cols-2 gap-4 text-sm">
                          <div className="bg-white p-3 rounded">
                            <div className="text-2xl font-bold text-purple-600">$300K</div>
                            <div className="text-gray-600">Before Agents</div>
                          </div>
                          <div className="bg-white p-3 rounded">
                            <div className="text-2xl font-bold text-purple-600">$85K</div>
                            <div className="text-gray-600">With Agents</div>
                          </div>
                        </div>

                        <div className="mt-4 text-sm text-gray-600">
                          <strong>71% cost reduction</strong> in quality review operations
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Pipeline Efficiency */}
      <Card>
        <CardHeader
          className="cursor-pointer"
          onClick={() => toggleSection('pipeline')}
        >
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Filter className="w-6 h-6 text-purple-600" />
              <span>How Queries Flow Through Quality Filters</span>
            </div>
            {expandedSections.includes('pipeline') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
          </CardTitle>
        </CardHeader>

        <AnimatePresence>
          {expandedSections.includes('pipeline') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <CardContent>
                <div className="space-y-6">
                  {/* Pipeline Funnel Visualization */}
                  <div className="max-w-4xl mx-auto">
                    <div className="text-center mb-6">
                      <h4 className="text-lg font-semibold text-gray-900">Daily Query Processing Pipeline</h4>
                      <p className="text-gray-600">Like water flowing through filters - each stage catches different problems</p>
                    </div>

                    <div className="space-y-4">
                      {/* Total Input */}
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        className="flex items-center justify-center"
                      >
                        <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white px-8 py-4 rounded-lg text-center min-w-[300px]">
                          <div className="text-2xl font-bold">{pipelineMetrics.totalQueries}</div>
                          <div className="text-sm opacity-90">Queries Come In</div>
                        </div>
                      </motion.div>

                      <div className="flex justify-center">
                        <ArrowDown className="w-8 h-8 text-gray-400" />
                      </div>

                      {/* Phase 1: Basic Quality Agent */}
                      <motion.div
                        initial={{ opacity: 0, x: -50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.2 }}
                        className="flex items-center justify-between max-w-3xl mx-auto"
                      >
                        <div className="bg-purple-500 text-white px-6 py-3 rounded-lg text-center min-w-[200px]">
                          <div className="text-xl font-bold">{pipelineMetrics.phase1Resolved}</div>
                          <div className="text-sm opacity-90">Auto-Fixed</div>
                          <div className="text-xs opacity-75">Spelling, formats, missing fields</div>
                        </div>
                        <div className="flex-1 flex items-center justify-center">
                          <ArrowRight className="w-6 h-6 text-gray-400" />
                          <span className="mx-2 text-sm text-gray-600">Basic Quality Agent</span>
                          <ArrowRight className="w-6 h-6 text-gray-400" />
                        </div>
                        <div className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg text-center min-w-[150px]">
                          <div className="text-lg font-bold">{pipelineMetrics.totalQueries - pipelineMetrics.phase1Resolved}</div>
                          <div className="text-sm">Continue Forward</div>
                        </div>
                      </motion.div>

                      <div className="flex justify-center">
                        <ArrowDown className="w-8 h-8 text-gray-400" />
                      </div>

                      {/* Phase 2: Smart AI Agent */}
                      <motion.div
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 }}
                        className="flex items-center justify-between max-w-3xl mx-auto"
                      >
                        <div className="bg-purple-500 text-white px-6 py-3 rounded-lg text-center min-w-[200px]">
                          <div className="text-xl font-bold">{pipelineMetrics.phase2Resolved}</div>
                          <div className="text-sm opacity-90">AI Reviewed</div>
                          <div className="text-xs opacity-75">Categories, rewrites, logic</div>
                        </div>
                        <div className="flex-1 flex items-center justify-center">
                          <ArrowRight className="w-6 h-6 text-gray-400" />
                          <span className="mx-2 text-sm text-gray-600">Smart AI Agent</span>
                          <ArrowRight className="w-6 h-6 text-gray-400" />
                        </div>
                        <div className="bg-gray-200 text-gray-700 px-6 py-3 rounded-lg text-center min-w-[150px]">
                          <div className="text-lg font-bold">{pipelineMetrics.humanReviewed}</div>
                          <div className="text-sm">Need Human Review</div>
                        </div>
                      </motion.div>

                      <div className="flex justify-center">
                        <ArrowDown className="w-8 h-8 text-gray-400" />
                      </div>

                      {/* Phase 3: Human Review */}
                      <motion.div
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.6 }}
                        className="flex items-center justify-center"
                      >
                        <div className="bg-purple-500 text-white px-8 py-4 rounded-lg text-center min-w-[300px]">
                          <div className="text-2xl font-bold">{pipelineMetrics.phase3Resolved}</div>
                          <div className="text-sm opacity-90">Human Experts Handle</div>
                          <div className="text-xs opacity-75">Cultural knowledge, policy decisions, edge cases</div>
                        </div>
                      </motion.div>
                    </div>

                    {/* Summary Stats */}
                    <div className="mt-8 grid grid-cols-3 gap-4 text-center">
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">45%</div>
                        <div className="text-sm text-gray-600">Handled Automatically</div>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-purple-400">28%</div>
                        <div className="text-sm text-gray-600">AI Assisted Review</div>
                      </div>
                      <div className="bg-purple-50 p-4 rounded-lg">
                        <div className="text-2xl font-bold text-purple-600">27%</div>
                        <div className="text-sm text-gray-600">Human Expert Only</div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Live Dashboard Metrics */}
      <Card>
        <CardHeader
          className="cursor-pointer"
          onClick={() => toggleSection('live-metrics')}
        >
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-6 h-6 text-purple-600" />
              <span>What's Happening Right Now</span>
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                <span className="text-sm text-gray-500">Live</span>
              </div>
            </div>
            {expandedSections.includes('live-metrics') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
          </CardTitle>
        </CardHeader>

        <AnimatePresence>
          {expandedSections.includes('live-metrics') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
            >
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  {/* Current Queue */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-lg"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <Clock3 className="w-6 h-6 text-purple-600" />
                      <span className="font-semibold text-gray-900">Queue Status</span>
                    </div>
                    <div className="text-3xl font-bold text-purple-600 mb-1">
                      {liveMetrics.currentQueue}
                    </div>
                    <div className="text-sm text-gray-600">cases waiting for review</div>
                    <div className="text-xs text-gray-500 mt-2">
                      Average wait time: 12 minutes
                    </div>
                  </motion.div>

                  {/* Errors Caught Today */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 }}
                    className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-lg"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <Shield className="w-6 h-6 text-purple-600" />
                      <span className="font-semibold text-gray-900">Errors Caught</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Spelling</span>
                        <span className="font-semibold">{liveMetrics.errorsToday.spelling}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Categories</span>
                        <span className="font-semibold">{liveMetrics.errorsToday.categories}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Format</span>
                        <span className="font-semibold">{liveMetrics.errorsToday.format}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Policy</span>
                        <span className="font-semibold">{liveMetrics.errorsToday.inappropriate}</span>
                      </div>
                    </div>
                  </motion.div>

                  {/* Human Workload */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                    className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-lg"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <Users className="w-6 h-6 text-purple-600" />
                      <span className="font-semibold text-gray-900">Human Team</span>
                    </div>
                    <div className="text-3xl font-bold text-purple-600 mb-1">
                      {liveMetrics.humanWorkload.reviewers}
                    </div>
                    <div className="text-sm text-gray-600 mb-2">reviewers online</div>
                    <div className="text-xs text-gray-500">
                      {liveMetrics.humanWorkload.avgCasesPerReviewer} cases each on average
                    </div>
                  </motion.div>

                  {/* Agent Performance */}
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-lg"
                  >
                    <div className="flex items-center gap-3 mb-3">
                      <Cpu className="w-6 h-6 text-purple-400" />
                      <span className="font-semibold text-gray-900">Agent Health</span>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Accuracy</span>
                        <span className="font-semibold text-purple-400">{liveMetrics.agentPerformance.accuracy}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Confidence</span>
                        <span className="font-semibold text-purple-400">{liveMetrics.agentPerformance.confidence}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Uptime</span>
                        <span className="font-semibold text-purple-600">{liveMetrics.agentPerformance.uptime}%</span>
                      </div>
                    </div>
                  </motion.div>
                </div>

                {/* System Status */}
                <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
                      <span className="font-semibold text-gray-900">All Systems Operational</span>
                    </div>
                    <div className="text-sm text-gray-500">
                      Last updated: {new Date().toLocaleTimeString()}
                    </div>
                  </div>
                  <div className="mt-3 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-purple-500" />
                      <span className="text-gray-600">Basic Quality Agent: Online</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-purple-500" />
                      <span className="text-gray-600">Smart AI Agent: Online</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-purple-500" />
                      <span className="text-gray-600">Human Review System: Online</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

    </div>
  );
};
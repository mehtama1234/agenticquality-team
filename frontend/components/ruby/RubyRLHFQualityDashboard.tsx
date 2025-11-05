/**
 * RUBY RLHF Quality Dashboard
 *
 * Comprehensive RLHF quality management for Isaac RUBY LLM project
 * LLM evaluation metrics, human feedback patterns, and guidelines compliance tracking
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Brain,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Target,
  Award,
  Eye,
  Users,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Shield,
  Star,
  Flag,
  Gauge,
  Settings,
  RefreshCw,
  Filter,
  AlertCircle,
  ThumbsUp,
  ThumbsDown,
  BookOpen,
  Zap,
  Clock,
  Database,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// RUBY RLHF Quality Data
const rubyRLHFData = {
  overview: {
    totalAnalysts: 298,
    totalRecords: 1917,
    totalRLHFTasks: 508,
    totalRLHFResponses: 1524,
    overallQualityScore: 73.43,
    overallErrorRate: 26.57,
    avgRLHFCompletionRate: 35.2,
    activeDomainsCount: 7
  },

  // RLHF Quality Scores by Domain
  domainQualityScores: [
    {
      domain: "Legal",
      qualityScore: 90.0,
      errorRate: 10.0,
      totalReviews: 114,
      analystCount: 13,
      certificationRate: 15.4,
      complianceRate: 90,
      needsAttention: false
    },
    {
      domain: "Health",
      qualityScore: 73.4,
      errorRate: 26.6,
      totalReviews: 192,
      analystCount: 9,
      certificationRate: 25.0,
      complianceRate: 73,
      needsAttention: true
    },
    {
      domain: "STEM",
      qualityScore: 86.2,
      errorRate: 13.8,
      totalReviews: 156,
      analystCount: 18,
      certificationRate: 38.9,
      complianceRate: 85,
      needsAttention: false
    },
    {
      domain: "General",
      qualityScore: 68.3,
      errorRate: 31.7,
      totalReviews: 203,
      analystCount: 42,
      certificationRate: 28.6,
      complianceRate: 68,
      needsAttention: true
    },
    {
      domain: "Finance",
      qualityScore: 81.5,
      errorRate: 18.5,
      totalReviews: 127,
      analystCount: 15,
      certificationRate: 33.3,
      complianceRate: 82,
      needsAttention: false
    },
    {
      domain: "Writing",
      qualityScore: 77.8,
      errorRate: 22.2,
      totalReviews: 145,
      analystCount: 22,
      certificationRate: 27.3,
      complianceRate: 78,
      needsAttention: false
    },
    {
      domain: "Coding",
      qualityScore: 75.6,
      errorRate: 24.4,
      totalReviews: 89,
      analystCount: 12,
      certificationRate: 25.0,
      complianceRate: 75,
      needsAttention: true
    }
  ],

  // Task-Level Scoring Analysis
  taskScoreDistribution: [
    { scoreRange: "0.9-1.0", count: 1398, percentage: 72.9, quality: "excellent" },
    { scoreRange: "0.8-0.9", count: 267, percentage: 13.9, quality: "good" },
    { scoreRange: "0.7-0.8", count: 134, percentage: 7.0, quality: "fair" },
    { scoreRange: "0.6-0.7", count: 89, percentage: 4.6, quality: "poor" },
    { scoreRange: "0.0-0.6", count: 29, percentage: 1.5, quality: "critical" }
  ],

  // Human Feedback Patterns
  humanFeedbackPatterns: [
    {
      taskType: "Summarization",
      totalTasks: 234,
      avgQualityScore: 82.3,
      preferenceAccuracy: 87.5,
      humanAgreement: 89.2,
      commonIssues: ["Length inappropriate", "Key points missed"]
    },
    {
      taskType: "Q&A Generation",
      totalTasks: 189,
      avgQualityScore: 76.8,
      preferenceAccuracy: 82.1,
      humanAgreement: 85.7,
      commonIssues: ["Ambiguous questions", "Factual errors"]
    },
    {
      taskType: "Creative Writing",
      totalTasks: 145,
      avgQualityScore: 71.2,
      preferenceAccuracy: 78.9,
      humanAgreement: 76.4,
      commonIssues: ["Style inconsistency", "Inappropriate content"]
    },
    {
      taskType: "Code Review",
      totalTasks: 98,
      avgQualityScore: 79.6,
      preferenceAccuracy: 85.3,
      humanAgreement: 88.1,
      commonIssues: ["Security vulnerabilities", "Performance issues"]
    },
    {
      taskType: "Technical Explanation",
      totalTasks: 156,
      avgQualityScore: 74.5,
      preferenceAccuracy: 80.7,
      humanAgreement: 83.9,
      commonIssues: ["Too complex", "Missing context"]
    }
  ],

  // Guidelines Compliance Tracking
  guidelinesCompliance: [
    {
      category: "Bias Avoidance",
      complianceRate: 89.3,
      violations: 67,
      severity: "critical",
      trend: "improving",
      lastMonthRate: 85.7
    },
    {
      category: "Content Accuracy",
      complianceRate: 76.8,
      violations: 156,
      severity: "high",
      trend: "stable",
      lastMonthRate: 76.2
    },
    {
      category: "Response Completeness",
      complianceRate: 83.2,
      violations: 89,
      severity: "medium",
      trend: "improving",
      lastMonthRate: 79.1
    },
    {
      category: "Guidelines Adherence",
      complianceRate: 71.5,
      violations: 203,
      severity: "high",
      trend: "declining",
      lastMonthRate: 74.8
    },
    {
      category: "Safety Standards",
      complianceRate: 91.7,
      violations: 34,
      severity: "critical",
      trend: "stable",
      lastMonthRate: 91.3
    }
  ],

  // Quality Trends Over Time
  qualityTrends: [
    { month: "Jan 2024", overallQuality: 68.2, rlhfTasks: 45, analystCount: 12 },
    { month: "Feb 2024", overallQuality: 71.8, rlhfTasks: 78, analystCount: 23 },
    { month: "Mar 2024", overallQuality: 74.1, rlhfTasks: 112, analystCount: 34 },
    { month: "Apr 2024", overallQuality: 76.5, rlhfTasks: 134, analystCount: 45 },
    { month: "May 2024", overallQuality: 78.9, rlhfTasks: 156, analystCount: 56 },
    { month: "Jun 2024", overallQuality: 73.4, rlhfTasks: 98, analystCount: 41 }
  ],

  // Analyst Performance Distribution
  analystPerformance: [
    {
      performanceRange: "90-100%",
      analystCount: 23,
      percentage: 7.7,
      domains: ["Legal", "STEM", "Finance"],
      avgTasksCompleted: 45
    },
    {
      performanceRange: "80-90%",
      analystCount: 67,
      percentage: 22.5,
      domains: ["All"],
      avgTasksCompleted: 38
    },
    {
      performanceRange: "70-80%",
      analystCount: 98,
      percentage: 32.9,
      domains: ["Writing", "Health", "General"],
      avgTasksCompleted: 32
    },
    {
      performanceRange: "60-70%",
      analystCount: 78,
      percentage: 26.2,
      domains: ["General", "Coding"],
      avgTasksCompleted: 25
    },
    {
      performanceRange: "Below 60%",
      analystCount: 32,
      percentage: 10.7,
      domains: ["Health", "General", "Coding"],
      avgTasksCompleted: 18
    }
  ],

  // Top Performers
  topPerformers: [
    { name: "Rodrigo Diaz", domain: "Legal", consistency: 100.0, tasksCompleted: 67, avgScore: 94.5 },
    { name: "KIP OSHAUGHNESSY", domain: "STEM", consistency: 75.0, tasksCompleted: 52, avgScore: 89.2 },
    { name: "Sarah Chen", domain: "Finance", consistency: 87.5, tasksCompleted: 48, avgScore: 91.8 },
    { name: "Michael Rodriguez", domain: "Writing", consistency: 82.3, tasksCompleted: 43, avgScore: 88.7 },
    { name: "Lisa Wang", domain: "Health", consistency: 78.9, tasksCompleted: 39, avgScore: 86.4 }
  ],

  // Critical Issues Requiring Attention
  criticalIssues: [
    {
      issue: "High Error Rate in General Domain",
      severity: "high",
      impact: "31.7% error rate",
      recommendation: "Additional training required",
      affectedAnalysts: 42
    },
    {
      issue: "Guidelines Adherence Declining",
      severity: "high",
      impact: "203 violations",
      recommendation: "Refresh training program",
      affectedAnalysts: 156
    },
    {
      issue: "Low RLHF Completion Rate",
      severity: "medium",
      impact: "35.2% completion",
      recommendation: "Capacity planning review",
      affectedAnalysts: 298
    }
  ]
};

export const RubyRLHFQualityDashboard: React.FC = () => {
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState('6months');
  const [viewMode, setViewMode] = useState('overview');

  const getQualityColor = (score: number) => {
    if (score >= 85) return 'text-purple-600';
    if (score >= 75) return 'text-purple-600';
    if (score >= 65) return 'text-purple-400';
    return 'text-purple-600';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-purple-600 bg-purple-100';
      case 'high': return 'text-purple-400 bg-purple-100';
      case 'medium': return 'text-purple-400 bg-purple-100';
      case 'low': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="w-4 h-4 text-purple-600" />;
      case 'declining': return <TrendingDown className="w-4 h-4 text-purple-600" />;
      case 'stable': return <Minus className="w-4 h-4 text-purple-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getQualityBadge = (quality: string) => {
    const colors = {
      excellent: 'bg-purple-100 text-purple-700',
      good: 'bg-purple-100 text-purple-700',
      fair: 'bg-purple-100 text-purple-400',
      poor: 'bg-purple-100 text-purple-400',
      critical: 'bg-purple-100 text-purple-700'
    };
    return colors[quality as keyof typeof colors] || 'bg-gray-100 text-gray-700';
  };

  const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4', '#F97316'];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-xl">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">RUBY RLHF Quality Dashboard</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>LLM Evaluation • {rubyRLHFData.overview.totalAnalysts} Analysts</span>
              <span>•</span>
              <span>{rubyRLHFData.overview.totalRLHFTasks} RLHF Tasks</span>
              <span>•</span>
              <span>{rubyRLHFData.overview.overallQualityScore.toFixed(1)}% Quality Score</span>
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
            <option value="Legal">Legal</option>
            <option value="Health">Health</option>
            <option value="STEM">STEM</option>
            <option value="General">General</option>
            <option value="Finance">Finance</option>
            <option value="Writing">Writing</option>
            <option value="Coding">Coding</option>
          </select>

          <Button variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Overall Quality Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rubyRLHFData.overview.overallQualityScore.toFixed(1)}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Error Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rubyRLHFData.overview.overallErrorRate.toFixed(1)}%
                </p>
              </div>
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
                <p className="text-sm text-gray-600">RLHF Tasks</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rubyRLHFData.overview.totalRLHFTasks.toLocaleString()}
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
                <p className="text-sm text-gray-600">Active Analysts</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rubyRLHFData.overview.totalAnalysts}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Domain Quality Performance */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            <CardTitle>RLHF Quality Scores by Domain</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={rubyRLHFData.domainQualityScores}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="domain" />
                <YAxis />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'qualityScore' ? `${value}%` : value,
                    name === 'qualityScore' ? 'Quality Score' : 'Error Rate'
                  ]}
                />
                <Legend />
                <Bar dataKey="qualityScore" fill="#10B981" name="Quality Score %" />
                <Bar dataKey="errorRate" fill="#EF4444" name="Error Rate %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Task Score Distribution & Human Feedback Patterns */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <PieChartIcon className="w-6 h-6 text-purple-600" />
              <CardTitle>Task Score Distribution</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={rubyRLHFData.taskScoreDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ scoreRange, percentage }) => `${scoreRange}: ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {rubyRLHFData.taskScoreDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name, props) => [
                    `${value} tasks (${props.payload.percentage}%)`,
                    props.payload.scoreRange
                  ]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <ThumbsUp className="w-6 h-6 text-purple-600" />
              <CardTitle>Human Feedback Patterns</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {rubyRLHFData.humanFeedbackPatterns.map((pattern, index) => (
                <div key={pattern.taskType} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">{pattern.taskType}</h4>
                    <span className={`text-sm font-medium ${getQualityColor(pattern.avgQualityScore)}`}>
                      {pattern.avgQualityScore.toFixed(1)}%
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm mb-3">
                    <div>
                      <span className="text-gray-600">Tasks</span>
                      <p className="font-medium">{pattern.totalTasks}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Preference Accuracy</span>
                      <p className="font-medium">{pattern.preferenceAccuracy.toFixed(1)}%</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Human Agreement</span>
                      <p className="font-medium">{pattern.humanAgreement.toFixed(1)}%</p>
                    </div>
                  </div>

                  <div>
                    <span className="text-xs text-gray-600">Common Issues:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {pattern.commonIssues.map((issue, i) => (
                        <span key={i} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                          {issue}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Guidelines Compliance */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-purple-400" />
            <CardTitle>Guidelines Compliance Tracking</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {rubyRLHFData.guidelinesCompliance.map((guideline, index) => (
              <motion.div
                key={guideline.category}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">{guideline.category}</h4>
                  <div className="flex items-center gap-2">
                    {getTrendIcon(guideline.trend)}
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(guideline.severity)}`}>
                      {guideline.severity}
                    </span>
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Compliance Rate</span>
                      <span className={`font-medium ${getQualityColor(guideline.complianceRate)}`}>
                        {guideline.complianceRate.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          guideline.complianceRate >= 85 ? 'bg-purple-500' :
                          guideline.complianceRate >= 75 ? 'bg-purple-500' :
                          guideline.complianceRate >= 65 ? 'bg-purple-500' : 'bg-purple-500'
                        }`}
                        style={{ width: `${guideline.complianceRate}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Violations</span>
                    <span className="font-medium text-purple-600">{guideline.violations}</span>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Last Month</span>
                    <span className={`font-medium ${
                      guideline.complianceRate > guideline.lastMonthRate ? 'text-purple-600' :
                      guideline.complianceRate < guideline.lastMonthRate ? 'text-purple-600' : 'text-gray-600'
                    }`}>
                      {guideline.lastMonthRate.toFixed(1)}%
                    </span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Quality Trends & Top Performers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-purple-600" />
              <CardTitle>Quality Trends Over Time</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={rubyRLHFData.qualityTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="overallQuality"
                    fill="#10B981"
                    fillOpacity={0.6}
                    name="Quality Score %"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="rlhfTasks"
                    stroke="#3B82F6"
                    strokeWidth={3}
                    name="RLHF Tasks"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="analystCount"
                    stroke="#F59E0B"
                    strokeWidth={2}
                    name="Active Analysts"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Award className="w-6 h-6 text-purple-400" />
              <CardTitle>Top Performing Analysts</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {rubyRLHFData.topPerformers.map((performer, index) => (
                <div key={performer.name} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold ${
                        index === 0 ? 'bg-purple-500' :
                        index === 1 ? 'bg-gray-400' :
                        index === 2 ? 'bg-purple-600' : 'bg-purple-500'
                      }`}>
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{performer.name}</h4>
                        <p className="text-sm text-gray-600">{performer.domain}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-purple-600">
                        {performer.consistency.toFixed(1)}% consistency
                      </p>
                      <p className="text-xs text-gray-600">{performer.tasksCompleted} tasks</p>
                    </div>
                  </div>

                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Average Score</span>
                    <span className={`font-medium ${getQualityColor(performer.avgScore)}`}>
                      {performer.avgScore.toFixed(1)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Critical Issues */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <AlertCircle className="w-6 h-6 text-purple-600" />
            <CardTitle>Critical Issues Requiring Attention</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {rubyRLHFData.criticalIssues.map((issue, index) => (
              <div key={issue.issue} className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-purple-900">{issue.issue}</h4>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getSeverityColor(issue.severity)}`}>
                    {issue.severity}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="text-purple-600">Impact</span>
                    <p className="font-medium text-purple-800">{issue.impact}</p>
                  </div>
                  <div>
                    <span className="text-purple-600">Affected Analysts</span>
                    <p className="font-medium text-purple-800">{issue.affectedAnalysts}</p>
                  </div>
                  <div>
                    <span className="text-purple-600">Recommendation</span>
                    <p className="font-medium text-purple-800">{issue.recommendation}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
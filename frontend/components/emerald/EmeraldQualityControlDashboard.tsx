/**
 * Emerald Quality Control Validation Dashboard
 *
 * Comprehensive quality control monitoring: automated checks, validation scripts, QA reviewer consistency
 * Based on Isaac Emerald project quality control processes and validation effectiveness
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
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Shield,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Activity,
  Clock,
  Target,
  TrendingUp,
  TrendingDown,
  Gauge,
  Settings,
  Users,
  FileText,
  Zap,
  Eye,
  Brain,
  Award,
  Filter,
  Search,
  RefreshCw,
  BarChart3,
  PieChart as PieChartIcon,
  AlertCircle,
  CheckSquare,
  Cpu,
  Database,
  Code
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Quality Control Dashboard Data
const qualityControlData = {
  overview: {
    totalValidations: 2847,
    overallPassRate: 85,
    criticalIssues: 191,
    activeValidators: 4,
    qaReviewers: 8,
    avgProcessingTime: "12.5 minutes"
  },

  // Automated Quality Checks
  automatedChecks: [
    {
      name: "API Tool Use Validation",
      successRate: 85,
      errorTypes: 4,
      totalChecks: 856,
      trend: "improving",
      lastWeek: 82
    },
    {
      name: "Duplicate Call Detection",
      successRate: 92,
      errorTypes: 2,
      totalChecks: 756,
      trend: "stable",
      lastWeek: 91
    },
    {
      name: "Argument Type Validation",
      successRate: 88,
      errorTypes: 3,
      totalChecks: 623,
      trend: "improving",
      lastWeek: 85
    },
    {
      name: "Parameter Extraction",
      successRate: 76,
      errorTypes: 5,
      totalChecks: 612,
      trend: "needs_improvement",
      lastWeek: 74
    }
  ],

  // Quality Gates
  qualityGates: [
    {
      name: "Parameter Validation Gate",
      passRate: 76,
      totalItems: 2847,
      passed: 2164,
      failed: 683,
      criticalIssues: 89,
      trend: "declining"
    },
    {
      name: "Parallel Call Validation Gate",
      passRate: 88,
      totalItems: 2847,
      passed: 2505,
      failed: 342,
      criticalIssues: 23,
      trend: "stable"
    },
    {
      name: "Tool Selection Gate",
      passRate: 82,
      totalItems: 2847,
      passed: 2334,
      failed: 513,
      criticalIssues: 67,
      trend: "improving"
    },
    {
      name: "Data Integrity Gate",
      passRate: 94,
      totalItems: 2847,
      passed: 2676,
      failed: 171,
      criticalIssues: 12,
      trend: "stable"
    }
  ],

  // Error Detection Trends
  errorDetectionTrends: [
    { month: "Jan", accuracy: 82, detected: 156, missed: 28, falsePositive: 12 },
    { month: "Feb", accuracy: 87, detected: 198, missed: 23, falsePositive: 15 },
    { month: "Mar", accuracy: 91, detected: 234, missed: 18, falsePositive: 11 },
    { month: "Apr", accuracy: 89, detected: 201, missed: 21, falsePositive: 14 },
    { month: "May", accuracy: 93, detected: 267, missed: 15, falsePositive: 9 },
    { month: "Jun", accuracy: 94, detected: 289, missed: 12, falsePositive: 8 }
  ],

  // Validation Scripts Performance
  validationScripts: [
    {
      name: "API Tool Use Validator",
      executionTime: "2.3s",
      memoryUsage: 145,
      accuracy: 94,
      falsePositiveRate: 3,
      status: "active"
    },
    {
      name: "Duplicate Call Detector",
      executionTime: "1.8s",
      memoryUsage: 89,
      accuracy: 96,
      falsePositiveRate: 2,
      status: "active"
    },
    {
      name: "Argument Type Validator",
      executionTime: "3.1s",
      memoryUsage: 203,
      accuracy: 91,
      falsePositiveRate: 4,
      status: "active"
    }
  ],

  // QA Reviewer Performance
  qaReviewers: [
    {
      id: "QA001",
      name: "Sarah Chen",
      reviewsCount: 456,
      accuracy: 92,
      avgTime: "10.2 min",
      consistencyScore: 89,
      specialization: ["parallel_calls", "parameter_validation"]
    },
    {
      id: "QA002",
      name: "Mike Rodriguez",
      reviewsCount: 398,
      accuracy: 88,
      avgTime: "14.1 min",
      consistencyScore: 85,
      specialization: ["tool_selection", "prompt_association"]
    },
    {
      id: "QA003",
      name: "Lisa Wang",
      reviewsCount: 523,
      accuracy: 91,
      avgTime: "11.8 min",
      consistencyScore: 87,
      specialization: ["error_detection", "data_validation"]
    }
  ],

  // Error Categories
  errorCategories: [
    { category: "Parameter Extraction", count: 342, severity: "high", detectionRate: 89 },
    { category: "Tool Call Logic", count: 234, severity: "medium", detectionRate: 92 },
    { category: "Data Validation", count: 156, severity: "low", detectionRate: 96 },
    { category: "Type Consistency", count: 123, severity: "medium", detectionRate: 91 },
    { category: "Parallel Call Logic", count: 89, severity: "high", detectionRate: 85 }
  ],

  // KPIs
  kpis: [
    {
      name: "First Time Right Rate",
      current: 84,
      target: 90,
      trend: "improving",
      change: 2
    },
    {
      name: "Quality Cost Ratio",
      current: 15,
      target: 12,
      trend: "stable",
      change: 0
    },
    {
      name: "Client Defect Rate",
      current: 4,
      target: 2,
      trend: "improving",
      change: -1
    }
  ]
};

export const EmeraldQualityControlDashboard: React.FC = () => {
  const [selectedView, setSelectedView] = useState('overview');
  const [selectedTimeRange, setSelectedTimeRange] = useState('6months');
  const [selectedGateFilter, setSelectedGateFilter] = useState('all');

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'improving': return <TrendingUp className="w-4 h-4 text-purple-600" />;
      case 'declining': return <TrendingDown className="w-4 h-4 text-purple-600" />;
      case 'stable': return <Activity className="w-4 h-4 text-purple-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getStatusColor = (value: number, target?: number) => {
    if (target) {
      if (value >= target) return 'text-purple-600';
      if (value >= target * 0.8) return 'text-purple-400';
      return 'text-purple-600';
    }
    if (value >= 90) return 'text-purple-600';
    if (value >= 80) return 'text-purple-400';
    return 'text-purple-600';
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-purple-600 bg-purple-100';
      case 'medium': return 'text-purple-400 bg-purple-100';
      case 'low': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-red-500 to-orange-600 rounded-xl">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quality Control Validation Dashboard</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>{qualityControlData.overview.totalValidations.toLocaleString()} Total Validations</span>
              <span>•</span>
              <span>{qualityControlData.overview.overallPassRate}% Overall Pass Rate</span>
              <span>•</span>
              <span>{qualityControlData.overview.activeValidators} Active Validators</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="1month">Last Month</option>
            <option value="3months">Last 3 Months</option>
            <option value="6months">Last 6 Months</option>
            <option value="1year">Last Year</option>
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
                <CheckCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Overall Pass Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {qualityControlData.overview.overallPassRate}%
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
                <p className="text-sm text-gray-600">Critical Issues</p>
                <p className="text-2xl font-bold text-gray-900">
                  {qualityControlData.overview.criticalIssues}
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
                <p className="text-sm text-gray-600">QA Reviewers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {qualityControlData.overview.qaReviewers}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Clock className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Processing Time</p>
                <p className="text-2xl font-bold text-gray-900">
                  {qualityControlData.overview.avgProcessingTime}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quality Gates Performance */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Target className="w-6 h-6 text-purple-600" />
              <CardTitle>Quality Gates Performance</CardTitle>
            </div>
            <div className="text-sm text-gray-600">
              4 Active Quality Gates
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {qualityControlData.qualityGates.map((gate, index) => (
              <motion.div
                key={gate.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900">{gate.name}</h3>
                  {getTrendIcon(gate.trend)}
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Pass Rate</span>
                      <span className={`font-medium ${getStatusColor(gate.passRate, 85)}`}>
                        {gate.passRate}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          gate.passRate >= 90 ? 'bg-purple-500' :
                          gate.passRate >= 80 ? 'bg-purple-500' : 'bg-purple-500'
                        }`}
                        style={{ width: `${gate.passRate}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Passed</span>
                      <p className="font-medium text-purple-600">{gate.passed.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Failed</span>
                      <p className="font-medium text-purple-600">{gate.failed.toLocaleString()}</p>
                    </div>
                  </div>

                  {gate.criticalIssues > 0 && (
                    <div className="flex items-center gap-2 text-sm">
                      <AlertCircle className="w-4 h-4 text-purple-600" />
                      <span className="text-purple-600">{gate.criticalIssues} critical issues</span>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Error Detection Trends */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-purple-600" />
            <CardTitle>Error Detection Accuracy Trends</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={qualityControlData.errorDetectionTrends}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Line
                  yAxisId="left"
                  type="monotone"
                  dataKey="accuracy"
                  stroke="#8884d8"
                  strokeWidth={3}
                  name="Accuracy %"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="detected"
                  stroke="#82ca9d"
                  strokeWidth={2}
                  name="Errors Detected"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="missed"
                  stroke="#ff7300"
                  strokeWidth={2}
                  name="Errors Missed"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Automated Checks & Validation Scripts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <CheckSquare className="w-6 h-6 text-purple-600" />
              <CardTitle>Automated Quality Checks</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {qualityControlData.automatedChecks.map((check, index) => (
                <div key={check.name} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-medium text-gray-900">{check.name}</h4>
                    <div className="flex items-center gap-2">
                      {getTrendIcon(check.trend)}
                      <span className={`text-sm font-medium ${getStatusColor(check.successRate)}`}>
                        {check.successRate}%
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Total Checks</span>
                      <p className="font-medium">{check.totalChecks.toLocaleString()}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Error Types</span>
                      <p className="font-medium">{check.errorTypes}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Last Week</span>
                      <p className={`font-medium ${
                        check.successRate > check.lastWeek ? 'text-purple-600' :
                        check.successRate < check.lastWeek ? 'text-purple-600' : 'text-gray-600'
                      }`}>
                        {check.lastWeek}%
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Code className="w-6 h-6 text-purple-600" />
              <CardTitle>Validation Script Performance</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {qualityControlData.validationScripts.map((script, index) => (
                <div key={script.name} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">{script.name}</h4>
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                      {script.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Execution Time</span>
                      <p className="font-medium">{script.executionTime}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Memory Usage</span>
                      <p className="font-medium">{script.memoryUsage}MB</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Accuracy</span>
                      <p className={`font-medium ${getStatusColor(script.accuracy)}`}>
                        {script.accuracy}%
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">False Positive Rate</span>
                      <p className="font-medium text-purple-400">{script.falsePositiveRate}%</p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Error Categories & QA Reviewer Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <BarChart3 className="w-6 h-6 text-purple-400" />
              <CardTitle>Error Categories</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={qualityControlData.errorCategories}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="category" angle={-45} textAnchor="end" height={100} />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8884d8" name="Error Count" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Users className="w-6 h-6 text-purple-600" />
              <CardTitle>QA Reviewer Performance</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {qualityControlData.qaReviewers.map((reviewer, index) => (
                <div key={reviewer.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="font-medium text-gray-900">{reviewer.name}</h4>
                      <p className="text-sm text-gray-600">{reviewer.id}</p>
                    </div>
                    <div className="text-right">
                      <p className={`text-sm font-medium ${getStatusColor(reviewer.accuracy)}`}>
                        {reviewer.accuracy}% accuracy
                      </p>
                      <p className="text-xs text-gray-600">{reviewer.reviewsCount} reviews</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Avg Time</span>
                      <p className="font-medium">{reviewer.avgTime}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Consistency</span>
                      <p className={`font-medium ${getStatusColor(reviewer.consistencyScore)}`}>
                        {reviewer.consistencyScore}%
                      </p>
                    </div>
                  </div>

                  <div className="mt-2">
                    <span className="text-xs text-gray-600">Specialization:</span>
                    <div className="flex flex-wrap gap-1 mt-1">
                      {reviewer.specialization.map((spec) => (
                        <span key={spec} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                          {spec.replace('_', ' ')}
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

      {/* KPI Dashboard */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Gauge className="w-6 h-6 text-purple-600" />
            <CardTitle>Key Performance Indicators</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {qualityControlData.kpis.map((kpi, index) => (
              <div key={kpi.name} className="bg-gray-50 rounded-lg p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900">{kpi.name}</h3>
                  {getTrendIcon(kpi.trend)}
                </div>

                <div className="text-center mb-4">
                  <p className={`text-3xl font-bold ${getStatusColor(kpi.current, kpi.target)}`}>
                    {kpi.current}%
                  </p>
                  <p className="text-sm text-gray-600">Target: {kpi.target}%</p>
                </div>

                <div className="flex items-center justify-center gap-2 text-sm">
                  {kpi.change > 0 ? (
                    <TrendingUp className="w-4 h-4 text-purple-600" />
                  ) : kpi.change < 0 ? (
                    <TrendingDown className="w-4 h-4 text-purple-600" />
                  ) : (
                    <Activity className="w-4 h-4 text-gray-600" />
                  )}
                  <span className={`font-medium ${
                    kpi.change > 0 ? 'text-purple-600' :
                    kpi.change < 0 ? 'text-purple-600' : 'text-gray-600'
                  }`}>
                    {kpi.change > 0 ? '+' : ''}{kpi.change}% this month
                  </span>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
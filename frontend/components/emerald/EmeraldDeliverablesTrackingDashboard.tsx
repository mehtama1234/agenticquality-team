/**
 * Emerald Deliverables Tracking Dashboard with Error Pattern Analysis
 *
 * Comprehensive deliverable management: 583 total deliverables, systematic error tracking,
 * rework patterns, root cause analysis, and quality progression through project phases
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
  ResponsiveContainer,
  ScatterChart,
  Scatter
} from 'recharts';
import {
  Package,
  CheckCircle,
  Clock,
  AlertTriangle,
  XCircle,
  TrendingUp,
  TrendingDown,
  DollarSign,
  Calendar,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Target,
  RefreshCw,
  Filter,
  Search,
  FileText,
  GitBranch,
  Layers,
  Zap,
  Shield,
  Award,
  AlertCircle,
  Timer,
  Database,
  Settings,
  Flag,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Deliverables Tracking Data
const deliverablesData = {
  overview: {
    totalDeliverables: 583,
    completed: 538,
    inProgress: 12,
    pending: 33,
    failed: 0,
    completionRate: 92.3,
    totalReworkHours: 847,
    estimatedCost: 84700,
    avgDeliveryTime: "5.2 days"
  },

  // Quality progression through phases
  qualityProgression: [
    {
      phase: "Planning",
      startDate: "2024-01-17",
      deliverables: 25,
      errorRate: 12,
      qualityScore: 88,
      completionRate: 100,
      avgCost: 1200
    },
    {
      phase: "Execution_Initial",
      startDate: "2024-02-16",
      deliverables: 150,
      errorRate: 28,
      qualityScore: 72,
      completionRate: 85,
      avgCost: 2100
    },
    {
      phase: "Rework_2023",
      startDate: "2024-05-01",
      deliverables: 274,
      errorRate: 35,
      qualityScore: 65,
      completionRate: 78,
      avgCost: 3200
    },
    {
      phase: "Rework_2024",
      startDate: "2024-07-16",
      deliverables: 89,
      errorRate: 18,
      qualityScore: 82,
      completionRate: 94,
      avgCost: 1800
    },
    {
      phase: "Final_Delivery",
      startDate: "2024-09-01",
      deliverables: 45,
      errorRate: 8,
      qualityScore: 92,
      completionRate: 100,
      avgCost: 900
    }
  ],

  // Error patterns by type
  errorPatterns: [
    {
      errorType: "Parameter Extraction",
      count: 45,
      frequency: 23.5,
      avgTimeToFix: 2.3,
      costImpact: 31200,
      severity: "high",
      trend: "decreasing"
    },
    {
      errorType: "Parallel Processing",
      count: 78,
      frequency: 40.8,
      avgTimeToFix: 1.2,
      costImpact: 15600,
      severity: "medium",
      trend: "stable"
    },
    {
      errorType: "Function Mapping",
      count: 32,
      frequency: 16.7,
      avgTimeToFix: 3.1,
      costImpact: 24800,
      severity: "high",
      trend: "decreasing"
    },
    {
      errorType: "Grammar/Spelling",
      count: 36,
      frequency: 18.8,
      avgTimeToFix: 0.8,
      costImpact: 13100,
      severity: "low",
      trend: "stable"
    }
  ],

  // Deliverable completion timeline
  completionTimeline: [
    { week: "W20", planned: 45, completed: 38, rework: 7, quality: 84.4, onTime: 31 },
    { week: "W21", planned: 52, completed: 49, rework: 8, quality: 86.2, onTime: 41 },
    { week: "W22", planned: 48, completed: 45, rework: 5, quality: 89.6, onTime: 40 },
    { week: "W23", planned: 41, completed: 41, rework: 3, quality: 92.7, onTime: 38 },
    { week: "W24", planned: 38, completed: 37, rework: 2, quality: 94.7, onTime: 35 },
    { week: "W34", planned: 35, completed: 35, rework: 2, quality: 94.3, onTime: 33 }
  ],

  // Root cause analysis
  rootCauses: [
    {
      cause: "Inadequate Tool Parameter Validation",
      frequency: 127,
      impactedDeliverables: 89,
      percentage: 35.2,
      preventable: true,
      solutions: ["Automated parameter validation", "Enhanced tool configuration checks"]
    },
    {
      cause: "Parallel Processing Logic Gaps",
      frequency: 78,
      impactedDeliverables: 65,
      percentage: 21.6,
      preventable: true,
      solutions: ["Improved parallel execution framework", "Better dependency management"]
    },
    {
      cause: "Function Mapping Inconsistencies",
      frequency: 45,
      impactedDeliverables: 38,
      percentage: 12.5,
      preventable: true,
      solutions: ["Standardized mapping protocols", "Automated mapping validation"]
    },
    {
      cause: "Content Quality Issues",
      frequency: 36,
      impactedDeliverables: 28,
      percentage: 10.0,
      preventable: false,
      solutions: ["Enhanced review processes", "Grammar checking tools"]
    },
    {
      cause: "External API Dependencies",
      frequency: 25,
      impactedDeliverables: 22,
      percentage: 6.9,
      preventable: false,
      solutions: ["Fallback mechanisms", "API monitoring"]
    }
  ],

  // Error correlations
  errorCorrelations: [
    {
      pattern: "Parameter + Function Errors",
      correlation: 78,
      occurrences: 89,
      impact: "high",
      description: "High correlation between parameter extraction errors and function mapping issues"
    },
    {
      pattern: "Batch Processing Issues",
      correlation: 65,
      occurrences: 156,
      impact: "medium",
      description: "Errors clustered in specific batch processing periods"
    },
    {
      pattern: "Tool Integration Problems",
      correlation: 72,
      occurrences: 94,
      impact: "high",
      description: "Multiple tool integration errors occurring together"
    }
  ],

  // Cost impact breakdown
  costImpactBreakdown: [
    { category: "Parameter Extraction", hours: 312, cost: 31200, percentage: 36.8 },
    { category: "Function Mapping", hours: 248, cost: 24800, percentage: 29.3 },
    { category: "Parallel Processing", hours: 156, cost: 15600, percentage: 18.4 },
    { category: "Grammar/Content", hours: 131, cost: 13100, percentage: 15.5 }
  ],

  // Recent deliverables
  recentDeliverables: [
    {
      id: "00ef9119-f11c-4165-b59a-75dbd5cf2745",
      name: "Multi-tool Financial Analysis",
      status: "completed",
      completedAt: "2024-10-02",
      errorCount: 2,
      reworkCycles: 1,
      qualityScore: 89,
      phase: "Final_Delivery"
    },
    {
      id: "056d77ef-0d0f-40d5-ae5a-f184a74f3849",
      name: "Language Translation Chain",
      status: "in_progress",
      startedAt: "2024-10-01",
      errorCount: 5,
      reworkCycles: 2,
      qualityScore: 72,
      phase: "Rework_2024"
    },
    {
      id: "03c91588-a266-43b7-a03b-0dca3042aef0",
      name: "Parallel API Integration",
      status: "pending",
      plannedStart: "2024-10-04",
      estimatedErrors: 3,
      targetQuality: 85,
      phase: "Execution_Initial"
    }
  ]
};

export const EmeraldDeliverablesTrackingDashboard: React.FC = () => {
  const [selectedPhase, setSelectedPhase] = useState('all');
  const [selectedErrorType, setSelectedErrorType] = useState('all');
  const [timeRange, setTimeRange] = useState('6months');

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-purple-600 bg-purple-100';
      case 'in_progress': return 'text-purple-600 bg-purple-100';
      case 'pending': return 'text-purple-400 bg-purple-100';
      case 'failed': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-purple-600';
      case 'medium': return 'text-purple-400';
      case 'low': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'decreasing': return <TrendingDown className="w-4 h-4 text-purple-600" />;
      case 'increasing': return <TrendingUp className="w-4 h-4 text-purple-600" />;
      case 'stable': return <Minus className="w-4 h-4 text-purple-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getDeliverableStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-5 h-5 text-purple-600" />;
      case 'in_progress': return <Clock className="w-5 h-5 text-purple-600" />;
      case 'pending': return <Timer className="w-5 h-5 text-purple-400" />;
      case 'failed': return <XCircle className="w-5 h-5 text-purple-600" />;
      default: return <Package className="w-5 h-5 text-gray-600" />;
    }
  };

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8', '#82ca9d'];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
            <Package className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Deliverables Tracking & Error Analysis</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>{deliverablesData.overview.totalDeliverables} Total Deliverables</span>
              <span>•</span>
              <span>{deliverablesData.overview.completionRate}% Completion Rate</span>
              <span>•</span>
              <span>${deliverablesData.overview.estimatedCost.toLocaleString()} Rework Cost</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedPhase}
            onChange={(e) => setSelectedPhase(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Phases</option>
            <option value="Planning">Planning</option>
            <option value="Execution_Initial">Execution</option>
            <option value="Rework_2023">Rework 2023</option>
            <option value="Rework_2024">Rework 2024</option>
            <option value="Final_Delivery">Final Delivery</option>
          </select>

          <Button variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {deliverablesData.overview.completed}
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
                <p className="text-sm text-gray-600">In Progress</p>
                <p className="text-2xl font-bold text-gray-900">
                  {deliverablesData.overview.inProgress}
                </p>
              </div>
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
                <p className="text-sm text-gray-600">Pending</p>
                <p className="text-2xl font-bold text-gray-900">
                  {deliverablesData.overview.pending}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <DollarSign className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Rework Cost</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${deliverablesData.overview.estimatedCost.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quality Progression */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-purple-600" />
            <CardTitle>Quality Progression Through Project Phases</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={deliverablesData.qualityProgression}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="phase" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="errorRate"
                  fill="#ff7300"
                  fillOpacity={0.6}
                  name="Error Rate %"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="qualityScore"
                  stroke="#8884d8"
                  strokeWidth={3}
                  name="Quality Score"
                />
                <Bar yAxisId="left" dataKey="deliverables" fill="#82ca9d" name="Deliverables Count" />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Error Patterns & Completion Timeline */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <AlertTriangle className="w-6 h-6 text-purple-600" />
              <CardTitle>Error Patterns Analysis</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {deliverablesData.errorPatterns.map((error, index) => (
                <div key={error.errorType} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-gray-900">{error.errorType}</h4>
                      {getTrendIcon(error.trend)}
                    </div>
                    <span className={`text-sm font-medium ${getSeverityColor(error.severity)}`}>
                      {error.severity.toUpperCase()}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Occurrences</span>
                      <p className="font-medium">{error.count} ({error.frequency}%)</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Avg Fix Time</span>
                      <p className="font-medium">{error.avgTimeToFix}h</p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Cost Impact</span>
                      <span className="font-medium text-purple-600">${error.costImpact.toLocaleString()}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${(error.costImpact / 31200) * 100}%` }}
                      />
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
              <Calendar className="w-6 h-6 text-purple-600" />
              <CardTitle>Completion Timeline</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={deliverablesData.completionTimeline}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line
                    type="monotone"
                    dataKey="planned"
                    stroke="#8884d8"
                    strokeWidth={2}
                    name="Planned"
                    strokeDasharray="5 5"
                  />
                  <Line
                    type="monotone"
                    dataKey="completed"
                    stroke="#82ca9d"
                    strokeWidth={3}
                    name="Completed"
                  />
                  <Line
                    type="monotone"
                    dataKey="onTime"
                    stroke="#00C49F"
                    strokeWidth={2}
                    name="On Time"
                  />
                  <Line
                    type="monotone"
                    dataKey="rework"
                    stroke="#ff7300"
                    strokeWidth={2}
                    name="Rework"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Root Cause Analysis */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Target className="w-6 h-6 text-purple-600" />
            <CardTitle>Root Cause Analysis</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {deliverablesData.rootCauses.map((cause, index) => (
              <motion.div
                key={cause.cause}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center gap-2 mb-3">
                  <Flag className="w-5 h-5 text-purple-600" />
                  <h3 className="font-medium text-gray-900">{cause.cause}</h3>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-3 text-sm">
                  <div>
                    <span className="text-gray-600">Frequency</span>
                    <p className="font-medium">{cause.frequency}</p>
                  </div>
                  <div>
                    <span className="text-gray-600">Impact</span>
                    <p className="font-medium">{cause.impactedDeliverables} deliverables</p>
                  </div>
                </div>

                <div className="mb-3">
                  <div className="flex justify-between text-sm mb-1">
                    <span className="text-gray-600">Percentage</span>
                    <span className="font-medium">{cause.percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        cause.preventable ? 'bg-purple-500' : 'bg-gray-500'
                      }`}
                      style={{ width: `${cause.percentage}%` }}
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2 text-sm">
                  {cause.preventable ? (
                    <CheckCircle className="w-4 h-4 text-purple-600" />
                  ) : (
                    <XCircle className="w-4 h-4 text-purple-600" />
                  )}
                  <span className={cause.preventable ? 'text-purple-600' : 'text-purple-600'}>
                    {cause.preventable ? 'Preventable' : 'External Factor'}
                  </span>
                </div>

                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-xs text-gray-600 mb-1">Solutions:</p>
                  <ul className="space-y-1">
                    {cause.solutions.slice(0, 2).map((solution, i) => (
                      <li key={i} className="text-xs text-gray-700 flex items-start gap-2">
                        <ArrowUp className="w-3 h-3 text-purple-600 mt-0.5 flex-shrink-0" />
                        {solution}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Cost Impact & Recent Deliverables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <DollarSign className="w-6 h-6 text-purple-600" />
              <CardTitle>Cost Impact Breakdown</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={deliverablesData.costImpactBreakdown}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ category, percentage }) => `${category}: ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="cost"
                  >
                    {deliverablesData.costImpactBreakdown.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`$${value.toLocaleString()}`, 'Cost']} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <FileText className="w-6 h-6 text-purple-600" />
              <CardTitle>Recent Deliverables</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {deliverablesData.recentDeliverables.map((deliverable, index) => (
                <div key={deliverable.id} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center gap-3">
                      {getDeliverableStatusIcon(deliverable.status)}
                      <div>
                        <h4 className="font-medium text-gray-900">{deliverable.name}</h4>
                        <p className="text-sm text-gray-600">{deliverable.id.slice(0, 8)}...</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(deliverable.status)}`}>
                      {deliverable.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Errors</span>
                      <p className={`font-medium ${
                        deliverable.errorCount <= 2 ? 'text-purple-600' :
                        deliverable.errorCount <= 5 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {deliverable.errorCount || deliverable.estimatedErrors || 0}
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Rework Cycles</span>
                      <p className="font-medium">{deliverable.reworkCycles || 0}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Quality Score</span>
                      <p className={`font-medium ${
                        (deliverable.qualityScore || deliverable.targetQuality || 0) >= 85 ? 'text-purple-600' :
                        (deliverable.qualityScore || deliverable.targetQuality || 0) >= 70 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {deliverable.qualityScore || deliverable.targetQuality || 0}%
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-100 flex items-center justify-between text-sm">
                    <span className="text-gray-600">Phase: {deliverable.phase.replace('_', ' ')}</span>
                    <span className="text-gray-600">
                      {deliverable.completedAt ? `Completed: ${deliverable.completedAt}` :
                       deliverable.startedAt ? `Started: ${deliverable.startedAt}` :
                       `Planned: ${deliverable.plannedStart}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
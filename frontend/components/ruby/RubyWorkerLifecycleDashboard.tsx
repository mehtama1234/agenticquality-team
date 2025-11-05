/**
 * RUBY Worker Lifecycle Dashboard
 *
 * Comprehensive RLHF workforce development tracking for Isaac RUBY LLM project
 * Tracks complete worker journey: signup → certification → production across 7 domains
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  FunnelChart,
  Funnel,
  LabelList,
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
  Users,
  TrendingUp,
  Award,
  CheckCircle,
  Clock,
  Target,
  Brain,
  BookOpen,
  Shield,
  Star,
  ArrowUp,
  ArrowDown,
  Activity,
  UserCheck,
  GraduationCap,
  Zap,
  BarChart3,
  PieChart as PieChartIcon,
  Timer,
  Flag,
  RefreshCw,
  Filter,
  Calendar,
  Gauge,
  Trophy,
  AlertTriangle,
  Database,
  Settings
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// RUBY Worker Lifecycle Data
const rubyWorkerData = {
  overview: {
    totalSignups: 432,
    activeWorkers: 91,
    conversionRate: 21.1,
    totalDomains: 7,
    avgCertificationTime: "14.2 days",
    productivityGrowth: 238
  },

  // Worker Journey Funnel
  workerJourneyFunnel: [
    { stage: "Signup", count: 432, percentage: 100, description: "Initial registration" },
    { stage: "Apple Connect Verified", count: 387, percentage: 89.6, description: "Authentication completed" },
    { stage: "Domain Selected", count: 211, percentage: 48.8, description: "Specialization chosen" },
    { stage: "Certification Passed", count: 176, percentage: 40.7, description: "Domain exam completed" },
    { stage: "Practice Complete", count: 93, percentage: 21.5, description: "Practice tasks finished" },
    { stage: "Production Active", count: 91, percentage: 21.1, description: "Currently working" }
  ],

  // Domain Certification Rates
  domainCertification: [
    {
      domain: "STEM",
      totalAttempts: 45,
      passed: 40,
      successRate: 89.8,
      avgScore: 87.3,
      avgTime: "12.5 days",
      difficulty: "high",
      activeWorkers: 18
    },
    {
      domain: "Finance",
      totalAttempts: 32,
      passed: 28,
      successRate: 87.5,
      avgScore: 85.7,
      avgTime: "11.8 days",
      difficulty: "high",
      activeWorkers: 15
    },
    {
      domain: "Coding",
      totalAttempts: 27,
      passed: 22,
      successRate: 81.5,
      avgScore: 82.4,
      avgTime: "16.2 days",
      difficulty: "very_high",
      activeWorkers: 12
    },
    {
      domain: "Writing",
      totalAttempts: 38,
      passed: 30,
      successRate: 79.2,
      avgScore: 78.9,
      avgTime: "9.3 days",
      difficulty: "medium",
      activeWorkers: 16
    },
    {
      domain: "Legal",
      totalAttempts: 24,
      passed: 18,
      successRate: 75.0,
      avgScore: 76.1,
      avgTime: "18.7 days",
      difficulty: "very_high",
      activeWorkers: 9
    },
    {
      domain: "Health",
      totalAttempts: 29,
      passed: 21,
      successRate: 72.4,
      avgScore: 73.8,
      avgTime: "15.4 days",
      difficulty: "high",
      activeWorkers: 11
    },
    {
      domain: "General",
      totalAttempts: 16,
      passed: 11,
      successRate: 68.8,
      avgScore: 71.2,
      avgTime: "8.1 days",
      difficulty: "low",
      activeWorkers: 10
    }
  ],

  // Worker Performance Progression
  performanceProgression: [
    { week: 1, avgTasksPerDay: 2.1, qualityScore: 68.2, workerCount: 91, trainingHours: 12 },
    { week: 2, avgTasksPerDay: 2.8, qualityScore: 72.1, workerCount: 89, trainingHours: 8 },
    { week: 4, avgTasksPerDay: 3.5, qualityScore: 76.8, workerCount: 87, trainingHours: 6 },
    { week: 6, avgTasksPerDay: 4.2, qualityScore: 81.3, workerCount: 85, trainingHours: 4 },
    { week: 8, avgTasksPerDay: 5.1, qualityScore: 84.7, workerCount: 84, trainingHours: 3 },
    { week: 10, avgTasksPerDay: 6.2, qualityScore: 87.9, workerCount: 82, trainingHours: 2 },
    { week: 12, avgTasksPerDay: 7.1, qualityScore: 90.4, workerCount: 81, trainingHours: 2 }
  ],

  // Training Session Effectiveness
  trainingEffectiveness: [
    {
      sessionType: "RLHF Guidelines",
      totalAttendees: 156,
      completionRate: 89.1,
      avgScore: 85.3,
      certificationImprovement: 23.5,
      sessionDuration: "2.5 hours"
    },
    {
      sessionType: "Domain-Specific Training",
      totalAttendees: 134,
      completionRate: 92.5,
      avgScore: 87.8,
      certificationImprovement: 18.7,
      sessionDuration: "3.0 hours"
    },
    {
      sessionType: "Apple Connect Setup",
      totalAttendees: 387,
      completionRate: 95.6,
      avgScore: 91.2,
      certificationImprovement: 15.3,
      sessionDuration: "1.0 hour"
    },
    {
      sessionType: "Quality Standards",
      totalAttendees: 98,
      completionRate: 87.8,
      avgScore: 83.9,
      certificationImprovement: 21.4,
      sessionDuration: "2.0 hours"
    }
  ],

  // Worker Status Distribution
  workerStatusDistribution: [
    { status: "Production Active", count: 91, percentage: 21.1, color: "#10B981" },
    { status: "Practice Phase", count: 17, percentage: 3.9, color: "#3B82F6" },
    { status: "Certification Pending", count: 35, percentage: 8.1, color: "#F59E0B" },
    { status: "Training Required", count: 68, percentage: 15.7, color: "#EF4444" },
    { status: "Inactive/Dropped", count: 221, percentage: 51.2, color: "#6B7280" }
  ],

  // Cross-Training Success Patterns
  crossTrainingPatterns: [
    {
      fromDomain: "Writing",
      toDomain: "General",
      attempts: 8,
      successes: 7,
      successRate: 87.5,
      avgTimeToComplete: "5.2 days"
    },
    {
      fromDomain: "General",
      toDomain: "Writing",
      attempts: 6,
      successes: 6,
      successRate: 100.0,
      avgTimeToComplete: "6.8 days"
    },
    {
      fromDomain: "STEM",
      toDomain: "Coding",
      attempts: 12,
      successes: 11,
      successRate: 91.7,
      avgTimeToComplete: "8.3 days"
    },
    {
      fromDomain: "Finance",
      toDomain: "Legal",
      attempts: 5,
      successes: 5,
      successRate: 100.0,
      avgTimeToComplete: "12.1 days"
    }
  ],

  // Recent Worker Activities
  recentActivities: [
    {
      workerId: "RUBY_001",
      name: "Sarah Chen",
      action: "Completed certification",
      domain: "STEM",
      timestamp: "2 hours ago",
      score: 94.5,
      status: "success"
    },
    {
      workerId: "RUBY_047",
      name: "Michael Rodriguez",
      action: "Started practice tasks",
      domain: "Finance",
      timestamp: "4 hours ago",
      score: null,
      status: "in_progress"
    },
    {
      workerId: "RUBY_089",
      name: "Lisa Wang",
      action: "Failed certification attempt",
      domain: "Legal",
      timestamp: "6 hours ago",
      score: 68.2,
      status: "retry_required"
    },
    {
      workerId: "RUBY_156",
      name: "David Kim",
      action: "Joined training session",
      domain: "Health",
      timestamp: "8 hours ago",
      score: null,
      status: "training"
    }
  ]
};

export const RubyWorkerLifecycleDashboard: React.FC = () => {
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [selectedTimeRange, setSelectedTimeRange] = useState('12weeks');
  const [viewMode, setViewMode] = useState('overview');

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'very_high': return 'text-purple-600 bg-purple-100';
      case 'high': return 'text-purple-400 bg-purple-100';
      case 'medium': return 'text-purple-400 bg-purple-100';
      case 'low': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'success': return 'text-purple-600 bg-purple-100';
      case 'in_progress': return 'text-purple-600 bg-purple-100';
      case 'retry_required': return 'text-purple-600 bg-purple-100';
      case 'training': return 'text-purple-600 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success': return <CheckCircle className="w-4 h-4 text-purple-600" />;
      case 'in_progress': return <Clock className="w-4 h-4 text-purple-600" />;
      case 'retry_required': return <AlertTriangle className="w-4 h-4 text-purple-600" />;
      case 'training': return <BookOpen className="w-4 h-4 text-purple-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  const getTrendIcon = (current: number, target: number) => {
    if (current >= target) return <ArrowUp className="w-4 h-4 text-purple-600" />;
    return <ArrowDown className="w-4 h-4 text-purple-600" />;
  };

  const COLORS = ['#10B981', '#3B82F6', '#F59E0B', '#EF4444', '#6B7280', '#8B5CF6', '#06B6D4'];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl">
            <Users className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">RUBY Worker Lifecycle Dashboard</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>RLHF Project • {rubyWorkerData.overview.totalSignups} Total Signups</span>
              <span>•</span>
              <span>{rubyWorkerData.overview.activeWorkers} Active Workers</span>
              <span>•</span>
              <span>{rubyWorkerData.overview.conversionRate}% Conversion Rate</span>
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
            <option value="STEM">STEM</option>
            <option value="Finance">Finance</option>
            <option value="Coding">Coding</option>
            <option value="Writing">Writing</option>
            <option value="Legal">Legal</option>
            <option value="Health">Health</option>
            <option value="General">General</option>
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
                <UserCheck className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Workers</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rubyWorkerData.overview.activeWorkers}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Conversion Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rubyWorkerData.overview.conversionRate}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Brain className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Domains Available</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rubyWorkerData.overview.totalDomains}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Productivity Growth</p>
                <p className="text-2xl font-bold text-gray-900">
                  {rubyWorkerData.overview.productivityGrowth}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Worker Journey Funnel */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Users className="w-6 h-6 text-purple-600" />
            <CardTitle>Worker Journey Funnel Analysis</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-4">
            {rubyWorkerData.workerJourneyFunnel.map((stage, index) => (
              <motion.div
                key={stage.stage}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="relative">
                  <div
                    className="mx-auto bg-gradient-to-r from-purple-500 to-pink-600 text-white rounded-lg p-6 mb-3"
                    style={{
                      width: `${Math.max(stage.percentage, 20)}%`,
                      minWidth: '120px'
                    }}
                  >
                    <div className="text-2xl font-bold">{stage.count}</div>
                    <div className="text-sm opacity-90">{stage.percentage.toFixed(1)}%</div>
                  </div>
                  {index < rubyWorkerData.workerJourneyFunnel.length - 1 && (
                    <div className="absolute top-1/2 -right-2 transform -translate-y-1/2">
                      <ArrowUp className="w-6 h-6 text-gray-400 rotate-90" />
                    </div>
                  )}
                </div>
                <h3 className="font-medium text-gray-900">{stage.stage}</h3>
                <p className="text-xs text-gray-600 mt-1">{stage.description}</p>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Domain Certification Performance */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Award className="w-6 h-6 text-purple-400" />
            <CardTitle>Domain Certification Performance</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {rubyWorkerData.domainCertification.map((domain, index) => (
              <motion.div
                key={domain.domain}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.05 }}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <div className="flex items-center justify-between mb-3">
                  <h3 className="font-medium text-gray-900">{domain.domain}</h3>
                  <span className={`px-2 py-1 rounded text-xs font-medium ${getDifficultyColor(domain.difficulty)}`}>
                    {domain.difficulty.replace('_', ' ')}
                  </span>
                </div>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Success Rate</span>
                      <span className={`font-medium ${
                        domain.successRate >= 85 ? 'text-purple-600' :
                        domain.successRate >= 75 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {domain.successRate.toFixed(1)}%
                      </span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          domain.successRate >= 85 ? 'bg-purple-500' :
                          domain.successRate >= 75 ? 'bg-purple-500' : 'bg-purple-500'
                        }`}
                        style={{ width: `${domain.successRate}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-sm">
                    <div>
                      <span className="text-gray-600">Attempts</span>
                      <p className="font-medium">{domain.totalAttempts}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Passed</span>
                      <p className="font-medium text-purple-600">{domain.passed}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Avg Score</span>
                      <p className="font-medium">{domain.avgScore.toFixed(1)}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Active</span>
                      <p className="font-medium text-purple-600">{domain.activeWorkers}</p>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-gray-100">
                    <span className="text-xs text-gray-600">Avg Completion Time</span>
                    <p className="text-sm font-medium">{domain.avgTime}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Performance Progression & Training Effectiveness */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-purple-600" />
              <CardTitle>Worker Performance Progression</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={rubyWorkerData.performanceProgression}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Area
                    yAxisId="left"
                    type="monotone"
                    dataKey="avgTasksPerDay"
                    fill="#8884d8"
                    fillOpacity={0.6}
                    name="Tasks/Day"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="qualityScore"
                    stroke="#82ca9d"
                    strokeWidth={3}
                    name="Quality Score"
                  />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="workerCount"
                    stroke="#ffc658"
                    strokeWidth={2}
                    name="Active Workers"
                  />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <BookOpen className="w-6 h-6 text-purple-600" />
              <CardTitle>Training Session Effectiveness</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {rubyWorkerData.trainingEffectiveness.map((training, index) => (
                <div key={training.sessionType} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h4 className="font-medium text-gray-900">{training.sessionType}</h4>
                    <span className="text-sm text-gray-600">{training.sessionDuration}</span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Attendees</span>
                      <p className="font-medium">{training.totalAttendees}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Completion</span>
                      <p className={`font-medium ${
                        training.completionRate >= 90 ? 'text-purple-600' :
                        training.completionRate >= 85 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {training.completionRate.toFixed(1)}%
                      </p>
                    </div>
                    <div>
                      <span className="text-gray-600">Avg Score</span>
                      <p className="font-medium">{training.avgScore.toFixed(1)}</p>
                    </div>
                  </div>

                  <div className="mt-3">
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Certification Improvement</span>
                      <span className="font-medium text-purple-600">+{training.certificationImprovement.toFixed(1)}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${(training.certificationImprovement / 25) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Worker Status & Recent Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <PieChartIcon className="w-6 h-6 text-purple-600" />
              <CardTitle>Current Worker Status Distribution</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={rubyWorkerData.workerStatusDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ status, percentage }) => `${status}: ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {rubyWorkerData.workerStatusDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name, props) => [
                    `${value} workers (${props.payload.percentage}%)`,
                    props.payload.status
                  ]} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Activity className="w-6 h-6 text-purple-600" />
              <CardTitle>Recent Worker Activities</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {rubyWorkerData.recentActivities.map((activity, index) => (
                <div key={activity.workerId} className="bg-gray-50 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(activity.status)}
                      <div>
                        <h4 className="font-medium text-gray-900">{activity.name}</h4>
                        <p className="text-sm text-gray-600">{activity.workerId}</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(activity.status)}`}>
                      {activity.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Action</span>
                      <p className="font-medium">{activity.action}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Domain</span>
                      <p className="font-medium">{activity.domain}</p>
                    </div>
                    <div>
                      <span className="text-gray-600">Score</span>
                      <p className={`font-medium ${
                        activity.score ? (activity.score >= 80 ? 'text-purple-600' :
                                        activity.score >= 70 ? 'text-purple-400' : 'text-purple-600') : 'text-gray-600'
                      }`}>
                        {activity.score ? activity.score.toFixed(1) : 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="mt-3 pt-3 border-t border-gray-100 text-sm text-gray-600">
                    {activity.timestamp}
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
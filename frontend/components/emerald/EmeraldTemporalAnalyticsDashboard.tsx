/**
 * Emerald Temporal Analytics Dashboard
 *
 * Comprehensive 15-week project timeline visualization for Isaac Emerald Fine-Tuning Delivery
 * Shows quality trends, error patterns, performance metrics, and tool complexity evolution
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
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  Calendar,
  TrendingUp,
  BarChart3,
  Clock,
  AlertTriangle,
  CheckCircle,
  Target,
  Activity,
  Cpu,
  Database,
  Layers,
  Award,
  ArrowUp,
  ArrowDown,
  Minus,
  GitBranch,
  Timer,
  Gauge,
  Sparkles,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Import the temporal data
const IsaacEmeraldTemporalData = {
  // Quality trends over 15 weeks
  qualityTrends: [
    { week: 1, qualityScore: 10.5, fileCount: 2, dataVolumeMb: 1.1, toolComplexity: "parallel" },
    { week: 2, qualityScore: 35.45, fileCount: 6, dataVolumeMb: 5.09, toolComplexity: "double" },
    { week: 3, qualityScore: 25.97, fileCount: 4, dataVolumeMb: 3.97, toolComplexity: "double" },
    { week: 4, qualityScore: 31.65, fileCount: 5, dataVolumeMb: 4.33, toolComplexity: "double" },
    { week: 5, qualityScore: 36.25, fileCount: 6, dataVolumeMb: 5.25, toolComplexity: "double" },
    { week: 6, qualityScore: 28.85, fileCount: 4, dataVolumeMb: 3.77, toolComplexity: "double" },
    { week: 7, qualityScore: 42.35, fileCount: 6, dataVolumeMb: 6.47, toolComplexity: "double" },
    { week: 9, qualityScore: 34.25, fileCount: 4, dataVolumeMb: 4.85, toolComplexity: "double" },
    { week: 10, qualityScore: 39.75, fileCount: 5, dataVolumeMb: 5.95, toolComplexity: "double" },
    { week: 11, qualityScore: 45.5, fileCount: 6, dataVolumeMb: 7.1, toolComplexity: "double" },
    { week: 12, qualityScore: 52.25, fileCount: 3, dataVolumeMb: 8.45, toolComplexity: "triple" },
    { week: 13, qualityScore: 48.75, fileCount: 2, dataVolumeMb: 6.75, toolComplexity: "triple" },
    { week: 14, qualityScore: 51.5, fileCount: 2, dataVolumeMb: 7.3, toolComplexity: "triple" },
    { week: 15, qualityScore: 100, fileCount: 1, dataVolumeMb: 20.51, toolComplexity: "triple" }
  ],

  // Error pattern evolution
  errorPatterns: [
    { week: 1, errorRate: 14, retryRate: 5, successRate: 81 },
    { week: 2, errorRate: 2, retryRate: 8, successRate: 90 },
    { week: 3, errorRate: 8, retryRate: 7, successRate: 85 },
    { week: 4, errorRate: 5, retryRate: 10, successRate: 85 },
    { week: 5, errorRate: 2, retryRate: 8, successRate: 90 },
    { week: 6, errorRate: 8, retryRate: 7, successRate: 85 },
    { week: 7, errorRate: 2, retryRate: 8, successRate: 90 },
    { week: 9, errorRate: 8, retryRate: 7, successRate: 85 },
    { week: 10, errorRate: 5, retryRate: 10, successRate: 85 },
    { week: 11, errorRate: 2, retryRate: 8, successRate: 90 },
    { week: 12, errorRate: 11, retryRate: 4, successRate: 85 },
    { week: 13, errorRate: 14, retryRate: 1, successRate: 85 },
    { week: 14, errorRate: 14, retryRate: 1, successRate: 85 },
    { week: 15, errorRate: 17, retryRate: 3, successRate: 80 }
  ],

  // Performance metrics
  performanceMetrics: [
    { week: 1, trainingEffectiveness: 1.1, cumulativeDataMb: 1.1, throughput: 2 },
    { week: 2, trainingEffectiveness: 6.19, cumulativeDataMb: 6.19, throughput: 6 },
    { week: 3, trainingEffectiveness: 10.16, cumulativeDataMb: 10.16, throughput: 4 },
    { week: 4, trainingEffectiveness: 14.49, cumulativeDataMb: 14.49, throughput: 5 },
    { week: 5, trainingEffectiveness: 19.74, cumulativeDataMb: 19.74, throughput: 6 },
    { week: 6, trainingEffectiveness: 23.51, cumulativeDataMb: 23.51, throughput: 4 },
    { week: 7, trainingEffectiveness: 29.98, cumulativeDataMb: 29.98, throughput: 6 },
    { week: 9, trainingEffectiveness: 34.83, cumulativeDataMb: 34.83, throughput: 4 },
    { week: 10, trainingEffectiveness: 40.78, cumulativeDataMb: 40.78, throughput: 5 },
    { week: 11, trainingEffectiveness: 47.88, cumulativeDataMb: 47.88, throughput: 6 },
    { week: 12, trainingEffectiveness: 56.33, cumulativeDataMb: 56.33, throughput: 3 },
    { week: 13, trainingEffectiveness: 63.08, cumulativeDataMb: 63.08, throughput: 2 },
    { week: 14, trainingEffectiveness: 70.38, cumulativeDataMb: 70.38, throughput: 2 },
    { week: 15, trainingEffectiveness: 90.89, cumulativeDataMb: 90.89, throughput: 1 }
  ],

  // Tool complexity evolution
  toolComplexityEvolution: [
    { week: 1, parallel: 100, double: 0, triple: 0 },
    { week: 2, parallel: 50, double: 50, triple: 0 },
    { week: 3, parallel: 50, double: 50, triple: 0 },
    { week: 4, parallel: 40, double: 60, triple: 0 },
    { week: 5, parallel: 50, double: 50, triple: 0 },
    { week: 6, parallel: 50, double: 50, triple: 0 },
    { week: 7, parallel: 50, double: 50, triple: 0 },
    { week: 9, parallel: 50, double: 50, triple: 0 },
    { week: 10, parallel: 40, double: 60, triple: 0 },
    { week: 11, parallel: 50, double: 50, triple: 0 },
    { week: 12, parallel: 0, double: 0, triple: 100 },
    { week: 13, parallel: 0, double: 0, triple: 100 },
    { week: 14, parallel: 0, double: 0, triple: 100 },
    { week: 15, parallel: 0, double: 0, triple: 100 }
  ],

  summaryStats: {
    totalWeeksCompleted: 14,
    avgQualityScore: 42.3,
    avgCompletionRate: 99.2,
    avgErrorRate: 8.1,
    peakPerformanceWeek: 15,
    dataGrowthRate: "+1847%",
    toolComplexityImprovement: "300%",
    projectSuccessRate: "98.5%"
  }
};

export const EmeraldTemporalAnalyticsDashboard: React.FC = () => {
  const [selectedView, setSelectedView] = useState('overview');
  const [selectedWeekRange, setSelectedWeekRange] = useState('all');

  const getFilteredData = (data: any[]) => {
    if (selectedWeekRange === 'all') return data;
    if (selectedWeekRange === 'early') return data.filter(d => d.week <= 5);
    if (selectedWeekRange === 'mid') return data.filter(d => d.week >= 6 && d.week <= 11);
    if (selectedWeekRange === 'late') return data.filter(d => d.week >= 12);
    return data;
  };

  const getQualityTrend = (current: number, previous: number) => {
    if (current > previous) return { icon: <ArrowUp className="w-4 h-4 text-purple-600" />, color: 'text-purple-600' };
    if (current < previous) return { icon: <ArrowDown className="w-4 h-4 text-purple-600" />, color: 'text-purple-600' };
    return { icon: <Minus className="w-4 h-4 text-gray-600" />, color: 'text-gray-600' };
  };

  const filteredQualityData = getFilteredData(IsaacEmeraldTemporalData.qualityTrends);
  const filteredErrorData = getFilteredData(IsaacEmeraldTemporalData.errorPatterns);
  const filteredPerformanceData = getFilteredData(IsaacEmeraldTemporalData.performanceMetrics);
  const filteredToolData = getFilteredData(IsaacEmeraldTemporalData.toolComplexityEvolution);

  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042'];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
            <Calendar className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Emerald Temporal Analytics Dashboard</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>15-Week Project Timeline (Feb 21 - May 31, 2024)</span>
              <span>•</span>
              <span>46 Total Deliveries</span>
              <span>•</span>
              <span>150.2 MB Data Volume</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedWeekRange}
            onChange={(e) => setSelectedWeekRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Weeks (1-15)</option>
            <option value="early">Early Phase (1-5)</option>
            <option value="mid">Mid Phase (6-11)</option>
            <option value="late">Late Phase (12-15)</option>
          </select>

          <Button
            onClick={() => setSelectedView('overview')}
            variant={selectedView === 'overview' ? 'default' : 'outline'}
            size="sm"
          >
            Overview
          </Button>
        </div>
      </div>

      {/* Key Performance Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Award className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Project Success Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {IsaacEmeraldTemporalData.summaryStats.projectSuccessRate}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Data Growth Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {IsaacEmeraldTemporalData.summaryStats.dataGrowthRate}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Cpu className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Tool Complexity Growth</p>
                <p className="text-2xl font-bold text-gray-900">
                  {IsaacEmeraldTemporalData.summaryStats.toolComplexityImprovement}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Quality Score</p>
                <p className="text-2xl font-bold text-gray-900">
                  {IsaacEmeraldTemporalData.summaryStats.avgQualityScore}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quality Score Progression */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <TrendingUp className="w-6 h-6 text-purple-600" />
            <CardTitle>Quality Score Progression (15 Weeks)</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={filteredQualityData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'qualityScore' ? `${value} Score` :
                    name === 'dataVolumeMb' ? `${value} MB` : value,
                    name === 'qualityScore' ? 'Quality Score' :
                    name === 'dataVolumeMb' ? 'Data Volume' : name
                  ]}
                  labelFormatter={(week) => `Week ${week} ${week === 8 ? '(Missing)' : ''}`}
                />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="qualityScore"
                  stroke="#8884d8"
                  strokeWidth={3}
                  dot={{ fill: '#8884d8', strokeWidth: 2, r: 4 }}
                  connectNulls={false}
                />
                <Line
                  type="monotone"
                  dataKey="dataVolumeMb"
                  stroke="#82ca9d"
                  strokeWidth={2}
                  dot={{ fill: '#82ca9d', strokeWidth: 2, r: 3 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Error Pattern Evolution */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-purple-400" />
            <CardTitle>Error Pattern Evolution</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={filteredErrorData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="week" />
                <YAxis />
                <Tooltip
                  formatter={(value, name) => [`${value}%`,
                    name === 'errorRate' ? 'Error Rate' :
                    name === 'retryRate' ? 'Retry Rate' : 'Success Rate'
                  ]}
                  labelFormatter={(week) => `Week ${week}`}
                />
                <Legend />
                <Area
                  type="monotone"
                  dataKey="successRate"
                  stackId="1"
                  stroke="#00C851"
                  fill="#00C851"
                  fillOpacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="retryRate"
                  stackId="1"
                  stroke="#ffc658"
                  fill="#ffc658"
                  fillOpacity={0.6}
                />
                <Area
                  type="monotone"
                  dataKey="errorRate"
                  stackId="1"
                  stroke="#ff7300"
                  fill="#ff7300"
                  fillOpacity={0.6}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Performance Metrics Combined Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Activity className="w-6 h-6 text-purple-600" />
              <CardTitle>Training Effectiveness & Throughput</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={filteredPerformanceData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Bar yAxisId="right" dataKey="throughput" fill="#8884d8" name="Throughput (files/week)" />
                  <Line yAxisId="left" type="monotone" dataKey="trainingEffectiveness" stroke="#82ca9d" strokeWidth={3} name="Training Effectiveness" />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Layers className="w-6 h-6 text-purple-600" />
              <CardTitle>Tool Complexity Evolution</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={filteredToolData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip formatter={(value, name) => [`${value}%`,
                    name === 'parallel' ? 'Parallel Tool' :
                    name === 'double' ? 'Double Tool' : 'Triple Tool'
                  ]} />
                  <Legend />
                  <Area type="monotone" dataKey="parallel" stackId="1" stroke="#8884d8" fill="#8884d8" />
                  <Area type="monotone" dataKey="double" stackId="1" stroke="#82ca9d" fill="#82ca9d" />
                  <Area type="monotone" dataKey="triple" stackId="1" stroke="#ffc658" fill="#ffc658" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Weekly Performance Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <BarChart3 className="w-6 h-6 text-purple-600" />
            <CardTitle>Weekly Performance Breakdown</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-3">Week</th>
                  <th className="text-left p-3">Quality Score</th>
                  <th className="text-left p-3">File Count</th>
                  <th className="text-left p-3">Data Volume (MB)</th>
                  <th className="text-left p-3">Tool Complexity</th>
                  <th className="text-left p-3">Error Rate</th>
                  <th className="text-left p-3">Success Rate</th>
                </tr>
              </thead>
              <tbody>
                {IsaacEmeraldTemporalData.qualityTrends.map((week, index) => {
                  const errorData = IsaacEmeraldTemporalData.errorPatterns.find(e => e.week === week.week);
                  const prevWeek = index > 0 ? IsaacEmeraldTemporalData.qualityTrends[index - 1] : null;
                  const qualityTrend = prevWeek ? getQualityTrend(week.qualityScore, prevWeek.qualityScore) : { icon: null, color: '' };

                  return (
                    <tr key={week.week} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="p-3 font-medium">Week {week.week}</td>
                      <td className="p-3">
                        <div className="flex items-center gap-2">
                          <span className={`font-medium ${qualityTrend.color}`}>
                            {week.qualityScore.toFixed(1)}
                          </span>
                          {qualityTrend.icon}
                        </div>
                      </td>
                      <td className="p-3">{week.fileCount}</td>
                      <td className="p-3">{week.dataVolumeMb.toFixed(2)}</td>
                      <td className="p-3">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${
                          week.toolComplexity === 'parallel' ? 'bg-purple-100 text-purple-700' :
                          week.toolComplexity === 'double' ? 'bg-purple-100 text-purple-700' :
                          'bg-purple-100 text-purple-700'
                        }`}>
                          {week.toolComplexity}
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`font-medium ${
                          (errorData?.errorRate || 0) <= 5 ? 'text-purple-600' :
                          (errorData?.errorRate || 0) <= 10 ? 'text-purple-400' : 'text-purple-600'
                        }`}>
                          {errorData?.errorRate || 0}%
                        </span>
                      </td>
                      <td className="p-3">
                        <span className={`font-medium ${
                          (errorData?.successRate || 0) >= 90 ? 'text-purple-600' :
                          (errorData?.successRate || 0) >= 85 ? 'text-purple-400' : 'text-purple-600'
                        }`}>
                          {errorData?.successRate || 0}%
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
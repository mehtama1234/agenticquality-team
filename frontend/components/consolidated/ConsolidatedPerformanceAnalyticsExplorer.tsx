import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  BarChart3,
  Target,
  Users,
  Clock,
  Award,
  Filter,
  Download,
  RefreshCw,
  Globe,
  Zap,
  Shield,
  Star,
  ChevronRight,
  Calendar,
  Activity
} from 'lucide-react';
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  ScatterChart,
  Scatter,
  ComposedChart,
  Area,
  AreaChart
} from 'recharts';

interface PerformanceMetric {
  id: string;
  name: string;
  category: 'efficiency' | 'quality' | 'reliability' | 'innovation';
  value: number;
  trend: number;
  benchmark: number;
  unit: string;
  description: string;
  lastUpdated: string;
}

interface BenchmarkComparison {
  metric: string;
  current: number;
  industry: number;
  topPerformer: number;
  target: number;
  category: string;
}

interface PerformanceTrend {
  date: string;
  efficiency: number;
  quality: number;
  reliability: number;
  innovation: number;
  overall: number;
}

interface TeamPerformance {
  team: string;
  domain: string;
  efficiency: number;
  quality: number;
  reliability: number;
  innovation: number;
  memberCount: number;
  projectsCompleted: number;
}

interface CrossDomainInsight {
  id: string;
  title: string;
  description: string;
  impact: 'high' | 'medium' | 'low';
  category: string;
  affectedDomains: string[];
  recommendation: string;
  confidence: number;
}

const ConsolidatedPerformanceAnalyticsExplorer: React.FC = () => {
  const [activeTab, setActiveTab] = useState('metrics');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [timeRange, setTimeRange] = useState('30d');
  const [comparisonView, setComparisonView] = useState('industry');

  const performanceMetrics: PerformanceMetric[] = [
    {
      id: 'task_completion_rate',
      name: 'Task Completion Rate',
      category: 'efficiency',
      value: 94.2,
      trend: 2.8,
      benchmark: 89.5,
      unit: '%',
      description: 'Percentage of tasks completed successfully within deadline',
      lastUpdated: '2024-01-15T10:30:00Z'
    },
    {
      id: 'quality_score',
      name: 'Overall Quality Score',
      category: 'quality',
      value: 8.7,
      trend: 0.4,
      benchmark: 8.1,
      unit: '/10',
      description: 'Composite quality rating across all assessment criteria',
      lastUpdated: '2024-01-15T10:25:00Z'
    },
    {
      id: 'system_uptime',
      name: 'System Uptime',
      category: 'reliability',
      value: 99.8,
      trend: 0.1,
      benchmark: 99.5,
      unit: '%',
      description: 'System availability and reliability percentage',
      lastUpdated: '2024-01-15T10:35:00Z'
    },
    {
      id: 'innovation_index',
      name: 'Innovation Index',
      category: 'innovation',
      value: 7.3,
      trend: 1.2,
      benchmark: 6.8,
      unit: '/10',
      description: 'Measure of creative solutions and process improvements',
      lastUpdated: '2024-01-15T10:20:00Z'
    },
    {
      id: 'response_time',
      name: 'Average Response Time',
      category: 'efficiency',
      value: 2.4,
      trend: -0.6,
      benchmark: 3.1,
      unit: 'sec',
      description: 'Average time to respond to requests or issues',
      lastUpdated: '2024-01-15T10:33:00Z'
    },
    {
      id: 'error_rate',
      name: 'Error Rate',
      category: 'quality',
      value: 0.8,
      trend: -0.2,
      benchmark: 1.2,
      unit: '%',
      description: 'Percentage of operations resulting in errors',
      lastUpdated: '2024-01-15T10:28:00Z'
    }
  ];

  const benchmarkData: BenchmarkComparison[] = [
    {
      metric: 'Task Completion',
      current: 94.2,
      industry: 89.5,
      topPerformer: 97.1,
      target: 96.0,
      category: 'efficiency'
    },
    {
      metric: 'Quality Score',
      current: 8.7,
      industry: 8.1,
      topPerformer: 9.2,
      target: 9.0,
      category: 'quality'
    },
    {
      metric: 'System Uptime',
      current: 99.8,
      industry: 99.5,
      topPerformer: 99.9,
      target: 99.9,
      category: 'reliability'
    },
    {
      metric: 'Innovation Index',
      current: 7.3,
      industry: 6.8,
      topPerformer: 8.5,
      target: 8.0,
      category: 'innovation'
    },
    {
      metric: 'Response Time',
      current: 2.4,
      industry: 3.1,
      topPerformer: 1.8,
      target: 2.0,
      category: 'efficiency'
    },
    {
      metric: 'Error Rate',
      current: 0.8,
      industry: 1.2,
      topPerformer: 0.3,
      target: 0.5,
      category: 'quality'
    }
  ];

  const trendData: PerformanceTrend[] = [
    { date: '2024-01-01', efficiency: 91.2, quality: 8.3, reliability: 99.4, innovation: 6.8, overall: 8.4 },
    { date: '2024-01-02', efficiency: 92.1, quality: 8.4, reliability: 99.6, innovation: 6.9, overall: 8.5 },
    { date: '2024-01-03', efficiency: 91.8, quality: 8.5, reliability: 99.5, innovation: 7.0, overall: 8.5 },
    { date: '2024-01-04', efficiency: 93.2, quality: 8.6, reliability: 99.7, innovation: 7.1, overall: 8.7 },
    { date: '2024-01-05', efficiency: 94.1, quality: 8.7, reliability: 99.8, innovation: 7.2, overall: 8.8 },
    { date: '2024-01-06', efficiency: 93.8, quality: 8.8, reliability: 99.6, innovation: 7.3, overall: 8.9 },
    { date: '2024-01-07', efficiency: 94.5, quality: 8.9, reliability: 99.8, innovation: 7.4, overall: 9.0 }
  ];

  const teamPerformanceData: TeamPerformance[] = [
    {
      team: 'Alpha Team',
      domain: 'Quality Assurance',
      efficiency: 95.2,
      quality: 9.1,
      reliability: 98.7,
      innovation: 7.8,
      memberCount: 12,
      projectsCompleted: 34
    },
    {
      team: 'Beta Team',
      domain: 'AI Development',
      efficiency: 92.8,
      quality: 8.9,
      reliability: 99.2,
      innovation: 8.4,
      memberCount: 8,
      projectsCompleted: 28
    },
    {
      team: 'Gamma Team',
      domain: 'Data Analytics',
      efficiency: 93.6,
      quality: 8.6,
      reliability: 99.5,
      innovation: 7.2,
      memberCount: 15,
      projectsCompleted: 42
    },
    {
      team: 'Delta Team',
      domain: 'Process Optimization',
      efficiency: 96.1,
      quality: 8.4,
      reliability: 98.9,
      innovation: 8.1,
      memberCount: 10,
      projectsCompleted: 31
    }
  ];

  const crossDomainInsights: CrossDomainInsight[] = [
    {
      id: 'insight_1',
      title: 'AI-Quality Synergy Opportunity',
      description: 'Integration of AI development practices with quality assurance shows 15% efficiency improvement',
      impact: 'high',
      category: 'Cross-Domain Optimization',
      affectedDomains: ['AI Development', 'Quality Assurance'],
      recommendation: 'Implement shared CI/CD pipelines and automated testing protocols',
      confidence: 89
    },
    {
      id: 'insight_2',
      title: 'Data-Driven Process Enhancement',
      description: 'Analytics-informed process optimization reduces error rates by 23%',
      impact: 'high',
      category: 'Process Intelligence',
      affectedDomains: ['Data Analytics', 'Process Optimization'],
      recommendation: 'Deploy real-time analytics dashboards for process monitoring',
      confidence: 92
    },
    {
      id: 'insight_3',
      title: 'Innovation Knowledge Transfer',
      description: 'Cross-team innovation sharing increases overall innovation index by 18%',
      impact: 'medium',
      category: 'Knowledge Management',
      affectedDomains: ['All Domains'],
      recommendation: 'Establish monthly innovation showcases and knowledge repositories',
      confidence: 76
    }
  ];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'efficiency': return <Zap className="w-4 h-4" />;
      case 'quality': return <Star className="w-4 h-4" />;
      case 'reliability': return <Shield className="w-4 h-4" />;
      case 'innovation': return <Award className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const filteredMetrics = selectedCategory === 'all'
    ? performanceMetrics
    : performanceMetrics.filter(metric => metric.category === selectedCategory);

  const tabs = [
    { id: 'metrics', label: 'Performance Metrics', icon: <TrendingUp className="w-4 h-4" /> },
    { id: 'benchmarks', label: 'Benchmark Analysis', icon: <Target className="w-4 h-4" /> },
    { id: 'trends', label: 'Trend Analytics', icon: <BarChart3 className="w-4 h-4" /> },
    { id: 'insights', label: 'Cross-Domain Insights', icon: <Globe className="w-4 h-4" /> }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 p-6">
      <div className="max-w-7xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-2xl shadow-xl border border-purple-100 overflow-hidden"
        >
          <div className="bg-gradient-to-r from-purple-600 to-blue-600 p-6 text-white">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold">CONSOLIDATED Performance Analytics Explorer</h1>
                <p className="text-purple-100 mt-2">Advanced benchmarking and cross-domain performance analysis</p>
              </div>
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg backdrop-blur-sm"
                >
                  <RefreshCw className="w-4 h-4" />
                  Refresh
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  className="flex items-center gap-2 bg-white/20 px-4 py-2 rounded-lg backdrop-blur-sm"
                >
                  <Download className="w-4 h-4" />
                  Export
                </motion.button>
              </div>
            </div>
          </div>

          <div className="border-b border-gray-200">
            <nav className="flex space-x-8 px-6">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 py-4 px-2 border-b-2 font-medium text-sm transition-colors ${
                    activeTab === tab.id
                      ? 'border-purple-500 text-purple-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700'
                  }`}
                >
                  {tab.icon}
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-6">
            {activeTab === 'metrics' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Performance Metrics Dashboard</h2>
                  <div className="flex gap-4">
                    <select
                      value={selectedCategory}
                      onChange={(e) => setSelectedCategory(e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="all">All Categories</option>
                      <option value="efficiency">Efficiency</option>
                      <option value="quality">Quality</option>
                      <option value="reliability">Reliability</option>
                      <option value="innovation">Innovation</option>
                    </select>
                    <select
                      value={timeRange}
                      onChange={(e) => setTimeRange(e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="7d">Last 7 days</option>
                      <option value="30d">Last 30 days</option>
                      <option value="90d">Last 90 days</option>
                      <option value="1y">Last year</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredMetrics.map((metric) => (
                    <motion.div
                      key={metric.id}
                      whileHover={{ scale: 1.02 }}
                      className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-xl border border-gray-200 shadow-sm"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                          {getCategoryIcon(metric.category)}
                          <span className="text-sm font-medium text-gray-600 capitalize">{metric.category}</span>
                        </div>
                        <div className={`flex items-center gap-1 text-sm font-medium ${
                          metric.trend > 0 ? 'text-purple-600' : metric.trend < 0 ? 'text-purple-600' : 'text-gray-600'
                        }`}>
                          <TrendingUp className={`w-3 h-3 ${metric.trend < 0 ? 'rotate-180' : ''}`} />
                          {Math.abs(metric.trend)}%
                        </div>
                      </div>
                      <h3 className="text-lg font-semibold text-gray-900 mb-2">{metric.name}</h3>
                      <div className="flex items-baseline gap-2 mb-3">
                        <span className="text-3xl font-bold text-gray-900">{metric.value}</span>
                        <span className="text-gray-500">{metric.unit}</span>
                      </div>
                      <div className="flex items-center gap-4 mb-3">
                        <div className="flex-1">
                          <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                            <span>vs Benchmark</span>
                            <span>{metric.benchmark}{metric.unit}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className={`h-2 rounded-full ${
                                metric.value >= metric.benchmark ? 'bg-purple-500' : 'bg-purple-500'
                              }`}
                              style={{ width: `${Math.min((metric.value / metric.benchmark) * 100, 100)}%` }}
                            />
                          </div>
                        </div>
                      </div>
                      <p className="text-sm text-gray-600">{metric.description}</p>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'benchmarks' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Benchmark Analysis</h2>
                  <div className="flex gap-4">
                    <select
                      value={comparisonView}
                      onChange={(e) => setComparisonView(e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="industry">Industry Average</option>
                      <option value="topPerformer">Top Performer</option>
                      <option value="target">Target Goals</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white p-6 rounded-xl border border-gray-200">
                    <h3 className="text-lg font-semibold mb-4">Performance Comparison</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <BarChart data={benchmarkData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="metric" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Bar dataKey="current" fill="#8b5cf6" name="Current" />
                        <Bar dataKey="industry" fill="#64748b" name="Industry Avg" />
                        <Bar dataKey="topPerformer" fill="#10b981" name="Top Performer" />
                        <Bar dataKey="target" fill="#f59e0b" name="Target" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-gray-200">
                    <h3 className="text-lg font-semibold mb-4">Performance Radar</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <RadarChart data={benchmarkData}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="metric" />
                        <PolarRadiusAxis angle={60} domain={[0, 100]} />
                        <Radar name="Current" dataKey="current" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                        <Radar name="Industry" dataKey="industry" stroke="#64748b" fill="#64748b" fillOpacity={0.2} />
                        <Radar name="Target" dataKey="target" stroke="#f59e0b" fill="#f59e0b" fillOpacity={0.2} />
                        <Legend />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {benchmarkData.map((item, index) => (
                    <motion.div
                      key={index}
                      whileHover={{ scale: 1.02 }}
                      className="bg-gradient-to-br from-white to-gray-50 p-6 rounded-xl border border-gray-200"
                    >
                      <div className="flex items-center gap-2 mb-3">
                        {getCategoryIcon(item.category)}
                        <h3 className="font-semibold text-gray-900">{item.metric}</h3>
                      </div>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Current</span>
                          <span className="font-semibold text-purple-600">{item.current}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Industry</span>
                          <span className="font-medium text-gray-700">{item.industry}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Top Performer</span>
                          <span className="font-medium text-purple-600">{item.topPerformer}</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Target</span>
                          <span className="font-medium text-purple-400">{item.target}</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'trends' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Trend Analytics</h2>
                  <div className="flex gap-4">
                    <select
                      value={timeRange}
                      onChange={(e) => setTimeRange(e.target.value)}
                      className="border border-gray-200 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="7d">Last 7 days</option>
                      <option value="30d">Last 30 days</option>
                      <option value="90d">Last 90 days</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white p-6 rounded-xl border border-gray-200">
                    <h3 className="text-lg font-semibold mb-4">Performance Trends</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <LineChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Legend />
                        <Line type="monotone" dataKey="efficiency" stroke="#8b5cf6" strokeWidth={2} />
                        <Line type="monotone" dataKey="quality" stroke="#10b981" strokeWidth={2} />
                        <Line type="monotone" dataKey="reliability" stroke="#f59e0b" strokeWidth={2} />
                        <Line type="monotone" dataKey="innovation" stroke="#ef4444" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="bg-white p-6 rounded-xl border border-gray-200">
                    <h3 className="text-lg font-semibold mb-4">Overall Performance Trend</h3>
                    <ResponsiveContainer width="100%" height={400}>
                      <AreaChart data={trendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="date" />
                        <YAxis />
                        <Tooltip />
                        <Area type="monotone" dataKey="overall" stroke="#8b5cf6" fill="#8b5cf6" fillOpacity={0.3} />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-xl border border-gray-200">
                  <h3 className="text-lg font-semibold mb-4">Team Performance Comparison</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                    {teamPerformanceData.map((team, index) => (
                      <motion.div
                        key={index}
                        whileHover={{ scale: 1.02 }}
                        className="bg-gradient-to-br from-purple-50 to-blue-50 p-4 rounded-lg border border-purple-100"
                      >
                        <h4 className="font-semibold text-gray-900 mb-2">{team.team}</h4>
                        <p className="text-sm text-gray-600 mb-3">{team.domain}</p>
                        <div className="space-y-2">
                          <div className="flex justify-between text-xs">
                            <span>Efficiency</span>
                            <span className="font-medium">{team.efficiency}%</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>Quality</span>
                            <span className="font-medium">{team.quality}/10</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>Reliability</span>
                            <span className="font-medium">{team.reliability}%</span>
                          </div>
                          <div className="flex justify-between text-xs">
                            <span>Innovation</span>
                            <span className="font-medium">{team.innovation}/10</span>
                          </div>
                        </div>
                        <div className="mt-3 pt-3 border-t border-purple-200">
                          <div className="flex justify-between text-xs text-gray-600">
                            <span>{team.memberCount} members</span>
                            <span>{team.projectsCompleted} projects</span>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                  <ResponsiveContainer width="100%" height={300}>
                    <ScatterChart data={teamPerformanceData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="efficiency" name="Efficiency" />
                      <YAxis dataKey="quality" name="Quality" />
                      <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                      <Scatter dataKey="innovation" fill="#8b5cf6" />
                    </ScatterChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            )}

            {activeTab === 'insights' && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <div className="flex items-center justify-between">
                  <h2 className="text-2xl font-bold text-gray-900">Cross-Domain Performance Insights</h2>
                  <div className="flex gap-4">
                    <button className="flex items-center gap-2 px-4 py-2 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors">
                      <Filter className="w-4 h-4" />
                      Filter Insights
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    {crossDomainInsights.map((insight) => (
                      <motion.div
                        key={insight.id}
                        whileHover={{ scale: 1.02 }}
                        className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm"
                      >
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-3 h-3 rounded-full ${
                              insight.impact === 'high' ? 'bg-purple-500' :
                              insight.impact === 'medium' ? 'bg-purple-500' : 'bg-purple-500'
                            }`} />
                            <div>
                              <h3 className="font-semibold text-gray-900">{insight.title}</h3>
                              <p className="text-sm text-gray-600">{insight.category}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-1 text-sm font-medium text-gray-600">
                            <Star className="w-4 h-4" />
                            {insight.confidence}%
                          </div>
                        </div>

                        <p className="text-gray-700 mb-4">{insight.description}</p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {insight.affectedDomains.map((domain, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded-full"
                            >
                              {domain}
                            </span>
                          ))}
                        </div>

                        <div className="bg-gray-50 p-4 rounded-lg">
                          <h4 className="font-medium text-gray-900 mb-2">Recommendation</h4>
                          <p className="text-sm text-gray-700">{insight.recommendation}</p>
                        </div>

                        <div className="flex justify-end mt-4">
                          <button className="flex items-center gap-2 text-purple-600 hover:text-purple-700 text-sm font-medium">
                            View Details
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="space-y-6">
                    <div className="bg-white p-6 rounded-xl border border-gray-200">
                      <h3 className="text-lg font-semibold mb-4">Impact Distribution</h3>
                      <ResponsiveContainer width="100%" height={300}>
                        <BarChart data={[
                          { impact: 'High', count: 2, color: '#ef4444' },
                          { impact: 'Medium', count: 1, color: '#f59e0b' },
                          { impact: 'Low', count: 0, color: '#10b981' }
                        ]}>
                          <CartesianGrid strokeDasharray="3 3" />
                          <XAxis dataKey="impact" />
                          <YAxis />
                          <Tooltip />
                          <Bar dataKey="count" fill="#8b5cf6" />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>

                    <div className="bg-white p-6 rounded-xl border border-gray-200">
                      <h3 className="text-lg font-semibold mb-4">Domain Interaction Map</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                          <span className="font-medium">AI Development ↔ Quality Assurance</span>
                          <span className="text-sm text-purple-600">High Synergy</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                          <span className="font-medium">Data Analytics ↔ Process Optimization</span>
                          <span className="text-sm text-purple-600">Strong Connection</span>
                        </div>
                        <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                          <span className="font-medium">Cross-Team Knowledge Sharing</span>
                          <span className="text-sm text-purple-600">Opportunity</span>
                        </div>
                      </div>
                    </div>

                    <div className="bg-gradient-to-br from-purple-50 to-blue-50 p-6 rounded-xl border border-purple-200">
                      <h3 className="text-lg font-semibold mb-4">Performance Optimization Score</h3>
                      <div className="text-center">
                        <div className="text-4xl font-bold text-purple-600 mb-2">87.5</div>
                        <div className="text-gray-600 mb-4">Overall Optimization Potential</div>
                        <div className="w-full bg-gray-200 rounded-full h-3">
                          <div className="bg-purple-600 h-3 rounded-full" style={{ width: '87.5%' }} />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export default ConsolidatedPerformanceAnalyticsExplorer;
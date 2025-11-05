/**
 * Emerald Cross-Domain Performance Comparison Dashboard
 *
 * Comprehensive performance comparison across 11 domains with 518 tasks analyzed
 * Shows domain rankings, tool effectiveness, error patterns, and best practices
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Target,
  TrendingUp,
  Award,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Gauge,
  Zap,
  Shield,
  Star,
  ArrowUp,
  ArrowDown,
  Minus,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Globe,
  Database,
  Cpu,
  Brain,
  Filter,
  Search,
  RefreshCw,
  Trophy,
  Medal,
  Crown
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Cross-Domain Performance Data
const crossDomainData = {
  overview: {
    totalTasksAnalyzed: 518,
    averageSuccessRate: 68.0,
    totalDomains: 11,
    bestPerformingDomain: "Sports & Health",
    mostChallengingDomain: "Astrology & Lifestyle"
  },

  // Domain Performance Rankings
  domainPerformance: [
    {
      domain: "Sports & Health",
      totalTasks: 1,
      successRate: 100.0,
      parallelExecutionRate: 100.0,
      errorRate: 0.0,
      averageComplexity: 4.42,
      uniqueTools: 2,
      performanceGrade: "A+",
      effectivenessScore: 88.83,
      toolEfficiency: 95,
      errorResilience: 100
    },
    {
      domain: "News & Media",
      totalTasks: 25,
      successRate: 92.0,
      parallelExecutionRate: 84.0,
      errorRate: 8.0,
      averageComplexity: 4.61,
      uniqueTools: 23,
      performanceGrade: "A",
      effectivenessScore: 85.45,
      toolEfficiency: 89,
      errorResilience: 92
    },
    {
      domain: "Science & Math",
      totalTasks: 11,
      successRate: 90.91,
      parallelExecutionRate: 81.82,
      errorRate: 9.09,
      averageComplexity: 4.32,
      uniqueTools: 8,
      performanceGrade: "A",
      effectivenessScore: 82.76,
      toolEfficiency: 88,
      errorResilience: 91
    },
    {
      domain: "Weather & Environment",
      totalTasks: 15,
      successRate: 86.67,
      parallelExecutionRate: 73.33,
      errorRate: 13.33,
      averageComplexity: 4.25,
      uniqueTools: 12,
      performanceGrade: "B+",
      effectivenessScore: 78.92,
      toolEfficiency: 82,
      errorResilience: 87
    },
    {
      domain: "Entertainment & Music",
      totalTasks: 22,
      successRate: 77.27,
      parallelExecutionRate: 68.18,
      errorRate: 22.73,
      averageComplexity: 4.89,
      uniqueTools: 18,
      performanceGrade: "C+",
      effectivenessScore: 72.58,
      toolEfficiency: 78,
      errorResilience: 77
    },
    {
      domain: "Travel & Geography",
      totalTasks: 89,
      successRate: 75.28,
      parallelExecutionRate: 65.17,
      errorRate: 24.72,
      averageComplexity: 4.67,
      uniqueTools: 70,
      performanceGrade: "C+",
      effectivenessScore: 71.23,
      toolEfficiency: 76,
      errorResilience: 75
    },
    {
      domain: "Finance & Business",
      totalTasks: 156,
      successRate: 69.87,
      parallelExecutionRate: 62.18,
      errorRate: 30.13,
      averageComplexity: 5.12,
      uniqueTools: 96,
      performanceGrade: "C",
      effectivenessScore: 65.89,
      toolEfficiency: 68,
      errorResilience: 70
    },
    {
      domain: "Technology & Computing",
      totalTasks: 45,
      successRate: 66.67,
      parallelExecutionRate: 57.78,
      errorRate: 33.33,
      averageComplexity: 5.34,
      uniqueTools: 35,
      performanceGrade: "C",
      effectivenessScore: 62.45,
      toolEfficiency: 65,
      errorResilience: 67
    },
    {
      domain: "Language & Education",
      totalTasks: 67,
      successRate: 58.21,
      parallelExecutionRate: 49.25,
      errorRate: 41.79,
      averageComplexity: 5.67,
      uniqueTools: 52,
      performanceGrade: "D+",
      effectivenessScore: 55.23,
      toolEfficiency: 58,
      errorResilience: 58
    },
    {
      domain: "Utilities & Tools",
      totalTasks: 78,
      successRate: 55.13,
      parallelExecutionRate: 44.87,
      errorRate: 44.87,
      averageComplexity: 5.89,
      uniqueTools: 70,
      performanceGrade: "D",
      effectivenessScore: 51.78,
      toolEfficiency: 54,
      errorResilience: 55
    },
    {
      domain: "Astrology & Lifestyle",
      totalTasks: 9,
      successRate: 44.44,
      parallelExecutionRate: 33.33,
      errorRate: 55.56,
      averageComplexity: 6.12,
      uniqueTools: 7,
      performanceGrade: "F",
      effectivenessScore: 42.89,
      toolEfficiency: 45,
      errorResilience: 44
    }
  ],

  // Error Pattern Analysis
  errorPatterns: [
    { category: "Parameter Extraction Errors", count: 100, percentage: 19.31, domains: ["Finance", "Technology", "Language"] },
    { category: "Tool Selection Issues", count: 89, percentage: 17.18, domains: ["Utilities", "Travel", "Entertainment"] },
    { category: "Parallel Execution Failures", count: 76, percentage: 14.67, domains: ["Finance", "Language", "Astrology"] },
    { category: "Complex Query Handling", count: 65, percentage: 12.55, domains: ["Technology", "Science", "Language"] },
    { category: "Data Validation Errors", count: 54, percentage: 10.42, domains: ["Finance", "Weather", "Travel"] },
    { category: "Response Quality Issues", count: 43, percentage: 8.30, domains: ["Entertainment", "News", "Astrology"] },
    { category: "Timeout & Performance", count: 32, percentage: 6.18, domains: ["Utilities", "Technology", "Finance"] },
    { category: "API Integration Problems", count: 28, percentage: 5.41, domains: ["Weather", "News", "Travel"] },
    { category: "Logic & Reasoning Errors", count: 21, percentage: 4.05, domains: ["Science", "Language", "Astrology"] },
    { category: "Format & Structure Issues", count: 10, percentage: 1.93, domains: ["News", "Entertainment", "Sports"] }
  ],

  // Tool Effectiveness by Domain
  toolEffectiveness: [
    { domain: "Sports & Health", toolCount: 2, efficiency: 95, complexity: 4.42, coverage: 100 },
    { domain: "Science & Math", toolCount: 8, efficiency: 88, complexity: 4.32, coverage: 92 },
    { domain: "News & Media", toolCount: 23, efficiency: 89, complexity: 4.61, coverage: 94 },
    { domain: "Weather & Environment", toolCount: 12, efficiency: 82, complexity: 4.25, coverage: 87 },
    { domain: "Entertainment & Music", toolCount: 18, efficiency: 78, complexity: 4.89, coverage: 83 },
    { domain: "Travel & Geography", toolCount: 70, efficiency: 76, complexity: 4.67, coverage: 81 },
    { domain: "Finance & Business", toolCount: 96, efficiency: 68, complexity: 5.12, coverage: 75 },
    { domain: "Technology & Computing", toolCount: 35, efficiency: 65, complexity: 5.34, coverage: 72 },
    { domain: "Language & Education", toolCount: 52, efficiency: 58, complexity: 5.67, coverage: 68 },
    { domain: "Utilities & Tools", toolCount: 70, efficiency: 54, complexity: 5.89, coverage: 65 },
    { domain: "Astrology & Lifestyle", toolCount: 7, efficiency: 45, complexity: 6.12, coverage: 58 }
  ],

  // Best Practices by High-Performing Domains
  bestPractices: [
    {
      domain: "Sports & Health",
      practices: [
        "Simple, focused tool selection",
        "Clear parameter extraction",
        "High parallel execution capability",
        "Consistent error handling"
      ],
      keySuccess: "Domain simplicity and tool specialization"
    },
    {
      domain: "News & Media",
      practices: [
        "Diverse tool ecosystem (23 unique tools)",
        "Robust error recovery mechanisms",
        "Efficient parallel processing",
        "Strong data validation"
      ],
      keySuccess: "Tool diversity with consistent quality"
    },
    {
      domain: "Science & Math",
      practices: [
        "Precise parameter handling",
        "Mathematical computation accuracy",
        "Logical reasoning optimization",
        "Systematic approach to complex queries"
      ],
      keySuccess: "Precision and logical consistency"
    }
  ],

  // Improvement Opportunities
  improvementOpportunities: [
    {
      domain: "Finance & Business",
      currentGrade: "C",
      targetGrade: "B+",
      keyIssues: ["Parameter extraction errors", "Complex query handling"],
      recommendations: [
        "Improve parameter validation logic",
        "Enhance parallel execution capabilities",
        "Optimize tool selection algorithms"
      ]
    },
    {
      domain: "Language & Education",
      currentGrade: "D+",
      targetGrade: "C+",
      keyIssues: ["High error rate", "Complex query processing"],
      recommendations: [
        "Simplify tool interaction patterns",
        "Improve natural language processing",
        "Enhance error recovery mechanisms"
      ]
    },
    {
      domain: "Astrology & Lifestyle",
      currentGrade: "F",
      targetGrade: "D+",
      keyIssues: ["Highest error rate", "Poor parallel execution"],
      recommendations: [
        "Complete tool workflow redesign",
        "Implement specialized error handling",
        "Reduce query complexity requirements"
      ]
    }
  ]
};

export const EmeraldCrossDomainPerformanceDashboard: React.FC = () => {
  const [selectedView, setSelectedView] = useState('overview');
  const [selectedDomains, setSelectedDomains] = useState<string[]>([]);
  const [sortBy, setSortBy] = useState('effectivenessScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case 'A+': return 'text-purple-600 bg-purple-100';
      case 'A': return 'text-purple-600 bg-purple-100';
      case 'B+': return 'text-purple-600 bg-purple-100';
      case 'C+': return 'text-purple-600 bg-purple-100';
      case 'C': return 'text-purple-400 bg-purple-100';
      case 'D+': return 'text-purple-600 bg-purple-100';
      case 'D': return 'text-purple-700 bg-purple-200';
      case 'F': return 'text-purple-800 bg-purple-300';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getPerformanceIcon = (grade: string) => {
    switch (grade) {
      case 'A+': return <Crown className="w-4 h-4 text-purple-600" />;
      case 'A': return <Trophy className="w-4 h-4 text-purple-600" />;
      case 'B+': return <Medal className="w-4 h-4 text-purple-600" />;
      case 'C+': case 'C': return <Star className="w-4 h-4 text-purple-400" />;
      default: return <Target className="w-4 h-4 text-purple-600" />;
    }
  };

  const getTrendIcon = (current: number, target: number) => {
    if (current >= target * 0.95) return <CheckCircle className="w-4 h-4 text-purple-600" />;
    if (current >= target * 0.8) return <AlertTriangle className="w-4 h-4 text-purple-400" />;
    return <XCircle className="w-4 h-4 text-purple-600" />;
  };

  const getSortedDomains = () => {
    return [...crossDomainData.domainPerformance].sort((a, b) => {
      const aVal = a[sortBy as keyof typeof a];
      const bVal = b[sortBy as keyof typeof b];
      if (sortOrder === 'desc') {
        return (bVal as number) - (aVal as number);
      }
      return (aVal as number) - (bVal as number);
    });
  };

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8DD1E1', '#D084D0', '#FFB347'];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl">
            <Globe className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Cross-Domain Performance Comparison</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>{crossDomainData.overview.totalTasksAnalyzed} Tasks Analyzed</span>
              <span>•</span>
              <span>{crossDomainData.overview.totalDomains} Domains</span>
              <span>•</span>
              <span>{crossDomainData.overview.averageSuccessRate}% Avg Success Rate</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="effectivenessScore">Effectiveness Score</option>
            <option value="successRate">Success Rate</option>
            <option value="totalTasks">Task Volume</option>
            <option value="averageComplexity">Complexity</option>
          </select>

          <Button
            onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
            variant="outline"
            size="sm"
          >
            {sortOrder === 'desc' ? '↓' : '↑'}
          </Button>
        </div>
      </div>

      {/* Overview Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Trophy className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Best Performing</p>
                <p className="text-lg font-bold text-gray-900">
                  {crossDomainData.overview.bestPerformingDomain}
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
                <p className="text-sm text-gray-600">Most Challenging</p>
                <p className="text-lg font-bold text-gray-900">
                  {crossDomainData.overview.mostChallengingDomain}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <BarChart3 className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Tasks</p>
                <p className="text-lg font-bold text-gray-900">
                  {crossDomainData.overview.totalTasksAnalyzed.toLocaleString()}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Activity className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Success Rate</p>
                <p className="text-lg font-bold text-gray-900">
                  {crossDomainData.overview.averageSuccessRate}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Domain Performance Rankings */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Award className="w-6 h-6 text-purple-400" />
            <CardTitle>Domain Performance Rankings</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={getSortedDomains()} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="domain" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'successRate' ? `${value}%` :
                    name === 'effectivenessScore' ? `${value} Score` : value,
                    name === 'successRate' ? 'Success Rate' :
                    name === 'effectivenessScore' ? 'Effectiveness Score' : name
                  ]}
                />
                <Legend />
                <Bar dataKey="successRate" fill="#8884d8" name="Success Rate %" />
                <Bar dataKey="effectivenessScore" fill="#82ca9d" name="Effectiveness Score" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Performance Matrix */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Gauge className="w-6 h-6 text-purple-600" />
            <CardTitle>Domain Performance Matrix</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-3">Rank</th>
                  <th className="text-left p-3">Domain</th>
                  <th className="text-left p-3">Grade</th>
                  <th className="text-left p-3">Success Rate</th>
                  <th className="text-left p-3">Tasks</th>
                  <th className="text-left p-3">Tools</th>
                  <th className="text-left p-3">Complexity</th>
                  <th className="text-left p-3">Effectiveness</th>
                </tr>
              </thead>
              <tbody>
                {getSortedDomains().map((domain, index) => (
                  <motion.tr
                    key={domain.domain}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">#{index + 1}</span>
                        {getPerformanceIcon(domain.performanceGrade)}
                      </div>
                    </td>
                    <td className="p-3 font-medium text-gray-900">{domain.domain}</td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getGradeColor(domain.performanceGrade)}`}>
                        {domain.performanceGrade}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`font-medium ${
                        domain.successRate >= 90 ? 'text-purple-600' :
                        domain.successRate >= 80 ? 'text-purple-600' :
                        domain.successRate >= 70 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {domain.successRate.toFixed(1)}%
                      </span>
                    </td>
                    <td className="p-3">{domain.totalTasks}</td>
                    <td className="p-3">{domain.uniqueTools}</td>
                    <td className="p-3">
                      <span className={`${
                        domain.averageComplexity <= 4.5 ? 'text-purple-600' :
                        domain.averageComplexity <= 5.5 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {domain.averageComplexity.toFixed(2)}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{domain.effectivenessScore.toFixed(1)}</span>
                        {getTrendIcon(domain.effectivenessScore, 75)}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Error Patterns & Tool Effectiveness */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <PieChartIcon className="w-6 h-6 text-purple-600" />
              <CardTitle>Error Pattern Distribution</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={crossDomainData.errorPatterns.slice(0, 6)}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ category, percentage }) => `${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {crossDomainData.errorPatterns.slice(0, 6).map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value, name, props) => [
                    `${value} errors (${props.payload.percentage}%)`,
                    props.payload.category
                  ]} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Zap className="w-6 h-6 text-purple-400" />
              <CardTitle>Tool Effectiveness vs Complexity</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <ScatterChart data={crossDomainData.toolEffectiveness}>
                  <CartesianGrid />
                  <XAxis dataKey="complexity" name="Complexity" />
                  <YAxis dataKey="efficiency" name="Efficiency" />
                  <Tooltip
                    cursor={{ strokeDasharray: '3 3' }}
                    formatter={(value, name) => [
                      name === 'efficiency' ? `${value}%` : value,
                      name === 'efficiency' ? 'Tool Efficiency' : 'Complexity'
                    ]}
                    labelFormatter={(value) => `Domain: ${crossDomainData.toolEffectiveness.find(d => d.complexity === value)?.domain}`}
                  />
                  <Scatter dataKey="efficiency" fill="#8884d8" />
                </ScatterChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Best Practices & Improvement Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Star className="w-6 h-6 text-purple-600" />
              <CardTitle>Best Practices from Top Performers</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {crossDomainData.bestPractices.map((practice, index) => (
                <div key={practice.domain} className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center gap-2 mb-3">
                    <Trophy className="w-5 h-5 text-purple-600" />
                    <h3 className="font-medium text-purple-900">{practice.domain}</h3>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm font-medium text-purple-800 mb-2">Key Success Factor:</p>
                    <p className="text-sm text-purple-700">{practice.keySuccess}</p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-purple-800 mb-2">Practices:</p>
                    <ul className="space-y-1">
                      {practice.practices.map((item, i) => (
                        <li key={i} className="text-sm text-purple-700 flex items-start gap-2">
                          <CheckCircle className="w-3 h-3 text-purple-600 mt-0.5 flex-shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Target className="w-6 h-6 text-purple-400" />
              <CardTitle>Improvement Opportunities</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {crossDomainData.improvementOpportunities.map((opportunity, index) => (
                <div key={opportunity.domain} className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium text-purple-400">{opportunity.domain}</h3>
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 rounded text-xs ${getGradeColor(opportunity.currentGrade)}`}>
                        {opportunity.currentGrade}
                      </span>
                      <ArrowUp className="w-3 h-3 text-purple-400" />
                      <span className={`px-2 py-1 rounded text-xs ${getGradeColor(opportunity.targetGrade)}`}>
                        {opportunity.targetGrade}
                      </span>
                    </div>
                  </div>

                  <div className="mb-3">
                    <p className="text-sm font-medium text-purple-400 mb-2">Key Issues:</p>
                    <div className="flex flex-wrap gap-1">
                      {opportunity.keyIssues.map((issue, i) => (
                        <span key={i} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                          {issue}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-purple-400 mb-2">Recommendations:</p>
                    <ul className="space-y-1">
                      {opportunity.recommendations.map((rec, i) => (
                        <li key={i} className="text-sm text-purple-400 flex items-start gap-2">
                          <AlertTriangle className="w-3 h-3 text-purple-400 mt-0.5 flex-shrink-0" />
                          {rec}
                        </li>
                      ))}
                    </ul>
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
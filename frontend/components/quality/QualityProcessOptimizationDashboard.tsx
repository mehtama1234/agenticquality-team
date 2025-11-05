/**
 * Quality Process Optimization Dashboard
 *
 * Advanced workflow efficiency and process improvement analytics
 * Focuses on bottleneck analysis, automation opportunities, and process standardization
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bot,
  CheckCircle,
  Clock,
  Cpu,
  Database,
  DollarSign,
  Filter,
  GitBranch,
  Layers,
  LineChart,
  Target,
  TrendingUp,
  TrendingDown,
  Workflow,
  Zap,
  Settings,
  Users,
  Timer,
  Award,
  RefreshCw,
  Play,
  Shield,
  Pause,
  FastForward,
  AlertCircle,
  Gauge,
  PieChart,
  BarChart,
  Hash,
  Percent,
  Calendar,
  ChevronRight,
  ChevronDown,
  Eye,
  EyeOff,
  Maximize2,
  ArrowUp,
  ArrowDown,
  Minus
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
  Line,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart as RechartsPieChart,
  Pie,
  Cell,
  Sankey,
  Flow
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Process Optimization Interfaces
interface WorkflowStage {
  id: string;
  name: string;
  averageTime: number;
  capacity: number;
  currentLoad: number;
  efficiency: number;
  bottleneckScore: number;
  automationPotential: number;
}

interface BottleneckData {
  stage: string;
  queueDepth: number;
  waitTime: number;
  throughput: number;
  utilizationRate: number;
  impact: 'high' | 'medium' | 'low';
}

interface EfficiencyMetrics {
  cycleTime: number;
  firstPassYield: number;
  reworkRate: number;
  resourceEfficiency: number;
  slaCompliance: number;
  overallEfficiencyScore: number;
}

interface AutomationCandidate {
  id: string;
  task: string;
  currentTime: string;
  frequency: number;
  automationPotential: number;
  expectedSavings: string;
  complexity: 'Low' | 'Medium' | 'High';
  implementationTime: string;
  roi: number;
}

interface QualityGateMetrics {
  gateName: string;
  passRate: number;
  averageTime: number;
  errorCatchRate: number;
  falsePositiveRate: number;
  effectiveness: number;
}

export const QualityProcessOptimizationDashboard: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const [selectedProcess, setSelectedProcess] = useState('all');
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview']);
  const [isRealTime, setIsRealTime] = useState(true);

  // Workflow Stages Data
  const workflowStages: WorkflowStage[] = [
    {
      id: 'data_ingestion',
      name: 'Data Ingestion',
      averageTime: 15,
      capacity: 100,
      currentLoad: 75,
      efficiency: 85.2,
      bottleneckScore: 25,
      automationPotential: 95
    },
    {
      id: 'annotation',
      name: 'Annotation',
      averageTime: 120,
      capacity: 50,
      currentLoad: 48,
      efficiency: 78.5,
      bottleneckScore: 85,
      automationPotential: 45
    },
    {
      id: 'quality_review',
      name: 'Quality Review',
      averageTime: 30,
      capacity: 30,
      currentLoad: 32,
      efficiency: 72.1,
      bottleneckScore: 90,
      automationPotential: 70
    },
    {
      id: 'validation',
      name: 'Validation',
      averageTime: 20,
      capacity: 40,
      currentLoad: 25,
      efficiency: 88.9,
      bottleneckScore: 15,
      automationPotential: 85
    },
    {
      id: 'delivery',
      name: 'Delivery',
      averageTime: 10,
      capacity: 80,
      currentLoad: 28,
      efficiency: 92.3,
      bottleneckScore: 10,
      automationPotential: 90
    }
  ];

  // Bottleneck Analysis Data
  const bottleneckData: BottleneckData[] = [
    {
      stage: 'Quality Review',
      queueDepth: 45,
      waitTime: 180,
      throughput: 15,
      utilizationRate: 106,
      impact: 'high'
    },
    {
      stage: 'Annotation',
      queueDepth: 32,
      waitTime: 120,
      throughput: 25,
      utilizationRate: 96,
      impact: 'high'
    },
    {
      stage: 'Validation',
      queueDepth: 12,
      waitTime: 45,
      throughput: 35,
      utilizationRate: 62,
      impact: 'medium'
    },
    {
      stage: 'Data Ingestion',
      queueDepth: 8,
      waitTime: 15,
      throughput: 55,
      utilizationRate: 75,
      impact: 'low'
    },
    {
      stage: 'Delivery',
      queueDepth: 3,
      waitTime: 5,
      throughput: 65,
      utilizationRate: 35,
      impact: 'low'
    }
  ];

  // Efficiency Metrics
  const efficiencyMetrics: EfficiencyMetrics = {
    cycleTime: 195, // minutes
    firstPassYield: 74.5,
    reworkRate: 15.8,
    resourceEfficiency: 78.2,
    slaCompliance: 82.4,
    overallEfficiencyScore: 76.8
  };

  // Automation Candidates
  const automationCandidates: AutomationCandidate[] = [
    {
      id: 'param_validation',
      task: 'Parameter Validation',
      currentTime: '5 min/task',
      frequency: 1200,
      automationPotential: 95,
      expectedSavings: '$12K/month',
      complexity: 'Low',
      implementationTime: '2 weeks',
      roi: 320
    },
    {
      id: 'punctuation_fixes',
      task: 'Punctuation Fixes',
      currentTime: '3 min/task',
      frequency: 800,
      automationPotential: 85,
      expectedSavings: '$8K/month',
      complexity: 'Medium',
      implementationTime: '4 weeks',
      roi: 285
    },
    {
      id: 'format_standardization',
      task: 'Format Standardization',
      currentTime: '7 min/task',
      frequency: 600,
      automationPotential: 90,
      expectedSavings: '$15K/month',
      complexity: 'Low',
      implementationTime: '3 weeks',
      roi: 405
    },
    {
      id: 'quality_checks',
      task: 'Initial Quality Checks',
      currentTime: '10 min/task',
      frequency: 1000,
      automationPotential: 75,
      expectedSavings: '$25K/month',
      complexity: 'High',
      implementationTime: '8 weeks',
      roi: 180
    },
    {
      id: 'data_routing',
      task: 'Data Routing',
      currentTime: '2 min/task',
      frequency: 2000,
      automationPotential: 98,
      expectedSavings: '$6K/month',
      complexity: 'Low',
      implementationTime: '1 week',
      roi: 520
    }
  ];

  // Quality Gates Data
  const qualityGates: QualityGateMetrics[] = [
    {
      gateName: 'Input Validation',
      passRate: 94.2,
      averageTime: 3.5,
      errorCatchRate: 87.5,
      falsePositiveRate: 8.2,
      effectiveness: 89.1
    },
    {
      gateName: 'Annotation Review',
      passRate: 78.6,
      averageTime: 12.3,
      errorCatchRate: 92.1,
      falsePositiveRate: 15.4,
      effectiveness: 85.7
    },
    {
      gateName: 'Quality Assurance',
      passRate: 85.3,
      averageTime: 8.7,
      errorCatchRate: 95.8,
      falsePositiveRate: 6.1,
      effectiveness: 92.4
    },
    {
      gateName: 'Final Validation',
      passRate: 91.7,
      averageTime: 5.2,
      errorCatchRate: 88.9,
      falsePositiveRate: 4.3,
      effectiveness: 90.8
    }
  ];

  // Time series data for efficiency trends
  const efficiencyTrendData = [
    { week: 'Week 1', efficiency: 72.1, cycleTime: 220, reworkRate: 18.5 },
    { week: 'Week 2', efficiency: 74.3, cycleTime: 210, reworkRate: 17.2 },
    { week: 'Week 3', efficiency: 75.8, cycleTime: 205, reworkRate: 16.8 },
    { week: 'Week 4', efficiency: 76.8, cycleTime: 195, reworkRate: 15.8 },
    { week: 'Week 5', efficiency: 78.2, cycleTime: 190, reworkRate: 15.1 },
    { week: 'Week 6', efficiency: 76.5, cycleTime: 198, reworkRate: 16.3 },
    { week: 'Week 7', efficiency: 77.9, cycleTime: 192, reworkRate: 15.5 }
  ];

  const getBottleneckColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'medium': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'low': return 'text-purple-600 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'high': return <AlertTriangle className="w-4 h-4 text-purple-600" />;
      case 'medium': return <AlertCircle className="w-4 h-4 text-purple-400" />;
      case 'low': return <CheckCircle className="w-4 h-4 text-purple-600" />;
      default: return <Minus className="w-4 h-4 text-gray-600" />;
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'Low': return 'bg-purple-100 text-purple-800';
      case 'Medium': return 'bg-purple-100 text-purple-400';
      case 'High': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getEfficiencyColor = (score: number) => {
    if (score >= 85) return 'text-purple-600';
    if (score >= 70) return 'text-purple-400';
    return 'text-purple-600';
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
          <div className="p-3 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl">
            <Workflow className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Quality Process Optimization</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>Workflow Efficiency & Process Improvement</span>
              <span>•</span>
              <span>Real-time Bottleneck Analysis</span>
              <span>•</span>
              <span>Automation Opportunities</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="1d">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
            <option value="90d">Last 90 Days</option>
          </select>

          <Button
            onClick={() => setIsRealTime(!isRealTime)}
            variant={isRealTime ? 'default' : 'outline'}
            size="sm"
            className="flex items-center gap-2"
          >
            {isRealTime ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isRealTime ? 'Pause' : 'Resume'} Live
          </Button>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Gauge className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Overall Efficiency</p>
                <p className={`text-2xl font-bold ${getEfficiencyColor(efficiencyMetrics.overallEfficiencyScore)}`}>
                  {efficiencyMetrics.overallEfficiencyScore}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Timer className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Cycle Time</p>
                <p className="text-2xl font-bold text-gray-900">
                  {efficiencyMetrics.cycleTime}m
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">First Pass Yield</p>
                <p className="text-2xl font-bold text-gray-900">
                  {efficiencyMetrics.firstPassYield}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Bot className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Automation Potential</p>
                <p className="text-2xl font-bold text-gray-900">
                  ${automationCandidates.reduce((sum, c) => sum + parseInt(c.expectedSavings.replace(/[^0-9]/g, '')), 0)}K/mo
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Workflow Bottleneck Analysis */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-purple-600" />
              Workflow Bottleneck Analysis
            </CardTitle>
            <Button
              onClick={() => toggleSection('bottlenecks')}
              variant="ghost"
              size="sm"
            >
              {expandedSections.includes('bottlenecks') ?
                <ChevronDown className="w-4 h-4" /> :
                <ChevronRight className="w-4 h-4" />
              }
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Bottleneck Impact Chart */}
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Stage Impact Analysis</h3>
              <ResponsiveContainer width="100%" height={300}>
                <RechartsBarChart data={bottleneckData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="stage" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="queueDepth" fill="#ef4444" name="Queue Depth" />
                  <Bar dataKey="waitTime" fill="#f97316" name="Wait Time (min)" />
                </RechartsBarChart>
              </ResponsiveContainer>
            </div>

            {/* Bottleneck Details */}
            <div>
              <h3 className="font-medium text-gray-900 mb-4">Critical Bottlenecks</h3>
              <div className="space-y-3">
                {bottleneckData.slice(0, 3).map((bottleneck, index) => (
                  <motion.div
                    key={bottleneck.stage}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`p-4 rounded-lg border ${getBottleneckColor(bottleneck.impact)}`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getImpactIcon(bottleneck.impact)}
                        <h4 className="font-medium">{bottleneck.stage}</h4>
                      </div>
                      <span className="text-sm font-semibold">
                        {bottleneck.utilizationRate}% utilized
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600">Queue Depth</p>
                        <p className="font-semibold">{bottleneck.queueDepth} tasks</p>
                      </div>
                      <div>
                        <p className="text-gray-600">Avg Wait Time</p>
                        <p className="font-semibold">{bottleneck.waitTime} min</p>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>

          <AnimatePresence>
            {expandedSections.includes('bottlenecks') && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-6 pt-6 border-t border-gray-200"
              >
                <h3 className="font-medium text-gray-900 mb-4">Workflow Stage Performance</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {workflowStages.map((stage, index) => (
                    <motion.div
                      key={stage.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="p-4 bg-white rounded-lg border"
                    >
                      <h4 className="font-medium text-gray-900 mb-3">{stage.name}</h4>
                      <div className="space-y-2">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Efficiency</span>
                          <span className={`font-semibold ${getEfficiencyColor(stage.efficiency)}`}>
                            {stage.efficiency}%
                          </span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Avg Time</span>
                          <span className="font-semibold">{stage.averageTime}m</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Load</span>
                          <span className="font-semibold">{stage.currentLoad}/{stage.capacity}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Automation Potential</span>
                          <span className="font-semibold text-purple-600">{stage.automationPotential}%</span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </CardContent>
      </Card>

      {/* Process Efficiency Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-600" />
            Process Efficiency Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <ComposedChart data={efficiencyTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="efficiency"
                fill="#3b82f6"
                stroke="#1d4ed8"
                fillOpacity={0.3}
                name="Efficiency %"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="cycleTime"
                stroke="#ef4444"
                strokeWidth={2}
                name="Cycle Time (min)"
              />
              <Line
                yAxisId="left"
                type="monotone"
                dataKey="reworkRate"
                stroke="#f59e0b"
                strokeWidth={2}
                name="Rework Rate %"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Automation Opportunities */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-600" />
            Automation Opportunities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {automationCandidates.map((candidate, index) => (
              <motion.div
                key={candidate.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-white rounded-lg border hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Zap className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{candidate.task}</h4>
                      <p className="text-sm text-gray-600">
                        {candidate.frequency} tasks/month • {candidate.currentTime}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-purple-600">{candidate.expectedSavings}</div>
                    <div className="text-sm text-gray-500">ROI: {candidate.roi}%</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Automation Potential</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full"
                          style={{ width: `${candidate.automationPotential}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold">{candidate.automationPotential}%</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Complexity</p>
                    <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getComplexityColor(candidate.complexity)}`}>
                      {candidate.complexity}
                    </span>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Implementation</p>
                    <p className="text-sm font-semibold">{candidate.implementationTime}</p>
                  </div>
                  <div className="flex justify-end">
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <DollarSign className="w-5 h-5 text-purple-600" />
              <h4 className="font-medium text-purple-900">Total Automation Impact</h4>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-purple-700">Monthly Savings Potential</p>
                <p className="text-2xl font-bold text-purple-900">
                  ${automationCandidates.reduce((sum, c) => sum + parseInt(c.expectedSavings.replace(/[^0-9]/g, '')), 0)}K
                </p>
              </div>
              <div>
                <p className="text-sm text-purple-700">Average ROI</p>
                <p className="text-2xl font-bold text-purple-900">
                  {Math.round(automationCandidates.reduce((sum, c) => sum + c.roi, 0) / automationCandidates.length)}%
                </p>
              </div>
              <div>
                <p className="text-sm text-purple-700">Implementation Timeline</p>
                <p className="text-2xl font-bold text-purple-900">8-12 weeks</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quality Gate Effectiveness */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-600" />
            Quality Gate Effectiveness
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {qualityGates.map((gate, index) => (
              <motion.div
                key={gate.gateName}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-3">
                  <h4 className="font-medium text-gray-900">{gate.gateName}</h4>
                  <div className={`text-lg font-bold ${getEfficiencyColor(gate.effectiveness)}`}>
                    {gate.effectiveness}%
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Pass Rate</span>
                    <span className="font-semibold">{gate.passRate}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Error Catch Rate</span>
                    <span className="font-semibold text-purple-600">{gate.errorCatchRate}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">False Positive Rate</span>
                    <span className="font-semibold text-purple-400">{gate.falsePositiveRate}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Avg Processing Time</span>
                    <span className="font-semibold">{gate.averageTime} min</span>
                  </div>
                </div>

                <div className="mt-3">
                  <p className="text-xs text-gray-600 mb-1">Effectiveness Score</p>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className={`h-2 rounded-full ${
                        gate.effectiveness >= 85 ? 'bg-purple-500' :
                        gate.effectiveness >= 70 ? 'bg-purple-500' : 'bg-purple-500'
                      }`}
                      style={{ width: `${gate.effectiveness}%` }}
                    />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
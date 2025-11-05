import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  TrendingUp,
  DollarSign,
  Clock,
  Users,
  Award,
  Target,
  BarChart3,
  PieChart as PieChartIcon,
  Activity,
  Zap,
  BookOpen,
  CheckCircle,
  AlertTriangle,
  ArrowUpRight,
  ArrowDownRight,
  Calendar,
  Brain,
  Settings,
  Lightbulb
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Area,
  AreaChart,
  Scatter,
  ScatterChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

// Training Effectiveness Data with ROI calculations
const trainingEffectivenessData = {
  // ROI Summary Metrics
  roiSummary: {
    totalInvestment: 487500, // $487.5K total training investment
    totalSavings: 1250000, // $1.25M in cost savings and productivity gains
    netRoi: 156.4, // 156.4% ROI
    paybackPeriod: 5.2, // 5.2 months
    annualizedRoi: 312.8, // 312.8% annualized
    costPerTrainee: 1635, // $1,635 average cost per trainee
    avgProductivityGain: 34.7, // 34.7% average productivity improvement
    qualityImprovement: 28.2 // 28.2% quality score improvement
  },

  // Training Program Categories and Their ROI
  trainingPrograms: [
    {
      program: "RLHF Quality Certification",
      trainees: 78,
      duration: "12 weeks",
      investment: 156000,
      completionRate: 94.9,
      averageScore: 84.3,
      timeToProduction: 8.5, // weeks
      productivityGain: 45.2,
      qualityImprovement: 38.5,
      costSavings: 420000,
      roi: 169.2,
      status: "Active",
      domains: ["Legal", "Health", "STEM", "Finance"]
    },
    {
      program: "Domain Specialization Track",
      trainees: 63,
      duration: "8 weeks",
      investment: 126000,
      completionRate: 88.9,
      averageScore: 78.9,
      timeToProduction: 6.2,
      productivityGain: 32.1,
      qualityImprovement: 25.7,
      costSavings: 315000,
      roi: 150.0,
      status: "Active",
      domains: ["Writing", "Coding", "General"]
    },
    {
      program: "Advanced Analytics Training",
      trainees: 42,
      duration: "6 weeks",
      investment: 84000,
      completionRate: 92.9,
      averageScore: 81.7,
      timeToProduction: 4.8,
      productivityGain: 28.9,
      qualityImprovement: 22.3,
      costSavings: 210000,
      roi: 150.0,
      status: "Active",
      domains: ["STEM", "Finance", "Coding"]
    },
    {
      program: "Mentorship Leadership Program",
      trainees: 25,
      duration: "16 weeks",
      investment: 75000,
      completionRate: 96.0,
      averageScore: 88.4,
      timeToProduction: 12.0,
      productivityGain: 38.7,
      qualityImprovement: 31.2,
      costSavings: 185000,
      roi: 146.7,
      status: "Active",
      domains: ["All Domains"]
    },
    {
      program: "Cross-Domain Transfer Training",
      trainees: 28,
      duration: "4 weeks",
      investment: 42000,
      completionRate: 85.7,
      averageScore: 75.2,
      timeToProduction: 3.5,
      productivityGain: 24.3,
      qualityImprovement: 18.9,
      costSavings: 120000,
      roi: 185.7,
      status: "Pilot",
      domains: ["Multi-Domain"]
    },
    {
      program: "Quality Assurance Certification",
      trainees: 15,
      duration: "10 weeks",
      investment: 37500,
      completionRate: 100.0,
      averageScore: 91.2,
      timeToProduction: 7.5,
      productivityGain: 41.5,
      qualityImprovement: 35.8,
      costSavings: 105000,
      roi: 180.0,
      status: "Active",
      domains: ["Quality Control"]
    }
  ],

  // Training Effectiveness Timeline (Monthly ROI tracking)
  monthlyROI: [
    { month: "May", investment: 65000, savings: 45000, netRoi: -30.8, cumulativeRoi: -30.8, traineesActive: 23 },
    { month: "Jun", investment: 78000, savings: 89000, netRoi: 14.1, cumulativeRoi: -8.4, traineesActive: 45 },
    { month: "Jul", investment: 82000, savings: 142000, netRoi: 73.2, cumulativeRoi: 32.4, traineesActive: 67 },
    { month: "Aug", investment: 89000, savings: 198000, netRoi: 122.5, cumulativeRoi: 77.8, traineesActive: 89 },
    { month: "Sep", investment: 85000, savings: 256000, netRoi: 201.2, cumulativeRoi: 139.5, traineesActive: 112 },
    { month: "Oct", investment: 88500, savings: 320000, netRoi: 261.6, cumulativeRoi: 200.1, traineesActive: 134 }
  ],

  // Skills Development Impact Analysis
  skillsDevelopment: [
    {
      skill: "RLHF Evaluation",
      beforeTraining: 52.3,
      afterTraining: 84.7,
      improvement: 61.9,
      timeToMastery: 8.5, // weeks
      businessImpact: 285000, // $ value
      traineesAffected: 78
    },
    {
      skill: "Domain Expertise",
      beforeTraining: 61.8,
      afterTraining: 82.4,
      improvement: 33.3,
      timeToMastery: 10.2,
      businessImpact: 420000,
      traineesAffected: 134
    },
    {
      skill: "Quality Assessment",
      beforeTraining: 68.5,
      afterTraining: 89.2,
      improvement: 30.2,
      timeToMastery: 6.8,
      businessImpact: 350000,
      traineesAffected: 93
    },
    {
      skill: "Cross-Domain Transfer",
      beforeTraining: 43.7,
      afterTraining: 71.9,
      improvement: 64.5,
      timeToMastery: 12.3,
      businessImpact: 195000,
      traineesAffected: 28
    },
    {
      skill: "Analytical Thinking",
      beforeTraining: 59.2,
      afterTraining: 79.8,
      improvement: 34.8,
      timeToMastery: 9.1,
      businessImpact: 275000,
      traineesAffected: 67
    },
    {
      skill: "Mentorship & Leadership",
      beforeTraining: 45.9,
      afterTraining: 78.3,
      improvement: 70.6,
      timeToMastery: 14.5,
      businessImpact: 165000,
      traineesAffected: 25
    }
  ],

  // Training Cost Breakdown and Efficiency Metrics
  costBreakdown: [
    { category: "Instructor Fees", amount: 145500, percentage: 29.8, efficiency: "High" },
    { category: "Platform & Tools", amount: 97500, percentage: 20.0, efficiency: "Medium" },
    { category: "Content Development", amount: 87750, percentage: 18.0, efficiency: "High" },
    { category: "Assessment & Certification", amount: 68250, percentage: 14.0, efficiency: "Very High" },
    { category: "Infrastructure", amount: 48750, percentage: 10.0, efficiency: "Medium" },
    { category: "Support & Coordination", amount: 39750, percentage: 8.2, efficiency: "High" }
  ],

  // Performance Comparison: Trained vs Untrained
  performanceComparison: [
    {
      metric: "Quality Score",
      trained: 84.7,
      untrained: 62.3,
      improvement: 35.9,
      unit: "%"
    },
    {
      metric: "Task Completion Rate",
      trained: 92.5,
      untrained: 73.8,
      improvement: 25.3,
      unit: "%"
    },
    {
      metric: "Error Rate",
      trained: 8.2,
      untrained: 18.5,
      improvement: -55.7, // negative because lower is better
      unit: "%"
    },
    {
      metric: "Time to Complete Task",
      trained: 24.5,
      untrained: 38.7,
      improvement: -36.7, // negative because lower is better
      unit: "min"
    },
    {
      metric: "Customer Satisfaction",
      trained: 4.6,
      untrained: 3.2,
      improvement: 43.8,
      unit: "/5"
    },
    {
      metric: "Knowledge Retention",
      trained: 87.3,
      untrained: 56.8,
      improvement: 53.7,
      unit: "%"
    }
  ]
};

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export const RubyTrainingEffectivenessDashboard: React.FC = () => {
  const [selectedProgram, setSelectedProgram] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'overview' | 'programs' | 'skills' | 'comparison'>('overview');
  const [timeRange, setTimeRange] = useState<'6months' | '1year' | 'all'>('6months');

  const filteredPrograms = selectedProgram === 'All'
    ? trainingEffectivenessData.trainingPrograms
    : trainingEffectivenessData.trainingPrograms.filter(p => p.program === selectedProgram);

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(value);
  };

  const formatPercent = (value: number) => {
    return `${value.toFixed(1)}%`;
  };

  const getROIColor = (roi: number) => {
    if (roi >= 150) return 'text-purple-600';
    if (roi >= 100) return 'text-purple-600';
    if (roi >= 50) return 'text-purple-400';
    return 'text-purple-600';
  };

  const getEfficiencyColor = (efficiency: string) => {
    switch (efficiency) {
      case 'Very High': return 'text-purple-600 bg-purple-50';
      case 'High': return 'text-purple-600 bg-purple-50';
      case 'Medium': return 'text-purple-400 bg-purple-50';
      case 'Low': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-green-50 via-white to-blue-50 overflow-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-b border-gray-200 px-6 py-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <TrendingUp className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">RUBY Training Effectiveness Dashboard</h1>
              <p className="text-gray-600">ROI tracking • Performance analysis • Skills development measurement</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              156.4% ROI
            </div>
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              $487.5K Invested
            </div>
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              $1.25M Savings
            </div>
          </div>
        </div>
      </motion.div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex space-x-8">
          {[
            { id: 'overview', label: 'ROI Overview', icon: DollarSign },
            { id: 'programs', label: 'Training Programs', icon: BookOpen },
            { id: 'skills', label: 'Skills Development', icon: Brain },
            { id: 'comparison', label: 'Performance Comparison', icon: BarChart3 }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as typeof activeTab)}
              className={`flex items-center space-x-2 py-4 px-2 border-b-2 transition-colors ${
                activeTab === id
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">Focus Program:</span>
              <div className="flex flex-wrap gap-2">
                {['All', ...trainingEffectivenessData.trainingPrograms.map(p => p.program)].map((program) => (
                  <button
                    key={program}
                    onClick={() => setSelectedProgram(program)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      selectedProgram === program
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {program === 'All' ? 'All Programs' : program.split(' ')[0] + '...'}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Time Range:</span>
              {['6months', '1year', 'all'].map((range) => (
                <button
                  key={range}
                  onClick={() => setTimeRange(range as typeof timeRange)}
                  className={`px-3 py-1 rounded-md text-sm font-medium transition-colors ${
                    timeRange === range
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {range === '6months' ? '6M' : range === '1year' ? '1Y' : 'All'}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* ROI Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total ROI</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {formatPercent(trainingEffectivenessData.roiSummary.netRoi)}
                    </p>
                    <p className="text-xs text-gray-500">Annualized: {formatPercent(trainingEffectivenessData.roiSummary.annualizedRoi)}</p>
                  </div>
                  <TrendingUp className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Investment</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {formatCurrency(trainingEffectivenessData.roiSummary.totalInvestment)}
                    </p>
                    <p className="text-xs text-gray-500">Cost per trainee: {formatCurrency(trainingEffectivenessData.roiSummary.costPerTrainee)}</p>
                  </div>
                  <DollarSign className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Savings</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {formatCurrency(trainingEffectivenessData.roiSummary.totalSavings)}
                    </p>
                    <p className="text-xs text-purple-600">+{formatPercent(trainingEffectivenessData.roiSummary.avgProductivityGain)} productivity</p>
                  </div>
                  <Zap className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Payback Period</p>
                    <p className="text-2xl font-bold text-purple-400">
                      {trainingEffectivenessData.roiSummary.paybackPeriod}mo
                    </p>
                    <p className="text-xs text-gray-500">Quality: +{formatPercent(trainingEffectivenessData.roiSummary.qualityImprovement)}</p>
                  </div>
                  <Clock className="h-8 w-8 text-purple-400" />
                </div>
              </motion.div>
            </div>

            {/* Monthly ROI Trend */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Monthly ROI Progression</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={trainingEffectivenessData.monthlyROI}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: any, name: string) => [
                        name.includes('roi') || name.includes('Roi') || name.includes('ROI') ? formatPercent(value) : formatCurrency(value),
                        name
                      ]}
                    />
                    <Bar dataKey="investment" fill="#EF4444" name="Investment" />
                    <Bar dataKey="savings" fill="#10B981" name="Savings" />
                    <Line type="monotone" dataKey="cumulativeRoi" stroke="#3B82F6" strokeWidth={3} name="Cumulative ROI %" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Cost Breakdown */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Training Cost Breakdown</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={trainingEffectivenessData.costBreakdown}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="amount"
                        label={({ category, percentage }) => `${category}: ${percentage}%`}
                      >
                        {trainingEffectivenessData.costBreakdown.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value: any) => formatCurrency(value)} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost Efficiency Analysis</h3>
                <div className="space-y-3">
                  {trainingEffectivenessData.costBreakdown.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{item.category}</p>
                        <p className="text-xs text-gray-600">{formatCurrency(item.amount)} ({item.percentage}%)</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getEfficiencyColor(item.efficiency)}`}>
                        {item.efficiency}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {activeTab === 'programs' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Program Performance Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredPrograms.map((program, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{program.program}</h4>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        program.status === 'Active' ? 'bg-purple-100 text-purple-700' : 'bg-purple-100 text-purple-700'
                      }`}>
                        {program.status}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-2xl font-bold text-purple-600">{formatPercent(program.roi)}</p>
                      <p className="text-sm text-gray-600">ROI</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-600">{program.trainees}</p>
                      <p className="text-sm text-gray-600">Trainees</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-600">{formatCurrency(program.costSavings)}</p>
                      <p className="text-sm text-gray-600">Savings</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-400">{formatPercent(program.completionRate)}</p>
                      <p className="text-sm text-gray-600">Completion</p>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-gray-100 pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Duration</span>
                      <span className="font-medium">{program.duration}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Investment</span>
                      <span className="font-medium">{formatCurrency(program.investment)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Avg Score</span>
                      <span className="font-medium">{program.averageScore}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Productivity Gain</span>
                      <span className="font-medium text-purple-600">+{formatPercent(program.productivityGain)}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Quality Improvement</span>
                      <span className="font-medium text-purple-600">+{formatPercent(program.qualityImprovement)}</span>
                    </div>
                    <div className="pt-2">
                      <p className="text-xs text-gray-500">Domains: {program.domains.join(', ')}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Program Comparison Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Program ROI Comparison</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trainingEffectivenessData.trainingPrograms}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="program"
                      angle={-45}
                      textAnchor="end"
                      height={100}
                      interval={0}
                      fontSize={10}
                    />
                    <YAxis />
                    <Tooltip
                      formatter={(value: any, name: string) => [
                        name === 'roi' ? formatPercent(value) : value,
                        name === 'roi' ? 'ROI' : name
                      ]}
                    />
                    <Bar dataKey="roi" fill="#10B981" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </motion.div>
        )}

        {activeTab === 'skills' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Skills Development Impact */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {trainingEffectivenessData.skillsDevelopment.map((skill, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{skill.skill}</h4>
                    <div className="text-right">
                      <p className="text-sm font-medium text-purple-600">+{formatPercent(skill.improvement)}</p>
                      <p className="text-xs text-gray-500">improvement</p>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>Before Training</span>
                        <span>{skill.beforeTraining}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-400 h-2 rounded-full"
                          style={{ width: `${skill.beforeTraining}%` }}
                        />
                      </div>
                    </div>
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span>After Training</span>
                        <span>{skill.afterTraining}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-500 h-2 rounded-full"
                          style={{ width: `${skill.afterTraining}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-100">
                    <div>
                      <p className="text-lg font-bold text-purple-600">{skill.timeToMastery}w</p>
                      <p className="text-xs text-gray-600">Time to Mastery</p>
                    </div>
                    <div>
                      <p className="text-lg font-bold text-purple-600">{formatCurrency(skill.businessImpact)}</p>
                      <p className="text-xs text-gray-600">Business Impact</p>
                    </div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">{skill.traineesAffected} trainees affected</p>
                </motion.div>
              ))}
            </div>

            {/* Skills Improvement Radar Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Skills Development Radar</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={trainingEffectivenessData.skillsDevelopment}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="skill" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar name="Before Training" dataKey="beforeTraining" stroke="#EF4444" fill="#EF4444" fillOpacity={0.2} />
                    <Radar name="After Training" dataKey="afterTraining" stroke="#10B981" fill="#10B981" fillOpacity={0.2} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </motion.div>
        )}

        {activeTab === 'comparison' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            {/* Performance Comparison Metrics */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trainingEffectivenessData.performanceComparison.map((metric, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
                >
                  <h4 className="text-lg font-semibold text-gray-900 mb-4">{metric.metric}</h4>

                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Trained</span>
                      <span className="text-lg font-bold text-purple-600">
                        {metric.trained}{metric.unit}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Untrained</span>
                      <span className="text-lg font-bold text-purple-600">
                        {metric.untrained}{metric.unit}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                      <span className="text-sm font-medium text-gray-700">Improvement</span>
                      <div className="flex items-center space-x-1">
                        {metric.improvement > 0 ? (
                          <ArrowUpRight className="h-4 w-4 text-purple-600" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4 text-purple-600" />
                        )}
                        <span className={`text-lg font-bold ${
                          metric.improvement > 0 ? 'text-purple-600' : 'text-purple-600'
                        }`}>
                          {Math.abs(metric.improvement).toFixed(1)}%
                        </span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Comparison Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.7 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Trained vs Untrained Performance</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={trainingEffectivenessData.performanceComparison} layout="horizontal">
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis type="number" />
                    <YAxis dataKey="metric" type="category" width={120} />
                    <Tooltip />
                    <Bar dataKey="trained" fill="#10B981" name="Trained" />
                    <Bar dataKey="untrained" fill="#EF4444" name="Untrained" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
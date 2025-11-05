import React, { useState } from 'react';

import { motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowDownRight,
  ArrowUpRight,
  Award,
  BarChart3,
  Brain,
  Calculator,
  Calendar,
  CheckCircle,
  Clock,
  DollarSign,
  Download,
  Filter,
  Gauge,
  Hash,
  LineChart,
  Package,
  PieChart,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

interface Metric {
  id: string;
  name: string;
  value: number;
  unit: string;
  change: number;
  trend: 'up' | 'down' | 'stable';
  target?: number;
  category: 'time' | 'cost' | 'quality' | 'efficiency';
}

interface ROICalculation {
  category: string;
  currentCost: number;
  projectedCost: number;
  savings: number;
  savingsPercentage: number;
  timeToValue: number; // in weeks
}

interface ResourceUtilization {
  role: string;
  currentHours: number;
  projectedHours: number;
  efficiency: number;
  capacity: number;
}

interface QualityImpact {
  metric: string;
  baseline: number;
  projected: number;
  improvement: number;
  confidence: number;
}

const mockMetrics: Metric[] = [
  {
    id: 'm1',
    name: 'Annotation Time per Image',
    value: 12.3,
    unit: 'minutes',
    change: -73,
    trend: 'down',
    target: 10,
    category: 'time',
  },
  {
    id: 'm2',
    name: 'Cost per Annotation',
    value: 2.85,
    unit: 'USD',
    change: -68,
    trend: 'down',
    target: 2.5,
    category: 'cost',
  },
  {
    id: 'm3',
    name: 'First-Pass Accuracy',
    value: 94.7,
    unit: '%',
    change: 6.5,
    trend: 'up',
    target: 95,
    category: 'quality',
  },
  {
    id: 'm4',
    name: 'Daily Throughput',
    value: 847,
    unit: 'images',
    change: 215,
    trend: 'up',
    category: 'efficiency',
  },
  {
    id: 'm5',
    name: 'Rework Rate',
    value: 3.2,
    unit: '%',
    change: -71,
    trend: 'down',
    target: 5,
    category: 'quality',
  },
];

const mockROI: ROICalculation[] = [
  {
    category: 'Labor Costs',
    currentCost: 2850000,
    projectedCost: 912000,
    savings: 1938000,
    savingsPercentage: 68,
    timeToValue: 4,
  },
  {
    category: 'Quality Control',
    currentCost: 450000,
    projectedCost: 135000,
    savings: 315000,
    savingsPercentage: 70,
    timeToValue: 3,
  },
  {
    category: 'Error Correction',
    currentCost: 380000,
    projectedCost: 76000,
    savings: 304000,
    savingsPercentage: 80,
    timeToValue: 2,
  },
  {
    category: 'Training & Onboarding',
    currentCost: 220000,
    projectedCost: 55000,
    savings: 165000,
    savingsPercentage: 75,
    timeToValue: 6,
  },
];

const mockResources: ResourceUtilization[] = [
  {
    role: 'Junior Annotators',
    currentHours: 160,
    projectedHours: 48,
    efficiency: 70,
    capacity: 85,
  },
  {
    role: 'Senior Reviewers',
    currentHours: 80,
    projectedHours: 24,
    efficiency: 70,
    capacity: 90,
  },
  {
    role: 'QA Specialists',
    currentHours: 60,
    projectedHours: 12,
    efficiency: 80,
    capacity: 95,
  },
  {
    role: 'Project Managers',
    currentHours: 40,
    projectedHours: 16,
    efficiency: 60,
    capacity: 80,
  },
];

const mockQualityImpacts: QualityImpact[] = [
  {
    metric: 'Bounding Box IoU',
    baseline: 0.82,
    projected: 0.91,
    improvement: 11,
    confidence: 0.94,
  },
  {
    metric: 'Label Accuracy',
    baseline: 0.89,
    projected: 0.96,
    improvement: 7.9,
    confidence: 0.92,
  },
  {
    metric: 'Completeness Score',
    baseline: 0.91,
    projected: 0.98,
    improvement: 7.7,
    confidence: 0.88,
  },
  {
    metric: 'Consistency Rate',
    baseline: 0.86,
    projected: 0.95,
    improvement: 10.5,
    confidence: 0.9,
  },
];

export const BusinessIntelligenceShowcase: React.FC = () => {
  const [selectedView, setSelectedView] = useState<'overview' | 'roi' | 'resources' | 'quality'>(
    'overview'
  );
  const [timeframe, setTimeframe] = useState<'monthly' | 'quarterly' | 'yearly'>('yearly');

  const totalSavings = mockROI.reduce((sum, roi) => sum + roi.savings, 0);
  const avgTimeToValue = mockROI.reduce((sum, roi) => sum + roi.timeToValue, 0) / mockROI.length;

  const getCategoryIcon = (category: Metric['category']) => {
    switch (category) {
      case 'time':
        return <Clock className="w-4 h-4" />;
      case 'cost':
        return <DollarSign className="w-4 h-4" />;
      case 'quality':
        return <Award className="w-4 h-4" />;
      case 'efficiency':
        return <Zap className="w-4 h-4" />;
    }
  };

  const getCategoryColor = (category: Metric['category']) => {
    switch (category) {
      case 'time':
        return 'text-purple-600 bg-purple-50';
      case 'cost':
        return 'text-purple-600 bg-purple-50';
      case 'quality':
        return 'text-purple-600 bg-purple-50';
      case 'efficiency':
        return 'text-purple-600 bg-purple-50';
    }
  };

  const formatCurrency = (value: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(value);
  };

  return (
    <div className="space-y-6">
      {/* Header with Key Metrics */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              Business Intelligence & ROI Analysis
            </h3>
            <p className="text-gray-600">
              Projected annual savings of {formatCurrency(totalSavings)} with{' '}
              {Math.round(avgTimeToValue)} weeks to value
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            >
              <option value="monthly">Monthly</option>
              <option value="quarterly">Quarterly</option>
              <option value="yearly">Yearly</option>
            </select>
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors">
              <Download className="w-4 h-4" />
              Export Report
            </button>
          </div>
        </div>

        {/* Summary Cards */}
        <div className="grid grid-cols-4 gap-4">
          <motion.div
            whileHover={{ scale: 1.02 }}
            className="text-center p-4 bg-purple-50 rounded-lg cursor-pointer"
            onClick={() => setSelectedView('roi')}
          >
            <DollarSign className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{formatCurrency(totalSavings)}</p>
            <p className="text-sm text-gray-600">Annual Savings</p>
            <p className="text-xs text-purple-600 font-semibold mt-1">
              {Math.round(
                (totalSavings / mockROI.reduce((sum, r) => sum + r.currentCost, 0)) * 100
              )}
              % reduction
            </p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="text-center p-4 bg-purple-50 rounded-lg cursor-pointer"
            onClick={() => setSelectedView('resources')}
          >
            <Clock className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">73%</p>
            <p className="text-sm text-gray-600">Time Reduction</p>
            <p className="text-xs text-purple-600 font-semibold mt-1">3.5x faster processing</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="text-center p-4 bg-purple-50 rounded-lg cursor-pointer"
            onClick={() => setSelectedView('quality')}
          >
            <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">+6.5%</p>
            <p className="text-sm text-gray-600">Accuracy Gain</p>
            <p className="text-xs text-purple-600 font-semibold mt-1">94.7% first-pass rate</p>
          </motion.div>

          <motion.div
            whileHover={{ scale: 1.02 }}
            className="text-center p-4 bg-purple-50 rounded-lg cursor-pointer"
            onClick={() => setSelectedView('overview')}
          >
            <Users className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">215%</p>
            <p className="text-sm text-gray-600">Capacity Increase</p>
            <p className="text-xs text-purple-600 font-semibold mt-1">Same team, 3x output</p>
          </motion.div>
        </div>

        {/* View Tabs */}
        <div className="mt-6 flex items-center gap-2 border-b">
          {['overview', 'roi', 'resources', 'quality'].map((view) => (
            <button
              key={view}
              onClick={() => setSelectedView(view as any)}
              className={`px-4 py-2 font-medium transition-colors border-b-2 ${
                selectedView === view
                  ? 'text-purple-600 border-purple-600'
                  : 'text-gray-600 border-transparent hover:text-gray-900'
              }`}
            >
              {view.charAt(0).toUpperCase() + view.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content Area */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Panel - Metrics or Detailed View */}
        <div className="lg:col-span-2">
          {selectedView === 'overview' && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <BarChart3 className="w-5 h-5" />
                Key Performance Metrics
              </h4>

              <div className="space-y-4">
                {mockMetrics.map((metric) => (
                  <motion.div
                    key={metric.id}
                    whileHover={{ scale: 1.01 }}
                    className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className={`p-2 rounded-lg ${getCategoryColor(metric.category)}`}>
                          {getCategoryIcon(metric.category)}
                        </div>
                        <div>
                          <h5 className="font-medium text-gray-900">{metric.name}</h5>
                          <div className="flex items-baseline gap-2 mt-1">
                            <span className="text-2xl font-bold text-gray-900">{metric.value}</span>
                            <span className="text-sm text-gray-600">{metric.unit}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div
                          className={`flex items-center gap-1 text-sm font-medium ${
                            metric.trend === 'up' && metric.change > 0
                              ? 'text-purple-600'
                              : metric.trend === 'down' && metric.change < 0
                                ? 'text-purple-600'
                                : 'text-purple-600'
                          }`}
                        >
                          {metric.trend === 'up' ? (
                            <ArrowUpRight className="w-4 h-4" />
                          ) : (
                            <ArrowDownRight className="w-4 h-4" />
                          )}
                          {Math.abs(metric.change)}%
                        </div>
                        {metric.target && (
                          <p className="text-xs text-gray-600 mt-1">
                            Target: {metric.target} {metric.unit}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Progress to Target */}
                    {metric.target && (
                      <div className="mt-3">
                        <div className="flex items-center justify-between text-xs text-gray-600 mb-1">
                          <span>Progress to target</span>
                          <span>{Math.round((metric.value / metric.target) * 100)}%</span>
                        </div>
                        <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              metric.value >= metric.target ? 'bg-purple-500' : 'bg-purple-500'
                            }`}
                            style={{
                              width: `${Math.min((metric.value / metric.target) * 100, 100)}%`,
                            }}
                          />
                        </div>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          )}

          {selectedView === 'roi' && (
            <div className="space-y-6">
              {/* ROI Breakdown */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <DollarSign className="w-5 h-5" />
                  Return on Investment Analysis
                </h4>

                <div className="space-y-4">
                  {mockROI.map((roi, idx) => (
                    <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                      <div className="flex items-center justify-between mb-3">
                        <h5 className="font-medium text-gray-900">{roi.category}</h5>
                        <span className="px-3 py-1 bg-purple-100 text-purple-700 rounded-full text-sm font-medium">
                          {roi.savingsPercentage}% savings
                        </span>
                      </div>

                      <div className="grid grid-cols-3 gap-4 text-sm">
                        <div>
                          <p className="text-gray-600">Current Cost</p>
                          <p className="font-semibold text-gray-900">
                            {formatCurrency(roi.currentCost)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Projected Cost</p>
                          <p className="font-semibold text-gray-900">
                            {formatCurrency(roi.projectedCost)}
                          </p>
                        </div>
                        <div>
                          <p className="text-gray-600">Annual Savings</p>
                          <p className="font-semibold text-purple-600">
                            {formatCurrency(roi.savings)}
                          </p>
                        </div>
                      </div>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="flex items-center gap-2 text-sm text-gray-600">
                          <Clock className="w-4 h-4" />
                          <span>{roi.timeToValue} weeks to value</span>
                        </div>
                        <div className="w-32 h-2 bg-gray-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-green-400 to-green-600"
                            style={{ width: `${roi.savingsPercentage}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Investment Timeline */}
              <div className="bg-white rounded-xl shadow-md p-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                  <Calendar className="w-5 h-5" />
                  Implementation Timeline
                </h4>

                <div className="relative">
                  <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gray-300"></div>

                  {[
                    { week: 1, title: 'Setup & Integration', status: 'completed' },
                    { week: 2, title: 'Team Training', status: 'completed' },
                    { week: 3, title: 'Pilot Testing', status: 'in-progress' },
                    { week: 4, title: 'Full Deployment', status: 'upcoming' },
                    { week: 6, title: 'ROI Realized', status: 'upcoming' },
                  ].map((phase, idx) => (
                    <div key={idx} className="relative flex items-center mb-6">
                      <div
                        className={`w-4 h-4 rounded-full z-10 ${
                          phase.status === 'completed'
                            ? 'bg-purple-600'
                            : phase.status === 'in-progress'
                              ? 'bg-purple-600'
                              : 'bg-gray-300'
                        }`}
                      />
                      <div className="ml-6">
                        <p className="font-medium text-gray-900">
                          Week {phase.week}: {phase.title}
                        </p>
                        <p className="text-sm text-gray-600">
                          {phase.status === 'completed' && 'Completed successfully'}
                          {phase.status === 'in-progress' && 'Currently in progress'}
                          {phase.status === 'upcoming' && 'Scheduled'}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {selectedView === 'resources' && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Users className="w-5 h-5" />
                Resource Utilization Analysis
              </h4>

              <div className="space-y-4">
                {mockResources.map((resource, idx) => (
                  <div key={idx} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-medium text-gray-900">{resource.role}</h5>
                      <span className="text-sm font-medium text-purple-600">
                        {Math.round((1 - resource.projectedHours / resource.currentHours) * 100)}%
                        reduction
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-4 mb-3">
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Hours per week</p>
                        <div className="flex items-baseline gap-3">
                          <span className="text-sm line-through text-gray-400">
                            {resource.currentHours}h
                          </span>
                          <span className="text-lg font-semibold text-gray-900">
                            {resource.projectedHours}h
                          </span>
                        </div>
                      </div>
                      <div>
                        <p className="text-xs text-gray-600 mb-1">Team Capacity</p>
                        <div className="flex items-center gap-2">
                          <Gauge className="w-4 h-4 text-purple-600" />
                          <span className="text-sm font-medium">{resource.capacity}%</span>
                        </div>
                      </div>
                    </div>

                    <div>
                      <p className="text-xs text-gray-600 mb-1">Efficiency gain</p>
                      <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-purple-400 to-purple-600"
                          style={{ width: `${resource.efficiency}%` }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-6 p-4 bg-purple-50 rounded-lg">
                <p className="text-purple-700 font-medium">Key Insights:</p>
                <ul className="mt-2 space-y-1 text-sm text-purple-600">
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    70% reduction in manual review time
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    Teams can handle 3x more projects
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                    Focus shifts to high-value tasks
                  </li>
                </ul>
              </div>
            </div>
          )}

          {selectedView === 'quality' && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Award className="w-5 h-5" />
                Quality Impact Analysis
              </h4>

              <div className="space-y-4">
                {mockQualityImpacts.map((impact, idx) => (
                  <motion.div
                    key={idx}
                    whileHover={{ scale: 1.01 }}
                    className="p-4 border border-gray-200 rounded-lg hover:border-purple-300 transition-colors"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <h5 className="font-medium text-gray-900">{impact.metric}</h5>
                      <div className="flex items-center gap-2">
                        <span className="text-sm text-gray-600">Confidence:</span>
                        <span className="text-sm font-medium text-purple-600">
                          {Math.round(impact.confidence * 100)}%
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 mb-3">
                      <div className="flex-1">
                        <p className="text-xs text-gray-600 mb-1">Baseline</p>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold text-gray-400">
                            {(impact.baseline * 100).toFixed(1)}%
                          </span>
                        </div>
                      </div>
                      <ArrowRight className="w-5 h-5 text-gray-400" />
                      <div className="flex-1">
                        <p className="text-xs text-gray-600 mb-1">Projected</p>
                        <div className="flex items-baseline gap-2">
                          <span className="text-xl font-bold text-purple-600">
                            {(impact.projected * 100).toFixed(1)}%
                          </span>
                          <span className="text-sm text-purple-600">+{impact.improvement}%</span>
                        </div>
                      </div>
                    </div>

                    <div className="relative h-2 bg-gray-200 rounded-full overflow-hidden">
                      <div
                        className="absolute top-0 bottom-0 left-0 bg-gray-400"
                        style={{ width: `${impact.baseline * 100}%` }}
                      />
                      <div
                        className="absolute top-0 bottom-0 bg-purple-500"
                        style={{
                          left: `${impact.baseline * 100}%`,
                          width: `${(impact.projected - impact.baseline) * 100}%`,
                        }}
                      />
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="mt-6 grid grid-cols-2 gap-4">
                <div className="p-4 bg-purple-50 rounded-lg text-center">
                  <p className="text-3xl font-bold text-purple-600">8.9%</p>
                  <p className="text-sm text-gray-600">Avg. Quality Improvement</p>
                </div>
                <div className="p-4 bg-purple-50 rounded-lg text-center">
                  <p className="text-3xl font-bold text-purple-600">91%</p>
                  <p className="text-sm text-gray-600">Prediction Confidence</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Panel - Insights and Recommendations */}
        <div className="space-y-6">
          {/* Executive Summary */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Brain className="w-5 h-5" />
              Executive Summary
            </h4>

            <div className="space-y-3">
              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="text-sm font-medium text-purple-700 mb-1">Primary Benefit</p>
                <p className="text-sm text-gray-700">
                  {formatCurrency(totalSavings)} annual cost reduction with{' '}
                  {Math.round(avgTimeToValue)} weeks payback period
                </p>
              </div>

              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="text-sm font-medium text-purple-700 mb-1">Efficiency Gains</p>
                <p className="text-sm text-gray-700">
                  73% faster annotation process enabling 3.5x throughput increase
                </p>
              </div>

              <div className="p-3 bg-purple-50 rounded-lg">
                <p className="text-sm font-medium text-purple-700 mb-1">Quality Impact</p>
                <p className="text-sm text-gray-700">
                  6.5% accuracy improvement with 71% reduction in rework
                </p>
              </div>
            </div>
          </div>

          {/* Risk Analysis */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <AlertTriangle className="w-5 h-5" />
              Risk Mitigation
            </h4>

            <div className="space-y-3">
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0 mt-1.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Change Management</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Phased rollout with comprehensive training reduces adoption risk
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0 mt-1.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Quality Assurance</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Built-in validation ensures output quality from day one
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-purple-500 flex-shrink-0 mt-1.5" />
                <div>
                  <p className="text-sm font-medium text-gray-900">Scalability</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    Cloud-based infrastructure scales with demand
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-50 rounded-xl p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              Recommended Actions
            </h4>

            <div className="space-y-2">
              <button className="w-full px-4 py-3 bg-white hover:bg-gray-50 rounded-lg text-left transition-colors group">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">
                    Schedule Executive Briefing
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-purple-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <p className="text-xs text-gray-600 mt-1">Present findings to leadership team</p>
              </button>

              <button className="w-full px-4 py-3 bg-white hover:bg-gray-50 rounded-lg text-left transition-colors group">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">Start Pilot Program</span>
                  <ArrowUpRight className="w-4 h-4 text-purple-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <p className="text-xs text-gray-600 mt-1">Begin with high-volume use case</p>
              </button>

              <button className="w-full px-4 py-3 bg-white hover:bg-gray-50 rounded-lg text-left transition-colors group">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium text-gray-900">
                    Build Implementation Plan
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-purple-600 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
                </div>
                <p className="text-xs text-gray-600 mt-1">Detailed 90-day rollout strategy</p>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

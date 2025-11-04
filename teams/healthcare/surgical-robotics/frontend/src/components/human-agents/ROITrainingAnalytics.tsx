import React from 'react';
import { motion } from 'framer-motion';
import {
  DollarSign,
  TrendingUp,
  TrendingDown,
  Calculator,
  PieChart,
  BarChart3,
  Clock,
  Target,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

interface ROITrainingAnalyticsProps {
  program: string;
}

interface ROIMetrics {
  totalInvestment: number;
  totalReturn: number;
  roiPercentage: number;
  paybackPeriod: number;
  costPerParticipant: number;
  valueGenerated: number;
  efficiencyGains: number;
  qualityImprovements: number;
}

interface CostBreakdown {
  category: string;
  amount: number;
  percentage: number;
  description: string;
}

interface BenefitAnalysis {
  category: string;
  value: number;
  measurement: string;
  trend: 'up' | 'down' | 'stable';
  impact: 'high' | 'medium' | 'low';
}

const ROITrainingAnalytics: React.FC<ROITrainingAnalyticsProps> = ({ program }) => {
  // Mock ROI data
  const roiMetrics: ROIMetrics = {
    totalInvestment: 125000,
    totalReturn: 298000,
    roiPercentage: 238.4,
    paybackPeriod: 8.2,
    costPerParticipant: 2232,
    valueGenerated: 173000,
    efficiencyGains: 34.7,
    qualityImprovements: 28.3
  };

  const costBreakdown: CostBreakdown[] = [
    {
      category: 'Instructor Costs',
      amount: 45000,
      percentage: 36,
      description: 'Expert trainers and facilitators'
    },
    {
      category: 'Material Development',
      amount: 28000,
      percentage: 22.4,
      description: 'Curriculum and content creation'
    },
    {
      category: 'Technology Platform',
      amount: 18000,
      percentage: 14.4,
      description: 'LMS and training tools'
    },
    {
      category: 'Participant Time',
      amount: 22000,
      percentage: 17.6,
      description: 'Opportunity cost of training hours'
    },
    {
      category: 'Assessment & Certification',
      amount: 12000,
      percentage: 9.6,
      description: 'Testing and certification costs'
    }
  ];

  const benefitAnalysis: BenefitAnalysis[] = [
    {
      category: 'Productivity Increase',
      value: 112000,
      measurement: 'Annual value',
      trend: 'up',
      impact: 'high'
    },
    {
      category: 'Quality Improvements',
      value: 87000,
      measurement: 'Error reduction savings',
      trend: 'up',
      impact: 'high'
    },
    {
      category: 'Reduced Training Time',
      value: 34000,
      measurement: 'Efficiency gains',
      trend: 'up',
      impact: 'medium'
    },
    {
      category: 'Employee Retention',
      value: 45000,
      measurement: 'Reduced turnover costs',
      trend: 'up',
      impact: 'medium'
    },
    {
      category: 'Innovation Value',
      value: 20000,
      measurement: 'Process improvements',
      trend: 'stable',
      impact: 'low'
    }
  ];

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'high': return 'bg-green-100 text-green-700';
      case 'medium': return 'bg-yellow-100 text-yellow-700';
      case 'low': return 'bg-blue-100 text-blue-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <BarChart3 className="w-4 h-4 text-gray-600" />;
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <DollarSign className="w-6 h-6 text-purple-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">ROI & Training Analytics</h3>
          <p className="text-sm text-gray-600">Return on investment analysis for {program === 'all' ? 'all programs' : program}</p>
        </div>
      </div>

      {/* Key ROI Metrics */}
      <div className="grid grid-cols-2 gap-4">
        <motion.div
          className="bg-gradient-to-br from-green-50 to-white border border-green-200 rounded-xl p-6"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-green-600" />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-green-600">{roiMetrics.roiPercentage}%</div>
              <div className="text-sm text-gray-600">ROI</div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Investment:</span>
              <span className="font-medium">{formatCurrency(roiMetrics.totalInvestment)}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Return:</span>
              <span className="font-medium text-green-600">{formatCurrency(roiMetrics.totalReturn)}</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          className="bg-gradient-to-br from-blue-50 to-white border border-blue-200 rounded-xl p-6"
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Clock className="w-5 h-5 text-blue-600" />
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-blue-600">{roiMetrics.paybackPeriod}</div>
              <div className="text-sm text-gray-600">Months</div>
            </div>
          </div>
          <div className="space-y-2">
            <div className="text-sm text-gray-600">Payback Period</div>
            <div className="w-full bg-blue-200 rounded-full h-2">
              <div
                className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                style={{ width: '68%' }}
              />
            </div>
            <div className="text-xs text-gray-500">68% of target period</div>
          </div>
        </motion.div>
      </div>

      {/* Cost Breakdown */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <PieChart className="w-5 h-5 text-purple-600" />
            <h4 className="text-lg font-semibold text-gray-900">Cost Breakdown</h4>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {costBreakdown.map((cost, index) => (
              <div key={index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-medium text-gray-900">{cost.category}</span>
                    <span className="font-bold text-gray-900">{formatCurrency(cost.amount)}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-gray-600">{cost.description}</span>
                    <span className="text-sm font-medium text-purple-600">{cost.percentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 mt-3">
                    <div
                      className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${cost.percentage}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-gray-900">Total Investment</span>
              <span className="text-xl font-bold text-purple-600">{formatCurrency(roiMetrics.totalInvestment)}</span>
            </div>
            <div className="flex items-center justify-between mt-2">
              <span className="text-sm text-gray-600">Cost per participant</span>
              <span className="text-sm font-medium text-gray-900">{formatCurrency(roiMetrics.costPerParticipant)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Benefit Analysis */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <Target className="w-5 h-5 text-purple-600" />
            <h4 className="text-lg font-semibold text-gray-900">Benefit Analysis</h4>
          </div>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {benefitAnalysis.map((benefit, index) => (
              <motion.div
                key={index}
                className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:shadow-md transition-all duration-200"
                whileHover={{ scale: 1.01 }}
              >
                <div className="flex items-center gap-4">
                  <div className="flex items-center gap-2">
                    {getTrendIcon(benefit.trend)}
                    <div>
                      <div className="font-medium text-gray-900">{benefit.category}</div>
                      <div className="text-sm text-gray-600">{benefit.measurement}</div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-4">
                  <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getImpactColor(benefit.impact)}`}>
                    {benefit.impact} impact
                  </span>
                  <div className="text-right">
                    <div className="font-bold text-green-600">{formatCurrency(benefit.value)}</div>
                    <div className="text-xs text-gray-500">annual value</div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 pt-4 border-t border-gray-200">
            <div className="flex items-center justify-between">
              <span className="text-lg font-semibold text-gray-900">Total Annual Benefits</span>
              <span className="text-xl font-bold text-green-600">{formatCurrency(roiMetrics.totalReturn)}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Impact */}
      <div className="bg-gradient-to-br from-purple-50 to-white border border-purple-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-5 h-5 text-purple-600" />
          <h4 className="text-lg font-semibold text-gray-900">Performance Impact</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center gap-3">
                <TrendingUp className="w-5 h-5 text-green-600" />
                <div>
                  <div className="font-medium text-gray-900">Efficiency Gains</div>
                  <div className="text-sm text-gray-600">Overall productivity improvement</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-green-600">+{roiMetrics.efficiencyGains}%</div>
                <div className="text-xs text-gray-500">vs baseline</div>
              </div>
            </div>

            <div className="flex items-center justify-between p-4 bg-white rounded-lg border border-gray-200">
              <div className="flex items-center gap-3">
                <CheckCircle className="w-5 h-5 text-blue-600" />
                <div>
                  <div className="font-medium text-gray-900">Quality Improvements</div>
                  <div className="text-sm text-gray-600">Error reduction and accuracy</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-xl font-bold text-blue-600">+{roiMetrics.qualityImprovements}%</div>
                <div className="text-xs text-gray-500">quality score</div>
              </div>
            </div>
          </div>

          <div>
            <h5 className="font-medium text-gray-900 mb-3">ROI Summary</h5>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <div className="text-sm">
                  <span className="font-medium text-gray-900">Positive ROI achieved</span>
                  <div className="text-gray-600">Training investment is profitable</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                <Clock className="w-4 h-4 text-blue-600" />
                <div className="text-sm">
                  <span className="font-medium text-gray-900">Quick payback period</span>
                  <div className="text-gray-600">Under 9 months to break even</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                <Calculator className="w-4 h-4 text-purple-600" />
                <div className="text-sm">
                  <span className="font-medium text-gray-900">Strong value creation</span>
                  <div className="text-gray-600">{formatCurrency(roiMetrics.valueGenerated)} net value</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ROITrainingAnalytics;
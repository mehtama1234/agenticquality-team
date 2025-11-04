import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users,
  TrendingUp,
  Award,
  BarChart3,
  Clock,
  Target,
  BookOpen,
  Zap,
  Star,
  Calendar,
  Activity,
  DollarSign,
  ChevronRight,
  ChevronDown,
  Eye,
  Brain,
  CheckCircle,
  AlertTriangle
} from 'lucide-react';

// Import components we'll create
import SecurityTrainingEffectivenessDashboard from '../components/human-agents/SecurityTrainingEffectivenessDashboard';
import ROITrainingAnalytics from '../components/human-agents/ROITrainingAnalytics';
import SkillsDevelopmentTracker from '../components/human-agents/SkillsDevelopmentTracker';
import PerformanceComparisonDashboard from '../components/human-agents/PerformanceComparisonDashboard';
import SecurityAnalystLeaderboard from '../components/human-agents/SecurityAnalystLeaderboard';
import SecurityTemporalAnalytics from '../components/human-agents/SecurityTemporalAnalytics';
import WeeklyPerformanceBreakdown from '../components/human-agents/WeeklyPerformanceBreakdown';

interface HumanAgentMetrics {
  totalAgents: number;
  activeAgents: number;
  trainingPrograms: number;
  avgEffectiveness: number;
  totalROI: number;
  skillsImprovement: number;
  weeklyCompletion: number;
  securityTopPerformers: number;
}

const HumanAgentsAnalytics: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('7d');
  const [selectedProgram, setSelectedProgram] = useState('all');
  const [expandedSection, setExpandedSection] = useState<string | null>(null);

  // Mock comprehensive metrics
  const metrics: HumanAgentMetrics = {
    totalAgents: 147,
    activeAgents: 132,
    trainingPrograms: 12,
    avgEffectiveness: 87.3,
    totalROI: 2.4,
    skillsImprovement: 23.7,
    weeklyCompletion: 94.2,
    securityTopPerformers: 8
  };

  const timeRangeOptions = [
    { value: '7d', label: '7 Days' },
    { value: '30d', label: '30 Days' },
    { value: '90d', label: '90 Days' },
    { value: '6m', label: '6 Months' },
    { value: '1y', label: '1 Year' }
  ];

  const programOptions = [
    { value: 'all', label: 'All Programs' },
    { value: 'security-basic', label: 'Security Basic Training' },
    { value: 'security-advanced', label: 'Security Advanced' },
    { value: 'security-certification', label: 'Security Certification' },
    { value: 'quality-assessment', label: 'Quality Assessment' },
    { value: 'leadership-development', label: 'Leadership Development' }
  ];

  const toggleSection = (section: string) => {
    setExpandedSection(expandedSection === section ? null : section);
  };

  return (
    <div className="p-6 space-y-8 bg-gray-50 min-h-screen">
      {/* Page Header */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-lg bg-purple-100 flex items-center justify-center">
              <Users className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Human Agents Analytics</h1>
              <p className="text-gray-600">Comprehensive training effectiveness, performance analytics, and skill development tracking</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Time Range Selector */}
            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-gray-500" />
              <select
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {timeRangeOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>

            {/* Program Filter */}
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-gray-500" />
              <select
                value={selectedProgram}
                onChange={(e) => setSelectedProgram(e.target.value)}
                className="px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              >
                {programOptions.map(option => (
                  <option key={option.value} value={option.value}>{option.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 hover:shadow-lg transition-all duration-200"
          whileHover={{ y: -2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center">
              <Users className="w-5 h-5 text-blue-600" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+12%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{metrics.activeAgents}</div>
          <div className="text-sm text-gray-600">Active Agents</div>
          <div className="text-xs text-gray-500 mt-1">of {metrics.totalAgents} total</div>
        </motion.div>

        <motion.div
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 hover:shadow-lg transition-all duration-200"
          whileHover={{ y: -2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Target className="w-5 h-5 text-purple-600" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+5.2%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{metrics.avgEffectiveness}%</div>
          <div className="text-sm text-gray-600">Avg Effectiveness</div>
          <div className="text-xs text-gray-500 mt-1">across all programs</div>
        </motion.div>

        <motion.div
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 hover:shadow-lg transition-all duration-200"
          whileHover={{ y: -2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-green-600" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+18%</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{metrics.totalROI}x</div>
          <div className="text-sm text-gray-600">Training ROI</div>
          <div className="text-xs text-gray-500 mt-1">return on investment</div>
        </motion.div>

        <motion.div
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 hover:shadow-lg transition-all duration-200"
          whileHover={{ y: -2 }}
        >
          <div className="flex items-center justify-between mb-4">
            <div className="w-10 h-10 rounded-lg bg-orange-100 flex items-center justify-center">
              <Star className="w-5 h-5 text-orange-600" />
            </div>
            <div className="flex items-center gap-1 text-green-600">
              <TrendingUp className="w-4 h-4" />
              <span className="text-sm font-medium">+3</span>
            </div>
          </div>
          <div className="text-2xl font-bold text-gray-900">{metrics.emeraldTopPerformers}</div>
          <div className="text-sm text-gray-600">Top Performers</div>
          <div className="text-xs text-gray-500 mt-1">Emerald certified</div>
        </motion.div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="border-b border-gray-200 px-6 py-4">
          <div className="flex items-center gap-6">
            <button
              onClick={() => toggleSection('ruby-training')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                expandedSection === 'ruby-training'
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span className="font-medium">Ruby Training</span>
              {expandedSection === 'ruby-training' ?
                <ChevronDown className="w-4 h-4" /> :
                <ChevronRight className="w-4 h-4" />
              }
            </button>

            <button
              onClick={() => toggleSection('emerald-analytics')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                expandedSection === 'emerald-analytics'
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
              }`}
            >
              <Award className="w-4 h-4" />
              <span className="font-medium">Emerald Analytics</span>
              {expandedSection === 'emerald-analytics' ?
                <ChevronDown className="w-4 h-4" /> :
                <ChevronRight className="w-4 h-4" />
              }
            </button>

            <button
              onClick={() => toggleSection('performance-insights')}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                expandedSection === 'performance-insights'
                  ? 'bg-purple-100 text-purple-700'
                  : 'text-gray-600 hover:text-purple-600 hover:bg-purple-50'
              }`}
            >
              <BarChart3 className="w-4 h-4" />
              <span className="font-medium">Performance Insights</span>
              {expandedSection === 'performance-insights' ?
                <ChevronDown className="w-4 h-4" /> :
                <ChevronRight className="w-4 h-4" />
              }
            </button>
          </div>
        </div>

        {/* Content Sections */}
        <AnimatePresence>
          {expandedSection && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="overflow-hidden"
            >
              <div className="p-6">
                {expandedSection === 'ruby-training' && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Ruby Training Effectiveness & ROI</h3>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <RubyTrainingEffectivenessDashboard timeRange={selectedTimeRange} />
                      <ROITrainingAnalytics program={selectedProgram} />
                    </div>
                    <SkillsDevelopmentTracker timeRange={selectedTimeRange} />
                  </div>
                )}

                {expandedSection === 'emerald-analytics' && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Emerald Annotator Performance</h3>
                    <EmeraldAnnotatorLeaderboard />
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <EmeraldTemporalAnalytics timeRange={selectedTimeRange} />
                      <WeeklyPerformanceBreakdown />
                    </div>
                  </div>
                )}

                {expandedSection === 'performance-insights' && (
                  <div className="space-y-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Comprehensive Performance Analysis</h3>
                    <PerformanceComparisonDashboard
                      timeRange={selectedTimeRange}
                      program={selectedProgram}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Always Visible Summary Dashboard */}
      <div className="space-y-6">
        <div className="flex items-center gap-3">
          <Activity className="w-6 h-6 text-purple-600" />
          <h2 className="text-xl font-bold text-gray-900">Real-Time Activity Dashboard</h2>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Current Training Sessions */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Clock className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">Active Sessions</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900">Ruby Advanced Training</div>
                  <div className="text-sm text-gray-600">23 participants</div>
                </div>
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              </div>
              <div className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <div className="font-medium text-gray-900">Emerald Certification</div>
                  <div className="text-sm text-gray-600">8 participants</div>
                </div>
                <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>

          {/* Recent Achievements */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <Award className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">Recent Achievements</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-green-50 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <div>
                  <div className="font-medium text-gray-900">Sarah M. - Emerald Certified</div>
                  <div className="text-sm text-gray-600">2 hours ago</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                <Star className="w-4 h-4 text-blue-600" />
                <div>
                  <div className="font-medium text-gray-900">Team Alpha - 95% completion</div>
                  <div className="text-sm text-gray-600">4 hours ago</div>
                </div>
              </div>
            </div>
          </div>

          {/* Alert & Attention Items */}
          <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
            <div className="flex items-center gap-3 mb-4">
              <AlertTriangle className="w-5 h-5 text-purple-600" />
              <h3 className="font-semibold text-gray-900">Needs Attention</h3>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-yellow-50 rounded-lg">
                <Clock className="w-4 h-4 text-yellow-600" />
                <div>
                  <div className="font-medium text-gray-900">3 agents behind schedule</div>
                  <div className="text-sm text-gray-600">Ruby Basic Program</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-orange-50 rounded-lg">
                <Eye className="w-4 h-4 text-orange-600" />
                <div>
                  <div className="font-medium text-gray-900">Quality review needed</div>
                  <div className="text-sm text-gray-600">5 pending assessments</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HumanAgentsAnalytics;
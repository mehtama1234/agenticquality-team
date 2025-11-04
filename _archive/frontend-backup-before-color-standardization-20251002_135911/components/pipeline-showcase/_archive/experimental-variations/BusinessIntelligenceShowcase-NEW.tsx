import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BarChart2,
  Calendar,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  DollarSign,
  Download,
  Edit2,
  Eye,
  EyeOff,
  HelpCircle,
  Info,
  Lightbulb,
  MessageSquare,
  PieChart,
  Play,
  Plus,
  RotateCcw,
  Trash2,
  TrendingUp,
  Users,
} from 'lucide-react';

interface Insight {
  id: string;
  title: string;
  description: string;
  type: 'time_savings' | 'quality_improvement' | 'resource_optimization' | 'risk_reduction';
  impact: 'high' | 'medium' | 'low';
  confidence: 'very_sure' | 'pretty_sure' | 'please_check';
  dataPoints: string[];
  actionable: boolean;
  source: string;
}

interface Metric {
  id: string;
  name: string;
  description: string;
  currentValue: string;
  trend: 'up' | 'down' | 'stable';
  category: 'efficiency' | 'quality' | 'capacity' | 'satisfaction';
  howCalculated: string;
  confidence: 'very_sure' | 'pretty_sure' | 'please_check';
}

interface Recommendation {
  id: string;
  title: string;
  description: string;
  effort: 'easy' | 'medium' | 'hard';
  impact: 'high' | 'medium' | 'low';
  timeframe: 'immediate' | 'short_term' | 'long_term';
  whoInvolved: string[];
  firstStep: string;
  confidence: 'very_sure' | 'pretty_sure' | 'please_check';
}

const BusinessIntelligenceShowcaseNew: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'insights' | 'metrics' | 'recommendations'>(
    'insights'
  );
  const [expandedItem, setExpandedItem] = useState<string | null>('insight1');
  const [showGuidance, setShowGuidance] = useState(true);
  const [viewMode, setViewMode] = useState<'detailed' | 'summary'>('detailed');

  const [insights, setInsights] = useState<Insight[]>([
    {
      id: 'insight1',
      title: 'People Spend Too Much Time on Repetitive Tasks',
      description: 'We found patterns where the same work gets done over and over',
      type: 'time_savings',
      impact: 'high',
      confidence: 'very_sure',
      dataPoints: [
        'Same questions asked 15+ times per week',
        'Similar documents created from scratch repeatedly',
        '3 hours daily spent on routine checks',
      ],
      actionable: true,
      source: 'Workflow analysis patterns',
    },
    {
      id: 'insight2',
      title: 'Quality Issues Happen at Predictable Points',
      description: 'Most mistakes occur during specific steps in your process',
      type: 'quality_improvement',
      impact: 'high',
      confidence: 'pretty_sure',
      dataPoints: [
        'Step 3 has 40% more issues than other steps',
        'Friday afternoon work needs more review',
        'New team members struggle with sections 5-7',
      ],
      actionable: true,
      source: 'Quality checkpoint analysis',
    },
    {
      id: 'insight3',
      title: 'Your Team Could Handle 30% More Work',
      description: 'There are gaps where people are waiting for the next task',
      type: 'resource_optimization',
      impact: 'medium',
      confidence: 'please_check',
      dataPoints: [
        'Average 2.5 hours daily between tasks',
        'Uneven workload distribution across team',
        'Skills not fully utilized',
      ],
      actionable: true,
      source: 'Capacity analysis estimation',
    },
  ]);

  const [metrics, setMetrics] = useState<Metric[]>([
    {
      id: 'metric1',
      name: 'Work Speed',
      description: 'How fast tasks get completed',
      currentValue: '8.3 items/day per person',
      trend: 'up',
      category: 'efficiency',
      howCalculated: 'Count completed tasks divided by working days',
      confidence: 'very_sure',
    },
    {
      id: 'metric2',
      name: 'Happy Score',
      description: 'How satisfied people are with the work',
      currentValue: '4.2/5 stars',
      trend: 'stable',
      category: 'satisfaction',
      howCalculated: 'Weekly team satisfaction survey average',
      confidence: 'pretty_sure',
    },
    {
      id: 'metric3',
      name: 'Fix-It Rate',
      description: 'How often work needs to be redone',
      currentValue: '12% of tasks',
      trend: 'down',
      category: 'quality',
      howCalculated: 'Tasks requiring revision divided by total tasks',
      confidence: 'very_sure',
    },
    {
      id: 'metric4',
      name: 'Team Capacity',
      description: 'How much of potential work is being done',
      currentValue: '73% utilization',
      trend: 'up',
      category: 'capacity',
      howCalculated: 'Active work time divided by available work time',
      confidence: 'please_check',
    },
  ]);

  const [recommendations, setRecommendations] = useState<Recommendation[]>([
    {
      id: 'rec1',
      title: 'Create Template Library',
      description: 'Build a collection of standard templates for common work',
      effort: 'easy',
      impact: 'high',
      timeframe: 'immediate',
      whoInvolved: ['Content team', 'Process lead'],
      firstStep: 'Identify top 5 most repeated document types',
      confidence: 'very_sure',
    },
    {
      id: 'rec2',
      title: 'Add Extra Check at Step 3',
      description: 'Put a pause point where most mistakes happen',
      effort: 'easy',
      impact: 'medium',
      timeframe: 'short_term',
      whoInvolved: ['Quality reviewer', 'Team leads'],
      firstStep: 'Define what to check at step 3',
      confidence: 'pretty_sure',
    },
    {
      id: 'rec3',
      title: 'Balance Workloads Better',
      description: 'Redistribute tasks so everyone has steady work',
      effort: 'medium',
      impact: 'medium',
      timeframe: 'short_term',
      whoInvolved: ['All team members', 'Project manager'],
      firstStep: 'Map current workload by person and skill',
      confidence: 'please_check',
    },
  ]);

  const getImpactIcon = (impact: 'high' | 'medium' | 'low') => {
    switch (impact) {
      case 'high':
        return <TrendingUp className="h-4 w-4 text-purple-500" />;
      case 'medium':
        return <TrendingUp className="h-4 w-4 text-purple-500" />;
      case 'low':
        return <TrendingUp className="h-4 w-4 text-gray-500" />;
    }
  };

  const getImpactColor = (impact: 'high' | 'medium' | 'low') => {
    switch (impact) {
      case 'high':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'medium':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'low':
        return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getEffortColor = (effort: 'easy' | 'medium' | 'hard') => {
    switch (effort) {
      case 'easy':
        return 'text-purple-600 bg-purple-50';
      case 'medium':
        return 'text-purple-600 bg-purple-50';
      case 'hard':
        return 'text-purple-600 bg-purple-50';
    }
  };

  const getTimeframeColor = (timeframe: 'immediate' | 'short_term' | 'long_term') => {
    switch (timeframe) {
      case 'immediate':
        return 'text-purple-600 bg-purple-50';
      case 'short_term':
        return 'text-purple-600 bg-purple-50';
      case 'long_term':
        return 'text-purple-600 bg-purple-50';
    }
  };

  const getTrendIcon = (trend: 'up' | 'down' | 'stable') => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="h-4 w-4 text-purple-500" />;
      case 'down':
        return <TrendingUp className="h-4 w-4 text-purple-500 rotate-180" />;
      case 'stable':
        return <TrendingUp className="h-4 w-4 text-gray-500 rotate-90" />;
    }
  };

  const getConfidenceIcon = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
    switch (confidence) {
      case 'very_sure':
        return <CheckCircle className="h-3 w-3 text-purple-500" />;
      case 'pretty_sure':
        return <AlertCircle className="h-3 w-3 text-purple-500" />;
      case 'please_check':
        return <AlertCircle className="h-3 w-3 text-purple-500" />;
    }
  };

  const getConfidenceLabel = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
    switch (confidence) {
      case 'very_sure':
        return 'Very confident';
      case 'pretty_sure':
        return 'Pretty confident';
      case 'please_check':
        return 'Please verify';
    }
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      time_savings: <Clock className="h-4 w-4" />,
      quality_improvement: <CheckCircle className="h-4 w-4" />,
      resource_optimization: <Users className="h-4 w-4" />,
      risk_reduction: <AlertCircle className="h-4 w-4" />,
      efficiency: <TrendingUp className="h-4 w-4" />,
      quality: <CheckCircle className="h-4 w-4" />,
      capacity: <Users className="h-4 w-4" />,
      satisfaction: <CheckCircle className="h-4 w-4" />,
    };
    return icons[type] || <Info className="h-4 w-4" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-3 rounded-full">
              <BarChart2 className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">📊 We Found Smart Insights</h2>
              <p className="text-gray-600 mt-1">Patterns and opportunities hidden in your work</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <Download className="h-4 w-4" />
              Export Report
            </button>
            <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <RotateCcw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-3 gap-4 mt-6">
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Key Insights</p>
                <p className="text-2xl font-bold text-purple-700">{insights.length}</p>
              </div>
              <Lightbulb className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Metrics Tracked</p>
                <p className="text-2xl font-bold text-purple-700">{metrics.length}</p>
              </div>
              <BarChart2 className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Action Items</p>
                <p className="text-2xl font-bold text-purple-700">{recommendations.length}</p>
              </div>
              <TrendingUp className="h-8 w-8 text-purple-200" />
            </div>
          </div>
        </div>
      </div>

      {/* Guidance */}
      <AnimatePresence>
        {showGuidance && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-purple-50 rounded-xl p-6 border border-purple-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-purple-900 mb-1">What This Shows You</h3>
                  <p className="text-sm text-purple-700">
                    We analyzed your work patterns to find opportunities for improvement. These
                    insights show you where to focus your efforts for the biggest impact. All
                    suggestions are practical things you can actually do.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuidance(false)}
                className="text-purple-600 hover:text-purple-700"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex border-b border-gray-200">
          {[
            { id: 'insights', label: 'Key Insights', icon: Lightbulb },
            { id: 'metrics', label: 'Performance Metrics', icon: BarChart2 },
            { id: 'recommendations', label: 'Action Items', icon: TrendingUp },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-6 py-4 text-sm font-medium flex items-center justify-center gap-2 ${
                activeTab === tab.id
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'insights' && (
            <div className="space-y-4">
              {insights.map((insight) => (
                <div
                  key={insight.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                >
                  <div
                    className="flex items-start justify-between cursor-pointer"
                    onClick={() => setExpandedItem(expandedItem === insight.id ? null : insight.id)}
                  >
                    <div className="flex items-start gap-3 flex-1">
                      <div className="bg-purple-100 p-2 rounded-lg">
                        {getTypeIcon(insight.type)}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 flex items-center gap-2">
                          {insight.title}
                          <span
                            className={`text-xs px-2 py-1 rounded-full border ${getImpactColor(insight.impact)}`}
                          >
                            {insight.impact === 'high'
                              ? 'Big Impact'
                              : insight.impact === 'medium'
                                ? 'Good Impact'
                                : 'Small Impact'}
                          </span>
                        </h4>
                        <p className="text-sm text-gray-600 mt-1">{insight.description}</p>
                        <div className="flex items-center gap-4 mt-2">
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            {getConfidenceIcon(insight.confidence)}
                            {getConfidenceLabel(insight.confidence)}
                          </span>
                          <span className="text-xs text-gray-500">From {insight.source}</span>
                        </div>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 text-gray-400 transition-transform ${
                        expandedItem === insight.id ? 'transform rotate-180' : ''
                      }`}
                    />
                  </div>

                  <AnimatePresence>
                    {expandedItem === insight.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 space-y-3"
                      >
                        <div className="bg-gray-50 rounded-lg p-4">
                          <h5 className="text-sm font-medium text-gray-700 mb-2">What We Found:</h5>
                          <ul className="space-y-1">
                            {insight.dataPoints.map((point, idx) => (
                              <li
                                key={idx}
                                className="text-sm text-gray-600 flex items-start gap-2"
                              >
                                <span className="text-gray-400 mt-0.5">•</span>
                                {point}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'metrics' && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {metrics.map((metric) => (
                <div key={metric.id} className="border border-gray-200 rounded-lg p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-start gap-3">
                      <div className="bg-purple-100 p-2 rounded-lg">
                        {getTypeIcon(metric.category)}
                      </div>
                      <div>
                        <h4 className="font-medium text-gray-900">{metric.name}</h4>
                        <p className="text-sm text-gray-600">{metric.description}</p>
                      </div>
                    </div>
                    {getTrendIcon(metric.trend)}
                  </div>

                  <div className="bg-gray-50 rounded-lg p-3 mb-3">
                    <div className="text-2xl font-bold text-gray-900 mb-1">
                      {metric.currentValue}
                    </div>
                    <div className="text-sm text-gray-600">{metric.howCalculated}</div>
                  </div>

                  <div className="flex items-center justify-between text-xs">
                    <span className="flex items-center gap-1 text-gray-500">
                      {getConfidenceIcon(metric.confidence)}
                      {getConfidenceLabel(metric.confidence)}
                    </span>
                    <span
                      className={`px-2 py-1 rounded ${
                        metric.trend === 'up'
                          ? 'bg-purple-100 text-purple-700'
                          : metric.trend === 'down'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {metric.trend === 'up'
                        ? 'Improving'
                        : metric.trend === 'down'
                          ? 'Declining'
                          : 'Stable'}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'recommendations' && (
            <div className="space-y-4">
              {recommendations.map((rec) => (
                <div
                  key={rec.id}
                  className="border border-gray-200 rounded-lg p-4 hover:bg-gray-50"
                >
                  <div
                    className="flex items-start justify-between cursor-pointer"
                    onClick={() => setExpandedItem(expandedItem === rec.id ? null : rec.id)}
                  >
                    <div className="flex-1">
                      <h4 className="font-medium text-gray-900 flex items-center gap-2 mb-2">
                        {rec.title}
                        <span className={`text-xs px-2 py-1 rounded ${getImpactColor(rec.impact)}`}>
                          {rec.impact === 'high'
                            ? 'Big Impact'
                            : rec.impact === 'medium'
                              ? 'Good Impact'
                              : 'Small Impact'}
                        </span>
                      </h4>
                      <p className="text-sm text-gray-600 mb-3">{rec.description}</p>

                      <div className="flex items-center gap-4">
                        <span className={`text-xs px-2 py-1 rounded ${getEffortColor(rec.effort)}`}>
                          {rec.effort === 'easy'
                            ? 'Easy to Do'
                            : rec.effort === 'medium'
                              ? 'Medium Effort'
                              : 'Hard to Do'}
                        </span>
                        <span
                          className={`text-xs px-2 py-1 rounded ${getTimeframeColor(rec.timeframe)}`}
                        >
                          {rec.timeframe === 'immediate'
                            ? 'Do Now'
                            : rec.timeframe === 'short_term'
                              ? 'Next Month'
                              : 'Later This Year'}
                        </span>
                        <span className="text-xs text-gray-500 flex items-center gap-1">
                          {getConfidenceIcon(rec.confidence)}
                          {getConfidenceLabel(rec.confidence)}
                        </span>
                      </div>
                    </div>
                    <ChevronDown
                      className={`h-5 w-5 text-gray-400 transition-transform ${
                        expandedItem === rec.id ? 'transform rotate-180' : ''
                      }`}
                    />
                  </div>

                  <AnimatePresence>
                    {expandedItem === rec.id && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 space-y-3"
                      >
                        <div className="bg-purple-50 rounded-lg p-3">
                          <h5 className="text-sm font-medium text-purple-700 mb-1">First Step:</h5>
                          <p className="text-sm text-purple-600">{rec.firstStep}</p>
                        </div>

                        <div className="bg-purple-50 rounded-lg p-3">
                          <h5 className="text-sm font-medium text-purple-700 mb-1">
                            Who's Involved:
                          </h5>
                          <div className="flex flex-wrap gap-1">
                            {rec.whoInvolved.map((person, idx) => (
                              <span
                                key={idx}
                                className="text-xs bg-white px-2 py-1 rounded text-purple-600"
                              >
                                {person}
                              </span>
                            ))}
                          </div>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-8 border border-purple-100">
        <div className="flex items-start gap-4">
          <div className="bg-white p-3 rounded-full shadow-sm">
            <TrendingUp className="h-6 w-6 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">Ready to Take Action?</h3>
            <p className="text-sm text-gray-600 mb-4">
              These insights give you a clear picture of where to focus your improvement efforts.
              Start with the high-impact, easy-to-do recommendations for quick wins, then work your
              way through the bigger opportunities.
            </p>
            <div className="flex items-center gap-3">
              <button className="btn-primary flex items-center gap-2">
                <Play className="h-4 w-4" />
                Start with Quick Wins
              </button>
              <button className="btn-secondary flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Discuss with Team
              </button>
              <button className="btn-ghost flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export Action Plan
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default BusinessIntelligenceShowcaseNew;

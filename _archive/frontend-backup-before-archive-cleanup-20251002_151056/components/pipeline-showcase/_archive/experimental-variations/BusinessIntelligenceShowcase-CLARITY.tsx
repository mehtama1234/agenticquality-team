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

// Import clarity components
import {
  ClarityAccordion,
  ClarityAlert,
  ClarityBadge,
  ClarityButton,
  ClarityCard,
  ClarityLoadingState,
  ClarityMetric,
  ClarityProgress,
  ClarityProgressiveDisclosure,
  ClaritySection,
  ClarityTooltip,
} from '../../ui/clarity';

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

const getImpactVariant = (
  impact: 'high' | 'medium' | 'low'
): 'success' | 'warning' | 'secondary' => {
  switch (impact) {
    case 'high':
      return 'success';
    case 'medium':
      return 'warning';
    case 'low':
      return 'secondary';
  }
};

const getImpactLabel = (impact: 'high' | 'medium' | 'low') => {
  switch (impact) {
    case 'high':
      return 'Big Impact';
    case 'medium':
      return 'Good Impact';
    case 'low':
      return 'Small Impact';
  }
};

const getEffortVariant = (effort: 'easy' | 'medium' | 'hard'): 'success' | 'warning' | 'error' => {
  switch (effort) {
    case 'easy':
      return 'success';
    case 'medium':
      return 'warning';
    case 'hard':
      return 'error';
  }
};

const getEffortLabel = (effort: 'easy' | 'medium' | 'hard') => {
  switch (effort) {
    case 'easy':
      return 'Easy to Do';
    case 'medium':
      return 'Medium Effort';
    case 'hard':
      return 'Hard to Do';
  }
};

const getTimeframeVariant = (
  timeframe: 'immediate' | 'short_term' | 'long_term'
): 'primary' | 'info' | 'warning' => {
  switch (timeframe) {
    case 'immediate':
      return 'primary';
    case 'short_term':
      return 'info';
    case 'long_term':
      return 'warning';
  }
};

const getTimeframeLabel = (timeframe: 'immediate' | 'short_term' | 'long_term') => {
  switch (timeframe) {
    case 'immediate':
      return 'Do Now';
    case 'short_term':
      return 'Next Month';
    case 'long_term':
      return 'Later This Year';
  }
};

const getTrendVariant = (trend: 'up' | 'down' | 'stable'): 'success' | 'error' | 'secondary' => {
  switch (trend) {
    case 'up':
      return 'success';
    case 'down':
      return 'error';
    case 'stable':
      return 'secondary';
  }
};

const getTrendLabel = (trend: 'up' | 'down' | 'stable') => {
  switch (trend) {
    case 'up':
      return 'Improving';
    case 'down':
      return 'Declining';
    case 'stable':
      return 'Stable';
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

const getConfidenceVariant = (
  confidence: 'very_sure' | 'pretty_sure' | 'please_check'
): 'success' | 'warning' | 'error' => {
  switch (confidence) {
    case 'very_sure':
      return 'success';
    case 'pretty_sure':
      return 'warning';
    case 'please_check':
      return 'error';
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

const BusinessIntelligenceShowcaseCLARITY: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'insights' | 'metrics' | 'recommendations'>(
    'insights'
  );
  const [viewMode, setViewMode] = useState<'detailed' | 'summary'>('detailed');

  const [insights] = useState<Insight[]>([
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

  const [metrics] = useState<Metric[]>([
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

  const [recommendations] = useState<Recommendation[]>([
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

  // Convert insights to accordion items
  const insightAccordionItems = insights.map((insight) => ({
    id: insight.id,
    title: insight.title,
    icon: getTypeIcon(insight.type),
    status:
      insight.confidence === 'very_sure'
        ? 'complete'
        : insight.confidence === 'please_check'
          ? 'incomplete'
          : ('pending' as const),
    badge: (
      <div className="flex gap-2">
        <ClarityBadge variant={getImpactVariant(insight.impact)} size="sm">
          {getImpactLabel(insight.impact)}
        </ClarityBadge>
        <ClarityBadge variant={getConfidenceVariant(insight.confidence)} size="sm">
          {getConfidenceLabel(insight.confidence)}
        </ClarityBadge>
      </div>
    ),
    content: (
      <div className="space-y-4">
        <p className="text-gray-700">{insight.description}</p>

        <div className="bg-gray-50 rounded-lg p-4">
          <h5 className="text-sm font-medium text-gray-700 mb-2">What We Found:</h5>
          <ul className="space-y-1">
            {insight.dataPoints.map((point, idx) => (
              <li key={idx} className="text-sm text-gray-600 flex items-start gap-2">
                <span className="text-gray-400 mt-0.5">•</span>
                {point}
              </li>
            ))}
          </ul>
        </div>

        <div className="text-sm text-gray-600 flex items-center gap-2">
          <Info className="h-3 w-3" />
          From {insight.source}
        </div>
      </div>
    ),
  }));

  // Convert recommendations to accordion items
  const recommendationAccordionItems = recommendations.map((rec) => ({
    id: rec.id,
    title: rec.title,
    icon: <Lightbulb className="w-4 h-4" />,
    status:
      rec.effort === 'easy'
        ? 'complete'
        : rec.effort === 'hard'
          ? 'incomplete'
          : ('pending' as const),
    badge: (
      <div className="flex gap-2">
        <ClarityBadge variant={getImpactVariant(rec.impact)} size="sm">
          {getImpactLabel(rec.impact)}
        </ClarityBadge>
        <ClarityBadge variant={getEffortVariant(rec.effort)} size="sm">
          {getEffortLabel(rec.effort)}
        </ClarityBadge>
        <ClarityBadge variant={getTimeframeVariant(rec.timeframe)} size="sm">
          {getTimeframeLabel(rec.timeframe)}
        </ClarityBadge>
      </div>
    ),
    content: (
      <div className="space-y-4">
        <p className="text-gray-700">{rec.description}</p>

        <ClarityAlert type="info" title="First Step" message={rec.firstStep} showIcon={false} />

        <div className="bg-purple-50 rounded-lg p-3">
          <h5 className="text-sm font-medium text-purple-700 mb-1">Who's Involved:</h5>
          <div className="flex flex-wrap gap-2">
            {rec.whoInvolved.map((person, idx) => (
              <ClarityBadge key={idx} variant="secondary" size="sm">
                {person}
              </ClarityBadge>
            ))}
          </div>
        </div>

        <ClarityBadge variant={getConfidenceVariant(rec.confidence)} size="sm">
          {getConfidenceLabel(rec.confidence)}
        </ClarityBadge>
      </div>
    ),
  }));

  return (
    <div className="space-y-6">
      {/* Hero Section with ClarityCard */}
      <ClarityCard
        title="We Found Smart Insights"
        description="Patterns and opportunities hidden in your work"
        icon={<BarChart2 className="w-6 h-6 text-purple-600" />}
        status="complete"
        badge={`${insights.length + metrics.length + recommendations.length} Findings`}
        helpText="We analyzed your work patterns to find opportunities for improvement. These insights show you where to focus your efforts for the biggest impact."
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-purple-600" />
            <span>Business intelligence analysis complete</span>
          </div>

          {/* Progressive Disclosure for Understanding */}
          <ClarityProgressiveDisclosure
            title="Understanding Your Business Insights"
            description="Learn how this analysis helps you improve"
            levels={[
              {
                id: 'basic',
                label: 'Simple Explanation',
                icon: <Info className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>
                      <strong>Insights</strong> show problems and opportunities we found.
                    </p>
                    <p>
                      <strong>Metrics</strong> track how things are going over time.
                    </p>
                    <p>
                      <strong>Recommendations</strong> suggest practical things you can do.
                    </p>
                  </div>
                ),
              },
              {
                id: 'detailed',
                label: 'Analysis Details',
                icon: <BarChart2 className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>Our analysis looks for:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <strong>Time savings:</strong> Where people waste time
                      </li>
                      <li>
                        <strong>Quality improvements:</strong> Where mistakes happen
                      </li>
                      <li>
                        <strong>Resource optimization:</strong> How to use your team better
                      </li>
                      <li>
                        <strong>Risk reduction:</strong> Problems before they happen
                      </li>
                    </ul>
                    <p className="mt-3">Each finding includes:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Impact level (how much it matters)</li>
                      <li>Effort required (how hard to fix)</li>
                      <li>Confidence score (how sure we are)</li>
                    </ul>
                  </div>
                ),
                requiredLevel: 'intermediate',
              },
            ]}
            defaultLevel={0}
            showLevelIndicator
            compact
          />
        </div>
      </ClarityCard>

      {/* Quick Stats with ClarityMetrics */}
      <div className="grid grid-cols-3 gap-4">
        <ClarityMetric
          label="Key Insights"
          value={insights.length}
          icon={<Lightbulb className="w-5 h-5 text-purple-600" />}
          helpText="Patterns we discovered"
          emphasis
        />
        <ClarityMetric
          label="Metrics Tracked"
          value={metrics.length}
          icon={<BarChart2 className="w-5 h-5 text-purple-600" />}
          helpText="Performance measurements"
        />
        <ClarityMetric
          label="Action Items"
          value={recommendations.length}
          icon={<TrendingUp className="w-5 h-5 text-purple-600" />}
          helpText="Things you can do"
          emphasis
        />
      </div>

      {/* Tabs Section */}
      <ClaritySection title="" description="">
        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 -mx-6 px-6 -mt-6 mb-6">
          {[
            { id: 'insights', label: 'Key Insights', icon: Lightbulb, count: insights.length },
            { id: 'metrics', label: 'Performance Metrics', icon: BarChart2, count: metrics.length },
            {
              id: 'recommendations',
              label: 'Action Items',
              icon: TrendingUp,
              count: recommendations.length,
            },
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
              <ClarityBadge variant="secondary" size="sm">
                {tab.count}
              </ClarityBadge>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'insights' && (
          <div className="space-y-4">
            <ClarityAlert
              type="info"
              title="What are insights?"
              message="These are the key patterns we found in your work. Focus on high-impact items first."
              showIcon
            />

            <ClarityAccordion items={insightAccordionItems} allowMultiple showStatusIndicators />
          </div>
        )}

        {activeTab === 'metrics' && (
          <div className="space-y-4">
            <ClarityAlert
              type="info"
              title="Understanding metrics"
              message="These numbers help you track progress over time. Green arrows mean improving, red mean declining."
              showIcon
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {metrics.map((metric) => (
                <ClarityCard
                  key={metric.id}
                  title={metric.name}
                  description={metric.description}
                  icon={getTypeIcon(metric.category)}
                  badge={
                    <ClarityBadge variant={getTrendVariant(metric.trend)} size="sm">
                      {getTrendLabel(metric.trend)}
                    </ClarityBadge>
                  }
                >
                  <div className="space-y-3">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="text-2xl font-bold text-gray-900 mb-1">
                        {metric.currentValue}
                      </div>
                      <div className="text-sm text-gray-600">{metric.howCalculated}</div>
                    </div>

                    <ClarityBadge variant={getConfidenceVariant(metric.confidence)} size="sm">
                      {getConfidenceLabel(metric.confidence)}
                    </ClarityBadge>
                  </div>
                </ClarityCard>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'recommendations' && (
          <div className="space-y-4">
            <ClarityAlert
              type="info"
              title="Action items"
              message="Practical things you can do to improve. Green badges are easy wins, yellow need more effort."
              showIcon
            />

            <ClarityAccordion
              items={recommendationAccordionItems}
              allowMultiple
              showStatusIndicators
            />
          </div>
        )}
      </ClaritySection>

      {/* Next Steps with ClarityCard */}
      <ClarityCard
        title="Ready to Take Action?"
        description="Start with quick wins for immediate impact"
        icon={<TrendingUp className="w-6 h-6 text-purple-600" />}
        status="pending"
        highlight
      >
        <p className="text-sm text-gray-700 mb-4">
          These insights give you a clear picture of where to focus your improvement efforts. Start
          with the high-impact, easy-to-do recommendations for quick wins, then work your way
          through the bigger opportunities.
        </p>
        <div className="flex items-center gap-3">
          <ClarityButton variant="primary" icon={<Play className="w-4 h-4" />}>
            Start with Quick Wins
          </ClarityButton>
          <ClarityButton variant="secondary" icon={<MessageSquare className="w-4 h-4" />}>
            Discuss with Team
          </ClarityButton>
          <ClarityButton variant="ghost" icon={<Download className="w-4 h-4" />}>
            Export Action Plan
          </ClarityButton>
        </div>
      </ClarityCard>
    </div>
  );
};

export default BusinessIntelligenceShowcaseCLARITY;

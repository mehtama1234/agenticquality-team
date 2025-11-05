import React, { useState } from 'react';

import { Button } from '../../ui/buttons/Button';
import {
  BarChart2,
  ChevronRight,
  Clock,
  DollarSign,
  Info,
  Target,
  TrendingUp,
  Users,
} from 'lucide-react';

interface Metric {
  name: string;
  value: string;
  trend: 'up' | 'down' | 'stable';
  impact: string;
}

interface Opportunity {
  id: string;
  title: string;
  category: 'efficiency' | 'quality' | 'cost' | 'capacity';
  potential: string;
  effort: 'low' | 'medium' | 'high';
  timeline: string;
}

const BusinessIntelligenceShowcaseMinimal: React.FC = () => {
  const [expandedOpportunity, setExpandedOpportunity] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'metrics' | 'opportunities'>('metrics');

  const metrics: Metric[] = [
    {
      name: 'Time Savings',
      value: '73%',
      trend: 'up',
      impact: 'Reduced processing time from 45 to 12 minutes',
    },
    {
      name: 'Cost Reduction',
      value: '$2.4M',
      trend: 'up',
      impact: 'Annual savings from automation',
    },
    {
      name: 'Quality Score',
      value: '96%',
      trend: 'stable',
      impact: 'Consistent high accuracy maintained',
    },
    { name: 'Throughput', value: '3.2x', trend: 'up', impact: 'Cases processed per day' },
  ];

  const opportunities: Opportunity[] = [
    {
      id: '1',
      title: 'Automate repetitive validations',
      category: 'efficiency',
      potential: '15% additional time savings',
      effort: 'low',
      timeline: '2 weeks',
    },
    {
      id: '2',
      title: 'Implement predictive quality checks',
      category: 'quality',
      potential: 'Reduce errors by 40%',
      effort: 'medium',
      timeline: '1 month',
    },
    {
      id: '3',
      title: 'Optimize team allocation',
      category: 'capacity',
      potential: '20% capacity increase',
      effort: 'low',
      timeline: '1 week',
    },
  ];

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'efficiency':
        return <Clock className="w-4 h-4" />;
      case 'quality':
        return <Target className="w-4 h-4" />;
      case 'cost':
        return <DollarSign className="w-4 h-4" />;
      case 'capacity':
        return <Users className="w-4 h-4" />;
      default:
        return <BarChart2 className="w-4 h-4" />;
    }
  };

  const getEffortColor = (effort: string) => {
    switch (effort) {
      case 'low':
        return 'text-purple-600 bg-purple-50';
      case 'medium':
        return 'text-gray-600 bg-gray-50';
      case 'high':
        return 'text-gray-700 bg-gray-100';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return '↑';
      case 'down':
        return '↓';
      case 'stable':
        return '→';
      default:
        return '→';
    }
  };

  return (
    <div className="p-6">
      {/* ROI Summary */}
      <div className="mb-6 bg-purple-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Return on Investment</h3>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2">
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Annual Savings:</span>
                <span className="font-medium text-purple-600">$2.4M</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Efficiency Gain:</span>
                <span className="font-medium text-purple-600">73%</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">Payback Period:</span>
                <span className="font-medium text-gray-900">6 months</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">5-Year NPV:</span>
                <span className="font-medium text-gray-900">$9.8M</span>
              </div>
            </div>
          </div>
          <TrendingUp className="w-8 h-8 text-purple-600" />
        </div>
      </div>

      {/* View Toggle */}
      <div className="mb-6 border-b border-gray-200">
        <div className="flex gap-6">
          <Button
            onClick={() => setActiveView('metrics')}
            variant="ghost"
            size="sm"
            className={`pb-3 px-1 transition-colors h-auto ${
              activeView === 'metrics'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Key Metrics
          </Button>
          <Button
            onClick={() => setActiveView('opportunities')}
            variant="ghost"
            size="sm"
            className={`pb-3 px-1 transition-colors h-auto ${
              activeView === 'opportunities'
                ? 'text-purple-600 border-b-2 border-purple-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            Improvement Opportunities
          </Button>
        </div>
      </div>

      {/* Metrics View */}
      {activeView === 'metrics' && (
        <div className="grid grid-cols-2 gap-4">
          {metrics.map((metric) => (
            <div key={metric.name} className="border border-gray-200 rounded p-4">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h4 className="text-sm font-medium text-gray-700">{metric.name}</h4>
                  <div className="flex items-baseline gap-2 mt-1">
                    <span className="text-2xl font-semibold text-gray-900">{metric.value}</span>
                    <span
                      className={`text-lg ${
                        metric.trend === 'up'
                          ? 'text-purple-600'
                          : metric.trend === 'down'
                            ? 'text-gray-600'
                            : 'text-gray-500'
                      }`}
                    >
                      {getTrendIcon(metric.trend)}
                    </span>
                  </div>
                </div>
                <BarChart2 className="w-5 h-5 text-gray-400" />
              </div>
              <p className="text-sm text-gray-600">{metric.impact}</p>
            </div>
          ))}
        </div>
      )}

      {/* Opportunities View */}
      {activeView === 'opportunities' && (
        <div className="space-y-3">
          {opportunities.map((opportunity) => {
            const isExpanded = expandedOpportunity === opportunity.id;

            return (
              <div key={opportunity.id} className="border border-gray-200 rounded">
                <Button
                  onClick={() => setExpandedOpportunity(isExpanded ? null : opportunity.id)}
                  variant="ghost"
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors justify-start h-auto"
                >
                  <div className="flex items-center gap-3">
                    <div className="text-gray-600">{getCategoryIcon(opportunity.category)}</div>
                    <span className="font-medium text-gray-900">{opportunity.title}</span>
                    <span
                      className={`px-2 py-0.5 text-xs rounded ${getEffortColor(opportunity.effort)}`}
                    >
                      {opportunity.effort} effort
                    </span>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 text-gray-400 transition-transform ${
                      isExpanded ? 'rotate-90' : ''
                    }`}
                  />
                </Button>

                {isExpanded && (
                  <div className="border-t border-gray-200 px-4 py-3">
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Potential Impact:</span>
                        <div className="font-medium text-gray-900 mt-0.5">
                          {opportunity.potential}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Timeline:</span>
                        <div className="font-medium text-gray-900 mt-0.5">
                          {opportunity.timeline}
                        </div>
                      </div>
                      <div>
                        <span className="text-gray-600">Category:</span>
                        <div className="font-medium text-gray-900 mt-0.5 capitalize">
                          {opportunity.category}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Insights Summary */}
      <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded flex items-start gap-3">
        <Info className="w-5 h-5 text-gray-600 mt-0.5" />
        <div className="flex-1">
          <h4 className="text-sm font-medium text-gray-900 mb-1">Key Insights</h4>
          <ul className="text-sm text-gray-700 space-y-1">
            <li>• Processing efficiency improved by 73% through AI automation</li>
            <li>• Quality maintained at 96% while scaling 3.2x throughput</li>
            <li>• Additional 35% efficiency gains possible with recommended optimizations</li>
            <li>• Team capacity can be increased 20% through better allocation</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default BusinessIntelligenceShowcaseMinimal;

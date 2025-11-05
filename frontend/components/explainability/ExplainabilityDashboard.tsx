import React, { useState } from 'react';

import {
  AlertTriangle,
  BarChart3,
  Calendar,
  CheckCircle,
  Download,
  Eye,
  Filter,
  GitBranch,
  RefreshCw,
  Search,
  TrendingUp,
} from 'lucide-react';

import { Button } from '../ui/buttons/Button';

import AssumptionValidationPanel, { AssumptionValidation } from './AssumptionValidationPanel';
import ConfidenceBreakdownPanel, { ConfidenceAnalysis } from './ConfidenceBreakdownPanel';
import DecisionTraceVisualization, { DecisionTrace } from './DecisionTraceVisualization';

export interface ExplainabilityMetrics {
  totalDecisions: number;
  averageConfidence: number;
  assumptionsValidated: number;
  decisionsExplained: number;
  humanFeedbackCount: number;
  improvementTrend: number; // percentage change
}

export interface ExplainabilityData {
  metrics: ExplainabilityMetrics;
  recentDecisions: DecisionTrace[];
  confidenceAnalysis: ConfidenceAnalysis;
  assumptionValidation: AssumptionValidation;
  trends: {
    confidenceTrend: { date: string; confidence: number }[];
    assumptionAccuracy: { date: string; accuracy: number }[];
    humanFeedbackVolume: { date: string; volume: number }[];
  };
}

interface ExplainabilityDashboardProps {
  data: ExplainabilityData;
  projectId?: string;
  timeRange?: string;
  onDecisionSelect?: (decisionId: string) => void;
  onValidateAssumption?: (assumptionId: string, isValid: boolean, comment?: string) => void;
  onRequestReview?: (assumptionId: string) => void;
  onExportData?: () => void;
  className?: string;
}

export const ExplainabilityDashboard: React.FC<ExplainabilityDashboardProps> = ({
  data,
  projectId,
  timeRange = '7d',
  onDecisionSelect,
  onValidateAssumption,
  onRequestReview,
  onExportData,
  className = '',
}) => {
  const [activeTab, setActiveTab] = useState<
    'overview' | 'decisions' | 'confidence' | 'assumptions'
  >('overview');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterBy, setFilterBy] = useState('all');
  const [selectedDecision, setSelectedDecision] = useState<DecisionTrace | null>(null);

  const handleDecisionClick = (decision: DecisionTrace) => {
    setSelectedDecision(decision);
    onDecisionSelect?.(decision.id);
  };

  const getMetricTrendIcon = (trend: number) => {
    if (trend > 0) return <TrendingUp className="h-4 w-4 text-purple-600" />;
    if (trend < 0) return <TrendingUp className="h-4 w-4 text-purple-600 rotate-180" />;
    return <div className="h-4 w-4" />;
  };

  const getMetricTrendColor = (trend: number) => {
    if (trend > 0) return 'text-purple-600';
    if (trend < 0) return 'text-purple-600';
    return 'text-gray-500';
  };

  // Filter recent decisions based on search and filter
  const filteredDecisions = data.recentDecisions.filter((decision) => {
    const matchesSearch =
      searchQuery === '' ||
      decision.processName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      decision.finalOutcome.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesFilter =
      filterBy === 'all' ||
      (filterBy === 'high-confidence' && decision.overallConfidence >= 0.8) ||
      (filterBy === 'low-confidence' && decision.overallConfidence < 0.6) ||
      (filterBy === 'recent' &&
        new Date(decision.startTime) > new Date(Date.now() - 24 * 60 * 60 * 1000));

    return matchesSearch && matchesFilter;
  });

  const tabs = [
    { id: 'overview', label: 'Overview', icon: BarChart3 },
    { id: 'decisions', label: 'Decision Traces', icon: GitBranch },
    { id: 'confidence', label: 'Confidence Analysis', icon: CheckCircle },
    { id: 'assumptions', label: 'Assumption Validation', icon: AlertTriangle },
  ];

  return (
    <div
      className={`explainability-dashboard bg-white border border-gray-200 rounded-lg ${className}`}
    >
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <Eye className="h-6 w-6 text-purple-600" />
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Explainability Dashboard</h2>
              <p className="text-sm text-gray-500">
                {projectId ? `Project ${projectId} • ` : ''}
                {timeRange} view
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              onClick={onExportData}
              variant="outline"
              size="sm"
              leftIcon={<Download className="h-4 w-4" />}
            >
              Export
            </Button>
            <Button
              variant="outline"
              size="sm"
              leftIcon={<RefreshCw className="h-4 w-4" />}
            >
              Refresh
            </Button>
          </div>
        </div>

        {/* Quick metrics */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-purple-600">
                  {data.metrics.totalDecisions}
                </div>
                <div className="text-xs text-purple-700">Total Decisions</div>
              </div>
              {getMetricTrendIcon(data.metrics.improvementTrend)}
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-purple-600">
                  {Math.round(data.metrics.averageConfidence * 100)}%
                </div>
                <div className="text-xs text-purple-700">Avg Confidence</div>
              </div>
              <CheckCircle className="h-4 w-4 text-purple-600" />
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-purple-600">
                  {data.metrics.assumptionsValidated}
                </div>
                <div className="text-xs text-purple-700">Assumptions Validated</div>
              </div>
              <AlertTriangle className="h-4 w-4 text-purple-600" />
            </div>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-purple-400">
                  {data.metrics.decisionsExplained}
                </div>
                <div className="text-xs text-purple-400">Decisions Explained</div>
              </div>
              <GitBranch className="h-4 w-4 text-purple-400" />
            </div>
          </div>

          <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-lg font-semibold text-gray-600">
                  {data.metrics.humanFeedbackCount}
                </div>
                <div className="text-xs text-gray-700">Human Feedback</div>
              </div>
              <TrendingUp className="h-4 w-4 text-gray-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Navigation tabs */}
      <div className="border-b border-gray-200">
        <nav className="flex space-x-8 px-4">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                variant="ghost"
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors justify-start h-auto ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.label}</span>
              </Button>
            );
          })}
        </nav>
      </div>

      {/* Content */}
      <div className="p-4">
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Trend charts */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">Confidence Trend</h3>
                <div className="h-32 flex items-end space-x-1">
                  {data.trends.confidenceTrend.slice(-7).map((point, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-purple-200 rounded-t"
                      style={{ height: `${point.confidence * 100}%` }}
                      title={`${new Date(point.date).toLocaleDateString()}: ${Math.round(point.confidence * 100)}%`}
                    />
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">Assumption Accuracy</h3>
                <div className="h-32 flex items-end space-x-1">
                  {data.trends.assumptionAccuracy.slice(-7).map((point, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-purple-200 rounded-t"
                      style={{ height: `${point.accuracy * 100}%` }}
                      title={`${new Date(point.date).toLocaleDateString()}: ${Math.round(point.accuracy * 100)}%`}
                    />
                  ))}
                </div>
              </div>

              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <h3 className="font-medium text-gray-900 mb-3">Human Feedback Volume</h3>
                <div className="h-32 flex items-end space-x-1">
                  {data.trends.humanFeedbackVolume.slice(-7).map((point, idx) => (
                    <div
                      key={idx}
                      className="flex-1 bg-purple-200 rounded-t"
                      style={{
                        height: `${(point.volume / Math.max(...data.trends.humanFeedbackVolume.map((p) => p.volume))) * 100}%`,
                      }}
                      title={`${new Date(point.date).toLocaleDateString()}: ${point.volume} feedback items`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* Recent activity summary */}
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
              <h3 className="font-medium text-gray-900 mb-3">Recent Activity</h3>
              <div className="space-y-2">
                {data.recentDecisions.slice(0, 5).map((decision) => (
                  <div
                    key={decision.id}
                    className="flex items-center justify-between p-2 bg-white rounded cursor-pointer hover:bg-gray-50 transition-colors"
                    onClick={() => handleDecisionClick(decision)}
                  >
                    <div className="flex items-center space-x-3">
                      <GitBranch className="h-4 w-4 text-gray-400" />
                      <span className="text-sm font-medium text-gray-900">
                        {decision.processName}
                      </span>
                      <span className="text-xs text-gray-500">
                        {new Date(decision.startTime).toLocaleTimeString()}
                      </span>
                    </div>
                    <div
                      className={`text-xs font-medium ${
                        decision.overallConfidence >= 0.8
                          ? 'text-purple-600'
                          : decision.overallConfidence >= 0.6
                            ? 'text-purple-400'
                            : 'text-purple-600'
                      }`}
                    >
                      {Math.round(decision.overallConfidence * 100)}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'decisions' && (
          <div className="space-y-4">
            {/* Search and filter */}
            <div className="flex flex-wrap gap-4 items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search decisions..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm"
                  />
                </div>
                <select
                  value={filterBy}
                  onChange={(e) => setFilterBy(e.target.value)}
                  className="border border-gray-300 rounded-md px-3 py-2 text-sm"
                >
                  <option value="all">All Decisions</option>
                  <option value="high-confidence">High Confidence (≥80%)</option>
                  <option value="low-confidence">Low Confidence (&lt;60%)</option>
                  <option value="recent">Recent (24h)</option>
                </select>
              </div>
              <div className="text-sm text-gray-500">
                Showing {filteredDecisions.length} of {data.recentDecisions.length} decisions
              </div>
            </div>

            {/* Decision traces */}
            <div className="space-y-4">
              {filteredDecisions.map((decision) => (
                <div
                  key={decision.id}
                  onClick={() => handleDecisionClick(decision)}
                  className="cursor-pointer"
                >
                  <DecisionTraceVisualization
                    trace={decision}
                    className="hover:shadow-md transition-shadow"
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'confidence' && (
          <ConfidenceBreakdownPanel analysis={data.confidenceAnalysis} />
        )}

        {activeTab === 'assumptions' && (
          <AssumptionValidationPanel
            validation={data.assumptionValidation}
            onValidateAssumption={onValidateAssumption}
            onRequestReview={onRequestReview}
          />
        )}
      </div>

      {/* Decision detail modal */}
      {selectedDecision && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg max-w-4xl w-full mx-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-4 border-b border-gray-200">
              <h3 className="text-lg font-medium text-gray-900">Decision Details</h3>
              <Button
                onClick={() => setSelectedDecision(null)}
                variant="ghost"
                size="icon"
                className="text-gray-400 hover:text-gray-600 text-xl h-8 w-8"
              >
                ×
              </Button>
            </div>
            <div className="p-4">
              <DecisionTraceVisualization trace={selectedDecision} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ExplainabilityDashboard;

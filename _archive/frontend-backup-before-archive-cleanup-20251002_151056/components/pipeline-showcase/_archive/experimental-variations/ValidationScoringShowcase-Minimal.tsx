import React, { useState } from 'react';

import { AlertCircle, Check, ChevronRight, Clock, Shield, Target, Users, X } from 'lucide-react';

interface Props {
  personaMode?: 'quality' | 'technical' | 'all';
}

interface ValidationMetric {
  name: string;
  score: number;
  status: 'pass' | 'review' | 'fail';
  threshold: number;
  impact: 'critical' | 'high' | 'medium' | 'low';
}

const ValidationScoringShowcaseMinimal: React.FC<Props> = ({ personaMode = 'quality' }) => {
  const [expandedMetric, setExpandedMetric] = useState<string | null>(null);

  const metrics: ValidationMetric[] = [
    { name: 'Accuracy', score: 96, threshold: 95, status: 'pass', impact: 'critical' },
    { name: 'Completeness', score: 98, threshold: 100, status: 'review', impact: 'high' },
    { name: 'Timeliness', score: 72, threshold: 80, status: 'fail', impact: 'medium' },
    { name: 'Consistency', score: 94, threshold: 90, status: 'pass', impact: 'high' },
    { name: 'Compliance', score: 100, threshold: 100, status: 'pass', impact: 'critical' },
  ];

  const overallScore = Math.round(metrics.reduce((acc, m) => acc + m.score, 0) / metrics.length);
  const passCount = metrics.filter((m) => m.status === 'pass').length;
  const reviewCount = metrics.filter((m) => m.status === 'review').length;
  const failCount = metrics.filter((m) => m.status === 'fail').length;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'pass':
        return 'text-purple-600';
      case 'review':
        return 'text-gray-600';
      case 'fail':
        return 'text-gray-700';
      default:
        return 'text-gray-500';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <Check className="w-4 h-4" />;
      case 'review':
        return <AlertCircle className="w-4 h-4" />;
      case 'fail':
        return <X className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      {/* Overall Score Card */}
      <div className="mb-6 text-center p-6 bg-gray-50 rounded-lg">
        <div className="text-4xl font-bold text-purple-600 mb-2">{overallScore}%</div>
        <div className="text-gray-600 mb-4">Overall Validation Score</div>
        <div className="flex justify-center gap-6 text-sm">
          <div className="flex items-center gap-2">
            <Check className="w-4 h-4 text-purple-600" />
            <span className="text-gray-700">{passCount} Pass</span>
          </div>
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-gray-600" />
            <span className="text-gray-700">{reviewCount} Review</span>
          </div>
          <div className="flex items-center gap-2">
            <X className="w-4 h-4 text-gray-700" />
            <span className="text-gray-700">{failCount} Fail</span>
          </div>
        </div>
      </div>

      {/* Metrics List */}
      <div className="space-y-3">
        {metrics.map((metric) => {
          const isExpanded = expandedMetric === metric.name;

          return (
            <div key={metric.name} className="border border-gray-200 rounded">
              <button
                onClick={() => setExpandedMetric(isExpanded ? null : metric.name)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-4">
                  <div className={`flex items-center gap-2 ${getStatusColor(metric.status)}`}>
                    {getStatusIcon(metric.status)}
                    <span className="font-medium">{metric.status.toUpperCase()}</span>
                  </div>
                  <span className="text-gray-900">{metric.name}</span>
                  {metric.impact === 'critical' && (
                    <span className="px-2 py-0.5 text-xs bg-purple-100 text-purple-700 rounded">
                      Critical
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <div className="font-semibold text-gray-900">{metric.score}%</div>
                    <div className="text-xs text-gray-500">Target: {metric.threshold}%</div>
                  </div>
                  <ChevronRight
                    className={`w-4 h-4 text-gray-400 transition-transform ${
                      isExpanded ? 'rotate-90' : ''
                    }`}
                  />
                </div>
              </button>

              {isExpanded && (
                <div className="border-t border-gray-200 px-4 py-3">
                  <div className="space-y-3">
                    {/* Progress Bar */}
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Score Progress</span>
                        <span className="text-gray-900 font-medium">{metric.score}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 relative">
                        <div
                          className={`h-2 rounded-full ${
                            metric.status === 'pass'
                              ? 'bg-purple-600'
                              : metric.status === 'review'
                                ? 'bg-gray-400'
                                : 'bg-gray-600'
                          }`}
                          style={{ width: `${metric.score}%` }}
                        />
                        <div
                          className="absolute top-0 w-0.5 h-2 bg-gray-700"
                          style={{ left: `${metric.threshold}%` }}
                        />
                      </div>
                    </div>

                    {/* Details for Quality Managers */}
                    {personaMode !== 'technical' && (
                      <div className="text-sm space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Impact Level:</span>
                          <span className="font-medium text-gray-900 capitalize">
                            {metric.impact}
                          </span>
                        </div>
                        {metric.status !== 'pass' && (
                          <div className="p-2 bg-gray-50 rounded text-gray-700">
                            {metric.status === 'review'
                              ? 'Requires manual verification'
                              : 'Immediate action needed to meet threshold'}
                          </div>
                        )}
                      </div>
                    )}

                    {/* Technical Details */}
                    {personaMode === 'technical' && (
                      <div className="text-sm space-y-2">
                        <div className="flex justify-between">
                          <span className="text-gray-600">Validation Method:</span>
                          <span className="font-medium text-gray-900">Multi-model consensus</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-gray-600">Confidence:</span>
                          <span className="font-medium text-gray-900">
                            0.{95 + Math.floor(Math.random() * 4)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Action Required Alert */}
      {failCount > 0 && personaMode !== 'technical' && (
        <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-gray-700 mt-0.5" />
          <div className="flex-1">
            <h4 className="text-sm font-medium text-gray-900 mb-1">Action Required</h4>
            <p className="text-sm text-gray-700">
              {failCount} metric{failCount > 1 ? 's' : ''} below threshold. Focus on{' '}
              {metrics
                .filter((m) => m.status === 'fail')
                .map((m) => m.name)
                .join(', ')}
              to meet quality standards.
            </p>
          </div>
        </div>
      )}

      {/* Technical Summary */}
      {personaMode === 'technical' && (
        <div className="mt-6 grid grid-cols-3 gap-4 text-sm">
          <div className="p-3 bg-gray-50 rounded">
            <div className="text-gray-600 mb-1">Validation Time</div>
            <div className="font-medium text-gray-900">5.2 seconds</div>
          </div>
          <div className="p-3 bg-gray-50 rounded">
            <div className="text-gray-600 mb-1">Models Used</div>
            <div className="font-medium text-gray-900">3 consensus</div>
          </div>
          <div className="p-3 bg-gray-50 rounded">
            <div className="text-gray-600 mb-1">Data Points</div>
            <div className="font-medium text-gray-900">1,247 analyzed</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ValidationScoringShowcaseMinimal;

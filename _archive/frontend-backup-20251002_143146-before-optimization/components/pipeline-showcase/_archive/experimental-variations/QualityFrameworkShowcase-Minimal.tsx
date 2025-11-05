import React, { useState } from 'react';

import {
  AlertCircle,
  CheckCircle,
  ChevronRight,
  FileText,
  Shield,
  Target,
  Users,
} from 'lucide-react';

interface QualityStandard {
  id: string;
  name: string;
  type: 'compliance' | 'internal' | 'industry';
  requirements: number;
  implemented: number;
  status: 'complete' | 'partial' | 'pending';
}

interface QualityMetric {
  name: string;
  threshold: string;
  current: string;
  status: 'pass' | 'review' | 'fail';
}

const QualityFrameworkShowcaseMinimal: React.FC = () => {
  const [expandedStandard, setExpandedStandard] = useState<string | null>(null);

  const standards: QualityStandard[] = [
    {
      id: 'hipaa',
      name: 'HIPAA Compliance',
      type: 'compliance',
      requirements: 12,
      implemented: 12,
      status: 'complete',
    },
    {
      id: 'iso',
      name: 'ISO 27001',
      type: 'compliance',
      requirements: 8,
      implemented: 7,
      status: 'partial',
    },
    {
      id: 'internal',
      name: 'Internal Quality Standards',
      type: 'internal',
      requirements: 15,
      implemented: 15,
      status: 'complete',
    },
    {
      id: 'industry',
      name: 'Healthcare Industry Standards',
      type: 'industry',
      requirements: 6,
      implemented: 5,
      status: 'partial',
    },
  ];

  const qualityMetrics: QualityMetric[] = [
    { name: 'Accuracy Threshold', threshold: '95%', current: '96.2%', status: 'pass' },
    { name: 'Review Coverage', threshold: '100%', current: '98%', status: 'review' },
    { name: 'Audit Trail Completeness', threshold: '100%', current: '100%', status: 'pass' },
    { name: 'Error Rate', threshold: '<5%', current: '3.8%', status: 'pass' },
  ];

  const totalRequirements = standards.reduce((acc, s) => acc + s.requirements, 0);
  const implementedRequirements = standards.reduce((acc, s) => acc + s.implemented, 0);
  const completionRate = Math.round((implementedRequirements / totalRequirements) * 100);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'complete':
      case 'pass':
        return <CheckCircle className="w-4 h-4 text-purple-600" />;
      case 'partial':
      case 'review':
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
      case 'pending':
      case 'fail':
        return <AlertCircle className="w-4 h-4 text-gray-700" />;
      default:
        return null;
    }
  };

  const getTypeColor = (type: string) => {
    switch (type) {
      case 'compliance':
        return 'bg-purple-100 text-purple-700';
      case 'internal':
        return 'bg-gray-100 text-gray-700';
      case 'industry':
        return 'bg-gray-100 text-gray-700';
      default:
        return 'bg-gray-100 text-gray-600';
    }
  };

  return (
    <div className="p-6">
      {/* Summary Card */}
      <div className="mb-6 bg-purple-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-start justify-between">
          <div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Quality Framework Status</h3>
            <div className="space-y-2">
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">Standards Tracked:</span>
                <span className="font-medium text-gray-900">{standards.length}</span>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-sm text-gray-600">Requirements Met:</span>
                <span className="font-medium text-purple-600">
                  {implementedRequirements} of {totalRequirements}
                </span>
              </div>
            </div>
          </div>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600">{completionRate}%</div>
            <div className="text-sm text-gray-600 mt-1">Compliance Rate</div>
          </div>
        </div>
      </div>

      {/* Standards List */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Quality Standards</h4>
        <div className="space-y-2">
          {standards.map((standard) => {
            const isExpanded = expandedStandard === standard.id;
            const completionPercent = Math.round(
              (standard.implemented / standard.requirements) * 100
            );

            return (
              <div key={standard.id} className="border border-gray-200 rounded">
                <button
                  onClick={() => setExpandedStandard(isExpanded ? null : standard.id)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    {getStatusIcon(standard.status)}
                    <span className="font-medium text-gray-900">{standard.name}</span>
                    <span className={`px-2 py-0.5 text-xs rounded ${getTypeColor(standard.type)}`}>
                      {standard.type}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-gray-600">
                      {standard.implemented}/{standard.requirements} requirements
                    </span>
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
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full transition-all"
                          style={{ width: `${completionPercent}%` }}
                        />
                      </div>
                      {standard.status === 'partial' && (
                        <div className="text-sm text-gray-700">
                          {standard.requirements - standard.implemented} requirement
                          {standard.requirements - standard.implemented > 1 ? 's' : ''} pending
                          implementation
                        </div>
                      )}
                      {standard.type === 'compliance' && (
                        <div className="text-xs text-gray-600">
                          Last audit: 30 days ago • Next audit: 60 days
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Key Metrics */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Key Quality Metrics</h4>
        <div className="grid grid-cols-2 gap-3">
          {qualityMetrics.map((metric) => (
            <div key={metric.name} className="border border-gray-200 rounded p-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="text-sm text-gray-600">{metric.name}</div>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-semibold text-gray-900">{metric.current}</span>
                    <span className="text-xs text-gray-500">(target: {metric.threshold})</span>
                  </div>
                </div>
                {getStatusIcon(metric.status)}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Audit Information */}
      <div className="mt-6 p-4 bg-gray-50 border border-gray-200 rounded">
        <div className="flex items-center gap-3">
          <FileText className="w-5 h-5 text-gray-600" />
          <div className="flex-1">
            <h4 className="text-sm font-medium text-gray-900">Audit & Documentation</h4>
            <p className="text-sm text-gray-600 mt-1">
              12 audit checkpoints configured • Full traceability enabled • Real-time monitoring
              active
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default QualityFrameworkShowcaseMinimal;

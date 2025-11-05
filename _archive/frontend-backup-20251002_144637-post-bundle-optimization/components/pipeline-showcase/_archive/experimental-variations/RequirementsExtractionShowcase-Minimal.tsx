import React, { useState } from 'react';

import {
  AlertCircle,
  CheckCircle,
  ChevronRight,
  FileText,
  Info,
  Shield,
  Target,
  Users,
} from 'lucide-react';

interface Props {
  personaMode?: 'quality' | 'technical' | 'all';
}

interface Requirement {
  id: string;
  text: string;
  category: 'critical' | 'quality' | 'process' | 'technical';
  status: 'pass' | 'review' | 'fail';
  confidence: number;
}

const RequirementsExtractionShowcaseMinimal: React.FC<Props> = ({ personaMode = 'quality' }) => {
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  const requirements: Requirement[] = [
    {
      id: '1',
      text: 'Maintain 95% accuracy threshold',
      category: 'critical',
      status: 'pass',
      confidence: 0.98,
    },
    {
      id: '2',
      text: 'HIPAA compliance required',
      category: 'critical',
      status: 'pass',
      confidence: 0.99,
    },
    {
      id: '3',
      text: 'Expert review for complex cases',
      category: 'quality',
      status: 'review',
      confidence: 0.85,
    },
    {
      id: '4',
      text: '48-hour turnaround time',
      category: 'process',
      status: 'fail',
      confidence: 0.92,
    },
    {
      id: '5',
      text: 'Multi-tier validation process',
      category: 'quality',
      status: 'pass',
      confidence: 0.94,
    },
    {
      id: '6',
      text: 'API integration requirements',
      category: 'technical',
      status: 'pass',
      confidence: 0.88,
    },
    {
      id: '7',
      text: 'Data encryption at rest',
      category: 'technical',
      status: 'pass',
      confidence: 0.96,
    },
  ];

  // Filter requirements based on persona
  const filteredRequirements = requirements.filter((req) => {
    if (personaMode === 'all') return true;
    if (personaMode === 'quality') {
      return req.category !== 'technical';
    }
    if (personaMode === 'technical') {
      return req.category === 'technical' || req.category === 'critical';
    }
    return true;
  });

  const categories = {
    critical: { label: 'Critical', icon: AlertCircle, count: 0, color: 'text-purple-600' },
    quality: { label: 'Quality', icon: Shield, count: 0, color: 'text-gray-600' },
    process: { label: 'Process', icon: FileText, count: 0, color: 'text-gray-600' },
    technical: { label: 'Technical', icon: Target, count: 0, color: 'text-gray-600' },
  };

  // Count requirements by category
  filteredRequirements.forEach((req) => {
    categories[req.category].count++;
  });

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle className="w-4 h-4 text-purple-600" />;
      case 'review':
        return <AlertCircle className="w-4 h-4 text-gray-500" />;
      case 'fail':
        return <AlertCircle className="w-4 h-4 text-gray-700" />;
      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      {/* Summary Stats */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        <div className="text-center">
          <div className="text-2xl font-semibold text-purple-600">
            {filteredRequirements.length}
          </div>
          <div className="text-sm text-gray-600">Requirements</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-semibold text-purple-600">
            {filteredRequirements.filter((r) => r.status === 'pass').length}
          </div>
          <div className="text-sm text-gray-600">Validated</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-semibold text-gray-600">
            {filteredRequirements.filter((r) => r.status === 'review').length}
          </div>
          <div className="text-sm text-gray-600">Need Review</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-semibold text-gray-700">
            {Math.round(
              (filteredRequirements.reduce((acc, r) => acc + r.confidence, 0) /
                filteredRequirements.length) *
                100
            )}
            %
          </div>
          <div className="text-sm text-gray-600">Confidence</div>
        </div>
      </div>

      {/* Category Breakdown */}
      <div className="space-y-3">
        {Object.entries(categories).map(([key, category]) => {
          if (category.count === 0) return null;
          const isExpanded = expandedCategory === key;
          const categoryReqs = filteredRequirements.filter((r) => r.category === key);

          return (
            <div key={key} className="border border-gray-200 rounded">
              <button
                onClick={() => setExpandedCategory(isExpanded ? null : key)}
                className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <category.icon className={`w-5 h-5 ${category.color}`} />
                  <span className="font-medium text-gray-900">{category.label}</span>
                  <span className="text-sm text-gray-500">({category.count})</span>
                </div>
                <ChevronRight
                  className={`w-4 h-4 text-gray-400 transition-transform ${
                    isExpanded ? 'rotate-90' : ''
                  }`}
                />
              </button>

              {isExpanded && (
                <div className="border-t border-gray-200 px-4 py-3 space-y-2">
                  {categoryReqs.map((req) => (
                    <div key={req.id} className="flex items-center justify-between py-2">
                      <div className="flex items-center gap-3 flex-1">
                        {getStatusIcon(req.status)}
                        <span className="text-sm text-gray-700">{req.text}</span>
                      </div>
                      {personaMode !== 'quality' && (
                        <span className="text-xs text-gray-500">
                          {Math.round(req.confidence * 100)}%
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Quality Manager Focus */}
      {personaMode === 'quality' && (
        <div className="mt-6 p-4 bg-purple-50 border border-purple-200 rounded">
          <div className="flex items-start gap-3">
            <Info className="w-5 h-5 text-purple-600 mt-0.5" />
            <div className="flex-1">
              <h4 className="text-sm font-medium text-purple-900 mb-1">Key Focus Areas</h4>
              <ul className="text-sm text-purple-700 space-y-1">
                <li>• All critical requirements validated</li>
                <li>• 1 quality requirement needs review</li>
                <li>• Process timing may impact quality - needs attention</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Technical View Additional Info */}
      {personaMode === 'technical' && (
        <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
          <div className="p-3 bg-gray-50 rounded">
            <div className="text-gray-600 mb-1">Extraction Method</div>
            <div className="font-medium text-gray-900">LLM Consensus (3 models)</div>
          </div>
          <div className="p-3 bg-gray-50 rounded">
            <div className="text-gray-600 mb-1">Processing Time</div>
            <div className="font-medium text-gray-900">8.2 seconds</div>
          </div>
        </div>
      )}
    </div>
  );
};

export default RequirementsExtractionShowcaseMinimal;

import React, { useState } from 'react';

import {
  AlertCircle,
  BarChart3,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Info,
  Minus,
  TrendingDown,
  TrendingUp,
} from 'lucide-react';

import { Button } from '../ui/buttons/Button';

export interface ConfidenceFactor {
  id: string;
  name: string;
  category:
    | 'data_quality'
    | 'model_performance'
    | 'domain_knowledge'
    | 'historical_accuracy'
    | 'validation_checks';
  weight: number; // 0-1, how much this factor contributes to overall confidence
  score: number; // 0-1, how well this factor performed
  impact: 'positive' | 'negative' | 'neutral';
  description: string;
  evidence: string[];
  recommendations?: string[];
}

export interface ConfidenceAnalysis {
  overallConfidence: number;
  factors: ConfidenceFactor[];
  uncertaintyAreas: string[];
  riskFactors: string[];
  strengthAreas: string[];
  recommendedActions: string[];
}

interface ConfidenceBreakdownPanelProps {
  analysis: ConfidenceAnalysis;
  className?: string;
}

export const ConfidenceBreakdownPanel: React.FC<ConfidenceBreakdownPanelProps> = ({
  analysis,
  className = '',
}) => {
  const [expandedCategories, setExpandedCategories] = useState<Set<string>>(new Set());
  const [selectedFactor, setSelectedFactor] = useState<ConfidenceFactor | null>(null);

  const toggleCategory = (category: string) => {
    const newExpanded = new Set(expandedCategories);
    if (newExpanded.has(category)) {
      newExpanded.delete(category);
    } else {
      newExpanded.add(category);
    }
    setExpandedCategories(newExpanded);
  };

  const getCategoryLabel = (category: string) => {
    const labels = {
      data_quality: 'Data Quality',
      model_performance: 'Model Performance',
      domain_knowledge: 'Domain Knowledge',
      historical_accuracy: 'Historical Accuracy',
      validation_checks: 'Validation Checks',
    };
    return labels[category as keyof typeof labels] || category;
  };

  const getImpactIcon = (impact: string) => {
    switch (impact) {
      case 'positive':
        return <TrendingUp className="h-4 w-4 text-purple-600" />;
      case 'negative':
        return <TrendingDown className="h-4 w-4 text-purple-600" />;
      default:
        return <Minus className="h-4 w-4 text-gray-400" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-purple-600';
    if (confidence >= 0.6) return 'text-purple-400';
    return 'text-purple-600';
  };

  const getConfidenceBg = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-purple-50 border-purple-200';
    if (confidence >= 0.6) return 'bg-purple-50 border-purple-200';
    return 'bg-purple-50 border-purple-200';
  };

  const getProgressBarColor = (score: number) => {
    if (score >= 0.8) return 'bg-purple-500';
    if (score >= 0.6) return 'bg-purple-500';
    return 'bg-purple-500';
  };

  // Group factors by category
  const factorsByCategory = analysis.factors.reduce(
    (acc, factor) => {
      if (!acc[factor.category]) {
        acc[factor.category] = [];
      }
      acc[factor.category].push(factor);
      return acc;
    },
    {} as Record<string, ConfidenceFactor[]>
  );

  // Calculate category averages
  const categoryAverages = Object.entries(factorsByCategory).map(([category, factors]) => {
    const avgScore = factors.reduce((sum, f) => sum + f.score, 0) / factors.length;
    const avgWeight = factors.reduce((sum, f) => sum + f.weight, 0) / factors.length;
    return { category, avgScore, avgWeight, factorCount: factors.length };
  });

  return (
    <div
      className={`confidence-breakdown-panel bg-white border border-gray-200 rounded-lg ${className}`}
    >
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">Confidence Analysis</h3>
              <p className="text-sm text-gray-500">
                Based on {analysis.factors.length} confidence factors
              </p>
            </div>
          </div>
          <div
            className={`px-4 py-2 rounded-lg text-lg font-semibold ${getConfidenceBg(analysis.overallConfidence)}`}
          >
            {Math.round(analysis.overallConfidence * 100)}%
          </div>
        </div>
      </div>

      <div className="p-4 space-y-6">
        {/* Overall confidence visualization */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900">Overall Confidence</h4>
          <div className="w-full bg-gray-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-300 ${getProgressBarColor(analysis.overallConfidence)}`}
              style={{ width: `${analysis.overallConfidence * 100}%` }}
            />
          </div>
          <div className="flex justify-between text-sm text-gray-500">
            <span>Low (0%)</span>
            <span>Medium (50%)</span>
            <span>High (100%)</span>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="space-y-3">
          <h4 className="font-medium text-gray-900">Confidence Factors by Category</h4>
          <div className="space-y-2">
            {categoryAverages.map(({ category, avgScore, avgWeight, factorCount }) => (
              <div key={category} className="border border-gray-200 rounded-lg">
                <Button
                  onClick={() => toggleCategory(category)}
                  variant="ghost"
                  className="w-full flex items-center justify-between p-3 text-left hover:bg-gray-50 transition-colors justify-start h-auto"
                >
                  <div className="flex items-center space-x-3">
                    {expandedCategories.has(category) ? (
                      <ChevronDown className="h-4 w-4 text-gray-400" />
                    ) : (
                      <ChevronRight className="h-4 w-4 text-gray-400" />
                    )}
                    <span className="font-medium text-gray-900">{getCategoryLabel(category)}</span>
                    <span className="text-sm text-gray-500">({factorCount} factors)</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-24 bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${getProgressBarColor(avgScore)}`}
                        style={{ width: `${avgScore * 100}%` }}
                      />
                    </div>
                    <span className={`text-sm font-medium ${getConfidenceColor(avgScore)}`}>
                      {Math.round(avgScore * 100)}%
                    </span>
                  </div>
                </Button>

                {/* Expanded category details */}
                {expandedCategories.has(category) && (
                  <div className="border-t border-gray-200 p-3 bg-gray-50">
                    <div className="space-y-3">
                      {factorsByCategory[category].map((factor) => (
                        <div
                          key={factor.id}
                          className="bg-white border border-gray-200 rounded-lg p-3 cursor-pointer hover:border-purple-200 transition-colors"
                          onClick={() => setSelectedFactor(factor)}
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                              {getImpactIcon(factor.impact)}
                              <span className="font-medium text-gray-900">{factor.name}</span>
                              <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                                Weight: {Math.round(factor.weight * 100)}%
                              </span>
                            </div>
                            <span
                              className={`text-sm font-medium ${getConfidenceColor(factor.score)}`}
                            >
                              {Math.round(factor.score * 100)}%
                            </span>
                          </div>
                          <p className="mt-2 text-sm text-gray-600">{factor.description}</p>
                          <div className="mt-2 w-full bg-gray-200 rounded-full h-1.5">
                            <div
                              className={`h-1.5 rounded-full ${getProgressBarColor(factor.score)}`}
                              style={{ width: `${factor.score * 100}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* Key insights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Uncertainty areas */}
          {analysis.uncertaintyAreas.length > 0 && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-3">
                <AlertCircle className="h-4 w-4 text-purple-400" />
                <h5 className="font-medium text-purple-400">Uncertainty Areas</h5>
              </div>
              <ul className="space-y-1 text-sm text-purple-400">
                {analysis.uncertaintyAreas.map((area, idx) => (
                  <li key={idx}>• {area}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Risk factors */}
          {analysis.riskFactors.length > 0 && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-3">
                <AlertCircle className="h-4 w-4 text-purple-600" />
                <h5 className="font-medium text-purple-800">Risk Factors</h5>
              </div>
              <ul className="space-y-1 text-sm text-purple-700">
                {analysis.riskFactors.map((risk, idx) => (
                  <li key={idx}>• {risk}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Strength areas */}
          {analysis.strengthAreas.length > 0 && (
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 mb-3">
                <CheckCircle className="h-4 w-4 text-purple-600" />
                <h5 className="font-medium text-purple-800">Strength Areas</h5>
              </div>
              <ul className="space-y-1 text-sm text-purple-700">
                {analysis.strengthAreas.map((strength, idx) => (
                  <li key={idx}>• {strength}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Recommended actions */}
        {analysis.recommendedActions.length > 0 && (
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-3">
              <Info className="h-4 w-4 text-purple-600" />
              <h5 className="font-medium text-purple-800">Recommended Actions</h5>
            </div>
            <ul className="space-y-1 text-sm text-purple-700">
              {analysis.recommendedActions.map((action, idx) => (
                <li key={idx}>• {action}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Factor detail modal */}
      {selectedFactor && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-2xl w-full mx-4 max-h-[80vh] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-900">{selectedFactor.name}</h3>
              <Button
                onClick={() => setSelectedFactor(null)}
                variant="ghost"
                size="icon"
                className="text-gray-400 hover:text-gray-600 h-8 w-8 text-xl"
              >
                ×
              </Button>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-700">Description</h4>
                <p className="text-gray-600">{selectedFactor.description}</p>
              </div>

              {selectedFactor.evidence.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-700">Evidence</h4>
                  <ul className="space-y-1 text-gray-600">
                    {selectedFactor.evidence.map((evidence, idx) => (
                      <li key={idx}>• {evidence}</li>
                    ))}
                  </ul>
                </div>
              )}

              {selectedFactor.recommendations && selectedFactor.recommendations.length > 0 && (
                <div>
                  <h4 className="font-medium text-gray-700">Recommendations</h4>
                  <ul className="space-y-1 text-gray-600">
                    {selectedFactor.recommendations.map((rec, idx) => (
                      <li key={idx}>• {rec}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ConfidenceBreakdownPanel;

import React, { useState } from 'react';

import {
  AlertTriangle,
  CheckCircle,
  Clock,
  HelpCircle,
  MessageSquare,
  RefreshCw,
  ThumbsDown,
  ThumbsUp,
  Users,
  XCircle,
} from 'lucide-react';

export interface Assumption {
  id: string;
  description: string;
  category:
    | 'data_assumption'
    | 'business_logic'
    | 'domain_knowledge'
    | 'model_behavior'
    | 'user_behavior';
  confidence: number; // 0-1, how confident we are this assumption is correct
  riskLevel: 'low' | 'medium' | 'high'; // risk if assumption is wrong
  validationStatus: 'pending' | 'validated' | 'rejected' | 'needs_review';
  evidence: string[];
  counterEvidence: string[];
  impact: string; // what happens if this assumption is wrong
  source: string; // where this assumption came from
  createdAt: string;
  lastValidated?: string;
  validatedBy?: string[];
  humanFeedback?: {
    correct: number;
    incorrect: number;
    comments: string[];
  };
}

export interface AssumptionValidation {
  assumptions: Assumption[];
  validationSummary: {
    total: number;
    validated: number;
    rejected: number;
    pending: number;
    needsReview: number;
  };
  riskAssessment: {
    highRisk: number;
    mediumRisk: number;
    lowRisk: number;
  };
}

interface AssumptionValidationPanelProps {
  validation: AssumptionValidation;
  onValidateAssumption?: (assumptionId: string, isValid: boolean, comment?: string) => void;
  onRequestReview?: (assumptionId: string) => void;
  className?: string;
}

export const AssumptionValidationPanel: React.FC<AssumptionValidationPanelProps> = ({
  validation,
  onValidateAssumption,
  onRequestReview,
  className = '',
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedRiskLevel, setSelectedRiskLevel] = useState<string>('all');
  const [expandedAssumption, setExpandedAssumption] = useState<string | null>(null);
  const [feedbackMode, setFeedbackMode] = useState<string | null>(null);
  const [feedbackComment, setFeedbackComment] = useState('');

  const getCategoryLabel = (category: string) => {
    const labels = {
      data_assumption: 'Data Assumptions',
      business_logic: 'Business Logic',
      domain_knowledge: 'Domain Knowledge',
      model_behavior: 'Model Behavior',
      user_behavior: 'User Behavior',
    };
    return labels[category as keyof typeof labels] || category;
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'validated':
        return <CheckCircle className="h-4 w-4 text-purple-600" />;
      case 'rejected':
        return <XCircle className="h-4 w-4 text-purple-600" />;
      case 'needs_review':
        return <HelpCircle className="h-4 w-4 text-purple-400" />;
      default:
        return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getRiskColor = (riskLevel: string) => {
    switch (riskLevel) {
      case 'high':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'medium':
        return 'text-purple-400 bg-purple-50 border-purple-200';
      default:
        return 'text-purple-600 bg-purple-50 border-purple-200';
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-purple-600';
    if (confidence >= 0.6) return 'text-purple-400';
    return 'text-purple-600';
  };

  // Filter assumptions
  const filteredAssumptions = validation.assumptions.filter((assumption) => {
    const categoryMatch = selectedCategory === 'all' || assumption.category === selectedCategory;
    const riskMatch = selectedRiskLevel === 'all' || assumption.riskLevel === selectedRiskLevel;
    return categoryMatch && riskMatch;
  });

  const handleFeedback = (assumptionId: string, isValid: boolean) => {
    if (onValidateAssumption) {
      onValidateAssumption(assumptionId, isValid, feedbackComment.trim() || undefined);
      setFeedbackMode(null);
      setFeedbackComment('');
    }
  };

  const categories = [
    'all',
    'data_assumption',
    'business_logic',
    'domain_knowledge',
    'model_behavior',
    'user_behavior',
  ];
  const riskLevels = ['all', 'high', 'medium', 'low'];

  return (
    <div
      className={`assumption-validation-panel bg-white border border-gray-200 rounded-lg ${className}`}
    >
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <AlertTriangle className="h-5 w-5 text-purple-600" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">Assumption Validation</h3>
              <p className="text-sm text-gray-500">
                {validation.validationSummary.total} assumptions •{' '}
                {validation.validationSummary.pending} pending validation
              </p>
            </div>
          </div>
        </div>

        {/* Summary stats */}
        <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
            <div className="text-lg font-semibold text-purple-600">
              {validation.validationSummary.validated}
            </div>
            <div className="text-xs text-purple-700">Validated</div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
            <div className="text-lg font-semibold text-purple-400">
              {validation.validationSummary.pending}
            </div>
            <div className="text-xs text-purple-400">Pending</div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
            <div className="text-lg font-semibold text-purple-600">
              {validation.validationSummary.rejected}
            </div>
            <div className="text-xs text-purple-700">Rejected</div>
          </div>
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-3 text-center">
            <div className="text-lg font-semibold text-purple-600">
              {validation.validationSummary.needsReview}
            </div>
            <div className="text-xs text-purple-700">Needs Review</div>
          </div>
        </div>

        {/* Risk assessment */}
        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
          <h4 className="text-sm font-medium text-gray-700 mb-2">Risk Assessment</h4>
          <div className="flex space-x-4 text-sm">
            <span className="text-purple-600">High Risk: {validation.riskAssessment.highRisk}</span>
            <span className="text-purple-400">
              Medium Risk: {validation.riskAssessment.mediumRisk}
            </span>
            <span className="text-purple-600">Low Risk: {validation.riskAssessment.lowRisk}</span>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex flex-wrap gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm"
            >
              <option value="all">All Categories</option>
              {categories.slice(1).map((category) => (
                <option key={category} value={category}>
                  {getCategoryLabel(category)}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Risk Level</label>
            <select
              value={selectedRiskLevel}
              onChange={(e) => setSelectedRiskLevel(e.target.value)}
              className="border border-gray-300 rounded-md px-3 py-1 text-sm"
            >
              <option value="all">All Risk Levels</option>
              {riskLevels.slice(1).map((level) => (
                <option key={level} value={level}>
                  {level.charAt(0).toUpperCase() + level.slice(1)} Risk
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Assumptions list */}
      <div className="p-4 space-y-4">
        {filteredAssumptions.map((assumption) => (
          <div key={assumption.id} className="border border-gray-200 rounded-lg overflow-hidden">
            <div
              className="p-4 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() =>
                setExpandedAssumption(expandedAssumption === assumption.id ? null : assumption.id)
              }
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-3 mb-2">
                    {getStatusIcon(assumption.validationStatus)}
                    <span className="font-medium text-gray-900">{assumption.description}</span>
                  </div>
                  <div className="flex items-center space-x-4 text-sm">
                    <span className="text-gray-500">{getCategoryLabel(assumption.category)}</span>
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium border ${getRiskColor(assumption.riskLevel)}`}
                    >
                      {assumption.riskLevel.toUpperCase()} RISK
                    </span>
                    <span className={`font-medium ${getConfidenceColor(assumption.confidence)}`}>
                      {Math.round(assumption.confidence * 100)}% confidence
                    </span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  {assumption.humanFeedback && (
                    <div className="flex items-center space-x-1">
                      <Users className="h-4 w-4 text-gray-400" />
                      <span className="text-sm text-gray-500">
                        {assumption.humanFeedback.correct + assumption.humanFeedback.incorrect}{' '}
                        votes
                      </span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Expanded details */}
            {expandedAssumption === assumption.id && (
              <div className="border-t border-gray-200 p-4 bg-gray-50 space-y-4">
                {/* Impact */}
                <div>
                  <h5 className="font-medium text-gray-700 mb-1">Impact if Wrong</h5>
                  <p className="text-sm text-gray-600">{assumption.impact}</p>
                </div>

                {/* Evidence */}
                {assumption.evidence.length > 0 && (
                  <div>
                    <h5 className="font-medium text-gray-700 mb-1">Supporting Evidence</h5>
                    <ul className="space-y-1">
                      {assumption.evidence.map((evidence, idx) => (
                        <li key={idx} className="text-sm text-gray-600 flex items-start">
                          <CheckCircle className="h-3 w-3 text-purple-500 mt-0.5 mr-2 flex-shrink-0" />
                          {evidence}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Counter evidence */}
                {assumption.counterEvidence.length > 0 && (
                  <div>
                    <h5 className="font-medium text-gray-700 mb-1">Counter Evidence</h5>
                    <ul className="space-y-1">
                      {assumption.counterEvidence.map((evidence, idx) => (
                        <li key={idx} className="text-sm text-gray-600 flex items-start">
                          <XCircle className="h-3 w-3 text-purple-500 mt-0.5 mr-2 flex-shrink-0" />
                          {evidence}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Human feedback summary */}
                {assumption.humanFeedback && (
                  <div>
                    <h5 className="font-medium text-gray-700 mb-2">Human Feedback</h5>
                    <div className="flex items-center space-x-4 mb-2">
                      <div className="flex items-center space-x-1">
                        <ThumbsUp className="h-4 w-4 text-purple-600" />
                        <span className="text-sm text-purple-600">
                          {assumption.humanFeedback.correct} correct
                        </span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <ThumbsDown className="h-4 w-4 text-purple-600" />
                        <span className="text-sm text-purple-600">
                          {assumption.humanFeedback.incorrect} incorrect
                        </span>
                      </div>
                    </div>
                    {assumption.humanFeedback.comments.length > 0 && (
                      <div className="space-y-1">
                        {assumption.humanFeedback.comments.slice(0, 3).map((comment, idx) => (
                          <div
                            key={idx}
                            className="text-sm text-gray-600 bg-white p-2 rounded border"
                          >
                            <MessageSquare className="h-3 w-3 inline mr-1" />
                            {comment}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}

                {/* Action buttons */}
                <div className="flex items-center space-x-3 pt-2 border-t border-gray-200">
                  {assumption.validationStatus === 'pending' && (
                    <>
                      <button
                        onClick={() => setFeedbackMode(assumption.id)}
                        className="flex items-center space-x-1 px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700 transition-colors"
                      >
                        <MessageSquare className="h-3 w-3" />
                        <span>Provide Feedback</span>
                      </button>
                      {onRequestReview && (
                        <button
                          onClick={() => onRequestReview(assumption.id)}
                          className="flex items-center space-x-1 px-3 py-1 bg-gray-600 text-white rounded text-sm hover:bg-gray-700 transition-colors"
                        >
                          <Users className="h-3 w-3" />
                          <span>Request Review</span>
                        </button>
                      )}
                    </>
                  )}
                  <span className="text-xs text-gray-500">
                    Source: {assumption.source} • Created:{' '}
                    {new Date(assumption.createdAt).toLocaleDateString()}
                  </span>
                </div>

                {/* Feedback modal */}
                {feedbackMode === assumption.id && (
                  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
                      <h3 className="text-lg font-medium text-gray-900 mb-4">
                        Validate Assumption
                      </h3>
                      <p className="text-sm text-gray-600 mb-4">{assumption.description}</p>

                      <div className="space-y-3">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-1">
                            Additional Comments (optional)
                          </label>
                          <textarea
                            value={feedbackComment}
                            onChange={(e) => setFeedbackComment(e.target.value)}
                            className="w-full border border-gray-300 rounded-md px-3 py-2 text-sm"
                            rows={3}
                            placeholder="Provide additional context or reasoning..."
                          />
                        </div>

                        <div className="flex space-x-3">
                          <button
                            onClick={() => handleFeedback(assumption.id, true)}
                            className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
                          >
                            <ThumbsUp className="h-4 w-4" />
                            <span>Correct</span>
                          </button>
                          <button
                            onClick={() => handleFeedback(assumption.id, false)}
                            className="flex-1 flex items-center justify-center space-x-1 px-3 py-2 bg-purple-600 text-white rounded hover:bg-purple-700 transition-colors"
                          >
                            <ThumbsDown className="h-4 w-4" />
                            <span>Incorrect</span>
                          </button>
                          <button
                            onClick={() => {
                              setFeedbackMode(null);
                              setFeedbackComment('');
                            }}
                            className="px-3 py-2 border border-gray-300 text-gray-700 rounded hover:bg-gray-50 transition-colors"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default AssumptionValidationPanel;

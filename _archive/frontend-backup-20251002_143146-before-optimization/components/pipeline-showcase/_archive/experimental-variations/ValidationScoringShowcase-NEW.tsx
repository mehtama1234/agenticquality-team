import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  Edit2,
  Eye,
  EyeOff,
  HelpCircle,
  Info,
  MessageSquare,
  Plus,
  RotateCcw,
  Shield,
  Star,
  Target,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  User,
  Users,
} from 'lucide-react';

interface Validator {
  id: string;
  name: string;
  role: string;
  specialty: string[];
  confidence: 'high' | 'medium' | 'low';
  agreementRate: number; // Percentage of agreement with other validators
  status: 'active' | 'reviewing' | 'needs_attention';
}

interface ValidationResult {
  id: string;
  requirement: string;
  validators: {
    validatorId: string;
    score: number; // 0-100
    reasoning: string;
    confidence: 'high' | 'medium' | 'low';
    timestamp: string;
  }[];
  consensus: {
    finalScore: number;
    agreement: 'strong' | 'moderate' | 'weak' | 'conflict';
    confidence: 'high' | 'medium' | 'low';
  };
  needsReview: boolean;
  isUserValidated?: boolean;
  isExpanded?: boolean;
}

interface ValidationStats {
  totalRequirements: number;
  validatedRequirements: number;
  strongConsensus: number;
  conflictingResults: number;
  averageConfidence: number;
  processingTime: number;
}

const mockStats: ValidationStats = {
  totalRequirements: 23,
  validatedRequirements: 19,
  strongConsensus: 16,
  conflictingResults: 3,
  averageConfidence: 87,
  processingTime: 38,
};

const mockValidators: Validator[] = [
  {
    id: 'v1',
    name: 'Medical Expert AI',
    role: 'Medical Terminology Specialist',
    specialty: ['Medical terms', 'Healthcare standards', 'Clinical accuracy'],
    confidence: 'high',
    agreementRate: 94,
    status: 'active',
  },
  {
    id: 'v2',
    name: 'Quality Checker AI',
    role: 'General Quality Validator',
    specialty: ['Quality standards', 'Process validation', 'Completeness'],
    confidence: 'high',
    agreementRate: 91,
    status: 'active',
  },
  {
    id: 'v3',
    name: 'Deadline Tracker AI',
    role: 'Timeline & Efficiency Expert',
    specialty: ['Deadlines', 'Time management', 'Efficiency'],
    confidence: 'medium',
    agreementRate: 88,
    status: 'active',
  },
];

const mockResults: ValidationResult[] = [
  {
    id: '1',
    requirement: 'Accuracy must be at least 95%',
    validators: [
      {
        validatorId: 'v1',
        score: 95,
        reasoning:
          'This is a reasonable accuracy target for medical annotations. Well-defined and achievable.',
        confidence: 'high',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v2',
        score: 92,
        reasoning: 'Good accuracy requirement. Should include measurement methodology.',
        confidence: 'high',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v3',
        score: 88,
        reasoning: 'High accuracy target may impact speed. Consider trade-offs.',
        confidence: 'medium',
        timestamp: '2 minutes ago',
      },
    ],
    consensus: {
      finalScore: 92,
      agreement: 'strong',
      confidence: 'high',
    },
    needsReview: false,
    isExpanded: true,
  },
  {
    id: '2',
    requirement: 'Complete all patient records within 24 hours',
    validators: [
      {
        validatorId: 'v1',
        score: 78,
        reasoning: 'Tight deadline for complex medical records. May compromise quality.',
        confidence: 'medium',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v2',
        score: 85,
        reasoning: 'Reasonable deadline if proper workflows are in place.',
        confidence: 'medium',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v3',
        score: 95,
        reasoning: 'Good deadline for maintaining workflow efficiency.',
        confidence: 'high',
        timestamp: '2 minutes ago',
      },
    ],
    consensus: {
      finalScore: 86,
      agreement: 'moderate',
      confidence: 'medium',
    },
    needsReview: true,
    isExpanded: false,
  },
  {
    id: '3',
    requirement: 'Review quality metrics weekly',
    validators: [
      {
        validatorId: 'v1',
        score: 45,
        reasoning: 'Too infrequent for medical quality monitoring. Daily review recommended.',
        confidence: 'high',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v2',
        score: 88,
        reasoning: 'Weekly review is standard practice for quality management.',
        confidence: 'high',
        timestamp: '2 minutes ago',
      },
      {
        validatorId: 'v3',
        score: 72,
        reasoning: 'Weekly is okay for trends, but daily monitoring may be better.',
        confidence: 'medium',
        timestamp: '2 minutes ago',
      },
    ],
    consensus: {
      finalScore: 68,
      agreement: 'conflict',
      confidence: 'low',
    },
    needsReview: true,
    isExpanded: false,
  },
];

const getAgreementColor = (agreement: string) => {
  switch (agreement) {
    case 'strong':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'moderate':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'weak':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'conflict':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    default:
      return 'text-gray-700 bg-gray-100 border-gray-200';
  }
};

const getScoreColor = (score: number) => {
  if (score >= 80) return 'text-purple-700 bg-purple-100';
  if (score >= 60) return 'text-purple-700 bg-purple-100';
  return 'text-purple-700 bg-purple-100';
};

const getConfidenceColor = (confidence: 'high' | 'medium' | 'low') => {
  switch (confidence) {
    case 'high':
      return 'text-purple-600 bg-purple-100';
    case 'medium':
      return 'text-purple-600 bg-purple-100';
    case 'low':
      return 'text-purple-600 bg-purple-100';
  }
};

const getConfidenceLabel = (confidence: 'high' | 'medium' | 'low') => {
  switch (confidence) {
    case 'high':
      return 'Very confident';
    case 'medium':
      return 'Somewhat sure';
    case 'low':
      return 'Need more input';
  }
};

export const ValidationScoringShowcaseNew: React.FC = () => {
  const [results, setResults] = useState<ValidationResult[]>(mockResults);
  const [validators] = useState<Validator[]>(mockValidators);
  const [showHelp, setShowHelp] = useState(false);
  const [filter, setFilter] = useState<'all' | 'conflicts' | 'review'>('all');
  const [showValidators, setShowValidators] = useState(false);

  const toggleResult = (resultId: string) => {
    setResults((prev) =>
      prev.map((result) =>
        result.id === resultId ? { ...result, isExpanded: !result.isExpanded } : result
      )
    );
  };

  const validateResult = (resultId: string) => {
    setResults((prev) =>
      prev.map((result) =>
        result.id === resultId
          ? { ...result, isUserValidated: !result.isUserValidated, needsReview: false }
          : result
      )
    );
  };

  const filteredResults = results.filter((result) => {
    if (filter === 'conflicts') return result.consensus.agreement === 'conflict';
    if (filter === 'review') return result.needsReview;
    return true;
  });

  const resultsNeedingReview = results.filter((r) => r.needsReview).length;
  const conflictingResults = results.filter((r) => r.consensus.agreement === 'conflict').length;
  const strongConsensus = results.filter((r) => r.consensus.agreement === 'strong').length;
  const userValidated = results.filter((r) => r.isUserValidated).length;

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              ✅ We Double-Checked Your Rules
            </h2>
            <p className="text-lg text-gray-700 mb-4">
              Had{' '}
              <span className="font-semibold text-purple-700">
                {validators.length} expert AI validators
              </span>{' '}
              review all {mockStats.totalRequirements} quality rules.{' '}
              <span className="font-semibold text-purple-700">
                {strongConsensus} rules got strong approval
              </span>
              ,{' '}
              {conflictingResults > 0 && (
                <span className="font-semibold text-purple-700">
                  {conflictingResults} need your input
                </span>
              )}
            </p>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-purple-600" />
              <span>Expert validation complete</span>
              {resultsNeedingReview > 0 && (
                <>
                  <span>•</span>
                  <AlertCircle className="w-4 h-4 text-purple-500" />
                  <span>{resultsNeedingReview} rules need your review</span>
                </>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowHelp(!showHelp)}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-colors"
            title="How this works"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Help Panel */}
        <AnimatePresence>
          {showHelp && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 p-4 bg-white rounded-lg border border-purple-200"
            >
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-purple-600 mt-0.5" />
                <div className="text-sm">
                  <h4 className="font-semibold text-purple-900 mb-2">What we did:</h4>
                  <ul className="space-y-1 text-purple-800">
                    <li>• Asked multiple expert AI validators to review each quality rule</li>
                    <li>• Each validator scored the rule and explained their reasoning</li>
                    <li>• Combined all scores to find where validators agree or disagree</li>
                    <li>• Flagged rules where experts had conflicting opinions</li>
                  </ul>
                  <p className="mt-2 text-purple-700">
                    <strong>Your turn:</strong> Review the conflicting rules and decide which expert
                    advice makes sense for your situation.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Validation Results Summary</h3>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Shield className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.totalRequirements}</p>
            <p className="text-sm text-gray-600">Rules Checked</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <CheckCircle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{strongConsensus}</p>
            <p className="text-sm text-gray-600">Strong Agreement</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{conflictingResults}</p>
            <p className="text-sm text-gray-600">Conflicts Found</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Star className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.averageConfidence}%</p>
            <p className="text-sm text-gray-600">Avg Confidence</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Clock className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.processingTime}s</p>
            <p className="text-sm text-gray-600">Validation Time</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Validation Results */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Expert Validation Results</h3>
            <div className="flex items-center gap-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
              >
                <option value="all">All Results ({results.length})</option>
                <option value="conflicts">Conflicts ({conflictingResults})</option>
                <option value="review">Need Review ({resultsNeedingReview})</option>
              </select>
              <button
                onClick={() => setShowValidators(!showValidators)}
                className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-1"
              >
                {showValidators ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                Validators
              </button>
            </div>
          </div>

          {/* Helper Text */}
          <div className="mb-4 p-3 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-800">
              💡 <strong>Reading results:</strong> Green means strong agreement among experts. Red
              means conflicting opinions - these need your decision. Yellow means moderate
              agreement.
            </p>
          </div>

          {/* Validators Panel */}
          <AnimatePresence>
            {showValidators && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="mb-4 p-4 bg-gray-50 rounded-lg"
              >
                <h4 className="font-medium text-gray-900 mb-3">Expert Validators:</h4>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  {validators.map((validator) => (
                    <div key={validator.id} className="p-3 bg-white rounded border">
                      <div className="flex items-center gap-2 mb-2">
                        <User className="w-4 h-4 text-purple-600" />
                        <span className="font-medium text-sm">{validator.name}</span>
                      </div>
                      <p className="text-xs text-gray-600 mb-2">{validator.role}</p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-500">Agreement rate:</span>
                        <span className="font-medium text-purple-600">
                          {validator.agreementRate}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Results */}
          <div className="space-y-3">
            {filteredResults.map((result) => (
              <motion.div
                key={result.id}
                layout
                className={`border rounded-lg transition-all ${
                  result.consensus.agreement === 'conflict'
                    ? 'border-purple-200 bg-purple-50'
                    : result.needsReview
                      ? 'border-purple-200 bg-purple-50'
                      : result.isUserValidated
                        ? 'border-purple-200 bg-purple-50'
                        : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    {/* Main Content */}
                    <div className="flex items-start gap-3 flex-1">
                      {/* Expand/Collapse */}
                      <button
                        onClick={() => toggleResult(result.id)}
                        className="p-1 text-gray-400 hover:text-gray-600 mt-0.5"
                      >
                        {result.isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>

                      {/* Requirement */}
                      <div className="flex-1">
                        <h4
                          className={`font-medium ${
                            result.isUserValidated ? 'text-purple-700' : 'text-gray-900'
                          }`}
                        >
                          {result.requirement}
                          {result.isUserValidated && (
                            <span className="text-purple-500 ml-1">✓</span>
                          )}
                        </h4>

                        {/* Consensus Summary */}
                        <div className="flex items-center gap-3 mt-2">
                          <div className="flex items-center gap-2">
                            <span className="text-sm text-gray-600">Expert consensus:</span>
                            <span
                              className={`px-2 py-1 rounded text-xs font-medium ${getScoreColor(result.consensus.finalScore)}`}
                            >
                              {result.consensus.finalScore}/100
                            </span>
                          </div>
                          <span
                            className={`px-2 py-1 rounded border text-xs ${getAgreementColor(result.consensus.agreement)}`}
                          >
                            {result.consensus.agreement} agreement
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Actions & Status */}
                    <div className="flex items-start gap-2 ml-3">
                      {/* Confidence Badge */}
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(result.consensus.confidence)}`}
                      >
                        {getConfidenceLabel(result.consensus.confidence)}
                      </span>

                      {/* Issue Indicators */}
                      {result.consensus.agreement === 'conflict' && (
                        <AlertTriangle
                          className="w-4 h-4 text-purple-500 mt-0.5"
                          title="Conflicting opinions"
                        />
                      )}
                      {result.needsReview && (
                        <AlertCircle
                          className="w-4 h-4 text-purple-500 mt-0.5"
                          title="Needs review"
                        />
                      )}

                      {/* Approve/Validate */}
                      <button
                        onClick={() => validateResult(result.id)}
                        className={`p-1 ${result.isUserValidated ? 'text-purple-600' : 'text-gray-400 hover:text-purple-600'}`}
                        title={result.isUserValidated ? 'Validated' : 'Mark as validated'}
                      >
                        <CheckCircle className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  <AnimatePresence>
                    {result.isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-3 border-t border-gray-200"
                      >
                        <h5 className="text-sm font-medium text-gray-900 mb-3">
                          Individual Validator Scores:
                        </h5>

                        <div className="space-y-3">
                          {result.validators.map((validation) => {
                            const validator = validators.find(
                              (v) => v.id === validation.validatorId
                            );
                            return (
                              <div key={validation.validatorId} className="p-3 bg-gray-50 rounded">
                                <div className="flex items-start justify-between mb-2">
                                  <div className="flex items-center gap-2">
                                    <User className="w-4 h-4 text-purple-600" />
                                    <span className="font-medium text-sm">{validator?.name}</span>
                                    <span
                                      className={`px-2 py-0.5 rounded text-xs ${getScoreColor(validation.score)}`}
                                    >
                                      {validation.score}/100
                                    </span>
                                    <span
                                      className={`px-2 py-0.5 rounded-full text-xs ${getConfidenceColor(validation.confidence)}`}
                                    >
                                      {validation.confidence}
                                    </span>
                                  </div>
                                  <span className="text-xs text-gray-500">
                                    {validation.timestamp}
                                  </span>
                                </div>
                                <p className="text-sm text-gray-700 italic">
                                  "{validation.reasoning}"
                                </p>
                              </div>
                            );
                          })}
                        </div>

                        {/* Consensus Explanation */}
                        <div className="mt-3 p-3 bg-purple-50 rounded">
                          <h6 className="text-sm font-medium text-purple-900 mb-1">
                            Why this consensus:
                          </h6>
                          <p className="text-sm text-purple-800">
                            {result.consensus.agreement === 'strong' &&
                              'All validators gave similar scores and reasoning.'}
                            {result.consensus.agreement === 'moderate' &&
                              'Validators generally agreed but had some different perspectives.'}
                            {result.consensus.agreement === 'weak' &&
                              'Validators had mixed opinions with some disagreement.'}
                            {result.consensus.agreement === 'conflict' &&
                              'Validators had significantly different opinions. Your input is needed to resolve this.'}
                          </p>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Conflict Warning */}
                  {result.consensus.agreement === 'conflict' && (
                    <div className="mt-3 p-2 bg-purple-100 rounded border border-purple-200">
                      <p className="text-sm text-purple-800">
                        <strong>Expert disagreement:</strong> The validators had conflicting
                        opinions about this rule. Please review their reasoning and decide what
                        works best for your situation.
                      </p>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          {/* Actions */}
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex items-center gap-4 text-sm text-gray-600">
              {userValidated > 0 && (
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-purple-600" />
                  {userValidated} results validated
                </span>
              )}
              {conflictingResults > 0 && (
                <span className="flex items-center gap-1">
                  <AlertTriangle className="w-4 h-4 text-purple-500" />
                  {conflictingResults} conflicts need resolution
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setResults(mockResults)}
                className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center gap-1">
                <Download className="w-4 h-4" />
                Export Report
              </button>
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Validation Status */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Validation Status</h4>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total checked</span>
                <span className="font-medium text-gray-900">{results.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Strong agreement</span>
                <span className="font-medium text-purple-600">{strongConsensus}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">You validated</span>
                <span className="font-medium text-purple-600">{userValidated}</span>
              </div>
              {conflictingResults > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Need resolution</span>
                  <span className="font-medium text-purple-600">{conflictingResults}</span>
                </div>
              )}
            </div>

            {conflictingResults === 0 && resultsNeedingReview === 0 ? (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 text-purple-700">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">All validated!</span>
                </div>
                <p className="text-sm text-purple-600 mt-1">
                  All quality rules have been approved by experts and validated by you.
                </p>
              </div>
            ) : (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 text-purple-700">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Action needed!</span>
                </div>
                <p className="text-sm text-purple-600 mt-1">
                  {conflictingResults > 0
                    ? `${conflictingResults} rules have conflicting expert opinions.`
                    : `${resultsNeedingReview} rules need your review.`}
                </p>
              </div>
            )}
          </div>

          {/* Agreement Distribution */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Agreement Levels</h4>

            <div className="space-y-3">
              {['strong', 'moderate', 'weak', 'conflict'].map((agreement) => {
                const count = results.filter((r) => r.consensus.agreement === agreement).length;
                const percentage = Math.round((count / results.length) * 100);
                return (
                  <div key={agreement}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm capitalize">{agreement} agreement</span>
                      <span className="text-sm font-medium">{count}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-1.5">
                      <div
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          agreement === 'strong'
                            ? 'bg-purple-600'
                            : agreement === 'moderate'
                              ? 'bg-purple-600'
                              : agreement === 'weak'
                                ? 'bg-purple-600'
                                : 'bg-purple-600'
                        }`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Quick Actions</h4>

            <div className="space-y-2">
              <button className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2">
                <ThumbsUp className="w-4 h-4" />
                Approve All Strong Agreements
              </button>
              <button className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2">
                <MessageSquare className="w-4 h-4" />
                Review All Conflicts
              </button>
              <button className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2">
                <Users className="w-4 h-4" />
                View Validator Details
              </button>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 mb-2">What's Next?</h4>
            <p className="text-sm text-gray-700 mb-3">
              We'll use these validated quality rules to build your complete quality management
              framework.
            </p>
            <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
              Build Quality Framework →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ValidationScoringShowcaseNew;

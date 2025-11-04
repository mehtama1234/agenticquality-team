import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  BarChart3,
  Brain,
  CheckCircle,
  ChevronRight,
  Clock,
  Download,
  Edit2,
  Eye,
  GitMerge,
  Info,
  MessageSquare,
  RefreshCw,
  Shield,
  Target,
  ThumbsDown,
  ThumbsUp,
  TrendingUp,
  XCircle,
  Zap,
} from 'lucide-react';

interface ValidationResult {
  id: string;
  requirementId: string;
  requirementText: string;
  category: string;
  validationScores: {
    llm: string;
    score: number;
    confidence: number;
    reasoning: string;
    issues?: string[];
  }[];
  consensusScore: number;
  finalStatus: 'validated' | 'rejected' | 'needs_review';
  userOverride?: boolean;
  comments?: string[];
}

interface ConflictItem {
  id: string;
  requirement: string;
  llmScores: { llm: string; score: number; reasoning: string }[];
  category: string;
  suggestedResolution: string;
}

const mockValidationResults: ValidationResult[] = [
  {
    id: 'v1',
    requirementId: 'req-001',
    requirementText:
      'All medical images must be annotated by certified radiologists within 24 hours',
    category: 'Quality',
    validationScores: [
      {
        llm: 'GPT-4',
        score: 0.95,
        confidence: 0.92,
        reasoning: 'Clear requirement with specific timeline and qualification criteria',
      },
      {
        llm: 'Claude-3',
        score: 0.93,
        confidence: 0.91,
        reasoning: 'Well-defined requirement, though "certified" could specify certification type',
      },
      {
        llm: 'Gemini-Pro',
        score: 0.88,
        confidence: 0.87,
        reasoning: 'Good requirement but lacks fallback for unavailable radiologists',
      },
    ],
    consensusScore: 0.92,
    finalStatus: 'validated',
  },
  {
    id: 'v2',
    requirementId: 'req-002',
    requirementText: 'Accuracy should be high for all annotation types',
    category: 'Metrics',
    validationScores: [
      {
        llm: 'GPT-4',
        score: 0.35,
        confidence: 0.89,
        reasoning: 'Vague requirement - "high" is not quantifiable',
        issues: ['No specific threshold', 'Ambiguous metric definition'],
      },
      {
        llm: 'Claude-3',
        score: 0.42,
        confidence: 0.91,
        reasoning: 'Lacks specificity - needs numeric thresholds',
        issues: ['Undefined accuracy metric', 'No baseline specified'],
      },
      {
        llm: 'Gemini-Pro',
        score: 0.38,
        confidence: 0.88,
        reasoning: 'Too ambiguous for implementation',
        issues: ['No measurable criteria'],
      },
    ],
    consensusScore: 0.38,
    finalStatus: 'rejected',
  },
  {
    id: 'v3',
    requirementId: 'req-003',
    requirementText:
      'Implement three-stage quality control: initial QC, peer review, final validation',
    category: 'Process',
    validationScores: [
      {
        llm: 'GPT-4',
        score: 0.87,
        confidence: 0.9,
        reasoning: 'Clear process stages but missing detailed criteria for each',
      },
      {
        llm: 'Claude-3',
        score: 0.73,
        confidence: 0.86,
        reasoning: 'Good structure but needs pass/fail criteria per stage',
        issues: ['Missing stage-specific thresholds'],
      },
      {
        llm: 'Gemini-Pro',
        score: 0.91,
        confidence: 0.93,
        reasoning: 'Well-structured process flow',
      },
    ],
    consensusScore: 0.84,
    finalStatus: 'needs_review',
  },
];

const mockConflicts: ConflictItem[] = [
  {
    id: 'c1',
    requirement: 'Bounding box IoU threshold must be > 0.8 for object detection',
    category: 'Technical',
    llmScores: [
      { llm: 'GPT-4', score: 0.95, reasoning: 'Industry standard threshold' },
      { llm: 'Claude-3', score: 0.65, reasoning: 'Too strict for small objects' },
      { llm: 'Gemini-Pro', score: 0.92, reasoning: 'Appropriate for medical imaging' },
    ],
    suggestedResolution: 'Apply different thresholds based on object size categories',
  },
];

export const ValidationScoringShowcase: React.FC = () => {
  const [selectedResult, setSelectedResult] = useState<ValidationResult>(mockValidationResults[0]);
  const [showConflicts, setShowConflicts] = useState(false);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [editingComment, setEditingComment] = useState<string | null>(null);
  const [bulkMode, setBulkMode] = useState(false);
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  const getStatusColor = (status: ValidationResult['finalStatus']) => {
    switch (status) {
      case 'validated':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'rejected':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'needs_review':
        return 'text-purple-600 bg-purple-50 border-purple-200';
    }
  };

  const getStatusIcon = (status: ValidationResult['finalStatus']) => {
    switch (status) {
      case 'validated':
        return <CheckCircle className="w-5 h-5 text-purple-600" />;
      case 'rejected':
        return <XCircle className="w-5 h-5 text-purple-600" />;
      case 'needs_review':
        return <AlertTriangle className="w-5 h-5 text-purple-600" />;
    }
  };

  const getLLMIcon = (llm: string) => {
    switch (llm) {
      case 'GPT-4':
        return <Brain className="w-4 h-4" />;
      case 'Claude-3':
        return <Shield className="w-4 h-4" />;
      case 'Gemini-Pro':
        return <Award className="w-4 h-4" />;
      default:
        return <Brain className="w-4 h-4" />;
    }
  };

  const filteredResults =
    filterStatus === 'all'
      ? mockValidationResults
      : mockValidationResults.filter((r) => r.finalStatus === filterStatus);

  const handleBulkAction = (action: 'validate' | 'reject' | 'review') => {
    // Handle bulk action
    console.log(`Bulk ${action} for ${selectedItems.size} items`);
    setSelectedItems(new Set());
    setBulkMode(false);
  };

  return (
    <div className="space-y-6">
      {/* Overview Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Multi-LLM Validation Results</h3>
            <p className="text-gray-600">
              3 LLMs validated {mockValidationResults.length} extracted requirements
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setBulkMode(!bulkMode)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                bulkMode ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <CheckCircle className="w-4 h-4" />
              {bulkMode ? 'Exit Bulk Mode' : 'Bulk Actions'}
            </button>
            <button
              onClick={() => setShowConflicts(!showConflicts)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                showConflicts ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <GitMerge className="w-4 h-4" />
              Conflicts ({mockConflicts.length})
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors">
              <RefreshCw className="w-4 h-4" />
              Re-validate All
            </button>
          </div>
        </div>

        {/* Validation Summary */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <CheckCircle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {mockValidationResults.filter((r) => r.finalStatus === 'validated').length}
            </p>
            <p className="text-sm text-gray-600">Validated</p>
            <p className="text-xs text-purple-600 font-semibold mt-1">
              {Math.round(
                (mockValidationResults.filter((r) => r.finalStatus === 'validated').length /
                  mockValidationResults.length) *
                  100
              )}
              %
            </p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <XCircle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {mockValidationResults.filter((r) => r.finalStatus === 'rejected').length}
            </p>
            <p className="text-sm text-gray-600">Rejected</p>
            <p className="text-xs text-purple-600 font-semibold mt-1">
              {Math.round(
                (mockValidationResults.filter((r) => r.finalStatus === 'rejected').length /
                  mockValidationResults.length) *
                  100
              )}
              %
            </p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {mockValidationResults.filter((r) => r.finalStatus === 'needs_review').length}
            </p>
            <p className="text-sm text-gray-600">Needs Review</p>
            <p className="text-xs text-purple-600 font-semibold mt-1">
              {Math.round(
                (mockValidationResults.filter((r) => r.finalStatus === 'needs_review').length /
                  mockValidationResults.length) *
                  100
              )}
              %
            </p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">87%</p>
            <p className="text-sm text-gray-600">Average Consensus</p>
            <p className="text-xs text-purple-600 font-semibold mt-1">High Agreement</p>
          </div>
        </div>

        {/* Bulk Actions Bar */}
        {bulkMode && selectedItems.size > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 p-4 bg-purple-50 rounded-lg flex items-center justify-between"
          >
            <span className="text-purple-700 font-medium">{selectedItems.size} items selected</span>
            <div className="flex items-center gap-2">
              <button
                onClick={() => handleBulkAction('validate')}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-sm font-medium transition-colors"
              >
                Validate All
              </button>
              <button
                onClick={() => handleBulkAction('reject')}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-sm font-medium transition-colors"
              >
                Reject All
              </button>
              <button
                onClick={() => handleBulkAction('review')}
                className="px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-sm font-medium transition-colors"
              >
                Mark for Review
              </button>
            </div>
          </motion.div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Validation Results List */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filter */}
          <div className="bg-white rounded-xl shadow-md p-4">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-700">Filter by status:</span>
              <div className="flex items-center gap-2">
                {['all', 'validated', 'rejected', 'needs_review'].map((status) => (
                  <button
                    key={status}
                    onClick={() => setFilterStatus(status)}
                    className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                      filterStatus === status
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {status.replace('_', ' ').charAt(0).toUpperCase() +
                      status.slice(1).replace('_', ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="space-y-3">
            {filteredResults.map((result) => (
              <motion.div
                key={result.id}
                whileHover={{ scale: 1.01 }}
                className={`bg-white rounded-xl shadow-md p-6 cursor-pointer transition-all ${
                  selectedResult?.id === result.id ? 'ring-2 ring-purple-500' : ''
                }`}
                onClick={() => !bulkMode && setSelectedResult(result)}
              >
                <div className="flex items-start gap-4">
                  {/* Checkbox for bulk mode */}
                  {bulkMode && (
                    <input
                      type="checkbox"
                      checked={selectedItems.has(result.id)}
                      onChange={(e) => {
                        const newSet = new Set(selectedItems);
                        if (e.target.checked) {
                          newSet.add(result.id);
                        } else {
                          newSet.delete(result.id);
                        }
                        setSelectedItems(newSet);
                      }}
                      className="mt-1 w-4 h-4 text-purple-600 rounded border-gray-300 focus:ring-purple-500"
                      onClick={(e) => e.stopPropagation()}
                    />
                  )}

                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="text-gray-900 font-medium">{result.requirementText}</p>
                        <p className="text-sm text-gray-600 mt-1">
                          Category: {result.category} • ID: {result.requirementId}
                        </p>
                      </div>
                      <div
                        className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${getStatusColor(result.finalStatus)}`}
                      >
                        {getStatusIcon(result.finalStatus)}
                        {result.finalStatus.replace('_', ' ')}
                      </div>
                    </div>

                    {/* LLM Scores */}
                    <div className="grid grid-cols-3 gap-3 mb-3">
                      {result.validationScores.map((score, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg"
                        >
                          {getLLMIcon(score.llm)}
                          <div className="flex-1">
                            <div className="flex items-center justify-between">
                              <span className="text-sm font-medium text-gray-700">{score.llm}</span>
                              <span
                                className={`text-sm font-bold ${
                                  score.score > 0.8
                                    ? 'text-purple-600'
                                    : score.score > 0.6
                                      ? 'text-purple-600'
                                      : 'text-purple-600'
                                }`}
                              >
                                {Math.round(score.score * 100)}%
                              </span>
                            </div>
                            <div className="w-full h-1.5 bg-gray-200 rounded-full overflow-hidden mt-1">
                              <div
                                className={`h-full ${
                                  score.score > 0.8
                                    ? 'bg-purple-500'
                                    : score.score > 0.6
                                      ? 'bg-purple-500'
                                      : 'bg-purple-500'
                                }`}
                                style={{ width: `${score.score * 100}%` }}
                              />
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>

                    {/* Consensus Score */}
                    <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                      <span className="text-sm font-medium text-purple-700">Consensus Score</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 h-2 bg-purple-200 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-purple-600"
                            style={{ width: `${result.consensusScore * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-bold text-purple-600">
                          {Math.round(result.consensusScore * 100)}%
                        </span>
                      </div>
                    </div>

                    {/* User Override Indicator */}
                    {result.userOverride && (
                      <div className="mt-2 flex items-center gap-2 text-sm text-purple-600">
                        <Info className="w-4 h-4" />
                        <span>User override applied</span>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Detail Panel */}
        <div className="space-y-4">
          {/* Selected Result Details */}
          {selectedResult && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Eye className="w-5 h-5" />
                Validation Details
              </h4>

              {/* LLM Reasoning */}
              <div className="space-y-3 mb-4">
                {selectedResult.validationScores.map((score, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {getLLMIcon(score.llm)}
                        <span className="font-medium text-gray-900">{score.llm}</span>
                      </div>
                      <span
                        className={`text-sm font-bold ${
                          score.score > 0.8
                            ? 'text-purple-600'
                            : score.score > 0.6
                              ? 'text-purple-600'
                              : 'text-purple-600'
                        }`}
                      >
                        {Math.round(score.score * 100)}%
                      </span>
                    </div>
                    <p className="text-sm text-gray-700 mb-2">{score.reasoning}</p>
                    {score.issues && score.issues.length > 0 && (
                      <div className="mt-2">
                        <span className="text-xs font-medium text-purple-600">Issues found:</span>
                        <ul className="mt-1 space-y-0.5">
                          {score.issues.map((issue, i) => (
                            <li key={i} className="text-xs text-purple-600 flex items-start gap-1">
                              <ChevronRight className="w-3 h-3 mt-0.5" />
                              {issue}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    <div className="mt-2 text-xs text-gray-500">
                      Confidence: {Math.round(score.confidence * 100)}%
                    </div>
                  </div>
                ))}
              </div>

              {/* Actions */}
              <div className="space-y-2">
                <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                  <ThumbsUp className="w-4 h-4" />
                  Override: Mark as Valid
                </button>
                <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                  <ThumbsDown className="w-4 h-4" />
                  Override: Mark as Invalid
                </button>
                <button
                  onClick={() => setEditingComment(selectedResult.id)}
                  className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors flex items-center justify-center gap-2"
                >
                  <MessageSquare className="w-4 h-4" />
                  Add Comment
                </button>
              </div>
            </div>
          )}

          {/* Conflicts Panel */}
          {showConflicts && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <GitMerge className="w-5 h-5" />
                Validation Conflicts
              </h4>

              <div className="space-y-3">
                {mockConflicts.map((conflict) => (
                  <div
                    key={conflict.id}
                    className="border border-purple-200 bg-purple-50 rounded-lg p-4"
                  >
                    <p className="text-sm font-medium text-gray-900 mb-2">{conflict.requirement}</p>

                    <div className="space-y-2 mb-3">
                      {conflict.llmScores.map((score, idx) => (
                        <div key={idx} className="flex items-center justify-between text-sm">
                          <span className="text-gray-700">{score.llm}</span>
                          <span
                            className={`font-bold ${
                              score.score > 0.8
                                ? 'text-purple-600'
                                : score.score > 0.6
                                  ? 'text-purple-600'
                                  : 'text-purple-600'
                            }`}
                          >
                            {Math.round(score.score * 100)}%
                          </span>
                        </div>
                      ))}
                    </div>

                    <div className="p-2 bg-white rounded border border-purple-200">
                      <p className="text-xs text-gray-600">Suggested Resolution:</p>
                      <p className="text-sm text-gray-700">{conflict.suggestedResolution}</p>
                    </div>

                    <button className="mt-3 w-full px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded text-sm font-medium transition-colors">
                      Resolve Conflict
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Confidence Distribution */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Activity className="w-5 h-5" />
              Confidence Distribution
            </h4>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">High (&gt;80%)</span>
                <span className="text-sm font-medium text-gray-900">67%</span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500" style={{ width: '67%' }} />
              </div>

              <div className="flex items-center justify-between mt-3">
                <span className="text-sm text-gray-600">Medium (60-80%)</span>
                <span className="text-sm font-medium text-gray-900">25%</span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500" style={{ width: '25%' }} />
              </div>

              <div className="flex items-center justify-between mt-3">
                <span className="text-sm text-gray-600">Low (&lt;60%)</span>
                <span className="text-sm font-medium text-gray-900">8%</span>
              </div>
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div className="h-full bg-purple-500" style={{ width: '8%' }} />
              </div>
            </div>

            <button className="mt-4 w-full px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <Download className="w-4 h-4" />
              Export Validation Report
            </button>
          </div>
        </div>
      </div>

      {/* Comment Modal */}
      <AnimatePresence>
        {editingComment && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setEditingComment(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-xl max-w-md w-full p-6"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Add Comment</h3>
              <textarea
                className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                rows={4}
                placeholder="Enter your comment..."
                autoFocus
              />
              <div className="mt-4 flex gap-3">
                <button
                  onClick={() => setEditingComment(null)}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg font-medium transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => setEditingComment(null)}
                  className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
                >
                  Save Comment
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

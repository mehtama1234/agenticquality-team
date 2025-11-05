import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle,
  ChevronDown,
  Copy,
  Edit2,
  Eye,
  FileText,
  Filter,
  HelpCircle,
  Info,
  MessageSquare,
  Search,
  Sparkles,
  Star,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from 'lucide-react';

// This version focuses on CLARITY without making unvalidated claims
// We show what we found and let users decide

interface Requirement {
  id: string;
  text: string;
  category: 'quality' | 'performance' | 'security' | 'compliance' | 'functional';
  source: string;
  pageNumber: number;
  confidence: 'high' | 'medium' | 'low';
  status: 'unreviewed' | 'confirmed' | 'edited' | 'removed';
  isImplicit?: boolean;
  interpretation?: string;
  reasoning?: string;
  frequency?: number; // How many times mentioned
}

// Friendlier category names
const CATEGORY_LABELS = {
  quality: 'Quality',
  performance: 'Performance',
  security: 'Security',
  compliance: 'Compliance',
  functional: 'Features',
};

const CATEGORY_DESCRIPTIONS = {
  quality: 'Rules about accuracy and correctness',
  performance: 'Rules about speed and efficiency',
  security: 'Rules about data protection',
  compliance: 'Rules about legal requirements',
  functional: 'Rules about what the system should do',
};

const CONFIDENCE_LABELS = {
  high: 'Clearly stated',
  medium: 'Likely important',
  low: 'Possibly relevant',
};

const CONFIDENCE_ICONS = {
  high: <Star className="w-4 h-4 text-purple-600" />,
  medium: <Star className="w-4 h-4 text-purple-600" />,
  low: <Star className="w-4 h-4 text-gray-400" />,
};

// Sample data - honest about what we found
const mockRequirements: Requirement[] = [
  {
    id: '1',
    text: 'Minimum annotation accuracy must be 95% or higher',
    interpretation: 'Annotations need to meet a 95% accuracy threshold',
    reasoning: 'Explicitly stated in quality standards section',
    category: 'quality',
    source: '2.1 Quality Standards',
    pageNumber: 4,
    confidence: 'high',
    status: 'unreviewed',
    frequency: 3,
  },
  {
    id: '2',
    text: 'Response time for each annotation should not exceed 2 seconds',
    interpretation: 'System should respond within 2 seconds',
    reasoning: 'Found in performance requirements',
    category: 'performance',
    source: '3.2 Performance Requirements',
    pageNumber: 8,
    confidence: 'high',
    status: 'unreviewed',
    frequency: 1,
  },
  {
    id: '3',
    text: 'All patient data must be encrypted at rest and in transit',
    interpretation: 'Patient data requires encryption everywhere',
    reasoning: 'Standard security requirement for medical data',
    category: 'security',
    source: '4.1 Security Compliance',
    pageNumber: 12,
    confidence: 'high',
    status: 'unreviewed',
    frequency: 2,
  },
  {
    id: '4',
    text: 'System should support concurrent annotation by multiple users',
    interpretation: 'Multiple people can annotate at the same time',
    reasoning: 'Inferred from mentions of "team-based" annotation',
    category: 'functional',
    source: 'Inferred from team workflow descriptions',
    pageNumber: 6,
    confidence: 'medium',
    status: 'unreviewed',
    isImplicit: true,
    frequency: 1,
  },
  {
    id: '5',
    text: 'Annotations should be reviewed by a senior annotator',
    interpretation: 'Quality control through senior review',
    reasoning: 'Mentioned in workflow but not as explicit requirement',
    category: 'quality',
    source: 'Workflow description',
    pageNumber: 15,
    confidence: 'low',
    status: 'unreviewed',
    isImplicit: true,
    frequency: 1,
  },
];

export const RequirementsExtractionShowcaseHonest: React.FC = () => {
  const [requirements, setRequirements] = useState<Requirement[]>(mockRequirements);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [showHelp, setShowHelp] = useState(false);
  const [expandedReq, setExpandedReq] = useState<string | null>(null);

  const filteredRequirements = requirements.filter((req) => {
    if (req.status === 'removed') return false;
    const matchesSearch =
      req.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.interpretation?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = filterCategory === 'all' || req.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const updateRequirementStatus = (id: string, status: Requirement['status']) => {
    setRequirements((prev) => prev.map((req) => (req.id === id ? { ...req, status } : req)));
  };

  const confirmedCount = requirements.filter((r) => r.status === 'confirmed').length;
  const totalFound = requirements.filter((r) => r.status !== 'removed').length;

  // Group by confidence for summary
  const confidenceCounts = {
    high: requirements.filter((r) => r.confidence === 'high' && r.status !== 'removed').length,
    medium: requirements.filter((r) => r.confidence === 'medium' && r.status !== 'removed').length,
    low: requirements.filter((r) => r.confidence === 'low' && r.status !== 'removed').length,
  };

  return (
    <div className="space-y-6">
      {/* Honest Header - What We Found */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              What We Found in Your Document
            </h2>
            <p className="text-gray-700">
              We identified{' '}
              <span className="font-semibold">{totalFound} potential requirements</span> by
              analyzing your guidelines. Please review each one to confirm it's correct.
            </p>
          </div>

          <button
            onClick={() => setShowHelp(!showHelp)}
            className={`p-2 rounded-lg transition-colors ${
              showHelp ? 'bg-purple-100 text-purple-700' : 'text-gray-600 hover:bg-gray-100'
            }`}
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Confidence Summary */}
        <div className="grid grid-cols-3 gap-4 mb-4">
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              {CONFIDENCE_ICONS.high}
              <span className="font-semibold text-gray-900">{confidenceCounts.high}</span>
            </div>
            <p className="text-sm text-gray-600">Clearly stated</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              {CONFIDENCE_ICONS.medium}
              <span className="font-semibold text-gray-900">{confidenceCounts.medium}</span>
            </div>
            <p className="text-sm text-gray-600">Likely important</p>
          </div>
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-center gap-1 mb-1">
              {CONFIDENCE_ICONS.low}
              <span className="font-semibold text-gray-900">{confidenceCounts.low}</span>
            </div>
            <p className="text-sm text-gray-600">Possibly relevant</p>
          </div>
        </div>

        {/* Help Content */}
        <AnimatePresence>
          {showHelp && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="border-t pt-4"
            >
              <div className="bg-purple-50 rounded-lg p-4 text-sm">
                <h4 className="font-semibold text-purple-900 mb-2">How this works:</h4>
                <ul className="space-y-2 text-purple-800">
                  <li className="flex items-start gap-2">
                    <span className="text-purple-600 mt-0.5">•</span>
                    <span>
                      <strong>Clearly stated:</strong> Requirements we found written explicitly in
                      your document
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-600 mt-0.5">•</span>
                    <span>
                      <strong>Likely important:</strong> Things that seem important based on context
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-600 mt-0.5">•</span>
                    <span>
                      <strong>Possibly relevant:</strong> Items you might want to consider
                    </span>
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="text-purple-600 mt-0.5">•</span>
                    <span>
                      <strong>Hidden requirements:</strong> Important rules that weren't explicitly
                      written but implied
                    </span>
                  </li>
                </ul>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Review Progress */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-sm text-gray-600">Review Progress</p>
            <p className="text-lg font-semibold text-gray-900">
              {confirmedCount} of {totalFound} reviewed
            </p>
          </div>
          <div className="flex-1 max-w-xs mx-4">
            <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
              <motion.div
                className="h-full bg-purple-500"
                initial={{ width: 0 }}
                animate={{ width: `${(confirmedCount / totalFound) * 100}%` }}
                transition={{ duration: 0.5 }}
              />
            </div>
          </div>
          <p className="text-sm text-gray-600">{totalFound - confirmedCount} need review</p>
        </div>
      </div>

      {/* Search and Filter */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search requirements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="all">All Categories</option>
            {Object.entries(CATEGORY_LABELS).map(([key, label]) => (
              <option key={key} value={key}>
                {label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Requirements List */}
      <div className="space-y-3">
        {filteredRequirements.map((requirement) => (
          <motion.div
            key={requirement.id}
            layout
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`bg-white rounded-xl shadow-md overflow-hidden border-2 transition-all ${
              requirement.status === 'confirmed'
                ? 'border-purple-200'
                : requirement.status === 'edited'
                  ? 'border-purple-200'
                  : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <div className="p-6">
              {/* Header */}
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    {/* Confidence */}
                    <div className="flex items-center gap-1">
                      {CONFIDENCE_ICONS[requirement.confidence]}
                      <span className="text-sm text-gray-600">
                        {CONFIDENCE_LABELS[requirement.confidence]}
                      </span>
                    </div>

                    {/* Category */}
                    <span className="px-2 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                      {CATEGORY_LABELS[requirement.category]}
                    </span>

                    {/* Implicit indicator */}
                    {requirement.isImplicit && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-sm flex items-center gap-1">
                        <Sparkles className="w-3 h-3" />
                        Hidden requirement
                      </span>
                    )}

                    {/* Status */}
                    {requirement.status === 'confirmed' && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-sm flex items-center gap-1">
                        <CheckCircle className="w-3 h-3" />
                        Confirmed
                      </span>
                    )}
                  </div>

                  {/* Requirement Text */}
                  <h3 className="text-gray-900 font-medium text-lg mb-2">{requirement.text}</h3>

                  {/* Plain interpretation */}
                  {requirement.interpretation && (
                    <p className="text-gray-600 mb-3">
                      <span className="text-purple-600">→</span> {requirement.interpretation}
                    </p>
                  )}
                </div>

                {/* Actions */}
                {requirement.status === 'unreviewed' && (
                  <div className="flex gap-2 ml-4">
                    <button
                      onClick={() => updateRequirementStatus(requirement.id, 'confirmed')}
                      className="p-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors"
                      title="This looks correct"
                    >
                      <CheckCircle className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() =>
                        setExpandedReq(expandedReq === requirement.id ? null : requirement.id)
                      }
                      className="p-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors"
                      title="Need to edit"
                    >
                      <Edit2 className="w-5 h-5" />
                    </button>
                    <button
                      onClick={() => updateRequirementStatus(requirement.id, 'removed')}
                      className="p-2 bg-gray-100 hover:bg-purple-100 text-gray-700 hover:text-purple-700 rounded-lg transition-colors"
                      title="Not relevant"
                    >
                      <XCircle className="w-5 h-5" />
                    </button>
                  </div>
                )}
              </div>

              {/* Source info */}
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-4 text-gray-600">
                  <span className="flex items-center gap-1">
                    <FileText className="w-4 h-4" />
                    Found in: {requirement.source}
                  </span>
                  {requirement.pageNumber && <span>Page {requirement.pageNumber}</span>}
                  {requirement.frequency && requirement.frequency > 1 && (
                    <span>Mentioned {requirement.frequency} times</span>
                  )}
                </div>
                <button className="text-purple-600 hover:text-purple-700 flex items-center gap-1">
                  <Eye className="w-4 h-4" />
                  View source
                </button>
              </div>

              {/* Expanded details */}
              <AnimatePresence>
                {expandedReq === requirement.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t"
                  >
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h4 className="font-medium text-gray-900 mb-2">Why we identified this:</h4>
                      <p className="text-sm text-gray-700 mb-3">{requirement.reasoning}</p>

                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            updateRequirementStatus(requirement.id, 'edited');
                            setExpandedReq(null);
                          }}
                          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-sm font-medium transition-colors"
                        >
                          Save as edited
                        </button>
                        <button
                          onClick={() => setExpandedReq(null)}
                          className="px-4 py-2 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg text-sm font-medium transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Bottom Summary */}
      <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-6 text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Ready to Continue?</h3>
        <p className="text-gray-700 mb-4">
          You've reviewed {confirmedCount} of {totalFound} requirements.
          {confirmedCount === totalFound
            ? " Great job! You've reviewed everything."
            : ` ${totalFound - confirmedCount} still need your review.`}
        </p>
        <button
          className="px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors"
          disabled={confirmedCount < totalFound}
        >
          {confirmedCount === totalFound
            ? 'Continue to Next Step →'
            : 'Please Review All Requirements First'}
        </button>
      </div>
    </div>
  );
};

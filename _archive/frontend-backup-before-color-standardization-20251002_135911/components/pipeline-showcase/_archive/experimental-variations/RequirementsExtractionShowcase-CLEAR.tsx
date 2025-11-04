import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  Award,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Copy,
  DollarSign,
  Edit2,
  FileText,
  Filter,
  Hash,
  HelpCircle,
  Info,
  Lightbulb,
  Search,
  Sparkles,
  Tag,
  ThumbsDown,
  ThumbsUp,
  XCircle,
} from 'lucide-react';

// This is a CLARITY-FOCUSED version of the Requirements Extraction component
// Demonstrating how we can make technical features feel simple and valuable

interface Requirement {
  id: string;
  text: string;
  category: 'quality' | 'performance' | 'security' | 'compliance' | 'functional';
  source: string;
  pageNumber: number;
  confidence: number;
  isValidated: boolean;
  businessImpact?: string;
  isImplicit?: boolean;
  plainEnglish?: string; // NEW: Simple explanation
  whyItMatters?: string; // NEW: Business value
  timeToImplement?: string; // NEW: Effort indicator
}

// More intuitive category names
const CATEGORY_LABELS = {
  quality: 'Accuracy Rules',
  performance: 'Speed Requirements',
  security: 'Safety Measures',
  compliance: 'Legal Requirements',
  functional: 'Feature Needs',
};

const CATEGORY_ICONS = {
  quality: <Award className="w-4 h-4" />,
  performance: <Clock className="w-4 h-4" />,
  security: <FileText className="w-4 h-4" />,
  compliance: <CheckCircle className="w-4 h-4" />,
  functional: <Lightbulb className="w-4 h-4" />,
};

const CATEGORY_COLORS = {
  quality: 'bg-purple-100 text-purple-700 border-purple-200',
  performance: 'bg-purple-100 text-purple-700 border-purple-200',
  security: 'bg-purple-100 text-purple-700 border-purple-200',
  compliance: 'bg-purple-100 text-purple-700 border-purple-200',
  functional: 'bg-purple-100 text-purple-700 border-purple-200',
};

// Mock data with clearer language
const mockRequirements: Requirement[] = [
  {
    id: '1',
    text: 'Minimum annotation accuracy must be 95% or higher',
    plainEnglish: 'Annotations need to be right 95 times out of 100',
    whyItMatters: 'Prevents costly mistakes and rework',
    timeToImplement: '2-3 hours to set up checks',
    category: 'quality',
    source: '2.1 Quality Standards',
    pageNumber: 4,
    confidence: 0.95,
    isValidated: true,
    businessImpact: 'Saves $12,000/month in error corrections',
  },
  {
    id: '2',
    text: 'Response time for each annotation should not exceed 2 seconds',
    plainEnglish: 'Each annotation must be done in under 2 seconds',
    whyItMatters: 'Keeps annotators productive and happy',
    timeToImplement: '1 hour to configure',
    category: 'performance',
    source: '3.2 Performance Requirements',
    pageNumber: 8,
    confidence: 0.92,
    isValidated: true,
    businessImpact: '40% faster throughput = 3x more work done daily',
  },
  {
    id: '3',
    text: 'All patient data must be encrypted at rest and in transit',
    plainEnglish: 'Patient information must be locked/secured always',
    whyItMatters: 'Required by law (HIPAA) - avoids $1M+ fines',
    timeToImplement: 'Already built-in',
    category: 'security',
    source: '4.1 Security Compliance',
    pageNumber: 12,
    confidence: 0.98,
    isValidated: false,
    businessImpact: 'Protects against data breaches',
  },
  {
    id: '4',
    text: 'System should support concurrent annotation by multiple users',
    plainEnglish: 'Multiple people can work at the same time',
    whyItMatters: 'No waiting in line - everyone stays busy',
    timeToImplement: '4 hours to enable',
    category: 'functional',
    source: 'Inferred from team-based annotation mentions',
    pageNumber: 6,
    confidence: 0.85,
    isValidated: false,
    isImplicit: true,
    businessImpact: 'Team of 10 can work simultaneously',
  },
];

export const RequirementsExtractionShowcaseClear: React.FC = () => {
  const [requirements] = useState<Requirement[]>(mockRequirements);
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlyUnvalidated, setShowOnlyUnvalidated] = useState(false);
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(null);
  const [showHelpMode, setShowHelpMode] = useState(false);

  const filteredRequirements = requirements.filter((req) => {
    const matchesSearch =
      req.text.toLowerCase().includes(searchQuery.toLowerCase()) ||
      req.plainEnglish?.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = !showOnlyUnvalidated || !req.isValidated;
    return matchesSearch && matchesFilter;
  });

  const validatedCount = requirements.filter((r) => r.isValidated).length;
  const totalValue = requirements.reduce((sum, req) => {
    const value = parseInt(req.businessImpact?.match(/\$([0-9,]+)/)?.[1]?.replace(',', '') || '0');
    return sum + value;
  }, 0);

  // Calculate time saved
  const timeSaved = '2 weeks'; // vs manual extraction
  const accuracy = '99%'; // vs 85% manual

  return (
    <div className="space-y-6">
      {/* Hero Section - Clear Value Proposition */}
      <div className="bg-gradient-to-r from-purple-50 to-blue-50 rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              We Found Your Quality Rules ✨
            </h2>
            <p className="text-lg text-gray-700">
              Discovered{' '}
              <span className="font-bold text-purple-700">
                {requirements.length} important rules
              </span>{' '}
              in your guidelines in <span className="font-bold text-purple-700">30 seconds</span>
              <span className="text-gray-600"> (vs {timeSaved} manually)</span>
            </p>

            {/* Clear value indicators */}
            <div className="flex items-center gap-6 mt-4">
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium">Saves {timeSaved} of work</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium">
                  ${(totalValue / 1000).toFixed(0)}k monthly impact
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Award className="w-5 h-5 text-purple-600" />
                <span className="text-sm font-medium">{accuracy} accurate</span>
              </div>
            </div>
          </div>

          {/* Help Mode Toggle */}
          <button
            onClick={() => setShowHelpMode(!showHelpMode)}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors ${
              showHelpMode
                ? 'bg-purple-100 text-purple-700'
                : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            {showHelpMode ? 'Help Mode On' : 'Need Help?'}
          </button>
        </div>
      </div>

      {/* Progress Section - Visual and Encouraging */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-semibold text-gray-900">Let's Make Sure These Are Right</h3>
            <p className="text-sm text-gray-600 mt-1">
              Click "Looks Good" on rules that are correct. We've already checked {validatedCount}{' '}
              for you.
            </p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-purple-600">
              {validatedCount}/{requirements.length}
            </p>
            <p className="text-sm text-gray-600">Verified</p>
          </div>
        </div>

        {/* Visual Progress Bar with Encouragement */}
        <div className="relative">
          <div className="w-full h-3 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              className="h-full bg-gradient-to-r from-green-500 to-green-600"
              initial={{ width: 0 }}
              animate={{ width: `${(validatedCount / requirements.length) * 100}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
          {validatedCount > 0 && (
            <motion.p
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="text-sm text-purple-600 mt-2 font-medium"
            >
              Great progress!{' '}
              {validatedCount === requirements.length ? '🎉 All done!' : 'Keep going!'}
            </motion.p>
          )}
        </div>

        {/* Smart Tip */}
        {showHelpMode && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="mt-4 p-4 bg-purple-50 rounded-lg"
          >
            <p className="text-sm text-purple-700">
              <strong>💡 Tip:</strong> We use AI to understand your guidelines, even finding
              "hidden" rules that aren't explicitly stated. Green badges mean we're very confident.
              Yellow means you should double-check.
            </p>
          </motion.div>
        )}
      </div>

      {/* Search and Filter - Simplified */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search for specific rules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>
          <button
            onClick={() => setShowOnlyUnvalidated(!showOnlyUnvalidated)}
            className={`px-4 py-2 rounded-lg flex items-center gap-2 transition-colors whitespace-nowrap ${
              showOnlyUnvalidated
                ? 'bg-purple-100 text-purple-700'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Filter className="w-4 h-4" />
            {showOnlyUnvalidated ? 'Showing Unchecked Only' : 'Show All'}
          </button>
        </div>
      </div>

      {/* Requirements List - Clear and Actionable */}
      <div className="space-y-4">
        {filteredRequirements.map((requirement) => (
          <motion.div
            key={requirement.id}
            layout
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`bg-white rounded-xl shadow-md p-6 border-2 transition-all ${
              requirement.isValidated
                ? 'border-purple-200 bg-purple-50/50'
                : 'border-gray-200 hover:border-purple-300'
            }`}
          >
            {/* Header with Clear Status */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  {/* Category with intuitive label */}
                  <span
                    className={`px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1 ${CATEGORY_COLORS[requirement.category]}`}
                  >
                    {CATEGORY_ICONS[requirement.category]}
                    {CATEGORY_LABELS[requirement.category]}
                  </span>

                  {/* Confidence indicator with meaning */}
                  <span
                    className={`px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1 ${
                      requirement.confidence > 0.9
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-purple-100 text-purple-700'
                    }`}
                  >
                    {requirement.confidence > 0.9 ? '✓ High confidence' : '⚡ Please verify'}
                  </span>

                  {/* Hidden rule indicator */}
                  {requirement.isImplicit && (
                    <span className="px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium flex items-center gap-1">
                      <Sparkles className="w-3 h-3" />
                      Hidden rule found
                    </span>
                  )}
                </div>

                {/* Technical requirement */}
                <p className="text-gray-800 font-medium mb-2">{requirement.text}</p>

                {/* Plain English explanation */}
                <p className="text-gray-600 mb-3 flex items-start gap-2">
                  <span className="text-purple-600 mt-0.5">→</span>
                  <span>{requirement.plainEnglish}</span>
                </p>

                {/* Why it matters */}
                <div className="flex items-start gap-2 text-sm text-gray-700 mb-2">
                  <DollarSign className="w-4 h-4 text-purple-600 mt-0.5" />
                  <span>
                    <strong>Why this matters:</strong> {requirement.whyItMatters}
                  </span>
                </div>

                {/* Implementation effort */}
                <div className="flex items-center gap-2 text-sm text-gray-600">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <span>
                    <strong>Setup time:</strong> {requirement.timeToImplement}
                  </span>
                </div>
              </div>

              {/* Clear Actions */}
              <div className="flex flex-col gap-2 ml-4">
                {!requirement.isValidated ? (
                  <>
                    <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center gap-2 whitespace-nowrap">
                      <ThumbsUp className="w-4 h-4" />
                      Looks Good
                    </button>
                    <button className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 border border-gray-300 rounded-lg font-medium transition-colors flex items-center gap-2 whitespace-nowrap">
                      <Edit2 className="w-4 h-4" />
                      Fix This
                    </button>
                  </>
                ) : (
                  <div className="px-4 py-2 bg-purple-100 text-purple-700 rounded-lg font-medium flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" />
                    Verified ✓
                  </div>
                )}
              </div>
            </div>

            {/* Source Reference - Simplified */}
            <div className="flex items-center justify-between pt-3 border-t border-gray-200">
              <div className="flex items-center gap-4 text-sm text-gray-600">
                <span className="flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  Found in: {requirement.source}
                </span>
                <span>Page {requirement.pageNumber}</span>
              </div>
              <button className="text-sm text-purple-600 hover:text-purple-700 font-medium">
                View in document →
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Helpful Summary */}
      <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-6 text-center">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">🎉 You're Saving Tons of Time!</h3>
        <p className="text-gray-700">
          We found <strong>{requirements.length} quality rules</strong> in 30 seconds. Doing this
          manually would take <strong>{timeSaved}</strong> and might miss{' '}
          <strong>{requirements.filter((r) => r.isImplicit).length} hidden rules</strong>.
        </p>
        <button className="mt-4 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
          Continue to Next Step →
        </button>
      </div>
    </div>
  );
};

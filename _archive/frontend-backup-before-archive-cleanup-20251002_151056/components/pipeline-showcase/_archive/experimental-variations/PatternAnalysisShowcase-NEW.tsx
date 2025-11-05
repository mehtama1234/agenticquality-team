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
  Filter,
  HelpCircle,
  Info,
  Lightbulb,
  Link2,
  Plus,
  Repeat,
  RotateCcw,
  Search,
  Target,
  Trash2,
  TrendingUp,
  Zap,
} from 'lucide-react';

interface QualityPattern {
  id: string;
  name: string;
  description: string;
  type: 'accuracy' | 'consistency' | 'completeness' | 'efficiency' | 'common_issue';
  frequency: number; // How often this pattern appears
  confidence: 'high' | 'medium' | 'low';
  impact: 'critical' | 'important' | 'moderate' | 'low';
  examples: string[]; // Where this pattern was found
  recommendations: string[];
  relatedRequirements: string[]; // IDs of requirements this pattern relates to
  isUserValidated?: boolean;
  hasIssues?: boolean;
  isExpanded?: boolean;
}

interface PatternStats {
  totalPatterns: number;
  criticalPatterns: number;
  commonPatterns: number;
  processingTime: number;
  confidenceScore: number;
}

const mockStats: PatternStats = {
  totalPatterns: 12,
  criticalPatterns: 4,
  commonPatterns: 8,
  processingTime: 52,
  confidenceScore: 88,
};

const mockPatterns: QualityPattern[] = [
  {
    id: '1',
    name: 'High Accuracy Standards Everywhere',
    description:
      'Your quality rules consistently demand very high accuracy (95%+) across all annotation types',
    type: 'accuracy',
    frequency: 8,
    confidence: 'high',
    impact: 'critical',
    examples: [
      'Medical terminology: 98% accuracy required',
      'General annotations: 95% accuracy minimum',
      'Date formatting: Must be 100% consistent',
    ],
    recommendations: [
      'Create accuracy checking tools for your team',
      'Set up automated validation for common errors',
      'Provide accuracy training materials',
    ],
    relatedRequirements: ['1', '1.1', '1.2'],
    isExpanded: true,
  },
  {
    id: '2',
    name: 'Tight Deadline Pattern',
    description:
      'Most tasks have very short deadlines (24 hours or less), suggesting time pressure is a key concern',
    type: 'efficiency',
    frequency: 6,
    confidence: 'high',
    impact: 'critical',
    examples: [
      'Patient records: Complete within 24 hours',
      'Weekly reviews: Must be done every Friday',
      'Quality checks: Daily completion required',
    ],
    recommendations: [
      'Build time tracking into your workflow',
      'Create deadline reminder systems',
      'Prioritize tasks by urgency automatically',
    ],
    relatedRequirements: ['2', '3'],
    isExpanded: false,
  },
  {
    id: '3',
    name: 'Format Consistency Rules',
    description: 'Strong emphasis on consistent formatting, especially for dates and medical terms',
    type: 'consistency',
    frequency: 5,
    confidence: 'medium',
    impact: 'important',
    examples: [
      'Date format: Always MM/DD/YYYY',
      'Medical terms: Standardized spelling required',
      'Report structure: Follow template exactly',
    ],
    recommendations: [
      'Use format validation tools',
      'Create style guide templates',
      'Add auto-formatting where possible',
    ],
    relatedRequirements: ['1.2'],
    isExpanded: false,
  },
  {
    id: '4',
    name: 'Missing Section Information',
    description: 'Several sections appear to have incomplete quality requirements',
    type: 'completeness',
    frequency: 3,
    confidence: 'low',
    impact: 'moderate',
    examples: [
      'Section 4: Vague quality standards',
      'Appendix: Missing review criteria',
      'Process steps: Unclear completion rules',
    ],
    recommendations: [
      'Review and clarify incomplete sections',
      'Add specific quality criteria',
      'Define clear completion standards',
    ],
    relatedRequirements: ['4'],
    hasIssues: true,
    isExpanded: false,
  },
  {
    id: '5',
    name: 'Manual Review Dependency',
    description: 'Many quality checks require manual human review instead of automated validation',
    type: 'efficiency',
    frequency: 7,
    confidence: 'medium',
    impact: 'important',
    examples: [
      'Quality metrics: Manual weekly review',
      'Accuracy checks: Human verification needed',
      'Completeness: Manual inspection required',
    ],
    recommendations: [
      'Identify opportunities for automation',
      'Create automated pre-checks',
      'Build quality dashboards for easier review',
    ],
    relatedRequirements: ['3'],
    isExpanded: false,
  },
];

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'accuracy':
      return <Target className="w-4 h-4" />;
    case 'consistency':
      return <Repeat className="w-4 h-4" />;
    case 'completeness':
      return <CheckCircle className="w-4 h-4" />;
    case 'efficiency':
      return <Zap className="w-4 h-4" />;
    case 'common_issue':
      return <AlertTriangle className="w-4 h-4" />;
    default:
      return <TrendingUp className="w-4 h-4" />;
  }
};

const getTypeColor = (type: string) => {
  switch (type) {
    case 'accuracy':
      return 'text-purple-600 bg-purple-100';
    case 'consistency':
      return 'text-purple-600 bg-purple-100';
    case 'completeness':
      return 'text-purple-600 bg-purple-100';
    case 'efficiency':
      return 'text-purple-600 bg-purple-100';
    case 'common_issue':
      return 'text-purple-600 bg-purple-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

const getImpactColor = (impact: string) => {
  switch (impact) {
    case 'critical':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'important':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'moderate':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'low':
      return 'text-gray-700 bg-gray-100 border-gray-200';
    default:
      return 'text-gray-700 bg-gray-100 border-gray-200';
  }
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
      return 'Very sure';
    case 'medium':
      return 'Pretty sure';
    case 'low':
      return 'Please check';
  }
};

export const PatternAnalysisShowcaseNew: React.FC = () => {
  const [patterns, setPatterns] = useState<QualityPattern[]>(mockPatterns);
  const [editingPattern, setEditingPattern] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [filter, setFilter] = useState<'all' | 'critical' | 'issues'>('all');
  const [showDetails, setShowDetails] = useState(false);

  const togglePattern = (patternId: string) => {
    setPatterns((prev) =>
      prev.map((pattern) =>
        pattern.id === patternId ? { ...pattern, isExpanded: !pattern.isExpanded } : pattern
      )
    );
  };

  const validatePattern = (patternId: string) => {
    setPatterns((prev) =>
      prev.map((pattern) =>
        pattern.id === patternId
          ? { ...pattern, isUserValidated: !pattern.isUserValidated }
          : pattern
      )
    );
  };

  const updatePattern = (patternId: string, field: string, value: string) => {
    setPatterns((prev) =>
      prev.map((pattern) =>
        pattern.id === patternId ? { ...pattern, [field]: value, isUserValidated: true } : pattern
      )
    );
    setEditingPattern(null);
  };

  const removePattern = (patternId: string) => {
    setPatterns((prev) => prev.filter((pattern) => pattern.id !== patternId));
  };

  const addPattern = () => {
    const newPattern: QualityPattern = {
      id: `new-${Date.now()}`,
      name: 'New Pattern',
      description: 'Describe the pattern you noticed',
      type: 'consistency',
      frequency: 1,
      confidence: 'low',
      impact: 'moderate',
      examples: ['Add examples here'],
      recommendations: ['Add recommendations here'],
      relatedRequirements: [],
      isUserValidated: true,
    };
    setPatterns((prev) => [...prev, newPattern]);
    setEditingPattern(newPattern.id);
  };

  const filteredPatterns = patterns.filter((pattern) => {
    if (filter === 'critical') return pattern.impact === 'critical';
    if (filter === 'issues') return pattern.hasIssues || pattern.confidence === 'low';
    return true;
  });

  const patternsWithIssues = patterns.filter((p) => p.hasIssues || p.confidence === 'low').length;
  const validatedPatterns = patterns.filter((p) => p.isUserValidated).length;
  const criticalPatterns = patterns.filter((p) => p.impact === 'critical').length;

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-green-50 to-teal-50 rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">🔍 We Found Quality Patterns</h2>
            <p className="text-lg text-gray-700 mb-4">
              Discovered{' '}
              <span className="font-semibold text-purple-700">
                {mockStats.totalPatterns} key patterns
              </span>{' '}
              in your quality rules.{' '}
              <span className="font-semibold text-purple-700">{criticalPatterns} patterns</span>{' '}
              need immediate attention.
            </p>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-purple-600" />
              <span>Patterns identified and analyzed</span>
              {patternsWithIssues > 0 && (
                <>
                  <span>•</span>
                  <AlertCircle className="w-4 h-4 text-purple-500" />
                  <span>{patternsWithIssues} patterns need your review</span>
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
                    <li>• Analyzed all your quality rules to find common themes</li>
                    <li>• Identified what types of quality matter most to you</li>
                    <li>• Found potential problems or gaps in your requirements</li>
                    <li>• Created recommendations to improve your quality system</li>
                  </ul>
                  <p className="mt-2 text-purple-700">
                    <strong>Your turn:</strong> Review the patterns and recommendations. Validate
                    the ones that make sense for your work.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Pattern Analysis Summary</h3>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <TrendingUp className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.totalPatterns}</p>
            <p className="text-sm text-gray-600">Patterns Found</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{criticalPatterns}</p>
            <p className="text-sm text-gray-600">Critical Issues</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Repeat className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.commonPatterns}</p>
            <p className="text-sm text-gray-600">Common Themes</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <CheckCircle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.confidenceScore}%</p>
            <p className="text-sm text-gray-600">Confidence</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Clock className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.processingTime}s</p>
            <p className="text-sm text-gray-600">Analysis Time</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Patterns List */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Quality Patterns We Discovered</h3>
            <div className="flex items-center gap-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
              >
                <option value="all">All Patterns ({patterns.length})</option>
                <option value="critical">Critical Only ({criticalPatterns})</option>
                <option value="issues">Need Review ({patternsWithIssues})</option>
              </select>
              <button
                onClick={addPattern}
                className="px-3 py-1.5 text-sm bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Pattern
              </button>
            </div>
          </div>

          {/* Helper Text */}
          <div className="mb-4 p-3 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-800">
              💡 <strong>Understanding patterns:</strong> Red patterns are critical issues that need
              fixing. Orange patterns are opportunities for improvement. Green patterns are things
              you're doing well.
            </p>
          </div>

          {/* Patterns */}
          <div className="space-y-3">
            {filteredPatterns.map((pattern) => (
              <motion.div
                key={pattern.id}
                layout
                className={`border rounded-lg transition-all ${
                  pattern.hasIssues || pattern.confidence === 'low'
                    ? 'border-purple-200 bg-purple-50'
                    : pattern.isUserValidated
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
                        onClick={() => togglePattern(pattern.id)}
                        className="p-1 text-gray-400 hover:text-gray-600 mt-0.5"
                      >
                        {pattern.isExpanded ? (
                          <ChevronDown className="w-4 h-4" />
                        ) : (
                          <ChevronRight className="w-4 h-4" />
                        )}
                      </button>

                      {/* Type Icon */}
                      <div className={`p-1.5 rounded ${getTypeColor(pattern.type)} mt-0.5`}>
                        {getTypeIcon(pattern.type)}
                      </div>

                      {/* Pattern Info */}
                      <div className="flex-1">
                        {editingPattern === pattern.id ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              defaultValue={pattern.name}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500"
                              onBlur={(e) => updatePattern(pattern.id, 'name', e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  updatePattern(pattern.id, 'name', e.currentTarget.value);
                                }
                              }}
                              autoFocus
                            />
                            <textarea
                              defaultValue={pattern.description}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-green-500 text-sm"
                              rows={2}
                              onBlur={(e) =>
                                updatePattern(pattern.id, 'description', e.target.value)
                              }
                            />
                          </div>
                        ) : (
                          <div>
                            <h4
                              className={`font-medium cursor-pointer hover:text-purple-600 ${
                                pattern.isUserValidated ? 'text-purple-700' : 'text-gray-900'
                              }`}
                              onDoubleClick={() => setEditingPattern(pattern.id)}
                            >
                              {pattern.name}
                              {pattern.isUserValidated && (
                                <span className="text-purple-500 ml-1">✓</span>
                              )}
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">{pattern.description}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                              <span className="flex items-center gap-1">
                                <Repeat className="w-3 h-3" />
                                Found {pattern.frequency} times
                              </span>
                              <span>•</span>
                              <span className="capitalize">{pattern.type} pattern</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Badges & Actions */}
                    <div className="flex items-start gap-2 ml-3">
                      {/* Impact Badge */}
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium border ${getImpactColor(pattern.impact)}`}
                      >
                        {pattern.impact}
                      </span>

                      {/* Confidence Badge */}
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(pattern.confidence)}`}
                      >
                        {getConfidenceLabel(pattern.confidence)}
                      </span>

                      {/* Issue Warning */}
                      {(pattern.hasIssues || pattern.confidence === 'low') && (
                        <AlertCircle
                          className="w-4 h-4 text-purple-500 mt-0.5"
                          title="Needs review"
                        />
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => validatePattern(pattern.id)}
                          className={`p-1 ${pattern.isUserValidated ? 'text-purple-600' : 'text-gray-400 hover:text-purple-600'}`}
                          title={pattern.isUserValidated ? 'Validated' : 'Validate pattern'}
                        >
                          <CheckCircle className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => setEditingPattern(pattern.id)}
                          className="p-1 text-gray-400 hover:text-purple-600"
                          title="Edit pattern"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removePattern(pattern.id)}
                          className="p-1 text-gray-400 hover:text-purple-600"
                          title="Remove pattern"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Expanded Details */}
                  <AnimatePresence>
                    {pattern.isExpanded && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-4 pt-3 border-t border-gray-200"
                      >
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                          {/* Examples */}
                          <div>
                            <h5 className="text-sm font-medium text-gray-900 mb-2">
                              Examples we found:
                            </h5>
                            <div className="space-y-1">
                              {pattern.examples.map((example, idx) => (
                                <div
                                  key={idx}
                                  className="text-sm text-gray-600 pl-3 border-l-2 border-gray-200"
                                >
                                  "{example}"
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Recommendations */}
                          <div>
                            <h5 className="text-sm font-medium text-gray-900 mb-2">
                              Our recommendations:
                            </h5>
                            <div className="space-y-1">
                              {pattern.recommendations.map((recommendation, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-start gap-2 text-sm text-gray-600"
                                >
                                  <Lightbulb className="w-3 h-3 text-purple-600 mt-0.5 flex-shrink-0" />
                                  <span>{recommendation}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        </div>

                        {/* Related Requirements */}
                        {pattern.relatedRequirements.length > 0 && (
                          <div className="mt-3 p-2 bg-gray-50 rounded">
                            <div className="flex items-center gap-2 text-sm">
                              <Link2 className="w-4 h-4 text-gray-500" />
                              <span className="text-gray-700">
                                Related to {pattern.relatedRequirements.length} quality rule
                                {pattern.relatedRequirements.length > 1 ? 's' : ''}
                              </span>
                            </div>
                          </div>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>

                  {/* Issue Description */}
                  {(pattern.hasIssues || pattern.confidence === 'low') && (
                    <div className="mt-3 p-2 bg-purple-100 rounded border border-purple-200">
                      <p className="text-sm text-purple-800">
                        <strong>Needs attention:</strong>{' '}
                        {pattern.confidence === 'low'
                          ? "We're not completely sure about this pattern. Please verify if it's accurate."
                          : 'This pattern indicates a potential issue that should be addressed.'}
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
              {validatedPatterns > 0 && (
                <span className="flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-purple-600" />
                  {validatedPatterns} patterns validated
                </span>
              )}
              {patternsWithIssues > 0 && (
                <span className="flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-purple-500" />
                  {patternsWithIssues} need review
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setPatterns(mockPatterns)}
                className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center gap-1">
                <Download className="w-4 h-4" />
                Export Analysis
              </button>
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Pattern Distribution */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Pattern Distribution</h4>

            <div className="space-y-3">
              {['accuracy', 'efficiency', 'consistency', 'completeness', 'common_issue'].map(
                (type) => {
                  const count = patterns.filter((p) => p.type === type).length;
                  const percentage = Math.round((count / patterns.length) * 100);
                  return (
                    <div key={type}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-2">
                          <div className={`p-1 rounded ${getTypeColor(type)}`}>
                            {getTypeIcon(type)}
                          </div>
                          <span className="text-sm capitalize">{type.replace('_', ' ')}</span>
                        </div>
                        <span className="text-sm font-medium">{count}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5">
                        <div
                          className="bg-purple-600 h-1.5 rounded-full transition-all duration-300"
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  );
                }
              )}
            </div>
          </div>

          {/* Status Summary */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Analysis Summary</h4>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total patterns</span>
                <span className="font-medium text-gray-900">{patterns.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Critical patterns</span>
                <span className="font-medium text-purple-600">{criticalPatterns}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Validated</span>
                <span className="font-medium text-purple-600">{validatedPatterns}</span>
              </div>
              {patternsWithIssues > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Need review</span>
                  <span className="font-medium text-purple-600">{patternsWithIssues}</span>
                </div>
              )}
            </div>

            {patternsWithIssues === 0 && criticalPatterns === 0 ? (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 text-purple-700">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Great patterns!</span>
                </div>
                <p className="text-sm text-purple-600 mt-1">
                  Your quality system shows good patterns and structure.
                </p>
              </div>
            ) : (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 text-purple-700">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Action needed!</span>
                </div>
                <p className="text-sm text-purple-600 mt-1">
                  {criticalPatterns > 0
                    ? `${criticalPatterns} critical patterns need immediate attention.`
                    : `${patternsWithIssues} patterns need your review.`}
                </p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Quick Actions</h4>

            <div className="space-y-2">
              <button
                onClick={() => setShowDetails(!showDetails)}
                className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
              >
                {showDetails ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showDetails ? 'Hide' : 'Show'} Pattern Details
              </button>
              <button className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2">
                <Search className="w-4 h-4" />
                Search Patterns
              </button>
              <button className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2">
                <Filter className="w-4 h-4" />
                Filter by Type
              </button>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-br from-teal-50 to-green-50 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 mb-2">What's Next?</h4>
            <p className="text-sm text-gray-700 mb-3">
              We'll use these patterns to validate your quality requirements and make sure
              everything works together perfectly.
            </p>
            <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
              Validate Requirements →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PatternAnalysisShowcaseNew;

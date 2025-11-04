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
  FileText,
  HelpCircle,
  Info,
  Lightbulb,
  MessageSquare,
  Plus,
  RotateCcw,
  Search,
  Tag,
  Target,
  Trash2,
} from 'lucide-react';

interface Requirement {
  id: string;
  title: string;
  description: string;
  type: 'accuracy' | 'completeness' | 'consistency' | 'formatting' | 'deadline' | 'process';
  priority: 'critical' | 'important' | 'optional';
  confidence: 'high' | 'medium' | 'low';
  source: string; // Page reference
  isUserEdited?: boolean;
  hasIssues?: boolean;
  children?: Requirement[];
  isExpanded?: boolean;
}

interface ExtractionStats {
  totalRequirements: number;
  criticalRequirements: number;
  sectionsProcessed: number;
  processingTime: number;
  confidenceScore: number;
}

const mockStats: ExtractionStats = {
  totalRequirements: 23,
  criticalRequirements: 8,
  sectionsProcessed: 12,
  processingTime: 45,
  confidenceScore: 85,
};

const mockRequirements: Requirement[] = [
  {
    id: '1',
    title: 'Accuracy must be at least 95%',
    description:
      'All annotations must achieve a minimum accuracy rate of 95% when compared to expert review',
    type: 'accuracy',
    priority: 'critical',
    confidence: 'high',
    source: 'Page 4, Section 2.1',
    isExpanded: true,
    children: [
      {
        id: '1.1',
        title: 'Medical terminology accuracy: 98%',
        description: 'Specific requirement for medical term annotations',
        type: 'accuracy',
        priority: 'critical',
        confidence: 'high',
        source: 'Page 4',
      },
      {
        id: '1.2',
        title: 'Date format consistency required',
        description: 'All dates must follow MM/DD/YYYY format',
        type: 'formatting',
        priority: 'important',
        confidence: 'medium',
        source: 'Page 5',
      },
    ],
  },
  {
    id: '2',
    title: 'Complete all patient records within 24 hours',
    description: 'Each batch of patient records must be fully processed within one business day',
    type: 'deadline',
    priority: 'critical',
    confidence: 'high',
    source: 'Page 7, Section 3.2',
    isExpanded: false,
  },
  {
    id: '3',
    title: 'Review quality metrics weekly',
    description: 'Quality metrics must be calculated and reviewed every Friday',
    type: 'process',
    priority: 'important',
    confidence: 'medium',
    source: 'Page 12, Section 5.1',
    hasIssues: true,
    isExpanded: false,
  },
  {
    id: '4',
    title: 'Missing section requirements',
    description: 'Some requirements may be missing from Section 4',
    type: 'completeness',
    priority: 'optional',
    confidence: 'low',
    source: 'Section 4 (unclear)',
    hasIssues: true,
    isExpanded: false,
  },
];

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'accuracy':
      return <Target className="w-4 h-4" />;
    case 'completeness':
      return <CheckCircle className="w-4 h-4" />;
    case 'consistency':
      return <Search className="w-4 h-4" />;
    case 'formatting':
      return <FileText className="w-4 h-4" />;
    case 'deadline':
      return <Clock className="w-4 h-4" />;
    case 'process':
      return <MessageSquare className="w-4 h-4" />;
    default:
      return <Tag className="w-4 h-4" />;
  }
};

const getTypeColor = (type: string) => {
  switch (type) {
    case 'accuracy':
      return 'text-purple-600 bg-purple-100';
    case 'completeness':
      return 'text-purple-600 bg-purple-100';
    case 'consistency':
      return 'text-purple-600 bg-purple-100';
    case 'formatting':
      return 'text-gray-600 bg-gray-100';
    case 'deadline':
      return 'text-purple-600 bg-purple-100';
    case 'process':
      return 'text-purple-600 bg-purple-100';
    default:
      return 'text-gray-600 bg-gray-100';
  }
};

const getPriorityColor = (priority: string) => {
  switch (priority) {
    case 'critical':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'important':
      return 'text-purple-700 bg-purple-100 border-purple-200';
    case 'optional':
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

export const RequirementsExtractionShowcaseNew: React.FC = () => {
  const [requirements, setRequirements] = useState<Requirement[]>(mockRequirements);
  const [showDocRef, setShowDocRef] = useState(false);
  const [editingReq, setEditingReq] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [filter, setFilter] = useState<'all' | 'critical' | 'issues'>('all');

  const toggleRequirement = (reqId: string) => {
    setRequirements((prev) =>
      prev.map((req) => (req.id === reqId ? { ...req, isExpanded: !req.isExpanded } : req))
    );
  };

  const updateRequirement = (reqId: string, field: string, value: string) => {
    setRequirements((prev) =>
      prev.map((req) => (req.id === reqId ? { ...req, [field]: value, isUserEdited: true } : req))
    );
    setEditingReq(null);
  };

  const removeRequirement = (reqId: string) => {
    setRequirements((prev) => prev.filter((req) => req.id !== reqId));
  };

  const addRequirement = () => {
    const newReq: Requirement = {
      id: `new-${Date.now()}`,
      title: 'New Requirement',
      description: 'Add description here',
      type: 'process',
      priority: 'important',
      confidence: 'low',
      source: 'User added',
      isUserEdited: true,
    };
    setRequirements((prev) => [...prev, newReq]);
    setEditingReq(newReq.id);
  };

  const filteredRequirements = requirements.filter((req) => {
    if (filter === 'critical') return req.priority === 'critical';
    if (filter === 'issues') return req.hasIssues || req.confidence === 'low';
    return true;
  });

  const requirementsWithIssues = requirements.filter(
    (r) => r.hasIssues || r.confidence === 'low'
  ).length;
  const userEditedReqs = requirements.filter((r) => r.isUserEdited).length;
  const criticalReqs = requirements.filter((r) => r.priority === 'critical').length;

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">
              📋 We Found Your Quality Rules
            </h2>
            <p className="text-lg text-gray-700 mb-4">
              Discovered{' '}
              <span className="font-semibold text-purple-700">
                {mockStats.totalRequirements} quality rules
              </span>{' '}
              from your document, including{' '}
              <span className="font-semibold text-purple-700">
                {mockStats.criticalRequirements} critical requirements
              </span>{' '}
              that must be followed
            </p>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-purple-600" />
              <span>Rules organized and ready to use</span>
              {requirementsWithIssues > 0 && (
                <>
                  <span>•</span>
                  <AlertCircle className="w-4 h-4 text-purple-500" />
                  <span>{requirementsWithIssues} rules need your review</span>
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
                    <li>• Read through all sections looking for rules and requirements</li>
                    <li>• Identified what must be done vs. what's optional</li>
                    <li>• Found deadlines, accuracy targets, and quality standards</li>
                    <li>• Organized everything by importance and type</li>
                  </ul>
                  <p className="mt-2 text-purple-700">
                    <strong>Your turn:</strong> Review the rules, especially the ones marked as
                    "Please check" or with warning icons.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Rules Summary</h3>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.totalRequirements}</p>
            <p className="text-sm text-gray-600">Total Rules</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <AlertTriangle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{criticalReqs}</p>
            <p className="text-sm text-gray-600">Critical Rules</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <CheckCircle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.confidenceScore}%</p>
            <p className="text-sm text-gray-600">Confidence</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Clock className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.processingTime}s</p>
            <p className="text-sm text-gray-600">Processing Time</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Requirements List */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">Quality Rules We Found</h3>
            <div className="flex items-center gap-2">
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as any)}
                className="px-3 py-1.5 text-sm border border-gray-300 rounded-lg"
              >
                <option value="all">All Rules ({requirements.length})</option>
                <option value="critical">Critical Only ({criticalReqs})</option>
                <option value="issues">Need Review ({requirementsWithIssues})</option>
              </select>
              <button
                onClick={addRequirement}
                className="px-3 py-1.5 text-sm bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Rule
              </button>
            </div>
          </div>

          {/* Helper Text */}
          <div className="mb-4 p-3 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-800">
              💡 <strong>Quick tip:</strong> Critical rules (red) must be followed. Important rules
              (orange) should be followed. Optional rules (gray) are nice to have. Click any rule to
              see more details.
            </p>
          </div>

          {/* Requirements */}
          <div className="space-y-3">
            {filteredRequirements.map((requirement) => (
              <motion.div
                key={requirement.id}
                layout
                className={`border rounded-lg transition-all ${
                  requirement.hasIssues || requirement.confidence === 'low'
                    ? 'border-purple-200 bg-purple-50'
                    : requirement.isUserEdited
                      ? 'border-purple-200 bg-purple-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="p-4">
                  <div className="flex items-start justify-between">
                    {/* Main Content */}
                    <div className="flex items-start gap-3 flex-1">
                      {/* Expand/Collapse */}
                      {requirement.children && (
                        <button
                          onClick={() => toggleRequirement(requirement.id)}
                          className="p-1 text-gray-400 hover:text-gray-600 mt-0.5"
                        >
                          {requirement.isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      )}

                      {/* Type Icon */}
                      <div className={`p-1.5 rounded ${getTypeColor(requirement.type)} mt-0.5`}>
                        {getTypeIcon(requirement.type)}
                      </div>

                      {/* Title & Description */}
                      <div className="flex-1">
                        {editingReq === requirement.id ? (
                          <div className="space-y-2">
                            <input
                              type="text"
                              defaultValue={requirement.title}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                              onBlur={(e) =>
                                updateRequirement(requirement.id, 'title', e.target.value)
                              }
                              onKeyDown={(e) => {
                                if (e.key === 'Enter') {
                                  updateRequirement(requirement.id, 'title', e.currentTarget.value);
                                }
                              }}
                              autoFocus
                            />
                            <textarea
                              defaultValue={requirement.description}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500 text-sm"
                              rows={2}
                              onBlur={(e) =>
                                updateRequirement(requirement.id, 'description', e.target.value)
                              }
                            />
                          </div>
                        ) : (
                          <div>
                            <h4
                              className={`font-medium cursor-pointer hover:text-purple-600 ${
                                requirement.isUserEdited ? 'text-purple-700' : 'text-gray-900'
                              }`}
                              onDoubleClick={() => setEditingReq(requirement.id)}
                            >
                              {requirement.title}
                              {requirement.isUserEdited && (
                                <span className="text-purple-500 ml-1">✏️</span>
                              )}
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">{requirement.description}</p>
                            <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                              <span>Found in: {requirement.source}</span>
                              <span>•</span>
                              <span className="capitalize">{requirement.type} rule</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Badges & Actions */}
                    <div className="flex items-start gap-2 ml-3">
                      {/* Priority Badge */}
                      <span
                        className={`px-2 py-1 rounded text-xs font-medium border ${getPriorityColor(requirement.priority)}`}
                      >
                        {requirement.priority}
                      </span>

                      {/* Confidence Badge */}
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(requirement.confidence)}`}
                      >
                        {getConfidenceLabel(requirement.confidence)}
                      </span>

                      {/* Issue Warning */}
                      {(requirement.hasIssues || requirement.confidence === 'low') && (
                        <AlertCircle
                          className="w-4 h-4 text-purple-500 mt-0.5"
                          title="Needs review"
                        />
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingReq(requirement.id)}
                          className="p-1 text-gray-400 hover:text-purple-600"
                          title="Edit requirement"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeRequirement(requirement.id)}
                          className="p-1 text-gray-400 hover:text-purple-600"
                          title="Remove requirement"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Issue Description */}
                  {(requirement.hasIssues || requirement.confidence === 'low') && (
                    <div className="mt-3 p-2 bg-purple-100 rounded border border-purple-200">
                      <p className="text-sm text-purple-800">
                        <strong>Needs attention:</strong>{' '}
                        {requirement.confidence === 'low'
                          ? "We're not completely sure about this rule. Please verify it's correct."
                          : 'This rule has unclear details or may need more information.'}
                      </p>
                    </div>
                  )}

                  {/* Sub-requirements */}
                  <AnimatePresence>
                    {requirement.isExpanded && requirement.children && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 ml-6 space-y-2"
                      >
                        {requirement.children.map((child) => (
                          <div
                            key={child.id}
                            className="flex items-center justify-between p-2 bg-gray-50 rounded"
                          >
                            <div className="flex items-center gap-2">
                              <div className={`p-1 rounded ${getTypeColor(child.type)}`}>
                                {getTypeIcon(child.type)}
                              </div>
                              <div>
                                <span className="text-sm font-medium text-gray-700">
                                  {child.title}
                                </span>
                                <p className="text-xs text-gray-500">{child.source}</p>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <span
                                className={`px-2 py-0.5 rounded text-xs ${getPriorityColor(child.priority)}`}
                              >
                                {child.priority}
                              </span>
                              <span
                                className={`px-2 py-0.5 rounded-full text-xs ${getConfidenceColor(child.confidence)}`}
                              >
                                {getConfidenceLabel(child.confidence)}
                              </span>
                            </div>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Actions */}
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex items-center gap-4 text-sm text-gray-600">
              {userEditedReqs > 0 && (
                <span className="flex items-center gap-1">
                  <Edit2 className="w-4 h-4 text-purple-600" />
                  {userEditedReqs} rules edited
                </span>
              )}
              {requirementsWithIssues > 0 && (
                <span className="flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-purple-500" />
                  {requirementsWithIssues} need review
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setRequirements(mockRequirements)}
                className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center gap-1">
                <Download className="w-4 h-4" />
                Export Rules
              </button>
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* Document Reference */}
          {showDocRef && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="font-semibold text-gray-900 mb-3">Document Reference</h4>
              <div className="bg-gray-100 rounded-lg p-8 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600">Original document view</p>
                <p className="text-sm text-gray-500 mt-1">Click rules to highlight source</p>
              </div>
            </div>
          )}

          {/* Status Summary */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Rules Summary</h4>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total found</span>
                <span className="font-medium text-gray-900">{requirements.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Critical rules</span>
                <span className="font-medium text-purple-600">{criticalReqs}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Ready to use</span>
                <span className="font-medium text-purple-600">
                  {requirements.filter((r) => !r.hasIssues && r.confidence !== 'low').length}
                </span>
              </div>
              {requirementsWithIssues > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Need review</span>
                  <span className="font-medium text-purple-600">{requirementsWithIssues}</span>
                </div>
              )}
            </div>

            {requirementsWithIssues === 0 ? (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 text-purple-700">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">All set!</span>
                </div>
                <p className="text-sm text-purple-600 mt-1">
                  All quality rules are clear and ready to use.
                </p>
              </div>
            ) : (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 text-purple-700">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Almost there!</span>
                </div>
                <p className="text-sm text-purple-600 mt-1">
                  Please review {requirementsWithIssues} rules marked with warnings.
                </p>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Quick Actions</h4>

            <div className="space-y-2">
              <button
                onClick={() => setShowDocRef(!showDocRef)}
                className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2"
              >
                {showDocRef ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showDocRef ? 'Hide' : 'Show'} Document
              </button>
              <button className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2">
                <Search className="w-4 h-4" />
                Search Rules
              </button>
              <button className="w-full px-3 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 rounded-lg transition-colors flex items-center gap-2">
                <Tag className="w-4 h-4" />
                Group by Type
              </button>
            </div>
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 mb-2">What's Next?</h4>
            <p className="text-sm text-gray-700 mb-3">
              We'll use these quality rules to create smart assistants that help your team follow
              them perfectly.
            </p>
            <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
              Create Smart Assistants →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RequirementsExtractionShowcaseNew;

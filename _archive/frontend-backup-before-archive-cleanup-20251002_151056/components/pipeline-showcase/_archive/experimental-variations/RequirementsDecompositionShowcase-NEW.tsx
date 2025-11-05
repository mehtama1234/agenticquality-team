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
  GitBranch,
  HelpCircle,
  Info,
  Lightbulb,
  Link2,
  MessageSquare,
  Move,
  Play,
  Plus,
  RotateCcw,
  Target,
  Trash2,
  Users,
} from 'lucide-react';

interface RequirementNode {
  id: string;
  title: string;
  description: string;
  type: 'main' | 'sub' | 'detail';
  level: number;
  parentId?: string;
  children?: string[];
  status: 'complete' | 'needs_attention' | 'missing';
  confidence: 'very_sure' | 'pretty_sure' | 'please_check';
  whoNeeds: string;
  howToCheck: string;
  source: string;
  priority: 'high' | 'medium' | 'low';
}

interface HierarchyView {
  showSubrequirements: boolean;
  showDetails: boolean;
  groupBy: 'priority' | 'who' | 'complexity';
}

const RequirementsDecompositionShowcaseNew: React.FC = () => {
  const [expandedNode, setExpandedNode] = useState<string | null>('req1');
  const [editingNode, setEditingNode] = useState<string | null>(null);
  const [showGuidance, setShowGuidance] = useState(true);
  const [hierarchyView, setHierarchyView] = useState<HierarchyView>({
    showSubrequirements: true,
    showDetails: false,
    groupBy: 'priority',
  });

  const [requirements, setRequirements] = useState<RequirementNode[]>([
    {
      id: 'req1',
      title: 'Document Must Be Complete',
      description: 'Every section needs to be filled out properly',
      type: 'main',
      level: 1,
      children: ['req1a', 'req1b'],
      status: 'complete',
      confidence: 'very_sure',
      whoNeeds: 'Quality reviewer',
      howToCheck: 'Go through each section, check no blanks',
      source: 'Page 3, Section 1.2',
      priority: 'high',
    },
    {
      id: 'req1a',
      title: 'All Headers Filled In',
      description: 'No empty title or heading sections',
      type: 'sub',
      level: 2,
      parentId: 'req1',
      children: ['req1a1'],
      status: 'complete',
      confidence: 'very_sure',
      whoNeeds: 'Writer',
      howToCheck: 'Scan for empty headers',
      source: 'Page 3, bullet point 1',
      priority: 'high',
    },
    {
      id: 'req1a1',
      title: 'Headers Use Clear Language',
      description: 'No jargon or confusing terms in section titles',
      type: 'detail',
      level: 3,
      parentId: 'req1a',
      status: 'needs_attention',
      confidence: 'pretty_sure',
      whoNeeds: 'Editor',
      howToCheck: 'Read each header, ask "would anyone understand this?"',
      source: 'Inferred from writing style guide',
      priority: 'medium',
    },
    {
      id: 'req1b',
      title: 'Examples Are Included',
      description: 'Every rule has at least one real example',
      type: 'sub',
      level: 2,
      parentId: 'req1',
      status: 'missing',
      confidence: 'please_check',
      whoNeeds: 'Subject expert',
      howToCheck: 'Count examples per rule, should be 1+',
      source: 'Page 8, quality checklist',
      priority: 'high',
    },
    {
      id: 'req2',
      title: 'Writing Must Be Clear',
      description: 'Anyone should understand it on first read',
      type: 'main',
      level: 1,
      children: ['req2a', 'req2b'],
      status: 'needs_attention',
      confidence: 'pretty_sure',
      whoNeeds: 'Plain language reviewer',
      howToCheck: 'Read aloud, check if it flows naturally',
      source: 'Page 15, Communication Standards',
      priority: 'high',
    },
    {
      id: 'req2a',
      title: 'Short Sentences',
      description: 'Most sentences under 20 words',
      type: 'sub',
      level: 2,
      parentId: 'req2',
      status: 'complete',
      confidence: 'very_sure',
      whoNeeds: 'Editor',
      howToCheck: 'Count words in sentences',
      source: 'Page 15, writing guidelines',
      priority: 'medium',
    },
    {
      id: 'req2b',
      title: 'No Technical Jargon',
      description: 'Explain technical terms in simple words',
      type: 'sub',
      level: 2,
      parentId: 'req2',
      status: 'needs_attention',
      confidence: 'very_sure',
      whoNeeds: 'Subject expert + Plain language reviewer',
      howToCheck: 'Highlight technical terms, check if explained',
      source: 'Page 16, accessibility requirements',
      priority: 'high',
    },
  ]);

  const getStatusIcon = (status: 'complete' | 'needs_attention' | 'missing') => {
    switch (status) {
      case 'complete':
        return <CheckCircle className="h-4 w-4 text-purple-500" />;
      case 'needs_attention':
        return <AlertCircle className="h-4 w-4 text-purple-500" />;
      case 'missing':
        return <AlertTriangle className="h-4 w-4 text-purple-500" />;
    }
  };

  const getStatusLabel = (status: 'complete' | 'needs_attention' | 'missing') => {
    switch (status) {
      case 'complete':
        return 'Looks good';
      case 'needs_attention':
        return 'Needs work';
      case 'missing':
        return 'Missing';
    }
  };

  const getConfidenceIcon = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
    switch (confidence) {
      case 'very_sure':
        return <CheckCircle className="h-3 w-3 text-purple-500" />;
      case 'pretty_sure':
        return <AlertCircle className="h-3 w-3 text-purple-500" />;
      case 'please_check':
        return <AlertTriangle className="h-3 w-3 text-purple-500" />;
    }
  };

  const getConfidenceLabel = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
    switch (confidence) {
      case 'very_sure':
        return 'Very sure';
      case 'pretty_sure':
        return 'Pretty sure';
      case 'please_check':
        return 'Please check';
    }
  };

  const getPriorityColor = (priority: 'high' | 'medium' | 'low') => {
    switch (priority) {
      case 'high':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'medium':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'low':
        return 'text-purple-600 bg-purple-50 border-purple-200';
    }
  };

  const getTypeIndentation = (level: number) => {
    return `pl-${Math.min(level * 6, 24)}`;
  };

  const filterRequirements = () => {
    let filtered = [...requirements];

    if (!hierarchyView.showSubrequirements) {
      filtered = filtered.filter((req) => req.level === 1);
    }

    if (!hierarchyView.showDetails) {
      filtered = filtered.filter((req) => req.level <= 2);
    }

    // Sort by groupBy preference
    if (hierarchyView.groupBy === 'priority') {
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      filtered.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);
    } else if (hierarchyView.groupBy === 'who') {
      filtered.sort((a, b) => a.whoNeeds.localeCompare(b.whoNeeds));
    }

    return filtered;
  };

  const mainRequirements = requirements.filter((req) => req.level === 1);
  const totalCount = requirements.length;
  const completeCount = requirements.filter((req) => req.status === 'complete').length;
  const needsAttentionCount = requirements.filter((req) => req.status === 'needs_attention').length;
  const missingCount = requirements.filter((req) => req.status === 'missing').length;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-3 rounded-full">
              <GitBranch className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">
                🌳 We Broke Down Your Requirements
              </h2>
              <p className="text-gray-600 mt-1">Turned big rules into small, doable steps</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <Download className="h-4 w-4" />
              Export Tree
            </button>
            <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <RotateCcw className="h-4 w-4" />
              Refresh
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Total Steps</p>
                <p className="text-2xl font-bold text-purple-700">{totalCount}</p>
              </div>
              <GitBranch className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Complete</p>
                <p className="text-2xl font-bold text-purple-700">{completeCount}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Need Work</p>
                <p className="text-2xl font-bold text-purple-700">{needsAttentionCount}</p>
              </div>
              <AlertCircle className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Missing</p>
                <p className="text-2xl font-bold text-purple-700">{missingCount}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-purple-200" />
            </div>
          </div>
        </div>
      </div>

      {/* Guidance */}
      <AnimatePresence>
        {showGuidance && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-purple-50 rounded-xl p-6 border border-purple-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-purple-900 mb-1">How This Helps You</h3>
                  <p className="text-sm text-purple-700">
                    Big requirements can feel overwhelming. We've broken them down into small,
                    specific steps that anyone can understand and complete. Each step shows who
                    needs to do it and how to check if it's done right.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuidance(false)}
                className="text-purple-600 hover:text-purple-700"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* View Controls */}
      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h3 className="text-sm font-medium text-gray-700">View Options:</h3>
            <div className="flex items-center gap-3">
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={hierarchyView.showSubrequirements}
                  onChange={(e) =>
                    setHierarchyView((prev) => ({ ...prev, showSubrequirements: e.target.checked }))
                  }
                  className="rounded"
                />
                Show sub-steps
              </label>
              <label className="flex items-center gap-2 text-sm text-gray-600">
                <input
                  type="checkbox"
                  checked={hierarchyView.showDetails}
                  onChange={(e) =>
                    setHierarchyView((prev) => ({ ...prev, showDetails: e.target.checked }))
                  }
                  className="rounded"
                />
                Show details
              </label>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Group by:</span>
            <select
              value={hierarchyView.groupBy}
              onChange={(e) =>
                setHierarchyView((prev) => ({ ...prev, groupBy: e.target.value as any }))
              }
              className="text-sm border border-gray-300 rounded px-2 py-1"
            >
              <option value="priority">Priority</option>
              <option value="who">Who Does It</option>
              <option value="complexity">Complexity</option>
            </select>
          </div>
        </div>
      </div>

      {/* Requirements Tree */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100">
        <div className="p-6 border-b border-gray-100">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <GitBranch className="h-5 w-5 text-purple-600" />
                Requirements Breakdown
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Each requirement broken into clear, actionable steps
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button className="btn-ghost text-sm flex items-center gap-1">
                <Eye className="h-4 w-4" />
                Expand All
              </button>
              <button className="btn-primary text-sm flex items-center gap-2">
                <Plus className="h-4 w-4" />
                Add Step
              </button>
            </div>
          </div>
        </div>

        <div className="divide-y divide-gray-100">
          {filterRequirements().map((req) => (
            <div
              key={req.id}
              className={`p-6 hover:bg-gray-50 transition-colors ${getTypeIndentation(req.level)}`}
            >
              <div
                className="flex items-start justify-between cursor-pointer"
                onClick={() => setExpandedNode(expandedNode === req.id ? null : req.id)}
              >
                <div className="flex items-start gap-3 flex-1">
                  {/* Type Indicator */}
                  <div
                    className={`mt-1 ${
                      req.level === 1
                        ? 'w-4 h-4 rounded-full bg-purple-600'
                        : req.level === 2
                          ? 'w-3 h-3 rounded-full bg-purple-600 ml-2'
                          : 'w-2 h-2 rounded-full bg-gray-600 ml-4'
                    }`}
                  />

                  <div className="flex-1">
                    <h4 className="font-medium text-gray-900 flex items-center gap-2">
                      {req.title}
                      {getStatusIcon(req.status)}
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full border ${getPriorityColor(req.priority)}`}
                      >
                        {req.priority === 'high'
                          ? 'Must Do'
                          : req.priority === 'medium'
                            ? 'Should Do'
                            : 'Nice to Do'}
                      </span>
                    </h4>
                    <p className="text-sm text-gray-600 mt-1">{req.description}</p>

                    <div className="flex items-center gap-4 mt-2">
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {req.whoNeeds}
                      </span>
                      <span className="text-xs text-gray-500 flex items-center gap-1">
                        {getConfidenceIcon(req.confidence)}
                        {getConfidenceLabel(req.confidence)}
                      </span>
                      <span className="text-xs text-gray-500">From {req.source}</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs px-2 py-1 rounded ${
                      req.status === 'complete'
                        ? 'bg-purple-100 text-purple-700'
                        : req.status === 'needs_attention'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-purple-100 text-purple-700'
                    }`}
                  >
                    {getStatusLabel(req.status)}
                  </span>
                  <ChevronDown
                    className={`h-5 w-5 text-gray-400 transition-transform ${
                      expandedNode === req.id ? 'transform rotate-180' : ''
                    }`}
                  />
                </div>
              </div>

              <AnimatePresence>
                {expandedNode === req.id && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 space-y-4"
                  >
                    {/* How to Check */}
                    <div className="bg-gray-50 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-gray-700 mb-1">How to Check:</h5>
                      <p className="text-sm text-gray-600">{req.howToCheck}</p>
                    </div>

                    {/* Who Needs This */}
                    <div className="bg-purple-50 rounded-lg p-4">
                      <h5 className="text-sm font-medium text-purple-700 mb-1">Who Does This:</h5>
                      <p className="text-sm text-purple-600">{req.whoNeeds}</p>
                    </div>

                    {/* Source & Confidence */}
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-purple-50 rounded-lg p-3">
                        <h5 className="text-sm font-medium text-purple-700 mb-1">Found In:</h5>
                        <p className="text-sm text-purple-600">{req.source}</p>
                      </div>
                      <div className="bg-purple-50 rounded-lg p-3">
                        <h5 className="text-sm font-medium text-purple-700 mb-1">Confidence:</h5>
                        <div className="flex items-center gap-1">
                          {getConfidenceIcon(req.confidence)}
                          <span className="text-sm text-purple-600">
                            {getConfidenceLabel(req.confidence)}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Sub-requirements */}
                    {req.children && req.children.length > 0 && (
                      <div className="bg-purple-50 rounded-lg p-4">
                        <h5 className="text-sm font-medium text-purple-700 mb-2">Sub-steps:</h5>
                        <div className="space-y-1">
                          {req.children.map((childId) => {
                            const child = requirements.find((r) => r.id === childId);
                            return child ? (
                              <div
                                key={childId}
                                className="flex items-center gap-2 text-sm text-purple-600"
                              >
                                {getStatusIcon(child.status)}
                                <span>{child.title}</span>
                              </div>
                            ) : null;
                          })}
                        </div>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center justify-between pt-2 border-t border-gray-200">
                      <div className="flex items-center gap-2">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingNode(req.id);
                          }}
                          className="btn-ghost text-sm flex items-center gap-1"
                        >
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>
                        <button className="btn-ghost text-sm flex items-center gap-1">
                          <Link2 className="h-4 w-4" />
                          Add Sub-step
                        </button>
                        <button className="btn-ghost text-sm flex items-center gap-1">
                          <Move className="h-4 w-4" />
                          Move
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <button className="btn-ghost text-sm text-purple-600 flex items-center gap-1">
                          <CheckCircle className="h-4 w-4" />
                          Mark Complete
                        </button>
                        <button className="text-sm text-purple-600 hover:text-purple-700 flex items-center gap-1">
                          <Trash2 className="h-4 w-4" />
                          Remove
                        </button>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          ))}
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-2xl p-8 border border-purple-100">
        <div className="flex items-start gap-4">
          <div className="bg-white p-3 rounded-full shadow-sm">
            <Target className="h-6 w-6 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">Ready to Get Organized?</h3>
            <p className="text-sm text-gray-600 mb-4">
              Your requirements are now broken down into clear, actionable steps. Each person knows
              exactly what they need to do and how to check their work. You can assign tasks, track
              progress, and make sure nothing gets missed.
            </p>
            <div className="flex items-center gap-3">
              <button className="btn-primary flex items-center gap-2">
                <Play className="h-4 w-4" />
                Start Working
              </button>
              <button className="btn-secondary flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Share With Team
              </button>
              <button className="btn-ghost flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export as Checklist
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default RequirementsDecompositionShowcaseNew;

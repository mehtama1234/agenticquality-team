import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowRight,
  BarChart3,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Clock,
  Edit2,
  Eye,
  FileText,
  Filter,
  GitBranch,
  Hash,
  Layers,
  Link2,
  Package,
  Plus,
  Sparkles,
  Tag,
  Target,
  Users,
  Workflow,
  Zap,
} from 'lucide-react';

interface Requirement {
  id: string;
  text: string;
  type: 'functional' | 'quality' | 'process' | 'compliance' | 'technical';
  priority: 'critical' | 'high' | 'medium' | 'low';
  source: string;
  decomposed: boolean;
  children?: Requirement[];
  metadata?: {
    measurable: boolean;
    automated: boolean;
    effort: 'low' | 'medium' | 'high';
    dependencies?: string[];
  };
}

interface Task {
  id: string;
  title: string;
  description: string;
  requirementIds: string[];
  type: 'annotation' | 'validation' | 'review' | 'setup' | 'training';
  estimatedTime: number; // in minutes
  assignee?: string;
  tools: string[];
  sequence: number;
}

interface Workflow {
  id: string;
  name: string;
  description: string;
  tasks: Task[];
  estimatedDuration: number; // in hours
  complexity: 'simple' | 'moderate' | 'complex';
}

const mockRequirements: Requirement[] = [
  {
    id: 'req-1',
    text: 'Medical images must be annotated with 95% accuracy within 24 hours',
    type: 'quality',
    priority: 'critical',
    source: 'Section 2.1',
    decomposed: true,
    children: [
      {
        id: 'req-1.1',
        text: 'Achieve 95% accuracy in bounding box annotations',
        type: 'quality',
        priority: 'critical',
        source: 'Derived',
        decomposed: false,
        metadata: {
          measurable: true,
          automated: true,
          effort: 'low',
        },
      },
      {
        id: 'req-1.2',
        text: 'Complete annotations within 24-hour SLA',
        type: 'process',
        priority: 'high',
        source: 'Derived',
        decomposed: false,
        metadata: {
          measurable: true,
          automated: true,
          effort: 'medium',
        },
      },
      {
        id: 'req-1.3',
        text: 'Implement quality checks at annotation completion',
        type: 'process',
        priority: 'high',
        source: 'Derived',
        decomposed: false,
        metadata: {
          measurable: false,
          automated: false,
          effort: 'medium',
        },
      },
    ],
  },
  {
    id: 'req-2',
    text: 'All annotators must be certified radiologists or supervised by one',
    type: 'compliance',
    priority: 'critical',
    source: 'Section 3.4',
    decomposed: true,
    children: [
      {
        id: 'req-2.1',
        text: 'Verify radiologist certification before task assignment',
        type: 'compliance',
        priority: 'critical',
        source: 'Derived',
        decomposed: false,
        metadata: {
          measurable: true,
          automated: false,
          effort: 'low',
          dependencies: ['req-2.2'],
        },
      },
      {
        id: 'req-2.2',
        text: 'Maintain certification database with expiry tracking',
        type: 'technical',
        priority: 'high',
        source: 'Derived',
        decomposed: false,
        metadata: {
          measurable: false,
          automated: true,
          effort: 'high',
        },
      },
      {
        id: 'req-2.3',
        text: 'Implement supervised annotation workflow for non-certified staff',
        type: 'process',
        priority: 'medium',
        source: 'Derived',
        decomposed: false,
        metadata: {
          measurable: true,
          automated: false,
          effort: 'high',
        },
      },
    ],
  },
  {
    id: 'req-3',
    text: 'Implement three-stage quality control process',
    type: 'process',
    priority: 'high',
    source: 'Section 4.2',
    decomposed: true,
    children: [
      {
        id: 'req-3.1',
        text: 'Stage 1: Automated format and completeness validation',
        type: 'technical',
        priority: 'high',
        source: 'Derived',
        decomposed: false,
        metadata: {
          measurable: true,
          automated: true,
          effort: 'medium',
        },
      },
      {
        id: 'req-3.2',
        text: 'Stage 2: Peer review by experienced annotator',
        type: 'process',
        priority: 'high',
        source: 'Derived',
        decomposed: false,
        metadata: {
          measurable: true,
          automated: false,
          effort: 'medium',
          dependencies: ['req-3.1'],
        },
      },
      {
        id: 'req-3.3',
        text: 'Stage 3: Final validation by senior reviewer',
        type: 'process',
        priority: 'high',
        source: 'Derived',
        decomposed: false,
        metadata: {
          measurable: true,
          automated: false,
          effort: 'low',
          dependencies: ['req-3.2'],
        },
      },
    ],
  },
];

const mockTasks: Task[] = [
  {
    id: 'task-1',
    title: 'Initial Image Annotation',
    description: 'Annotate medical images with bounding boxes and labels',
    requirementIds: ['req-1.1', 'req-2.1'],
    type: 'annotation',
    estimatedTime: 30,
    tools: ['Annotation Tool', 'DICOM Viewer'],
    sequence: 1,
  },
  {
    id: 'task-2',
    title: 'Automated Quality Check',
    description: 'Run automated validation on annotations',
    requirementIds: ['req-3.1'],
    type: 'validation',
    estimatedTime: 5,
    tools: ['Quality Validator', 'Metrics Dashboard'],
    sequence: 2,
  },
  {
    id: 'task-3',
    title: 'Peer Review',
    description: 'Review annotations by another qualified annotator',
    requirementIds: ['req-3.2', 'req-2.3'],
    type: 'review',
    estimatedTime: 15,
    tools: ['Review Interface', 'Annotation Comparison Tool'],
    sequence: 3,
  },
  {
    id: 'task-4',
    title: 'Senior Validation',
    description: 'Final approval by senior radiologist',
    requirementIds: ['req-3.3', 'req-2.1'],
    type: 'review',
    estimatedTime: 10,
    tools: ['Validation Dashboard', 'Reporting Tool'],
    sequence: 4,
  },
];

const mockWorkflow: Workflow = {
  id: 'wf-1',
  name: 'Medical Image Annotation Workflow',
  description: 'End-to-end process for annotating medical images with quality control',
  tasks: mockTasks,
  estimatedDuration: 1.5,
  complexity: 'moderate',
};

export const RequirementsDecompositionShowcase: React.FC = () => {
  const [requirements] = useState(mockRequirements);
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(null);
  const [expandedRequirements, setExpandedRequirements] = useState<Set<string>>(
    new Set(['req-1', 'req-2', 'req-3'])
  );
  const [showWorkflow, setShowWorkflow] = useState(true);
  const [filterType, setFilterType] = useState<string>('all');

  const toggleRequirement = (reqId: string) => {
    setExpandedRequirements((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(reqId)) {
        newSet.delete(reqId);
      } else {
        newSet.add(reqId);
      }
      return newSet;
    });
  };

  const getTypeColor = (type: Requirement['type']) => {
    switch (type) {
      case 'functional':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'quality':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'process':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'compliance':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'technical':
        return 'text-purple-600 bg-purple-50 border-purple-200';
    }
  };

  const getPriorityColor = (priority: Requirement['priority']) => {
    switch (priority) {
      case 'critical':
        return 'text-purple-600';
      case 'high':
        return 'text-purple-600';
      case 'medium':
        return 'text-purple-600';
      case 'low':
        return 'text-gray-600';
    }
  };

  const getTaskTypeIcon = (type: Task['type']) => {
    switch (type) {
      case 'annotation':
        return <Edit2 className="w-4 h-4" />;
      case 'validation':
        return <CheckCircle className="w-4 h-4" />;
      case 'review':
        return <Eye className="w-4 h-4" />;
      case 'setup':
        return <Package className="w-4 h-4" />;
      case 'training':
        return <Users className="w-4 h-4" />;
    }
  };

  const renderRequirement = (req: Requirement, level: number = 0) => {
    const isExpanded = expandedRequirements.has(req.id);
    const hasChildren = req.children && req.children.length > 0;

    return (
      <motion.div
        key={req.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        className={`${level > 0 ? 'ml-8' : ''}`}
      >
        <div
          onClick={() => {
            if (hasChildren) toggleRequirement(req.id);
            setSelectedRequirement(req);
          }}
          className={`group flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-all ${
            selectedRequirement?.id === req.id
              ? 'bg-purple-50 border border-purple-300'
              : 'hover:bg-gray-50'
          }`}
        >
          {/* Expand/Collapse */}
          {hasChildren ? (
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleRequirement(req.id);
              }}
              className="p-0.5 hover:bg-gray-200 rounded transition-colors mt-0.5"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-600" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-600" />
              )}
            </button>
          ) : (
            <div className="w-5" />
          )}

          <div className="flex-1">
            <div className="flex items-start justify-between mb-2">
              <p className="text-gray-900 font-medium">{req.text}</p>
              <div className="flex items-center gap-2">
                {req.metadata?.automated && (
                  <Zap className="w-4 h-4 text-purple-600" title="Can be automated" />
                )}
                {req.metadata?.measurable && (
                  <BarChart3 className="w-4 h-4 text-purple-600" title="Measurable" />
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 text-sm">
              <span className={`px-2 py-1 rounded border ${getTypeColor(req.type)}`}>
                {req.type}
              </span>
              <span className={`font-medium ${getPriorityColor(req.priority)}`}>
                {req.priority}
              </span>
              <span className="text-gray-500">Source: {req.source}</span>
              {req.metadata?.effort && (
                <span className="text-gray-500">Effort: {req.metadata.effort}</span>
              )}
            </div>

            {req.metadata?.dependencies && req.metadata.dependencies.length > 0 && (
              <div className="flex items-center gap-2 mt-2 text-xs text-gray-600">
                <Link2 className="w-3 h-3" />
                <span>Depends on: {req.metadata.dependencies.join(', ')}</span>
              </div>
            )}
          </div>

          {/* Decomposition Status */}
          <div
            className={`px-2 py-1 rounded text-xs font-medium ${
              req.decomposed ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-600'
            }`}
          >
            {req.decomposed ? 'Decomposed' : 'Atomic'}
          </div>
        </div>

        {/* Children */}
        {isExpanded && hasChildren && (
          <div className="mt-1">
            {req.children!.map((child) => renderRequirement(child, level + 1))}
          </div>
        )}
      </motion.div>
    );
  };

  const filteredRequirements =
    filterType === 'all' ? requirements : requirements.filter((r) => r.type === filterType);

  // Calculate stats
  const totalRequirements = requirements.reduce((sum, req) => {
    return sum + 1 + (req.children?.length || 0);
  }, 0);

  const atomicRequirements = requirements.reduce((sum, req) => {
    return sum + (req.children?.length || 0);
  }, 0);

  return (
    <div className="space-y-6">
      {/* Overview */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">
              Requirements Decomposition & Workflow
            </h3>
            <p className="text-gray-600">
              Breaking down {requirements.length} high-level requirements into {atomicRequirements}{' '}
              actionable tasks
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowWorkflow(!showWorkflow)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                showWorkflow ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <Workflow className="w-4 h-4" />
              {showWorkflow ? 'Hide' : 'Show'} Workflow
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors">
              <Package className="w-4 h-4" />
              Export Task List
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-4">
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Layers className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{totalRequirements}</p>
            <p className="text-sm text-gray-600">Total Requirements</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Target className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{atomicRequirements}</p>
            <p className="text-sm text-gray-600">Atomic Tasks</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Zap className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {requirements.reduce((sum, req) => {
                const children = req.children || [];
                return sum + children.filter((c) => c.metadata?.automated).length;
              }, 0)}
            </p>
            <p className="text-sm text-gray-600">Automatable</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Clock className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockWorkflow.estimatedDuration}h</p>
            <p className="text-sm text-gray-600">Est. Duration</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <AlertCircle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {requirements.filter((r) => r.priority === 'critical').length}
            </p>
            <p className="text-sm text-gray-600">Critical Items</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Requirements Tree */}
        <div className="lg:col-span-2 space-y-4">
          {/* Filter */}
          <div className="bg-white rounded-xl shadow-md p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4 text-gray-500" />
                <span className="text-sm font-medium text-gray-700">Filter by type:</span>
              </div>
              <div className="flex items-center gap-2">
                {['all', 'functional', 'quality', 'process', 'compliance', 'technical'].map(
                  (type) => (
                    <button
                      key={type}
                      onClick={() => setFilterType(type)}
                      className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                        filterType === type
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                      }`}
                    >
                      {type.charAt(0).toUpperCase() + type.slice(1)}
                    </button>
                  )
                )}
              </div>
            </div>
          </div>

          {/* Requirements Tree */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                <GitBranch className="w-5 h-5" />
                Decomposed Requirements
              </h4>
              <button className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-1">
              {filteredRequirements.map((req) => renderRequirement(req))}
            </div>
          </div>

          {/* Workflow Visualization */}
          {showWorkflow && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <Workflow className="w-5 h-5" />
                Generated Workflow: {mockWorkflow.name}
              </h4>

              <div className="relative">
                {mockWorkflow.tasks.map((task, idx) => (
                  <div key={task.id} className="relative">
                    <motion.div
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.1 }}
                      className="flex items-start gap-4 p-4 bg-gray-50 rounded-lg mb-3"
                    >
                      {/* Task Number */}
                      <div className="w-8 h-8 bg-purple-600 text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                        {task.sequence}
                      </div>

                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <div>
                            <h5 className="font-semibold text-gray-900 flex items-center gap-2">
                              {getTaskTypeIcon(task.type)}
                              {task.title}
                            </h5>
                            <p className="text-sm text-gray-600 mt-1">{task.description}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-sm font-medium text-gray-700">
                              {task.estimatedTime} min
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm">
                          <div className="flex items-center gap-1 text-gray-600">
                            <Tag className="w-3 h-3" />
                            <span>Requirements: {task.requirementIds.join(', ')}</span>
                          </div>
                          <div className="flex items-center gap-1 text-gray-600">
                            <Package className="w-3 h-3" />
                            <span>Tools: {task.tools.join(', ')}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Connection Arrow */}
                    {idx < mockWorkflow.tasks.length - 1 && (
                      <div className="absolute left-4 -bottom-1 w-0.5 h-6 bg-gray-300" />
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-4 p-4 bg-purple-50 rounded-lg flex items-center justify-between">
                <span className="text-purple-700 font-medium">
                  Total Workflow Duration: {mockWorkflow.estimatedDuration} hours
                </span>
                <span
                  className={`px-3 py-1 rounded-full text-sm font-medium ${
                    mockWorkflow.complexity === 'simple'
                      ? 'bg-purple-100 text-purple-700'
                      : mockWorkflow.complexity === 'moderate'
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-purple-100 text-purple-700'
                  }`}
                >
                  {mockWorkflow.complexity} complexity
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Detail Panel */}
        <div className="space-y-4">
          {/* Selected Requirement Details */}
          {selectedRequirement && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Requirement Details</h4>

              <div className="space-y-3">
                <div>
                  <label className="text-sm text-gray-600">Requirement Text</label>
                  <p className="font-medium text-gray-900">{selectedRequirement.text}</p>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-sm text-gray-600">Type</label>
                    <span
                      className={`inline-block px-2 py-1 rounded text-sm font-medium ${getTypeColor(
                        selectedRequirement.type
                      )}`}
                    >
                      {selectedRequirement.type}
                    </span>
                  </div>
                  <div>
                    <label className="text-sm text-gray-600">Priority</label>
                    <p className={`font-medium ${getPriorityColor(selectedRequirement.priority)}`}>
                      {selectedRequirement.priority}
                    </p>
                  </div>
                </div>

                {selectedRequirement.metadata && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm text-gray-600">Measurable</label>
                        <p className="font-medium text-gray-900">
                          {selectedRequirement.metadata.measurable ? 'Yes' : 'No'}
                        </p>
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">Automatable</label>
                        <p className="font-medium text-gray-900">
                          {selectedRequirement.metadata.automated ? 'Yes' : 'No'}
                        </p>
                      </div>
                    </div>

                    {selectedRequirement.metadata.dependencies && (
                      <div>
                        <label className="text-sm text-gray-600">Dependencies</label>
                        <div className="mt-1 flex flex-wrap gap-2">
                          {selectedRequirement.metadata.dependencies.map((dep) => (
                            <span
                              key={dep}
                              className="px-2 py-1 bg-gray-100 rounded text-sm text-gray-700"
                            >
                              {dep}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </>
                )}

                <div className="pt-3 border-t">
                  <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
                    Create Sub-requirements
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Traceability Matrix */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Link2 className="w-5 h-5" />
              Traceability Matrix
            </h4>

            <div className="space-y-2">
              <div className="text-sm text-gray-600">Requirements to Tasks mapping:</div>
              <div className="space-y-1">
                {mockTasks.slice(0, 3).map((task) => (
                  <div key={task.id} className="p-2 bg-gray-50 rounded">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">{task.title}</span>
                      <span className="text-xs text-gray-500">
                        {task.requirementIds.length} reqs
                      </span>
                    </div>
                  </div>
                ))}
              </div>
              <button className="text-sm text-purple-600 hover:text-purple-700 font-medium">
                View Full Matrix
              </button>
            </div>
          </div>

          {/* AI Suggestions */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-50 rounded-xl p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-600" />
              AI Suggestions
            </h4>

            <div className="space-y-3">
              <div className="p-3 bg-white rounded-lg">
                <p className="text-sm text-gray-700">
                  Consider adding a requirement for{' '}
                  <span className="font-medium">data backup and recovery</span> procedures
                </p>
                <button className="text-xs text-purple-600 hover:text-purple-700 mt-1">
                  Add requirement
                </button>
              </div>
              <div className="p-3 bg-white rounded-lg">
                <p className="text-sm text-gray-700">
                  The 24-hour SLA might conflict with the review process - suggest{' '}
                  <span className="font-medium">parallel processing</span>
                </p>
                <button className="text-xs text-purple-600 hover:text-purple-700 mt-1">
                  Optimize workflow
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

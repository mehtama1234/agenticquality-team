import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Download,
  Edit2,
  Eye,
  EyeOff,
  FileText,
  Filter,
  GitBranch,
  HelpCircle,
  Info,
  Lightbulb,
  Link2,
  Maximize2,
  MessageSquare,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Search,
  Settings,
  Share2,
  Target,
  Trash2,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface KnowledgeNode {
  id: string;
  title: string;
  type: 'requirement' | 'process' | 'person' | 'document' | 'rule' | 'outcome';
  description: string;
  importance: 'high' | 'medium' | 'low';
  confidence: 'very_sure' | 'pretty_sure' | 'please_check';
  connections: Connection[];
  details: {
    source: string;
    whoInvolved: string[];
    whenUsed: string;
    examples: string[];
  };
}

interface Connection {
  toNodeId: string;
  relationship: 'requires' | 'leads_to' | 'depends_on' | 'related_to' | 'created_by';
  strength: 'strong' | 'medium' | 'weak';
  description: string;
}

interface GraphView {
  layout: 'hierarchy' | 'network' | 'timeline';
  zoom: number;
  centerNode: string | null;
  showLabels: boolean;
  filterBy: 'all' | 'high_importance' | 'requirements' | 'processes';
}

const KnowledgeGraphShowcaseNew: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string | null>('node1');
  const [expandedDetails, setExpandedDetails] = useState<string | null>(null);
  const [showGuidance, setShowGuidance] = useState(true);
  const [graphView, setGraphView] = useState<GraphView>({
    layout: 'hierarchy',
    zoom: 100,
    centerNode: null,
    showLabels: true,
    filterBy: 'all',
  });

  const [nodes, setNodes] = useState<KnowledgeNode[]>([
    {
      id: 'node1',
      title: 'Document Quality Check',
      type: 'requirement',
      description: 'All documents must meet quality standards before approval',
      importance: 'high',
      confidence: 'very_sure',
      connections: [
        {
          toNodeId: 'node2',
          relationship: 'requires',
          strength: 'strong',
          description: 'Must complete review process first',
        },
        {
          toNodeId: 'node3',
          relationship: 'created_by',
          strength: 'medium',
          description: 'Quality reviewer creates this',
        },
      ],
      details: {
        source: 'Page 12, Quality Standards section',
        whoInvolved: ['Quality reviewer', 'Content creator', 'Team lead'],
        whenUsed: 'Before final approval of any document',
        examples: [
          'Check all sections are complete',
          'Verify examples are included',
          'Ensure language is clear',
        ],
      },
    },
    {
      id: 'node2',
      title: 'Review Process',
      type: 'process',
      description: 'Step-by-step review workflow for all content',
      importance: 'high',
      confidence: 'very_sure',
      connections: [
        {
          toNodeId: 'node4',
          relationship: 'leads_to',
          strength: 'strong',
          description: 'Results in approval decision',
        },
      ],
      details: {
        source: 'Page 8, Workflow diagram',
        whoInvolved: ['Reviewer', 'Submitter'],
        whenUsed: 'Every time content is submitted',
        examples: [
          '1. Initial submission',
          '2. Quality check',
          '3. Feedback or approval',
          '4. Final decision',
        ],
      },
    },
    {
      id: 'node3',
      title: 'Quality Reviewer',
      type: 'person',
      description: 'Person responsible for checking work quality',
      importance: 'high',
      confidence: 'pretty_sure',
      connections: [
        {
          toNodeId: 'node5',
          relationship: 'related_to',
          strength: 'medium',
          description: 'Works with team lead on decisions',
        },
      ],
      details: {
        source: 'Page 15, Roles and Responsibilities',
        whoInvolved: ['Quality reviewer', 'Team lead'],
        whenUsed: 'During review process',
        examples: [
          'Check document completeness',
          'Verify accuracy of information',
          'Ensure style guide compliance',
        ],
      },
    },
    {
      id: 'node4',
      title: 'Approval Decision',
      type: 'outcome',
      description: 'Final decision on whether work is acceptable',
      importance: 'medium',
      confidence: 'very_sure',
      connections: [
        {
          toNodeId: 'node6',
          relationship: 'leads_to',
          strength: 'medium',
          description: 'Triggers next steps in workflow',
        },
      ],
      details: {
        source: 'Page 10, Decision criteria',
        whoInvolved: ['Quality reviewer', 'Team lead'],
        whenUsed: 'End of review process',
        examples: [
          'Approved - ready for publication',
          'Needs revision - return to creator',
          'Rejected - start over',
        ],
      },
    },
    {
      id: 'node5',
      title: 'Team Lead',
      type: 'person',
      description: 'Oversees quality and makes final decisions',
      importance: 'medium',
      confidence: 'pretty_sure',
      connections: [],
      details: {
        source: 'Page 16, Leadership structure',
        whoInvolved: ['Team lead', 'All team members'],
        whenUsed: 'For escalated decisions',
        examples: ['Resolve quality disputes', 'Set quality standards', 'Train new reviewers'],
      },
    },
    {
      id: 'node6',
      title: 'Publication Workflow',
      type: 'process',
      description: 'Steps to publish approved content',
      importance: 'low',
      confidence: 'please_check',
      connections: [],
      details: {
        source: 'Inferred from approval process',
        whoInvolved: ['Content manager', 'Technical team'],
        whenUsed: 'After approval',
        examples: ['Format for publication', 'Upload to system', 'Notify stakeholders'],
      },
    },
  ]);

  const getNodeIcon = (type: string) => {
    const icons = {
      requirement: <Target className="h-4 w-4" />,
      process: <GitBranch className="h-4 w-4" />,
      person: <Users className="h-4 w-4" />,
      document: <FileText className="h-4 w-4" />,
      rule: <CheckCircle className="h-4 w-4" />,
      outcome: <Share2 className="h-4 w-4" />,
    };
    return icons[type] || <Info className="h-4 w-4" />;
  };

  const getNodeColor = (type: string, importance: string) => {
    const baseColors = {
      requirement: 'blue',
      process: 'green',
      person: 'purple',
      document: 'yellow',
      rule: 'red',
      outcome: 'purple',
    };

    const color = baseColors[type] || 'gray';
    const intensity = importance === 'high' ? '600' : importance === 'medium' ? '500' : '400';

    return `bg-${color}-${intensity} text-white`;
  };

  const getNodeBorderColor = (type: string, importance: string) => {
    const baseColors = {
      requirement: 'blue',
      process: 'green',
      person: 'purple',
      document: 'yellow',
      rule: 'red',
      outcome: 'purple',
    };

    const color = baseColors[type] || 'gray';
    const intensity = importance === 'high' ? '300' : importance === 'medium' ? '200' : '100';

    return `border-${color}-${intensity}`;
  };

  const getRelationshipIcon = (relationship: string) => {
    const icons = {
      requires: <Target className="h-3 w-3" />,
      leads_to: <ChevronRight className="h-3 w-3" />,
      depends_on: <Link2 className="h-3 w-3" />,
      related_to: <Share2 className="h-3 w-3" />,
      created_by: <Users className="h-3 w-3" />,
    };
    return icons[relationship] || <Link2 className="h-3 w-3" />;
  };

  const getRelationshipLabel = (relationship: string) => {
    const labels = {
      requires: 'Requires',
      leads_to: 'Leads to',
      depends_on: 'Depends on',
      related_to: 'Related to',
      created_by: 'Created by',
    };
    return labels[relationship] || relationship;
  };

  const getConfidenceIcon = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
    switch (confidence) {
      case 'very_sure':
        return <CheckCircle className="h-3 w-3 text-purple-500" />;
      case 'pretty_sure':
        return <AlertCircle className="h-3 w-3 text-purple-500" />;
      case 'please_check':
        return <AlertCircle className="h-3 w-3 text-purple-500" />;
    }
  };

  const getConfidenceLabel = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
    switch (confidence) {
      case 'very_sure':
        return 'Very confident';
      case 'pretty_sure':
        return 'Pretty confident';
      case 'please_check':
        return 'Please verify';
    }
  };

  const getImportanceColor = (importance: 'high' | 'medium' | 'low') => {
    switch (importance) {
      case 'high':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'medium':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'low':
        return 'text-purple-600 bg-purple-50 border-purple-200';
    }
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      requirement: 'Requirement',
      process: 'Process',
      person: 'Person/Role',
      document: 'Document',
      rule: 'Business Rule',
      outcome: 'Outcome',
    };
    return labels[type] || type;
  };

  const filteredNodes = nodes.filter((node) => {
    switch (graphView.filterBy) {
      case 'high_importance':
        return node.importance === 'high';
      case 'requirements':
        return node.type === 'requirement';
      case 'processes':
        return node.type === 'process';
      default:
        return true;
    }
  });

  const generateGraphVisualization = () => {
    // This would be replaced with actual graph visualization
    return (
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-8 min-h-96 flex flex-col items-center justify-center">
        <div className="text-center mb-6">
          <Share2 className="h-12 w-12 text-gray-400 mx-auto mb-3" />
          <h4 className="font-medium text-gray-600">Interactive Knowledge Graph</h4>
          <p className="text-sm text-gray-500 mt-1">Visual representation would appear here</p>
        </div>

        {/* Mock Graph Elements */}
        <div className="grid grid-cols-3 gap-8 w-full max-w-2xl">
          {filteredNodes.slice(0, 6).map((node, idx) => (
            <div
              key={node.id}
              onClick={() => setSelectedNode(node.id)}
              className={`p-3 rounded-lg border-2 cursor-pointer transition-all ${
                selectedNode === node.id
                  ? 'border-purple-400 bg-purple-50 shadow-md transform scale-105'
                  : 'border-gray-300 bg-white hover:border-gray-400'
              }`}
            >
              <div className="flex items-center gap-2 mb-1">
                {getNodeIcon(node.type)}
                <span className="text-xs font-medium text-gray-700">{getTypeLabel(node.type)}</span>
              </div>
              <div className="text-sm font-medium text-gray-900 mb-1">{node.title}</div>
              <div className="flex items-center gap-1">
                {getConfidenceIcon(node.confidence)}
                <span
                  className={`text-xs px-1 py-0.5 rounded ${getImportanceColor(node.importance)}`}
                >
                  {node.importance === 'high'
                    ? 'Key'
                    : node.importance === 'medium'
                      ? 'Important'
                      : 'Supporting'}
                </span>
              </div>
            </div>
          ))}
        </div>

        {/* Mock Connections */}
        <div className="mt-6 text-center">
          <div className="text-xs text-gray-500 mb-2">
            Showing {filteredNodes.length} nodes with connections
          </div>
          <div className="flex items-center justify-center gap-4 text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <ChevronRight className="h-3 w-3" />
              Leads to
            </div>
            <div className="flex items-center gap-1">
              <Target className="h-3 w-3" />
              Requires
            </div>
            <div className="flex items-center gap-1">
              <Users className="h-3 w-3" />
              Created by
            </div>
          </div>
        </div>
      </div>
    );
  };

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
              <Share2 className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">🕸️ We Mapped Your Knowledge</h2>
              <p className="text-gray-600 mt-1">
                How everything connects and depends on each other
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <Download className="h-4 w-4" />
              Export Map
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
                <p className="text-sm text-purple-600 font-medium">Knowledge Points</p>
                <p className="text-2xl font-bold text-purple-700">{nodes.length}</p>
              </div>
              <Share2 className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Key Items</p>
                <p className="text-2xl font-bold text-purple-700">
                  {nodes.filter((n) => n.importance === 'high').length}
                </p>
              </div>
              <Target className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Connections</p>
                <p className="text-2xl font-bold text-purple-700">
                  {nodes.reduce((sum, node) => sum + node.connections.length, 0)}
                </p>
              </div>
              <Link2 className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Confidence</p>
                <p className="text-2xl font-bold text-purple-700">87%</p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-200" />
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
                  <h3 className="font-semibold text-purple-900 mb-1">Why This Map Matters</h3>
                  <p className="text-sm text-purple-700">
                    This shows how all your requirements, processes, and people connect.
                    Understanding these relationships helps you see dependencies, find gaps, and
                    make better decisions about changes to your workflow.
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

      {/* Graph Controls */}
      <div className="bg-white rounded-xl shadow-sm p-4 border border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <h3 className="text-sm font-medium text-gray-700">View Options:</h3>
            <div className="flex items-center gap-3">
              <select
                value={graphView.layout}
                onChange={(e) =>
                  setGraphView((prev) => ({ ...prev, layout: e.target.value as any }))
                }
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="hierarchy">Hierarchy View</option>
                <option value="network">Network View</option>
                <option value="timeline">Timeline View</option>
              </select>
              <select
                value={graphView.filterBy}
                onChange={(e) =>
                  setGraphView((prev) => ({ ...prev, filterBy: e.target.value as any }))
                }
                className="text-sm border border-gray-300 rounded px-2 py-1"
              >
                <option value="all">Show All</option>
                <option value="high_importance">Key Items Only</option>
                <option value="requirements">Requirements Only</option>
                <option value="processes">Processes Only</option>
              </select>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <label className="flex items-center gap-2 text-sm text-gray-600">
              <input
                type="checkbox"
                checked={graphView.showLabels}
                onChange={(e) =>
                  setGraphView((prev) => ({ ...prev, showLabels: e.target.checked }))
                }
                className="rounded"
              />
              Show labels
            </label>
            <div className="flex items-center gap-1">
              <button className="btn-ghost text-sm p-1">
                <ZoomOut className="h-4 w-4" />
              </button>
              <span className="text-sm text-gray-600 px-2">{graphView.zoom}%</span>
              <button className="btn-ghost text-sm p-1">
                <ZoomIn className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Graph Visualization */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                <Share2 className="h-5 w-5 text-purple-600" />
                Knowledge Map
              </h3>
              <p className="text-sm text-gray-600 mt-1">
                Click on any item to explore its connections
              </p>
            </div>
            {generateGraphVisualization()}
          </div>
        </div>

        {/* Node Details */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-xl shadow-sm border border-gray-100">
            <div className="p-4 border-b border-gray-100">
              <h3 className="font-semibold text-gray-900">Details</h3>
            </div>

            {selectedNode && (
              <div className="p-4 space-y-4">
                {(() => {
                  const node = nodes.find((n) => n.id === selectedNode);
                  return node ? (
                    <>
                      {/* Node Header */}
                      <div>
                        <div className="flex items-start gap-3 mb-2">
                          <div
                            className={`p-2 rounded-lg ${getNodeColor(node.type, node.importance)}`}
                          >
                            {getNodeIcon(node.type)}
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{node.title}</h4>
                            <p className="text-sm text-gray-600 mt-1">{node.description}</p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span
                            className={`text-xs px-2 py-1 rounded border ${getImportanceColor(node.importance)}`}
                          >
                            {node.importance === 'high'
                              ? 'Key Item'
                              : node.importance === 'medium'
                                ? 'Important'
                                : 'Supporting'}
                          </span>
                          <span className="text-xs text-gray-500 flex items-center gap-1">
                            {getConfidenceIcon(node.confidence)}
                            {getConfidenceLabel(node.confidence)}
                          </span>
                        </div>
                      </div>

                      {/* Connections */}
                      {node.connections.length > 0 && (
                        <div className="bg-gray-50 rounded-lg p-3">
                          <h5 className="text-sm font-medium text-gray-700 mb-2">Connected To:</h5>
                          <div className="space-y-2">
                            {node.connections.map((connection, idx) => {
                              const connectedNode = nodes.find((n) => n.id === connection.toNodeId);
                              return connectedNode ? (
                                <div key={idx} className="flex items-center gap-2 text-sm">
                                  <div className="flex items-center gap-1 text-gray-500">
                                    {getRelationshipIcon(connection.relationship)}
                                    {getRelationshipLabel(connection.relationship)}
                                  </div>
                                  <button
                                    onClick={() => setSelectedNode(connectedNode.id)}
                                    className="text-purple-600 hover:text-purple-700 font-medium"
                                  >
                                    {connectedNode.title}
                                  </button>
                                </div>
                              ) : null;
                            })}
                          </div>
                        </div>
                      )}

                      {/* Details */}
                      <div className="space-y-3">
                        <div className="bg-purple-50 rounded-lg p-3">
                          <h5 className="text-sm font-medium text-purple-700 mb-1">
                            Who's Involved:
                          </h5>
                          <div className="flex flex-wrap gap-1">
                            {node.details.whoInvolved.map((person, idx) => (
                              <span
                                key={idx}
                                className="text-xs bg-white px-2 py-1 rounded text-purple-600"
                              >
                                {person}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div className="bg-purple-50 rounded-lg p-3">
                          <h5 className="text-sm font-medium text-purple-700 mb-1">When Used:</h5>
                          <p className="text-sm text-purple-600">{node.details.whenUsed}</p>
                        </div>

                        <div className="bg-purple-50 rounded-lg p-3">
                          <h5 className="text-sm font-medium text-purple-700 mb-1">Found In:</h5>
                          <p className="text-sm text-purple-600">{node.details.source}</p>
                        </div>

                        {node.details.examples.length > 0 && (
                          <div className="bg-purple-50 rounded-lg p-3">
                            <h5 className="text-sm font-medium text-purple-700 mb-2">Examples:</h5>
                            <ul className="space-y-1">
                              {node.details.examples.map((example, idx) => (
                                <li
                                  key={idx}
                                  className="text-sm text-purple-600 flex items-start gap-2"
                                >
                                  <span className="text-purple-400 mt-0.5">•</span>
                                  {example}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {/* Actions */}
                      <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
                        <button className="btn-ghost text-sm flex items-center gap-1">
                          <Edit2 className="h-4 w-4" />
                          Edit
                        </button>
                        <button className="btn-ghost text-sm flex items-center gap-1">
                          <Link2 className="h-4 w-4" />
                          Add Connection
                        </button>
                      </div>
                    </>
                  ) : null;
                })()}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-gradient-to-br from-teal-50 to-blue-50 rounded-2xl p-8 border border-purple-100">
        <div className="flex items-start gap-4">
          <div className="bg-white p-3 rounded-full shadow-sm">
            <Share2 className="h-6 w-6 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">Ready to Use Your Map?</h3>
            <p className="text-sm text-gray-600 mb-4">
              Your knowledge map shows how everything fits together. Use it to understand
              dependencies, find missing connections, plan changes, and onboard new team members.
              The visual format makes complex relationships easy to understand.
            </p>
            <div className="flex items-center gap-3">
              <button className="btn-primary flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export Map
              </button>
              <button className="btn-secondary flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Share with Team
              </button>
              <button className="btn-ghost flex items-center gap-2">
                <Eye className="h-4 w-4" />
                Explore Connections
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default KnowledgeGraphShowcaseNew;

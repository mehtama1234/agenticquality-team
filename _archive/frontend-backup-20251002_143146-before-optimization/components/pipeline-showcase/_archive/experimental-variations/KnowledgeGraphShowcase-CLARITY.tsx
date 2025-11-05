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

// Import clarity components
import {
  ClarityAccordion,
  ClarityAlert,
  ClarityBadge,
  ClarityButton,
  ClarityCard,
  ClarityLoadingState,
  ClarityMetric,
  ClarityProgress,
  ClarityProgressiveDisclosure,
  ClaritySection,
  ClarityTooltip,
} from '../../ui/clarity';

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

const getTypeVariant = (
  type: string
): 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'info' => {
  const variants = {
    requirement: 'primary' as const,
    process: 'success' as const,
    person: 'info' as const,
    document: 'warning' as const,
    rule: 'error' as const,
    outcome: 'secondary' as const,
  };
  return variants[type] || 'secondary';
};

const getImportanceVariant = (
  importance: 'high' | 'medium' | 'low'
): 'error' | 'warning' | 'success' => {
  switch (importance) {
    case 'high':
      return 'error';
    case 'medium':
      return 'warning';
    case 'low':
      return 'success';
  }
};

const getImportanceLabel = (importance: 'high' | 'medium' | 'low') => {
  switch (importance) {
    case 'high':
      return 'Key Item';
    case 'medium':
      return 'Important';
    case 'low':
      return 'Supporting';
  }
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

const getConfidenceVariant = (
  confidence: 'very_sure' | 'pretty_sure' | 'please_check'
): 'success' | 'warning' | 'error' => {
  switch (confidence) {
    case 'very_sure':
      return 'success';
    case 'pretty_sure':
      return 'warning';
    case 'please_check':
      return 'error';
  }
};

const KnowledgeGraphShowcaseCLARITY: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<string | null>('node1');
  const [graphView, setGraphView] = useState<GraphView>({
    layout: 'hierarchy',
    zoom: 100,
    centerNode: null,
    showLabels: true,
    filterBy: 'all',
  });

  const [nodes] = useState<KnowledgeNode[]>([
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
          {filteredNodes.slice(0, 6).map((node) => (
            <ClarityCard
              key={node.id}
              title={node.title}
              icon={getNodeIcon(node.type)}
              badge={
                <div className="flex gap-1">
                  <ClarityBadge variant={getTypeVariant(node.type)} size="sm">
                    {getTypeLabel(node.type)}
                  </ClarityBadge>
                  <ClarityBadge variant={getImportanceVariant(node.importance)} size="sm">
                    {getImportanceLabel(node.importance)}
                  </ClarityBadge>
                </div>
              }
              status={selectedNode === node.id ? 'current' : 'pending'}
              onClick={() => setSelectedNode(node.id)}
              className="cursor-pointer"
            />
          ))}
        </div>

        {/* Mock Connections */}
        <div className="mt-6 text-center">
          <div className="text-xs text-gray-500 mb-2">
            Showing {filteredNodes.length} nodes with connections
          </div>
          <div className="flex items-center justify-center gap-4 text-xs">
            <ClarityBadge variant="secondary" size="sm" icon={<ChevronRight className="h-3 w-3" />}>
              Leads to
            </ClarityBadge>
            <ClarityBadge variant="secondary" size="sm" icon={<Target className="h-3 w-3" />}>
              Requires
            </ClarityBadge>
            <ClarityBadge variant="secondary" size="sm" icon={<Users className="h-3 w-3" />}>
              Created by
            </ClarityBadge>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Hero Section with ClarityCard */}
      <ClarityCard
        title="We Mapped Your Knowledge"
        description="How everything connects and depends on each other"
        icon={<Share2 className="w-6 h-6 text-purple-600" />}
        status="complete"
        badge={`${nodes.length} Connections`}
        helpText="This shows how all your requirements, processes, and people connect. Understanding these relationships helps you see dependencies, find gaps, and make better decisions."
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-purple-600" />
            <span>Knowledge graph generated from your requirements</span>
          </div>

          {/* Progressive Disclosure for Understanding */}
          <ClarityProgressiveDisclosure
            title="Understanding Your Knowledge Map"
            description="Learn how this visualization helps you"
            levels={[
              {
                id: 'basic',
                label: 'Simple Explanation',
                icon: <Info className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>Your knowledge map is like a family tree for your work.</p>
                    <p>It shows what depends on what, who does what, and how things flow.</p>
                    <p>Use it to understand relationships and find missing connections.</p>
                  </div>
                ),
              },
              {
                id: 'detailed',
                label: 'Map Components',
                icon: <Share2 className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>Node types in your map:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <strong>Requirements:</strong> What needs to be done
                      </li>
                      <li>
                        <strong>Processes:</strong> How things get done
                      </li>
                      <li>
                        <strong>People/Roles:</strong> Who does the work
                      </li>
                      <li>
                        <strong>Documents:</strong> Information sources
                      </li>
                      <li>
                        <strong>Rules:</strong> Business constraints
                      </li>
                      <li>
                        <strong>Outcomes:</strong> Results and decisions
                      </li>
                    </ul>
                    <p className="mt-3">Connection types:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <strong>Requires:</strong> Must have this first
                      </li>
                      <li>
                        <strong>Leads to:</strong> Causes this to happen
                      </li>
                      <li>
                        <strong>Depends on:</strong> Can't work without this
                      </li>
                      <li>
                        <strong>Related to:</strong> Works together with
                      </li>
                      <li>
                        <strong>Created by:</strong> Who makes this happen
                      </li>
                    </ul>
                  </div>
                ),
                requiredLevel: 'intermediate',
              },
            ]}
            defaultLevel={0}
            showLevelIndicator
            compact
          />
        </div>
      </ClarityCard>

      {/* Quick Stats with ClarityMetrics */}
      <div className="grid grid-cols-4 gap-4">
        <ClarityMetric
          label="Knowledge Points"
          value={nodes.length}
          icon={<Share2 className="w-5 h-5 text-purple-600" />}
          helpText="Total connected items"
          emphasis
        />
        <ClarityMetric
          label="Key Items"
          value={nodes.filter((n) => n.importance === 'high').length}
          icon={<Target className="w-5 h-5 text-purple-600" />}
          helpText="High importance nodes"
        />
        <ClarityMetric
          label="Connections"
          value={nodes.reduce((sum, node) => sum + node.connections.length, 0)}
          icon={<Link2 className="w-5 h-5 text-purple-600" />}
          helpText="Total relationships"
        />
        <ClarityMetric
          label="Confidence"
          value="87%"
          icon={<CheckCircle className="w-5 h-5 text-purple-600" />}
          helpText="Overall mapping confidence"
        />
      </div>

      {/* Graph Controls */}
      <ClarityCard>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-gray-700">View Options:</span>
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
              <ClarityButton variant="ghost" size="sm" icon={<ZoomOut className="h-4 w-4" />} />
              <span className="text-sm text-gray-600 px-2">{graphView.zoom}%</span>
              <ClarityButton variant="ghost" size="sm" icon={<ZoomIn className="h-4 w-4" />} />
            </div>
          </div>
        </div>
      </ClarityCard>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Graph Visualization */}
        <div className="lg:col-span-2">
          <ClaritySection
            title="Knowledge Map"
            description="Click on any item to explore its connections"
            icon={<Share2 className="w-5 w-5 text-purple-600" />}
          >
            {generateGraphVisualization()}
          </ClaritySection>
        </div>

        {/* Node Details */}
        <div className="lg:col-span-1">
          <ClaritySection
            title="Details"
            description=""
            icon={<Info className="w-5 w-5 text-gray-600" />}
          >
            {selectedNode && (
              <>
                {(() => {
                  const node = nodes.find((n) => n.id === selectedNode);
                  return node ? (
                    <div className="space-y-4">
                      {/* Node Header */}
                      <ClarityCard
                        title={node.title}
                        description={node.description}
                        icon={getNodeIcon(node.type)}
                        badge={
                          <div className="flex gap-2">
                            <ClarityBadge variant={getImportanceVariant(node.importance)} size="sm">
                              {getImportanceLabel(node.importance)}
                            </ClarityBadge>
                            <ClarityBadge variant={getConfidenceVariant(node.confidence)} size="sm">
                              {getConfidenceLabel(node.confidence)}
                            </ClarityBadge>
                          </div>
                        }
                      />

                      {/* Connections */}
                      {node.connections.length > 0 && (
                        <ClarityCard
                          title="Connected To"
                          icon={<Link2 className="w-4 w-4 text-gray-600" />}
                        >
                          <div className="space-y-2">
                            {node.connections.map((connection, idx) => {
                              const connectedNode = nodes.find((n) => n.id === connection.toNodeId);
                              return connectedNode ? (
                                <div key={idx} className="flex items-center gap-2 text-sm">
                                  <ClarityBadge
                                    variant="secondary"
                                    size="sm"
                                    icon={getRelationshipIcon(connection.relationship)}
                                  >
                                    {getRelationshipLabel(connection.relationship)}
                                  </ClarityBadge>
                                  <ClarityButton
                                    variant="ghost"
                                    size="sm"
                                    onClick={() => setSelectedNode(connectedNode.id)}
                                  >
                                    {connectedNode.title}
                                  </ClarityButton>
                                </div>
                              ) : null;
                            })}
                          </div>
                        </ClarityCard>
                      )}

                      {/* Details */}
                      <div className="space-y-3">
                        <ClarityAlert
                          type="info"
                          title="Who's Involved"
                          message={node.details.whoInvolved.join(', ')}
                          showIcon={false}
                        />

                        <ClarityAlert
                          type="success"
                          title="When Used"
                          message={node.details.whenUsed}
                          showIcon={false}
                        />

                        <ClarityAlert
                          type="secondary"
                          title="Found In"
                          message={node.details.source}
                          showIcon={false}
                        />
                      </div>

                      {/* Examples */}
                      {node.details.examples.length > 0 && (
                        <ClarityCard
                          title="Examples"
                          icon={<Lightbulb className="w-4 w-4 text-purple-600" />}
                        >
                          <ul className="space-y-1">
                            {node.details.examples.map((example, idx) => (
                              <li
                                key={idx}
                                className="text-sm text-gray-600 flex items-start gap-2"
                              >
                                <span className="text-gray-400 mt-0.5">•</span>
                                {example}
                              </li>
                            ))}
                          </ul>
                        </ClarityCard>
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-2">
                        <ClarityButton
                          variant="secondary"
                          size="sm"
                          icon={<Edit2 className="h-4 w-4" />}
                        >
                          Edit
                        </ClarityButton>
                        <ClarityButton
                          variant="ghost"
                          size="sm"
                          icon={<Link2 className="h-4 w-4" />}
                        >
                          Add Connection
                        </ClarityButton>
                      </div>
                    </div>
                  ) : null;
                })()}
              </>
            )}
          </ClaritySection>
        </div>
      </div>

      {/* Next Steps with ClarityCard */}
      <ClarityCard
        title="Ready to Use Your Map?"
        description="Your knowledge map is complete"
        icon={<Share2 className="w-6 h-6 text-purple-600" />}
        status="pending"
        highlight
      >
        <p className="text-sm text-gray-700 mb-4">
          Your knowledge map shows how everything fits together. Use it to understand dependencies,
          find missing connections, plan changes, and onboard new team members. The visual format
          makes complex relationships easy to understand.
        </p>
        <div className="flex items-center gap-3">
          <ClarityButton variant="primary" icon={<Download className="w-4 h-4" />}>
            Export Map
          </ClarityButton>
          <ClarityButton variant="secondary" icon={<MessageSquare className="w-4 h-4" />}>
            Share with Team
          </ClarityButton>
          <ClarityButton variant="ghost" icon={<Eye className="w-4 h-4" />}>
            Explore Connections
          </ClarityButton>
        </div>
      </ClarityCard>
    </div>
  );
};

export default KnowledgeGraphShowcaseCLARITY;

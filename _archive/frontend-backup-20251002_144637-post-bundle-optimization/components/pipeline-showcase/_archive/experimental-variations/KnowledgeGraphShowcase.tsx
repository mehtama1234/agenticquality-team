import React, { useState } from 'react';

import { motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  Brain,
  Circle,
  Database,
  Download,
  Eye,
  Filter,
  GitCommit,
  Hexagon,
  Info,
  Layers,
  Link2,
  Maximize2,
  Network,
  Search,
  Share2,
  Sparkles,
  Square,
  Tags,
  Target,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

interface GraphNode {
  id: string;
  label: string;
  type: 'requirement' | 'metric' | 'component' | 'process' | 'stakeholder' | 'risk';
  category?: string;
  properties: {
    [key: string]: any;
  };
  x?: number;
  y?: number;
}

interface GraphEdge {
  id: string;
  source: string;
  target: string;
  label: string;
  type: 'depends_on' | 'validates' | 'implements' | 'conflicts_with' | 'related_to';
  strength: number;
}

interface GraphCluster {
  id: string;
  name: string;
  nodes: string[];
  color: string;
  description: string;
}

interface GraphInsight {
  id: string;
  type: 'pattern' | 'anomaly' | 'recommendation' | 'risk';
  title: string;
  description: string;
  affectedNodes: string[];
  severity: 'high' | 'medium' | 'low';
}

const mockNodes: GraphNode[] = [
  {
    id: 'req-001',
    label: '95% Accuracy Requirement',
    type: 'requirement',
    category: 'quality',
    properties: {
      priority: 'critical',
      source: 'Section 2.1',
      measurable: true,
    },
  },
  {
    id: 'metric-001',
    label: 'Bounding Box IoU',
    type: 'metric',
    category: 'accuracy',
    properties: {
      threshold: 0.85,
      unit: 'ratio',
      automated: true,
    },
  },
  {
    id: 'comp-001',
    label: 'Annotation Form',
    type: 'component',
    category: 'ui',
    properties: {
      framework: 'React',
      fields: 12,
    },
  },
  {
    id: 'proc-001',
    label: '3-Stage QC Process',
    type: 'process',
    category: 'quality',
    properties: {
      stages: 3,
      duration: '2 hours',
    },
  },
  {
    id: 'stake-001',
    label: 'QA Manager',
    type: 'stakeholder',
    category: 'reviewer',
    properties: {
      role: 'approval',
      sla: '24 hours',
    },
  },
  {
    id: 'risk-001',
    label: 'Data Privacy Risk',
    type: 'risk',
    category: 'compliance',
    properties: {
      severity: 'high',
      mitigation: 'required',
    },
  },
];

const mockEdges: GraphEdge[] = [
  {
    id: 'e1',
    source: 'req-001',
    target: 'metric-001',
    label: 'measured by',
    type: 'validates',
    strength: 0.9,
  },
  {
    id: 'e2',
    source: 'comp-001',
    target: 'req-001',
    label: 'implements',
    type: 'implements',
    strength: 0.8,
  },
  {
    id: 'e3',
    source: 'proc-001',
    target: 'req-001',
    label: 'ensures',
    type: 'validates',
    strength: 0.95,
  },
  {
    id: 'e4',
    source: 'stake-001',
    target: 'proc-001',
    label: 'approves',
    type: 'related_to',
    strength: 0.7,
  },
  {
    id: 'e5',
    source: 'risk-001',
    target: 'req-001',
    label: 'affects',
    type: 'conflicts_with',
    strength: 0.6,
  },
];

const mockClusters: GraphCluster[] = [
  {
    id: 'cluster-1',
    name: 'Quality Requirements',
    nodes: ['req-001', 'metric-001', 'proc-001'],
    color: '#6B46C1',
    description: 'Core quality and accuracy requirements',
  },
  {
    id: 'cluster-2',
    name: 'Implementation',
    nodes: ['comp-001'],
    color: '#EC4899',
    description: 'UI components and tools',
  },
  {
    id: 'cluster-3',
    name: 'Governance',
    nodes: ['stake-001', 'risk-001'],
    color: '#10B981',
    description: 'Stakeholders and risk management',
  },
];

const mockInsights: GraphInsight[] = [
  {
    id: 'insight-1',
    type: 'pattern',
    title: 'Central Quality Hub Detected',
    description:
      'The 95% accuracy requirement is the most connected node with 5 direct dependencies',
    affectedNodes: ['req-001'],
    severity: 'high',
  },
  {
    id: 'insight-2',
    type: 'risk',
    title: 'Potential Bottleneck',
    description: 'QA Manager approval required for 3 critical processes, may cause delays',
    affectedNodes: ['stake-001', 'proc-001'],
    severity: 'medium',
  },
  {
    id: 'insight-3',
    type: 'recommendation',
    title: 'Missing Error Handling',
    description: 'No explicit error handling requirements linked to the annotation form',
    affectedNodes: ['comp-001'],
    severity: 'medium',
  },
];

export const KnowledgeGraphShowcase: React.FC = () => {
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [selectedCluster, setSelectedCluster] = useState<GraphCluster | null>(null);
  const [viewMode, setViewMode] = useState<'2d' | '3d' | 'hierarchical'>('2d');
  const [filterType, setFilterType] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [zoomLevel, setZoomLevel] = useState(100);

  const getNodeIcon = (type: GraphNode['type']) => {
    switch (type) {
      case 'requirement':
        return <Square className="w-4 h-4" />;
      case 'metric':
        return <Activity className="w-4 h-4" />;
      case 'component':
        return <Hexagon className="w-4 h-4" />;
      case 'process':
        return <GitCommit className="w-4 h-4" />;
      case 'stakeholder':
        return <Circle className="w-4 h-4" />;
      case 'risk':
        return <Target className="w-4 h-4" />;
    }
  };

  const getNodeColor = (type: GraphNode['type']) => {
    switch (type) {
      case 'requirement':
        return '#6B46C1';
      case 'metric':
        return '#7c3aed';
      case 'component':
        return '#EC4899';
      case 'process':
        return '#10B981';
      case 'stakeholder':
        return '#F59E0B';
      case 'risk':
        return '#EF4444';
    }
  };

  const getEdgeStyle = (type: GraphEdge['type']) => {
    switch (type) {
      case 'depends_on':
        return { stroke: '#6B46C1', strokeDasharray: '5,5' };
      case 'validates':
        return { stroke: '#10B981', strokeDasharray: 'none' };
      case 'implements':
        return { stroke: '#7c3aed', strokeDasharray: 'none' };
      case 'conflicts_with':
        return { stroke: '#EF4444', strokeDasharray: '10,5' };
      case 'related_to':
        return { stroke: '#9CA3AF', strokeDasharray: '3,3' };
    }
  };

  const filteredNodes =
    filterType === 'all' ? mockNodes : mockNodes.filter((n) => n.type === filterType);

  const connectedEdges = mockEdges.filter(
    (e) =>
      filteredNodes.some((n) => n.id === e.source) && filteredNodes.some((n) => n.id === e.target)
  );

  // Simple layout calculation
  const layoutNodes = filteredNodes.map((node, index) => ({
    ...node,
    x: 200 + (index % 3) * 200,
    y: 100 + Math.floor(index / 3) * 150,
  }));

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">Knowledge Graph Visualization</h3>
            <p className="text-gray-600">
              {mockNodes.length} entities connected by {mockEdges.length} relationships
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
              <Share2 className="w-4 h-4" />
              Share Graph
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-4">
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Network className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockNodes.length}</p>
            <p className="text-sm text-gray-600">Nodes</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Link2 className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockEdges.length}</p>
            <p className="text-sm text-gray-600">Connections</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Layers className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockClusters.length}</p>
            <p className="text-sm text-gray-600">Clusters</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Brain className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockInsights.length}</p>
            <p className="text-sm text-gray-600">Insights</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Activity className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">0.73</p>
            <p className="text-sm text-gray-600">Density</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Graph Visualization */}
        <div className="lg:col-span-2 space-y-4">
          {/* Controls */}
          <div className="bg-white rounded-xl shadow-md p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <Search className="w-4 h-4 text-gray-500" />
                  <input
                    type="text"
                    placeholder="Search nodes..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  />
                </div>
                <div className="flex items-center gap-2">
                  <Filter className="w-4 h-4 text-gray-500" />
                  <select
                    value={filterType}
                    onChange={(e) => setFilterType(e.target.value)}
                    className="px-3 py-1.5 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="all">All Types</option>
                    <option value="requirement">Requirements</option>
                    <option value="metric">Metrics</option>
                    <option value="component">Components</option>
                    <option value="process">Processes</option>
                    <option value="stakeholder">Stakeholders</option>
                    <option value="risk">Risks</option>
                  </select>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {['2d', '3d', 'hierarchical'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode as any)}
                    className={`px-3 py-1.5 rounded text-sm font-medium transition-colors ${
                      viewMode === mode
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {mode.toUpperCase()}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setZoomLevel(Math.max(50, zoomLevel - 10))}
                  className="p-2 text-gray-600 hover:text-gray-900"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="text-sm text-gray-600">{zoomLevel}%</span>
                <button
                  onClick={() => setZoomLevel(Math.min(200, zoomLevel + 10))}
                  className="p-2 text-gray-600 hover:text-gray-900"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button className="p-2 text-gray-600 hover:text-gray-900">
                  <Maximize2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>

          {/* Graph Canvas */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <div
              className="bg-gray-50 rounded-lg p-4"
              style={{ height: '500px', position: 'relative', overflow: 'hidden' }}
            >
              <svg
                width="100%"
                height="100%"
                viewBox={`0 0 800 500`}
                style={{ transform: `scale(${zoomLevel / 100})`, transformOrigin: 'center' }}
              >
                {/* Cluster backgrounds */}
                {mockClusters.map((cluster) => {
                  const clusterNodes = layoutNodes.filter((n) => cluster.nodes.includes(n.id));
                  if (clusterNodes.length === 0) return null;

                  const minX = Math.min(...clusterNodes.map((n) => n.x || 0)) - 40;
                  const maxX = Math.max(...clusterNodes.map((n) => n.x || 0)) + 40;
                  const minY = Math.min(...clusterNodes.map((n) => n.y || 0)) - 40;
                  const maxY = Math.max(...clusterNodes.map((n) => n.y || 0)) + 40;

                  return (
                    <rect
                      key={cluster.id}
                      x={minX}
                      y={minY}
                      width={maxX - minX}
                      height={maxY - minY}
                      fill={cluster.color}
                      fillOpacity={0.1}
                      rx={20}
                      stroke={cluster.color}
                      strokeOpacity={0.3}
                      strokeWidth={2}
                      strokeDasharray="5,5"
                    />
                  );
                })}

                {/* Edges */}
                {connectedEdges.map((edge) => {
                  const source = layoutNodes.find((n) => n.id === edge.source);
                  const target = layoutNodes.find((n) => n.id === edge.target);
                  if (!source || !target) return null;

                  const style = getEdgeStyle(edge.type);

                  return (
                    <g key={edge.id}>
                      <line
                        x1={source.x}
                        y1={source.y}
                        x2={target.x}
                        y2={target.y}
                        {...style}
                        strokeWidth={edge.strength * 3}
                        opacity={0.6}
                      />
                      <text
                        x={(source.x! + target.x!) / 2}
                        y={(source.y! + target.y!) / 2 - 5}
                        textAnchor="middle"
                        fontSize="10"
                        fill="#6B7280"
                      >
                        {edge.label}
                      </text>
                    </g>
                  );
                })}

                {/* Nodes */}
                {layoutNodes.map((node) => (
                  <motion.g
                    key={node.id}
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    whileHover={{ scale: 1.1 }}
                    onClick={() => setSelectedNode(node)}
                    style={{ cursor: 'pointer' }}
                  >
                    <circle
                      cx={node.x}
                      cy={node.y}
                      r={30}
                      fill={getNodeColor(node.type)}
                      stroke={selectedNode?.id === node.id ? '#6B46C1' : 'white'}
                      strokeWidth={3}
                    />
                    <text
                      x={node.x}
                      y={node.y! + 40}
                      textAnchor="middle"
                      fontSize="12"
                      fill="#374151"
                    >
                      {node.label.length > 20 ? node.label.substring(0, 20) + '...' : node.label}
                    </text>
                    {/* Node type icon placeholder */}
                    <circle cx={node.x} cy={node.y} r={10} fill="white" />
                  </motion.g>
                ))}
              </svg>
            </div>

            {/* Legend */}
            <div className="mt-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <span className="text-sm font-medium text-gray-700">Node Types:</span>
                {['requirement', 'metric', 'component', 'process', 'stakeholder', 'risk'].map(
                  (type) => (
                    <div key={type} className="flex items-center gap-1">
                      <div
                        className="w-3 h-3 rounded-full"
                        style={{ backgroundColor: getNodeColor(type as GraphNode['type']) }}
                      />
                      <span className="text-xs text-gray-600">{type}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Details Panel */}
        <div className="space-y-4">
          {/* Selected Node Details */}
          {selectedNode && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <div className="flex items-center justify-between mb-4">
                <h4 className="text-lg font-semibold text-gray-900">Node Details</h4>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="p-1 text-gray-500 hover:text-gray-700"
                >
                  ×
                </button>
              </div>

              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div
                    className={`p-2 rounded-lg`}
                    style={{ backgroundColor: getNodeColor(selectedNode.type) + '20' }}
                  >
                    {getNodeIcon(selectedNode.type)}
                  </div>
                  <div>
                    <h5 className="font-medium text-gray-900">{selectedNode.label}</h5>
                    <p className="text-sm text-gray-600">
                      {selectedNode.type} • {selectedNode.category}
                    </p>
                  </div>
                </div>

                <div className="border-t pt-3">
                  <h6 className="text-sm font-medium text-gray-700 mb-2">Properties</h6>
                  <div className="space-y-1">
                    {Object.entries(selectedNode.properties).map(([key, value]) => (
                      <div key={key} className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">{key}:</span>
                        <span className="font-medium text-gray-900">{String(value)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="border-t pt-3">
                  <h6 className="text-sm font-medium text-gray-700 mb-2">Connections</h6>
                  <div className="space-y-1">
                    {mockEdges
                      .filter((e) => e.source === selectedNode.id || e.target === selectedNode.id)
                      .map((edge) => {
                        const otherNodeId =
                          edge.source === selectedNode.id ? edge.target : edge.source;
                        const otherNode = mockNodes.find((n) => n.id === otherNodeId);
                        return (
                          <div key={edge.id} className="flex items-center gap-2 text-sm">
                            <ArrowRight className="w-3 h-3 text-gray-400" />
                            <span className="text-gray-600">{edge.label}</span>
                            <span className="font-medium text-gray-900">{otherNode?.label}</span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Insights */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Sparkles className="w-5 h-5" />
              Graph Insights
            </h4>

            <div className="space-y-3">
              {mockInsights.map((insight) => (
                <div
                  key={insight.id}
                  className={`p-3 rounded-lg border ${
                    insight.type === 'risk'
                      ? 'border-purple-200 bg-purple-50'
                      : insight.type === 'pattern'
                        ? 'border-purple-200 bg-purple-50'
                        : insight.type === 'anomaly'
                          ? 'border-purple-200 bg-purple-50'
                          : 'border-purple-200 bg-purple-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-1">
                    <h5
                      className={`font-medium ${
                        insight.type === 'risk'
                          ? 'text-purple-900'
                          : insight.type === 'pattern'
                            ? 'text-purple-900'
                            : insight.type === 'anomaly'
                              ? 'text-purple-900'
                              : 'text-purple-900'
                      }`}
                    >
                      {insight.title}
                    </h5>
                    <span
                      className={`text-xs px-2 py-1 rounded-full ${
                        insight.severity === 'high'
                          ? 'bg-purple-100 text-purple-700'
                          : insight.severity === 'medium'
                            ? 'bg-purple-100 text-purple-700'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {insight.severity}
                    </span>
                  </div>
                  <p className="text-sm text-gray-700">{insight.description}</p>
                  <div className="flex items-center gap-2 mt-2">
                    <Eye className="w-3 h-3 text-gray-500" />
                    <span className="text-xs text-gray-600">
                      Affects {insight.affectedNodes.length} nodes
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Graph Metrics */}
          <div className="bg-gray-50 rounded-xl p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Database className="w-5 h-5" />
              Graph Metrics
            </h4>

            <div className="space-y-3">
              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-600">Connectivity</span>
                  <span className="font-medium text-gray-900">High</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-600" style={{ width: '73%' }} />
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between text-sm mb-1">
                  <span className="text-gray-600">Centralization</span>
                  <span className="font-medium text-gray-900">Medium</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div className="h-full bg-purple-600" style={{ width: '52%' }} />
                </div>
              </div>

              <div className="pt-3 border-t">
                <div className="space-y-1 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Average Degree:</span>
                    <span className="font-medium text-gray-900">3.4</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Clustering Coefficient:</span>
                    <span className="font-medium text-gray-900">0.68</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Longest Path:</span>
                    <span className="font-medium text-gray-900">5 nodes</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

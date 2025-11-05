import { useCallback, useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Brain,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  Clock,
  Copy,
  DollarSign,
  Download,
  Edit,
  Eye,
  FileText,
  GitBranch,
  Info,
  MoreVertical,
  Package,
  Play,
  Plus,
  Save,
  Search,
  Settings,
  Shield,
  ShoppingCart,
  Target,
  Trash2,
  Upload,
  Users,
  Workflow,
  X,
  Zap,
} from 'lucide-react';

import AnimatedMetricCounter from '../../ui/AnimatedMetricCounter';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';

interface WorkflowNode {
  id: string;
  type: 'start' | 'ai-agent' | 'human-review' | 'quality-gate' | 'decision' | 'end';
  title: string;
  description: string;
  icon: React.ReactNode;
  position: { x: number; y: number };
  connections: string[];
  config?: any;
  status?: 'idle' | 'running' | 'completed' | 'error';
  performance?: {
    avgTime: number;
    successRate: number;
    throughput: number;
  };
}

// Amazon marketplace workflow nodes
const amazonMarketplaceNodes: WorkflowNode[] = [
  {
    id: 'start-1',
    type: 'start',
    title: 'Product Upload',
    description: 'Seller uploads product data and images',
    icon: <Upload className="w-4 h-4" />,
    position: { x: 50, y: 200 },
    connections: ['ai-1'],
    status: 'completed',
  },
  {
    id: 'ai-1',
    type: 'ai-agent',
    title: 'Data Extraction AI',
    description: 'Extract product info and attributes',
    icon: <Brain className="w-4 h-4" />,
    position: { x: 250, y: 200 },
    connections: ['decision-1'],
    status: 'running',
    performance: { avgTime: 2.3, successRate: 97.2, throughput: 450 },
  },
  {
    id: 'decision-1',
    type: 'decision',
    title: 'Quality Check',
    description: 'Route based on extraction confidence',
    icon: <GitBranch className="w-4 h-4" />,
    position: { x: 450, y: 200 },
    connections: ['human-1', 'ai-2'],
    status: 'idle',
  },
  {
    id: 'ai-2',
    type: 'ai-agent',
    title: 'Category Classification',
    description: 'Auto-assign marketplace categories',
    icon: <Package className="w-4 h-4" />,
    position: { x: 650, y: 300 },
    connections: ['quality-1'],
    status: 'idle',
    performance: { avgTime: 1.8, successRate: 96.8, throughput: 320 },
  },
  {
    id: 'human-1',
    type: 'human-review',
    title: 'Expert Review',
    description: 'Manual validation for complex products',
    icon: <Users className="w-4 h-4" />,
    position: { x: 450, y: 100 },
    connections: ['quality-1'],
    status: 'idle',
    performance: { avgTime: 180, successRate: 99.1, throughput: 8 },
  },
  {
    id: 'quality-1',
    type: 'quality-gate',
    title: 'Marketplace Quality Gate',
    description: 'Final validation before publishing',
    icon: <Shield className="w-4 h-4" />,
    position: { x: 850, y: 200 },
    connections: ['end-1'],
    status: 'idle',
  },
  {
    id: 'end-1',
    type: 'end',
    title: 'Product Published',
    description: 'Product goes live on marketplace',
    icon: <CheckCircle2 className="w-4 h-4" />,
    position: { x: 1050, y: 200 },
    connections: [],
    status: 'idle',
  },
];

const nodeTypeConfig = {
  start: { color: 'bg-gray-100 border-gray-300 text-gray-700', bgColor: 'bg-gray-50' },
  'ai-agent': { color: 'bg-purple-100 border-purple-300 text-purple-700', bgColor: 'bg-purple-50' },
  'human-review': {
    color: 'bg-purple-200 border-purple-400 text-purple-800',
    bgColor: 'bg-purple-100',
  },
  'quality-gate': {
    color: 'bg-purple-300 border-purple-500 text-purple-900',
    bgColor: 'bg-purple-200',
  },
  decision: { color: 'bg-purple-150 border-purple-350 text-purple-750', bgColor: 'bg-purple-75' },
  end: { color: 'bg-gray-100 border-gray-300 text-gray-700', bgColor: 'bg-gray-50' },
};

const statusConfig = {
  idle: { color: 'bg-gray-100 text-gray-600', pulse: false },
  running: { color: 'bg-purple-100 text-purple-600 animate-pulse', pulse: true },
  completed: { color: 'bg-purple-100 text-purple-600', pulse: false },
  error: { color: 'bg-purple-200 text-purple-800', pulse: false },
};

export function AmazonWorkflowExecution() {
  const [nodes, setNodes] = useState<WorkflowNode[]>(amazonMarketplaceNodes);
  const [isSimulating, setIsSimulating] = useState(false);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  const toggleNodeExpansion = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const stats = {
    totalNodes: nodes.length,
    activeNodes: nodes.filter((n) => n.status === 'running').length,
    completedNodes: nodes.filter((n) => n.status === 'completed').length,
    avgAccuracy: 96.8,
    automationLevel: 82,
  };

  const runSimulation = () => {
    setIsSimulating(true);
    // Simulate workflow execution
    setTimeout(() => {
      setIsSimulating(false);
    }, 5000);
  };

  return (
    <>
      <div className="space-y-6">
        {/* Workflow Header */}
        <div className="bg-card border rounded-lg p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-purple-600 flex items-center justify-center">
                <Workflow className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Amazon Marketplace Workflow</h1>
                <p className="text-gray-600">
                  Product processing pipeline with AI agents and quality gates
                </p>
              </div>
            </div>
            <div className="flex items-center gap-6 text-sm text-gray-600">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4" />
                <span>{nodes.filter((n) => n.type === 'ai-agent').length} AI agents</span>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4" />
                <span>{stats.avgAccuracy}% accuracy</span>
              </div>
            </div>
          </div>
        </div>

        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-gray-900">Live Workflow Execution</h2>
            <p className="text-gray-600 mt-1">
              Real-time processing with automated quality control
            </p>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" className="flex items-center gap-2">
              <Save className="w-4 h-4" />
              Save
            </Button>
            <Button
              className="flex items-center gap-2"
              onClick={runSimulation}
              disabled={isSimulating}
            >
              <Play className="w-4 h-4" />
              {isSimulating ? 'Running...' : 'Simulate'}
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-6">
          <Card className="glass-morphism-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Total Nodes</p>
                  <AnimatedMetricCounter
                    value={stats.totalNodes}
                    size="large"
                    type="count"
                    duration={1000}
                    countFromZero={true}
                    className="text-3xl font-bold text-gray-900"
                  />
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Workflow className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Active Nodes</p>
                  <AnimatedMetricCounter
                    value={stats.activeNodes}
                    size="large"
                    type="count"
                    duration={1200}
                    countFromZero={true}
                    className="text-3xl font-bold text-purple-600"
                  />
                </div>
                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center">
                  <Zap className="w-6 h-6 text-gray-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Completed</p>
                  <AnimatedMetricCounter
                    value={stats.completedNodes}
                    size="large"
                    type="count"
                    duration={1400}
                    countFromZero={true}
                    className="text-3xl font-bold text-purple-600"
                  />
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <CheckCircle2 className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="glass-morphism-card">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600">Automation</p>
                  <AnimatedMetricCounter
                    value={stats.automationLevel}
                    size="large"
                    type="percentage"
                    duration={1600}
                    countFromZero={true}
                    className="text-3xl font-bold text-purple-600"
                  />
                </div>
                <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                  <Bot className="w-6 h-6 text-purple-600" />
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Workflow Canvas - Exact copy from WorkflowBuilder */}
        <Card className="glass-morphism-card h-[600px]">
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Amazon Product Processing Pipeline</CardTitle>
              <div className="flex items-center gap-2">
                <Badge variant="secondary">{nodes.length} nodes</Badge>
                <Badge className="bg-purple-100 text-purple-700">Active</Badge>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 h-full">
            <div className="relative h-full bg-gray-50 rounded-lg overflow-hidden">
              {/* Workflow Nodes */}
              {nodes.map((node, index) => (
                <motion.div
                  key={node.id}
                  initial={{ opacity: 0, scale: 0.8 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.2 }}
                  className={`absolute cursor-pointer group ${
                    isSimulating && node.status === 'running' ? 'animate-pulse' : ''
                  }`}
                  style={{
                    left: `${node.position.x}px`,
                    top: `${node.position.y}px`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleNodeExpansion(node.id);
                  }}
                >
                  <div
                    className={`${expandedNodes.has(node.id) ? 'w-80' : 'w-32'} p-3 rounded-lg border-2 shadow-sm transition-all group-hover:shadow-md ${
                      nodeTypeConfig[node.type].color
                    } ${nodeTypeConfig[node.type].bgColor}`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      {node.icon}
                      <span className="text-xs font-medium">{node.title}</span>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleNodeExpansion(node.id);
                        }}
                        className="ml-auto p-1 hover:bg-white/20 rounded transition-colors"
                      >
                        <motion.div
                          animate={{ rotate: expandedNodes.has(node.id) ? 180 : 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <ChevronDown className="w-3 h-3" />
                        </motion.div>
                      </button>
                    </div>
                    <p className="text-xs opacity-75 mb-2">{node.description}</p>

                    {/* Status Badge */}
                    {node.status && (
                      <div
                        className={`mb-2 px-2 py-1 rounded text-xs inline-block ${statusConfig[node.status].color}`}
                      >
                        {node.status}
                      </div>
                    )}

                    {/* Expandable Content */}
                    <AnimatePresence>
                      {expandedNodes.has(node.id) && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          transition={{ duration: 0.2 }}
                          className="mt-3 space-y-3 border-t border-white/20 pt-3"
                        >
                          {/* Performance Metrics */}
                          {node.performance && (
                            <div className="bg-white/10 rounded-lg p-3">
                              <h4 className="text-xs font-medium mb-2 flex items-center gap-1">
                                <Target className="w-3 h-3" />
                                Performance
                              </h4>
                              <div className="grid grid-cols-1 gap-2">
                                <div className="flex justify-between">
                                  <span className="text-xs opacity-75">Avg Time:</span>
                                  <span className="text-xs font-medium">{node.performance.avgTime}s</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-xs opacity-75">Success Rate:</span>
                                  <span className="text-xs font-medium">{node.performance.successRate}%</span>
                                </div>
                                <div className="flex justify-between">
                                  <span className="text-xs opacity-75">Throughput:</span>
                                  <span className="text-xs font-medium">{node.performance.throughput}/hr</span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Node Type */}
                          <div className="bg-white/10 rounded-lg p-3">
                            <h4 className="text-xs font-medium mb-2 flex items-center gap-1">
                              <Info className="w-3 h-3" />
                              Details
                            </h4>
                            <div className="space-y-1">
                              <div className="flex justify-between">
                                <span className="text-xs opacity-75">Type:</span>
                                <span className="text-xs font-medium capitalize">{node.type.replace('-', ' ')}</span>
                              </div>
                              <div className="flex justify-between">
                                <span className="text-xs opacity-75">Connections:</span>
                                <span className="text-xs font-medium">{node.connections.length}</span>
                              </div>
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex gap-2">
                            <button className="flex-1 px-2 py-1 bg-white/20 hover:bg-white/30 rounded text-xs transition-colors">
                              Configure
                            </button>
                            {node.type === 'human-review' && (
                              <button className="flex-1 px-2 py-1 bg-white/20 hover:bg-white/30 rounded text-xs transition-colors">
                                Review
                              </button>
                            )}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </motion.div>
              ))}

              {/* Connection Lines */}
              <svg className="absolute inset-0 pointer-events-none">
                {nodes.map((node) =>
                  node.connections.map((targetId) => {
                    const target = nodes.find((n) => n.id === targetId);
                    if (!target) return null;

                    return (
                      <line
                        key={`${node.id}-${targetId}`}
                        x1={node.position.x}
                        y1={node.position.y}
                        x2={target.position.x}
                        y2={target.position.y}
                        stroke="#9333ea"
                        strokeWidth="2"
                        markerEnd="url(#arrowhead)"
                        className="transition-all"
                      />
                    );
                  })
                )}
                <defs>
                  <marker
                    id="arrowhead"
                    markerWidth="10"
                    markerHeight="7"
                    refX="9"
                    refY="3.5"
                    orient="auto"
                  >
                    <polygon points="0 0, 10 3.5, 0 7" fill="#9333ea" />
                  </marker>
                </defs>
              </svg>

              {/* Simulation Progress */}
              {isSimulating && (
                <div className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm rounded-lg p-3 shadow-lg">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-600 rounded-full animate-ping"></div>
                    <span className="text-sm font-medium">Simulation Running...</span>
                  </div>
                  <div className="mt-2 w-32 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-600 transition-all duration-5000 ease-linear"
                      style={{ width: isSimulating ? '100%' : '0%' }}
                    ></div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <AnimatePresence>
          {selectedNode && (
            <motion.div
              className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedNode(null)}
            >
              <motion.div
                initial={{ scale: 0.95, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.95, opacity: 0 }}
                className="bg-white rounded-lg shadow-xl max-w-lg w-full"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="p-6 border-b">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-lg ${nodeTypeConfig[selectedNode.type].color}`}>
                        {selectedNode.icon}
                      </div>
                      <div>
                        <h2 className="text-lg font-semibold">{selectedNode.title}</h2>
                        <p className="text-gray-600 text-sm">{selectedNode.description}</p>
                      </div>
                    </div>
                    <Button variant="outline" onClick={() => setSelectedNode(null)}>
                      Close
                    </Button>
                  </div>
                </div>

                <div className="p-6 space-y-4">
                  <div>
                    <h3 className="font-medium mb-2">Node Type</h3>
                    <Badge className={nodeTypeConfig[selectedNode.type].color}>
                      {selectedNode.type.replace('-', ' ')}
                    </Badge>
                  </div>

                  {selectedNode.performance && (
                    <div>
                      <h3 className="font-medium mb-3">Performance Metrics</h3>
                      <div className="grid grid-cols-3 gap-3">
                        <div className="text-center p-3 bg-gray-50 rounded-lg">
                          <div className="text-lg font-bold text-purple-600">
                            {selectedNode.performance.avgTime}s
                          </div>
                          <div className="text-xs text-gray-600">Avg Time</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 rounded-lg">
                          <div className="text-lg font-bold text-purple-600">
                            {selectedNode.performance.successRate}%
                          </div>
                          <div className="text-xs text-gray-600">Success Rate</div>
                        </div>
                        <div className="text-center p-3 bg-gray-50 rounded-lg">
                          <div className="text-lg font-bold text-purple-600">
                            {selectedNode.performance.throughput}/hr
                          </div>
                          <div className="text-xs text-gray-600">Throughput</div>
                        </div>
                      </div>
                    </div>
                  )}

                  <div>
                    <h3 className="font-medium mb-2">Status</h3>
                    <Badge className={statusConfig[selectedNode.status || 'idle'].color}>
                      {selectedNode.status || 'idle'}
                    </Badge>
                  </div>

                  <div>
                    <h3 className="font-medium mb-2">Connections</h3>
                    <div className="text-sm text-gray-600">
                      {selectedNode.connections.length > 0
                        ? `Connected to ${selectedNode.connections.length} node(s)`
                        : 'No outgoing connections'}
                    </div>
                  </div>

                  <div className="flex gap-2 pt-4">
                    <Button size="sm" className="flex-1">
                      <Edit className="w-3 h-3 mr-1" />
                      Configure
                    </Button>
                    {selectedNode.type === 'human-review' && (
                      <Button size="sm">
                        <Users className="w-3 h-3 mr-1" />
                        Feedback
                      </Button>
                    )}
                    {selectedNode.type === 'quality-gate' && (
                      <Button size="sm">
                        <Eye className="w-3 h-3 mr-1" />
                        Evidence
                      </Button>
                    )}
                    <Button size="sm" variant="outline">
                      <Copy className="w-3 h-3" />
                    </Button>
                    <Button size="sm" variant="outline">
                      <Trash2 className="w-3 h-3" />
                    </Button>
                  </div>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
}

export default AmazonWorkflowExecution;

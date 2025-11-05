import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Plus,
  Save,
  Play,
  Pause,
  Settings,
  Copy,
  Trash2,
  ArrowRight,
  GitBranch,
  CheckCircle,
  AlertCircle,
  Clock,
  Users,
  Code,
  Database,
  Shield,
  Zap,
  Target,
  Layout,
  Layers,
  Box,
  Link,
  Eye,
  Download,
  Upload,
  RotateCcw,
  Grid,
  Workflow
} from 'lucide-react';

interface WorkflowNode {
  id: string;
  type: 'start' | 'process' | 'decision' | 'end' | 'quality-gate' | 'automation' | 'review';
  label: string;
  x: number;
  y: number;
  width: number;
  height: number;
  properties: {
    description?: string;
    assignee?: string;
    duration?: string;
    conditions?: string[];
    automationLevel?: 'manual' | 'semi-auto' | 'fully-auto';
    qualityChecks?: string[];
    dependencies?: string[];
  };
  connections: {
    outputs: Array<{
      id: string;
      targetNodeId: string;
      condition?: string;
      label?: string;
    }>;
  };
  status: 'draft' | 'active' | 'testing' | 'deployed' | 'error';
}

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: 'quality-control' | 'automation' | 'compliance' | 'testing' | 'deployment';
  nodes: WorkflowNode[];
  complexity: 'simple' | 'medium' | 'complex';
  estimatedTime: string;
}

const ConsolidatedQualitySystemBuilder: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('design-canvas');
  const [nodes, setNodes] = useState<WorkflowNode[]>([]);
  const [selectedNode, setSelectedNode] = useState<WorkflowNode | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<WorkflowTemplate | null>(null);
  const [draggedNode, setDraggedNode] = useState<WorkflowNode | null>(null);
  const [canvasScale, setCanvasScale] = useState<number>(1);
  const [canvasOffset, setCanvasOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDeploying, setIsDeploying] = useState<boolean>(false);
  const canvasRef = useRef<HTMLDivElement>(null);

  // Mock workflow templates
  const workflowTemplates: WorkflowTemplate[] = [
    {
      id: 'quality-review',
      name: 'Quality Review Process',
      description: 'Standard quality review workflow with automated checks and human oversight',
      category: 'quality-control',
      complexity: 'medium',
      estimatedTime: '2-4 hours',
      nodes: []
    },
    {
      id: 'automated-testing',
      name: 'Automated Testing Pipeline',
      description: 'Continuous testing workflow with quality gates and deployment approval',
      category: 'automation',
      complexity: 'complex',
      estimatedTime: '30-60 minutes',
      nodes: []
    },
    {
      id: 'compliance-audit',
      name: 'Compliance Audit Workflow',
      description: 'Regulatory compliance checking with documentation and approval chain',
      category: 'compliance',
      complexity: 'complex',
      estimatedTime: '4-8 hours',
      nodes: []
    },
    {
      id: 'quick-validation',
      name: 'Quick Validation',
      description: 'Fast validation workflow for minor changes',
      category: 'testing',
      complexity: 'simple',
      estimatedTime: '15-30 minutes',
      nodes: []
    }
  ];

  // Node type palette
  const nodeTypes = [
    {
      type: 'start' as const,
      label: 'Start',
      icon: Play,
      color: 'bg-purple-500',
      description: 'Beginning of workflow'
    },
    {
      type: 'process' as const,
      label: 'Process',
      icon: Box,
      color: 'bg-purple-500',
      description: 'Standard process step'
    },
    {
      type: 'decision' as const,
      label: 'Decision',
      icon: GitBranch,
      color: 'bg-purple-500',
      description: 'Decision point with multiple paths'
    },
    {
      type: 'quality-gate' as const,
      label: 'Quality Gate',
      icon: Shield,
      color: 'bg-purple-500',
      description: 'Quality checkpoint'
    },
    {
      type: 'automation' as const,
      label: 'Automation',
      icon: Zap,
      color: 'bg-purple-500',
      description: 'Automated task or check'
    },
    {
      type: 'review' as const,
      label: 'Review',
      icon: Eye,
      color: 'bg-purple-500',
      description: 'Human review step'
    },
    {
      type: 'end' as const,
      label: 'End',
      icon: CheckCircle,
      color: 'bg-gray-500',
      description: 'End of workflow'
    }
  ];

  const createNode = useCallback((type: WorkflowNode['type'], x: number, y: number): WorkflowNode => {
    const nodeTypeInfo = nodeTypes.find(nt => nt.type === type);
    return {
      id: `node-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      type,
      label: nodeTypeInfo?.label || type,
      x,
      y,
      width: 120,
      height: 60,
      properties: {
        description: '',
        assignee: '',
        duration: '',
        conditions: [],
        automationLevel: 'manual',
        qualityChecks: [],
        dependencies: []
      },
      connections: {
        outputs: []
      },
      status: 'draft'
    };
  }, [nodeTypes]);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    if (draggedNode && canvasRef.current) {
      const rect = canvasRef.current.getBoundingClientRect();
      const x = (e.clientX - rect.left - canvasOffset.x) / canvasScale;
      const y = (e.clientY - rect.top - canvasOffset.y) / canvasScale;

      const newNode = createNode(draggedNode.type, x, y);
      setNodes(prev => [...prev, newNode]);
      setDraggedNode(null);
    }
  }, [draggedNode, canvasOffset, canvasScale, createNode]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const getNodeColor = (node: WorkflowNode) => {
    const nodeTypeInfo = nodeTypes.find(nt => nt.type === node.type);
    return nodeTypeInfo?.color || 'bg-gray-500';
  };

  const getNodeIcon = (node: WorkflowNode) => {
    const nodeTypeInfo = nodeTypes.find(nt => nt.type === node.type);
    return nodeTypeInfo?.icon || Box;
  };

  const getStatusColor = (status: WorkflowNode['status']) => {
    switch (status) {
      case 'active': return 'text-purple-600';
      case 'testing': return 'text-purple-400';
      case 'deployed': return 'text-purple-600';
      case 'error': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const renderDesignCanvas = () => (
    <div className="h-full flex">
      {/* Component Palette */}
      <div className="w-64 bg-white border-r border-gray-200 p-4">
        <h3 className="font-semibold text-gray-900 mb-4">Component Palette</h3>

        <div className="space-y-2">
          {nodeTypes.map(nodeType => {
            const Icon = nodeType.icon;
            return (
              <div
                key={nodeType.type}
                draggable
                onDragStart={() => setDraggedNode(createNode(nodeType.type, 0, 0))}
                className="flex items-center space-x-3 p-3 rounded-lg border border-gray-200 hover:border-gray-300 cursor-grab active:cursor-grabbing hover:shadow-sm transition-all"
              >
                <div className={`p-2 rounded ${nodeType.color} text-white`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div className="flex-1">
                  <p className="font-medium text-gray-900 text-sm">{nodeType.label}</p>
                  <p className="text-xs text-gray-500">{nodeType.description}</p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Templates */}
        <div className="mt-8">
          <h4 className="font-semibold text-gray-900 mb-3">Quick Templates</h4>
          <div className="space-y-2">
            {workflowTemplates.slice(0, 3).map(template => (
              <button
                key={template.id}
                onClick={() => setSelectedTemplate(template)}
                className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-colors"
              >
                <p className="font-medium text-gray-900 text-sm">{template.name}</p>
                <p className="text-xs text-gray-500">{template.complexity} • {template.estimatedTime}</p>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Canvas */}
      <div className="flex-1 bg-gray-50 relative overflow-hidden">
        {/* Canvas Controls */}
        <div className="absolute top-4 right-4 z-10 flex space-x-2">
          <button
            onClick={() => setCanvasScale(prev => Math.min(2, prev + 0.1))}
            className="p-2 bg-white rounded-lg shadow-sm hover:shadow-md"
          >
            <Plus className="w-4 h-4" />
          </button>
          <button
            onClick={() => setCanvasScale(prev => Math.max(0.5, prev - 0.1))}
            className="p-2 bg-white rounded-lg shadow-sm hover:shadow-md"
          >
            -
          </button>
          <button
            onClick={() => { setCanvasScale(1); setCanvasOffset({ x: 0, y: 0 }); }}
            className="p-2 bg-white rounded-lg shadow-sm hover:shadow-md text-xs px-3"
          >
            Reset
          </button>
          <button className="p-2 bg-white rounded-lg shadow-sm hover:shadow-md">
            <Grid className="w-4 h-4" />
          </button>
        </div>

        {/* Grid Background */}
        <div
          className="absolute inset-0"
          style={{
            backgroundImage: 'radial-gradient(circle, #e5e7eb 1px, transparent 1px)',
            backgroundSize: '20px 20px',
            transform: `scale(${canvasScale}) translate(${canvasOffset.x}px, ${canvasOffset.y}px)`
          }}
        />

        {/* Canvas */}
        <div
          ref={canvasRef}
          className="w-full h-full relative"
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          style={{
            transform: `scale(${canvasScale}) translate(${canvasOffset.x}px, ${canvasOffset.y}px)`,
            transformOrigin: '0 0'
          }}
        >
          {/* Connection Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {nodes.map(node =>
              node.connections.outputs.map(output => {
                const targetNode = nodes.find(n => n.id === output.targetNodeId);
                if (!targetNode) return null;

                return (
                  <g key={`${node.id}-${output.id}`}>
                    <line
                      x1={node.x + node.width}
                      y1={node.y + node.height / 2}
                      x2={targetNode.x}
                      y2={targetNode.y + targetNode.height / 2}
                      stroke="#6B7280"
                      strokeWidth="2"
                      markerEnd="url(#arrowhead)"
                    />
                    {output.label && (
                      <text
                        x={(node.x + node.width + targetNode.x) / 2}
                        y={(node.y + node.height / 2 + targetNode.y + targetNode.height / 2) / 2 - 5}
                        fill="#6B7280"
                        fontSize="12"
                        textAnchor="middle"
                        className="pointer-events-none"
                      >
                        {output.label}
                      </text>
                    )}
                  </g>
                );
              })
            )}
            {/* Arrow marker definition */}
            <defs>
              <marker
                id="arrowhead"
                markerWidth="10"
                markerHeight="7"
                refX="9"
                refY="3.5"
                orient="auto"
              >
                <polygon
                  points="0 0, 10 3.5, 0 7"
                  fill="#6B7280"
                />
              </marker>
            </defs>
          </svg>

          {/* Workflow Nodes */}
          {nodes.map(node => {
            const Icon = getNodeIcon(node);
            return (
              <motion.div
                key={node.id}
                className={`absolute cursor-pointer border-2 border-gray-300 rounded-lg shadow-sm hover:shadow-md transition-all ${
                  selectedNode?.id === node.id ? 'border-purple-500 shadow-lg' : ''
                }`}
                style={{
                  left: node.x,
                  top: node.y,
                  width: node.width,
                  height: node.height
                }}
                onClick={() => setSelectedNode(node)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div className={`w-full h-full ${getNodeColor(node)} text-white rounded-lg p-3 flex flex-col justify-between`}>
                  <div className="flex items-center justify-between">
                    <Icon className="w-4 h-4" />
                    <div className={`w-2 h-2 rounded-full ${getStatusColor(node.status)} bg-current`} />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-white truncate">{node.label}</p>
                    {node.properties.duration && (
                      <p className="text-xs text-white opacity-80">{node.properties.duration}</p>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Empty State */}
          {nodes.length === 0 && (
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="text-center text-gray-500">
                <Workflow className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p className="text-lg font-medium mb-2">Design Your Quality Workflow</p>
                <p className="text-sm">Drag components from the palette to start building</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Properties Panel */}
      <AnimatePresence>
        {selectedNode && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="bg-white border-l border-gray-200 p-6 overflow-y-auto"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">Node Properties</h3>
                <button
                  onClick={() => setSelectedNode(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Label</label>
                  <input
                    type="text"
                    value={selectedNode.label}
                    onChange={(e) => {
                      const updatedNodes = nodes.map(n =>
                        n.id === selectedNode.id ? { ...n, label: e.target.value } : n
                      );
                      setNodes(updatedNodes);
                      setSelectedNode({ ...selectedNode, label: e.target.value });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <textarea
                    value={selectedNode.properties.description || ''}
                    onChange={(e) => {
                      const updatedNodes = nodes.map(n =>
                        n.id === selectedNode.id
                          ? { ...n, properties: { ...n.properties, description: e.target.value } }
                          : n
                      );
                      setNodes(updatedNodes);
                      setSelectedNode({
                        ...selectedNode,
                        properties: { ...selectedNode.properties, description: e.target.value }
                      });
                    }}
                    rows={3}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Assignee</label>
                  <input
                    type="text"
                    value={selectedNode.properties.assignee || ''}
                    onChange={(e) => {
                      const updatedNodes = nodes.map(n =>
                        n.id === selectedNode.id
                          ? { ...n, properties: { ...n.properties, assignee: e.target.value } }
                          : n
                      );
                      setNodes(updatedNodes);
                      setSelectedNode({
                        ...selectedNode,
                        properties: { ...selectedNode.properties, assignee: e.target.value }
                      });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Duration</label>
                  <input
                    type="text"
                    value={selectedNode.properties.duration || ''}
                    onChange={(e) => {
                      const updatedNodes = nodes.map(n =>
                        n.id === selectedNode.id
                          ? { ...n, properties: { ...n.properties, duration: e.target.value } }
                          : n
                      );
                      setNodes(updatedNodes);
                      setSelectedNode({
                        ...selectedNode,
                        properties: { ...selectedNode.properties, duration: e.target.value }
                      });
                    }}
                    placeholder="e.g., 30 minutes"
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  />
                </div>

                {selectedNode.type === 'automation' && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Automation Level</label>
                    <select
                      value={selectedNode.properties.automationLevel || 'manual'}
                      onChange={(e) => {
                        const updatedNodes = nodes.map(n =>
                          n.id === selectedNode.id
                            ? { ...n, properties: { ...n.properties, automationLevel: e.target.value as any } }
                            : n
                        );
                        setNodes(updatedNodes);
                        setSelectedNode({
                          ...selectedNode,
                          properties: { ...selectedNode.properties, automationLevel: e.target.value as any }
                        });
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="manual">Manual</option>
                      <option value="semi-auto">Semi-Automated</option>
                      <option value="fully-auto">Fully Automated</option>
                    </select>
                  </div>
                )}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                  <select
                    value={selectedNode.status}
                    onChange={(e) => {
                      const updatedNodes = nodes.map(n =>
                        n.id === selectedNode.id ? { ...n, status: e.target.value as any } : n
                      );
                      setNodes(updatedNodes);
                      setSelectedNode({ ...selectedNode, status: e.target.value as any });
                    }}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                  >
                    <option value="draft">Draft</option>
                    <option value="active">Active</option>
                    <option value="testing">Testing</option>
                    <option value="deployed">Deployed</option>
                    <option value="error">Error</option>
                  </select>
                </div>
              </div>

              <div className="pt-4 border-t border-gray-200 space-y-2">
                <button className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                  Apply Changes
                </button>
                <button
                  onClick={() => {
                    const updatedNodes = nodes.filter(n => n.id !== selectedNode.id);
                    setNodes(updatedNodes);
                    setSelectedNode(null);
                  }}
                  className="w-full bg-purple-100 text-purple-700 px-4 py-2 rounded-lg hover:bg-purple-200 transition-colors"
                >
                  Delete Node
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderTestingAndValidation = () => (
    <div className="space-y-6">
      {/* Workflow Validation */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <CheckCircle className="w-5 h-5 text-purple-500" />
          Workflow Validation
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <CheckCircle className="w-4 h-4 text-purple-600" />
              <span className="font-medium text-purple-900">Structure Valid</span>
            </div>
            <p className="text-sm text-purple-700">All nodes properly connected</p>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <AlertCircle className="w-4 h-4 text-purple-400" />
              <span className="font-medium text-purple-400">2 Warnings</span>
            </div>
            <p className="text-sm text-purple-400">Missing assignees for review steps</p>
          </div>

          <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
            <div className="flex items-center space-x-2 mb-2">
              <Clock className="w-4 h-4 text-purple-600" />
              <span className="font-medium text-purple-900">Est. Duration</span>
            </div>
            <p className="text-sm text-purple-700">2.5 hours total runtime</p>
          </div>
        </div>
      </div>

      {/* Test Scenarios */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Test Scenarios</h3>

        <div className="space-y-4">
          {[
            { name: 'Happy Path', status: 'passed', description: 'Normal workflow execution' },
            { name: 'Quality Gate Failure', status: 'testing', description: 'What happens when quality checks fail' },
            { name: 'Timeout Handling', status: 'pending', description: 'Long-running task timeout behavior' },
            { name: 'Error Recovery', status: 'pending', description: 'Error handling and retry logic' }
          ].map((scenario, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{scenario.name}</h4>
                <p className="text-sm text-gray-600">{scenario.description}</p>
              </div>
              <div className="flex items-center space-x-3">
                <span className={`px-2 py-1 text-xs rounded-full ${
                  scenario.status === 'passed' ? 'bg-purple-100 text-purple-800' :
                  scenario.status === 'testing' ? 'bg-purple-100 text-purple-400' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {scenario.status}
                </span>
                <button className="text-purple-600 hover:text-purple-800">
                  <Play className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderDeploymentMonitoring = () => (
    <div className="space-y-6">
      {/* Deployment Status */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Deployment Status</h3>
          <button
            onClick={() => setIsDeploying(!isDeploying)}
            className={`px-4 py-2 rounded-lg font-medium ${
              isDeploying
                ? 'bg-purple-100 text-purple-700 hover:bg-purple-200'
                : 'bg-purple-100 text-purple-700 hover:bg-purple-200'
            }`}
          >
            {isDeploying ? 'Stop Monitoring' : 'Start Deployment'}
          </button>
        </div>

        {isDeploying ? (
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
              <span className="text-purple-700 font-medium">Workflow Active</span>
            </div>

            <div className="bg-gray-50 rounded-lg p-4">
              <div className="space-y-3">
                {[
                  { step: 'Initial Quality Check', status: 'completed', time: '2 min ago' },
                  { step: 'Automated Testing', status: 'in-progress', time: 'Running...' },
                  { step: 'Human Review', status: 'pending', time: 'Waiting...' },
                  { step: 'Final Deployment', status: 'pending', time: 'Waiting...' }
                ].map((step, index) => (
                  <div key={index} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className={`w-2 h-2 rounded-full ${
                        step.status === 'completed' ? 'bg-purple-500' :
                        step.status === 'in-progress' ? 'bg-purple-500 animate-pulse' :
                        'bg-gray-300'
                      }`} />
                      <span className="text-gray-900">{step.step}</span>
                    </div>
                    <span className="text-sm text-gray-500">{step.time}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center text-gray-500 py-8">
            <Target className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>Deploy workflow to start monitoring</p>
          </div>
        )}
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-3">Success Rate</h4>
          <div className="text-3xl font-bold text-purple-600 mb-2">94.2%</div>
          <p className="text-sm text-gray-600">Last 30 days</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-3">Avg. Execution Time</h4>
          <div className="text-3xl font-bold text-purple-600 mb-2">2.1h</div>
          <p className="text-sm text-gray-600">Within SLA target</p>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-3">Quality Score</h4>
          <div className="text-3xl font-bold text-purple-600 mb-2">8.7/10</div>
          <p className="text-sm text-gray-600">Above industry average</p>
        </div>
      </div>
    </div>
  );

  const renderVersionControl = () => (
    <div className="space-y-6">
      {/* Version History */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Version History</h3>

        <div className="space-y-4">
          {[
            { version: 'v2.1', author: 'John Doe', date: '2024-01-15', status: 'current', changes: 'Added error handling nodes' },
            { version: 'v2.0', author: 'Jane Smith', date: '2024-01-10', status: 'deployed', changes: 'Major workflow redesign' },
            { version: 'v1.3', author: 'Bob Wilson', date: '2024-01-05', status: 'archived', changes: 'Performance optimizations' },
            { version: 'v1.2', author: 'Alice Brown', date: '2024-01-01', status: 'archived', changes: 'Added quality gates' }
          ].map((version, index) => (
            <div key={index} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <div className="flex items-center space-x-3 mb-1">
                  <span className="font-mono font-medium text-gray-900">{version.version}</span>
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    version.status === 'current' ? 'bg-purple-100 text-purple-800' :
                    version.status === 'deployed' ? 'bg-purple-100 text-purple-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {version.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{version.changes}</p>
                <p className="text-xs text-gray-500">{version.author} • {version.date}</p>
              </div>
              <div className="flex space-x-2">
                <button className="text-purple-600 hover:text-purple-800">
                  <Eye className="w-4 h-4" />
                </button>
                <button className="text-purple-600 hover:text-purple-800">
                  <Copy className="w-4 h-4" />
                </button>
                {version.status !== 'current' && (
                  <button className="text-purple-600 hover:text-purple-800">
                    <RotateCcw className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Collaboration */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Collaboration</h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-gray-700">Active Contributors</span>
            <div className="flex -space-x-2">
              {['JD', 'JS', 'BW', 'AB'].map((initials, index) => (
                <div key={index} className="w-8 h-8 bg-purple-500 text-white rounded-full flex items-center justify-center text-xs font-medium border-2 border-white">
                  {initials}
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-gray-700">Pending Reviews</span>
            <span className="bg-purple-100 text-purple-400 px-2 py-1 text-xs rounded-full">2 pending</span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-gray-700">Last Modified</span>
            <span className="text-gray-600">2 hours ago</span>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'design-canvas', label: 'Design Canvas', icon: Layout },
    { id: 'testing-validation', label: 'Testing & Validation', icon: CheckCircle },
    { id: 'deployment-monitoring', label: 'Deployment & Monitoring', icon: Target },
    { id: 'version-control', label: 'Version Control', icon: GitBranch }
  ];

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <Workflow className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Quality System Builder
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full font-medium">
                  CONSOLIDATED
                </span>
                <span>Project-centric quality management from guidelines to deployment</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Upload className="w-4 h-4" />
              <span>Import</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
              <Download className="w-4 h-4" />
              <span>Export</span>
            </button>
            <button className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700">
              <Save className="w-4 h-4" />
              <span>Save Workflow</span>
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="h-full"
          >
            {activeTab === 'design-canvas' && renderDesignCanvas()}
            {activeTab === 'testing-validation' && (
              <div className="h-full p-6 overflow-y-auto">
                {renderTestingAndValidation()}
              </div>
            )}
            {activeTab === 'deployment-monitoring' && (
              <div className="h-full p-6 overflow-y-auto">
                {renderDeploymentMonitoring()}
              </div>
            )}
            {activeTab === 'version-control' && (
              <div className="h-full p-6 overflow-y-auto">
                {renderVersionControl()}
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ConsolidatedQualitySystemBuilder;
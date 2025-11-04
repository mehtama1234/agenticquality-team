import React, { useCallback, useEffect, useRef, useState } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Connection,
  Controls,
  Edge,
  MiniMap,
  Node,
  ReactFlowProvider,
  addEdge,
  useEdgesState,
  useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';

import {
  Activity,
  Download,
  Eye,
  EyeOff,
  FileText,
  GitBranch,
  Grid,
  Layers,
  PanelLeftClose,
  PanelLeftOpen,
  PanelRightClose,
  PanelRightOpen,
  Play,
  Save,
  Settings2,
  Target,
  Upload,
  X,
  Zap,
  Shield,
  Camera,
  AlertTriangle,
  Lock,
  Radar,
  Monitor,
  Bell,
  Users,
  Brain,
  Server,
  Database,
  Network,
  Cpu
} from 'lucide-react';

import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

// Surgical Workflow Block Node Component
const SurgicalWorkflowBlockNode = ({ data, selected }) => {
  const getIconComponent = (iconName: string) => {
    const icons = {
      camera: Camera,
      shield: Shield,
      radar: Radar,
      monitor: Monitor,
      alert: AlertTriangle,
      activity: Activity,
      lock: Lock,
      users: Users,
      brain: Brain,
      server: Server,
      database: Database,
      network: Network,
      cpu: Cpu,
      bell: Bell,
      upload: Upload,
      target: Target
    };
    return icons[iconName] || Activity;
  };

  const Icon = getIconComponent(data.icon);

  const getCategoryColor = (category: string) => {
    const colors = {
      input: 'bg-blue-100 border-blue-300 text-blue-800',
      process: 'bg-purple-100 border-purple-300 text-purple-800',
      surgical: 'bg-red-100 border-red-300 text-red-800',
      monitoring: 'bg-green-100 border-green-300 text-green-800',
      alert: 'bg-orange-100 border-orange-300 text-orange-800',
      output: 'bg-gray-100 border-gray-300 text-gray-800'
    };
    return colors[category] || colors.process;
  };

  const getPriorityColor = (priority: string) => {
    const colors = {
      critical: 'bg-red-500',
      high: 'bg-orange-500',
      medium: 'bg-yellow-500',
      low: 'bg-green-500'
    };
    return colors[priority] || colors.medium;
  };

  return (
    <div className={`surgical-workflow-node border-2 rounded-xl p-4 bg-white shadow-lg min-w-[280px] transition-all duration-200 ${
      selected ? 'border-purple-500 shadow-xl ring-2 ring-purple-200' : 'border-gray-200 hover:border-purple-300 hover:shadow-xl'
    }`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-2">
          <div className={`p-2 rounded-lg ${getCategoryColor(data.category)}`}>
            <Icon className="w-5 h-5" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 text-sm leading-tight">{data.label}</h3>
            <p className="text-xs text-gray-500 mt-1">{data.category}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className={`w-3 h-3 rounded-full ${getPriorityColor(data.priority)}`} title={`${data.priority} priority`} />
          {data.enabled && <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" title="Active" />}
        </div>
      </div>

      {/* Description */}
      <p className="text-xs text-gray-600 mb-3 leading-relaxed">{data.description}</p>

      {/* Surgical Metrics */}
      <div className="grid grid-cols-2 gap-2 mb-3">
        <div className="bg-gray-50 rounded-lg p-2">
          <div className="text-xs text-gray-500">Threshold</div>
          <div className="text-sm font-semibold text-gray-900">{data.threshold}%</div>
        </div>
        <div className="bg-gray-50 rounded-lg p-2">
          <div className="text-xs text-gray-500">Duration</div>
          <div className="text-sm font-semibold text-gray-900">{data.estimatedDuration}</div>
        </div>
      </div>

      {/* Surgical Agents */}
      {data.surgicalAgents && data.surgicalAgents.length > 0 && (
        <div className="mb-3">
          <div className="text-xs font-medium text-gray-700 mb-2">Surgical Agents</div>
          <div className="space-y-1">
            {data.surgicalAgents.slice(0, 2).map((agent, index) => (
              <div key={index} className="flex items-center justify-between bg-purple-50 rounded-lg p-2">
                <div className="flex items-center gap-2">
                  <div className={`w-2 h-2 rounded-full ${agent.type === 'ai' ? 'bg-blue-500' : 'bg-green-500'}`} />
                  <span className="text-xs font-medium text-gray-700">{agent.name}</span>
                </div>
                <span className="text-xs text-purple-600 font-medium">
                  {agent.type === 'ai' ? `${agent.accuracy}%` : agent.skillLevel}
                </span>
              </div>
            ))}
            {data.surgicalAgents.length > 2 && (
              <div className="text-xs text-gray-500 text-center">+{data.surgicalAgents.length - 2} more</div>
            )}
          </div>
        </div>
      )}

      {/* Surgical Gates */}
      {data.surgicalQualityGates && data.surgicalQualityGates.length > 0 && (
        <div className="mb-2">
          <div className="text-xs font-medium text-gray-700 mb-1">Surgical Gates</div>
          <div className="flex flex-wrap gap-1">
            {data.surgicalQualityGates.map((gate, index) => (
              <span key={index} className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-green-100 text-green-800">
                <Target className="w-3 h-3 mr-1" />
                {gate.name}: {gate.threshold}%
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Connection Points */}
      <div className="flex justify-between items-center mt-3 pt-2 border-t border-gray-100">
        <div className="w-3 h-3 rounded-full bg-purple-300 border-2 border-white shadow-sm" />
        <div className="text-xs text-gray-400 font-medium">{data.category.toUpperCase()}</div>
        <div className="w-3 h-3 rounded-full bg-purple-300 border-2 border-white shadow-sm" />
      </div>
    </div>
  );
};

// Custom node types for surgical workflows
const nodeTypes = {
  surgicalWorkflowBlock: SurgicalWorkflowBlockNode,
};

const defaultEdgeOptions = {
  animated: true,
  style: {
    stroke: '#9333ea',
    strokeWidth: 2,
  },
};

let nodeIdCounter = 1;

export function SurgicalWorkflowBuilder() {
  // Surgical workflow default nodes
  const surgicalWorkflowNodes = [
    {
      id: 'procedure-input',
      type: 'surgicalWorkflowBlock',
      position: { x: 100, y: 100 },
      data: {
        label: 'Procedure Input & Validation',
        category: 'input',
        description: 'Capture and validate procedure streams from surgical cameras with real-time processing',
        icon: 'camera',
        threshold: 99,
        enabled: true,
        priority: 'critical',
        timeout: 10,
        retries: 3,
        estimatedDuration: '2 seconds',
        surgicalAgents: [
          {
            name: 'Procedure Stream Manager',
            role: 'Stream Management',
            type: 'human',
            skillLevel: 'Expert',
            timeAllocation: '40%',
            selectionReasoning: {
              sourceRequirements: ['REQ_SEC_001: 99.5% uptime for procedure surveillance system'],
              capabilityMatch: 97,
              confidence: 95,
              qualityImpact: 'Ensures 99.9% procedure stream availability and quality monitoring',
              alternatives: [
                { agent: 'Automated Stream Monitor', matchScore: 88, tradeoffs: ['Faster response', 'Less human oversight'] }
              ]
            }
          },
          {
            name: 'Procedure Quality Validator',
            role: 'Quality Validation',
            type: 'ai',
            accuracy: 98.7,
            automationLevel: 92,
            selectionReasoning: {
              sourceRequirements: ['REQ_SEC_002: Real-time risk detection with <30 second response'],
              capabilityMatch: 96,
              confidence: 94,
              qualityImpact: 'Validates procedure quality with 98.7% accuracy, enabling immediate risk detection',
              alternatives: [
                { agent: 'Manual Procedure Inspector', matchScore: 85, tradeoffs: ['Higher accuracy', 'Much slower processing'] }
              ]
            }
          }
        ],
        surgicalQualityGates: [
          { name: 'Stream Quality', threshold: 98, type: 'quality' },
          { name: 'Real-time Processing', threshold: 100, type: 'performance' }
        ]
      }
    },
    {
      id: 'risk-detection',
      type: 'surgicalWorkflowBlock',
      position: { x: 450, y: 100 },
      data: {
        label: 'AI Risk Detection',
        category: 'surgical',
        description: 'Advanced AI-powered risk detection with behavioral analysis and pattern recognition',
        icon: 'radar',
        threshold: 95,
        enabled: true,
        priority: 'critical',
        timeout: 30,
        retries: 2,
        estimatedDuration: '5 seconds',
        surgicalAgents: [
          {
            name: 'AI Risk Analyzer',
            role: 'Risk Detection',
            type: 'ai',
            accuracy: 96.8,
            automationLevel: 95,
            selectionReasoning: {
              sourceRequirements: ['REQ_SEC_002: Real-time risk detection with <30 second response'],
              capabilityMatch: 98,
              confidence: 96,
              qualityImpact: 'Detects surgical risks with 96.8% accuracy in under 5 seconds',
              alternatives: [
                { agent: 'Surgical Guard Review', matchScore: 78, tradeoffs: ['Human intuition', 'Much slower response'] }
              ]
            }
          },
          {
            name: 'Behavioral Analyst',
            role: 'Pattern Analysis',
            type: 'ai',
            accuracy: 94.2,
            automationLevel: 88,
            selectionReasoning: {
              sourceRequirements: ['Advanced behavioral pattern recognition'],
              capabilityMatch: 93,
              confidence: 91,
              qualityImpact: 'Identifies suspicious behaviors and anomalies with high precision',
              alternatives: [
                { agent: 'Expert Surgical Analyst', matchScore: 89, tradeoffs: ['Domain expertise', 'Limited availability'] }
              ]
            }
          }
        ],
        surgicalQualityGates: [
          { name: 'Risk Accuracy', threshold: 95, type: 'accuracy' },
          { name: 'False Positive Rate', threshold: 5, type: 'quality' }
        ]
      }
    },
    {
      id: 'surgical-response',
      type: 'surgicalWorkflowBlock',
      position: { x: 800, y: 100 },
      data: {
        label: 'Surgical Response & Alert',
        category: 'alert',
        description: 'Automated surgical response protocols with multi-channel alerting and escalation',
        icon: 'bell',
        threshold: 98,
        enabled: true,
        priority: 'high',
        timeout: 15,
        retries: 5,
        estimatedDuration: '10 seconds',
        surgicalAgents: [
          {
            name: 'Response Coordinator',
            role: 'Incident Response',
            type: 'human',
            skillLevel: 'Expert',
            timeAllocation: '60%',
            selectionReasoning: {
              sourceRequirements: ['Critical incident response coordination'],
              capabilityMatch: 95,
              confidence: 93,
              qualityImpact: 'Ensures proper escalation and response to surgical incidents',
              alternatives: [
                { agent: 'Automated Response System', matchScore: 82, tradeoffs: ['Faster response', 'Less context awareness'] }
              ]
            }
          },
          {
            name: 'Alert Manager',
            role: 'Alert Processing',
            type: 'ai',
            accuracy: 97.5,
            automationLevel: 90,
            selectionReasoning: {
              sourceRequirements: ['Multi-channel alert distribution'],
              capabilityMatch: 94,
              confidence: 92,
              qualityImpact: 'Manages alert prioritization and routing with 97.5% accuracy',
              alternatives: [
                { agent: 'Manual Alert Dispatcher', matchScore: 76, tradeoffs: ['Human judgment', 'Slower processing'] }
              ]
            }
          }
        ],
        surgicalQualityGates: [
          { name: 'Response Time', threshold: 15, type: 'performance' },
          { name: 'Alert Delivery', threshold: 99, type: 'reliability' }
        ]
      }
    },
    {
      id: 'perimeter-monitoring',
      type: 'surgicalWorkflowBlock',
      position: { x: 275, y: 300 },
      data: {
        label: 'Perimeter Monitoring',
        category: 'monitoring',
        description: 'Continuous perimeter surveillance with motion detection and access control integration',
        icon: 'monitor',
        threshold: 97,
        enabled: true,
        priority: 'high',
        timeout: 20,
        retries: 3,
        estimatedDuration: '1 minute',
        surgicalAgents: [
          {
            name: 'Perimeter Specialist',
            role: 'Perimeter Surgical',
            type: 'human',
            skillLevel: 'Expert',
            timeAllocation: '50%',
            selectionReasoning: {
              sourceRequirements: ['Physical perimeter surgical monitoring'],
              capabilityMatch: 94,
              confidence: 91,
              qualityImpact: 'Provides expert perimeter assessment and breach detection',
              alternatives: [
                { agent: 'Motion Detection AI', matchScore: 87, tradeoffs: ['24/7 monitoring', 'Less context understanding'] }
              ]
            }
          }
        ],
        surgicalQualityGates: [
          { name: 'Coverage Area', threshold: 100, type: 'coverage' },
          { name: 'Motion Detection', threshold: 97, type: 'accuracy' }
        ]
      }
    },
    {
      id: 'access-control',
      type: 'surgicalWorkflowBlock',
      position: { x: 625, y: 300 },
      data: {
        label: 'Access Control & Authentication',
        category: 'surgical',
        description: 'Multi-factor authentication and access control with biometric verification',
        icon: 'lock',
        threshold: 99,
        enabled: true,
        priority: 'critical',
        timeout: 5,
        retries: 3,
        estimatedDuration: '3 seconds',
        surgicalAgents: [
          {
            name: 'Access Control Manager',
            role: 'Access Management',
            type: 'human',
            skillLevel: 'Expert',
            timeAllocation: '30%',
            selectionReasoning: {
              sourceRequirements: ['REQ_SEC_004: Multi-factor authentication for all users'],
              capabilityMatch: 96,
              confidence: 94,
              qualityImpact: 'Ensures secure access control with 99% authentication success rate',
              alternatives: [
                { agent: 'Automated Access System', matchScore: 91, tradeoffs: ['Faster processing', 'Less surgical oversight'] }
              ]
            }
          },
          {
            name: 'Biometric Validator',
            role: 'Identity Verification',
            type: 'ai',
            accuracy: 99.2,
            automationLevel: 97,
            selectionReasoning: {
              sourceRequirements: ['High-accuracy biometric authentication'],
              capabilityMatch: 98,
              confidence: 96,
              qualityImpact: 'Validates identity with 99.2% accuracy using multiple biometric factors',
              alternatives: [
                { agent: 'Manual ID Verification', matchScore: 83, tradeoffs: ['Human verification', 'Much slower process'] }
              ]
            }
          }
        ],
        surgicalQualityGates: [
          { name: 'Authentication Rate', threshold: 99, type: 'accuracy' },
          { name: 'Surgical Compliance', threshold: 100, type: 'compliance' }
        ]
      }
    },
    {
      id: 'incident-analysis',
      type: 'surgicalWorkflowBlock',
      position: { x: 450, y: 500 },
      data: {
        label: 'Incident Analysis & Reporting',
        category: 'output',
        description: 'Comprehensive incident analysis with forensic capabilities and compliance reporting',
        icon: 'activity',
        threshold: 94,
        enabled: true,
        priority: 'medium',
        timeout: 60,
        retries: 2,
        estimatedDuration: '15 minutes',
        surgicalAgents: [
          {
            name: 'Forensic Analyst',
            role: 'Digital Forensics',
            type: 'human',
            skillLevel: 'Expert',
            timeAllocation: '80%',
            selectionReasoning: {
              sourceRequirements: ['REQ_SEC_005: SOC 2 Type II compliance certification'],
              capabilityMatch: 92,
              confidence: 89,
              qualityImpact: 'Provides detailed forensic analysis for compliance and legal requirements',
              alternatives: [
                { agent: 'Automated Report Generator', matchScore: 75, tradeoffs: ['Faster reports', 'Less detailed analysis'] }
              ]
            }
          }
        ],
        surgicalQualityGates: [
          { name: 'Report Completeness', threshold: 95, type: 'completeness' },
          { name: 'Compliance Standards', threshold: 100, type: 'compliance' }
        ]
      }
    }
  ];

  const surgicalWorkflowEdges = [
    { id: 'e1-2', source: 'procedure-input', target: 'risk-detection', animated: true },
    { id: 'e2-3', source: 'risk-detection', target: 'surgical-response', animated: true },
    { id: 'e1-4', source: 'procedure-input', target: 'perimeter-monitoring', animated: true },
    { id: 'e4-5', source: 'perimeter-monitoring', target: 'access-control', animated: true },
    { id: 'e5-6', source: 'access-control', target: 'incident-analysis', animated: true },
    { id: 'e3-6', source: 'surgical-response', target: 'incident-analysis', animated: true },
  ];

  const [nodes, setNodes, onNodesChange] = useNodesState(surgicalWorkflowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(surgicalWorkflowEdges);
  const [leftPanelOpen, setLeftPanelOpen] = useState(true);
  const [rightPanelOpen, setRightPanelOpen] = useState(true);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [viewMode, setViewMode] = useState('surgical');
  const [isExecuting, setIsExecuting] = useState(false);

  const onConnect = useCallback((params: Connection) => {
    setEdges((eds) => addEdge({ ...params, ...defaultEdgeOptions }, eds));
  }, [setEdges]);

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
  }, []);

  // Surgical workflow execution simulation
  const executeWorkflow = useCallback(() => {
    setIsExecuting(true);

    // Simulate workflow execution with progressive node highlighting
    const executeNodes = async () => {
      const executionOrder = ['procedure-input', 'risk-detection', 'perimeter-monitoring', 'access-control', 'surgical-response', 'incident-analysis'];

      for (let i = 0; i < executionOrder.length; i++) {
        await new Promise(resolve => setTimeout(resolve, 1000));

        setNodes((nds) =>
          nds.map((node) => ({
            ...node,
            data: {
              ...node.data,
              executing: node.id === executionOrder[i],
              completed: executionOrder.slice(0, i).includes(node.id)
            }
          }))
        );
      }

      // Mark all as completed
      setTimeout(() => {
        setNodes((nds) =>
          nds.map((node) => ({
            ...node,
            data: {
              ...node.data,
              executing: false,
              completed: true
            }
          }))
        );
        setIsExecuting(false);
      }, 1000);
    };

    executeNodes();
  }, [setNodes]);

  return (
    <div className="surgical-workflow-builder h-screen flex flex-col bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <GitBranch className="w-6 h-6 text-purple-600" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">Surgical Workflow Builder</h1>
                <p className="text-sm text-gray-600">Design and configure surgical monitoring workflows</p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setViewMode('surgical')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  viewMode === 'surgical' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Surgical View
              </button>
              <button
                onClick={() => setViewMode('monitoring')}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  viewMode === 'monitoring' ? 'bg-white text-purple-700 shadow-sm' : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Monitoring View
              </button>
            </div>

            <Button
              onClick={executeWorkflow}
              disabled={isExecuting}
              className="bg-purple-600 hover:bg-purple-700"
            >
              {isExecuting ? (
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  Executing
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Play className="w-4 h-4" />
                  Execute Workflow
                </div>
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Left Panel - Block Library */}
        {leftPanelOpen && (
          <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">Surgical Blocks</h3>
                <Button
                  onClick={() => setLeftPanelOpen(false)}
                  variant="outline"
                  size="sm"
                >
                  <PanelLeftClose className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <SurgicalBlockLibrary />
            </div>
          </div>
        )}

        {/* Canvas */}
        <div className="flex-1 relative">
          <ReactFlowProvider>
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={onNodeClick}
              onPaneClick={onPaneClick}
              nodeTypes={nodeTypes}
              defaultEdgeOptions={defaultEdgeOptions}
              fitView
              className="bg-gray-50"
            >
              <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#e5e7eb" />
              <Controls className="bg-white border border-gray-200 rounded-lg shadow-sm" />
              <MiniMap
                className="bg-white border border-gray-200 rounded-lg shadow-sm"
                nodeColor="#9333ea"
                maskColor="rgba(0, 0, 0, 0.1)"
              />
            </ReactFlow>
          </ReactFlowProvider>

          {/* Canvas Controls */}
          <div className="absolute top-4 left-4 flex gap-2">
            {!leftPanelOpen && (
              <Button
                onClick={() => setLeftPanelOpen(true)}
                variant="outline"
                size="sm"
                className="bg-white shadow-sm"
              >
                <PanelLeftOpen className="w-4 h-4" />
              </Button>
            )}
            <Button variant="outline" size="sm" className="bg-white shadow-sm">
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
            <Button variant="outline" size="sm" className="bg-white shadow-sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
          </div>
        </div>

        {/* Right Panel - Properties */}
        {rightPanelOpen && (
          <div className="w-80 bg-white border-l border-gray-200 flex flex-col">
            <div className="p-4 border-b border-gray-100">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-gray-900">
                  {selectedNode ? 'Node Properties' : 'Workflow Properties'}
                </h3>
                <Button
                  onClick={() => setRightPanelOpen(false)}
                  variant="outline"
                  size="sm"
                >
                  <PanelRightClose className="w-4 h-4" />
                </Button>
              </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4">
              <SurgicalPropertiesPanel selectedNode={selectedNode} />
            </div>
          </div>
        )}

        {!rightPanelOpen && (
          <div className="absolute top-4 right-4">
            <Button
              onClick={() => setRightPanelOpen(true)}
              variant="outline"
              size="sm"
              className="bg-white shadow-sm"
            >
              <PanelRightOpen className="w-4 h-4" />
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// Surgical Block Library Component
const SurgicalBlockLibrary = () => {
  const surgicalBlocks = [
    {
      category: 'Surgical Input',
      blocks: [
        { id: 'camera-input', name: 'Procedure Camera', icon: 'camera', description: 'Surgical camera input stream' },
        { id: 'sensor-input', name: 'Motion Sensor', icon: 'radar', description: 'Motion detection sensors' },
        { id: 'access-reader', name: 'Access Reader', icon: 'lock', description: 'Card/biometric access reader' }
      ]
    },
    {
      category: 'AI Processing',
      blocks: [
        { id: 'risk-detection', name: 'Risk Detection', icon: 'shield', description: 'AI-powered risk analysis' },
        { id: 'face-recognition', name: 'Face Recognition', icon: 'users', description: 'Facial recognition system' },
        { id: 'behavior-analysis', name: 'Behavior Analysis', icon: 'brain', description: 'Behavioral pattern analysis' }
      ]
    },
    {
      category: 'Surgical Actions',
      blocks: [
        { id: 'alert-system', name: 'Alert System', icon: 'bell', description: 'Multi-channel alerting' },
        { id: 'access-control', name: 'Access Control', icon: 'lock', description: 'Automated access management' },
        { id: 'incident-response', name: 'Incident Response', icon: 'activity', description: 'Automated response protocols' }
      ]
    }
  ];

  return (
    <div className="space-y-6">
      {surgicalBlocks.map((category) => (
        <div key={category.category}>
          <h4 className="font-medium text-gray-900 mb-3">{category.category}</h4>
          <div className="space-y-2">
            {category.blocks.map((block) => (
              <Card key={block.id} className="p-3 cursor-pointer hover:bg-gray-50 transition-colors">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    {React.createElement(
                      { camera: Camera, radar: Radar, lock: Lock, shield: Shield, users: Users, brain: Brain, bell: Bell, activity: Activity }[block.icon] || Activity,
                      { className: "w-4 h-4 text-purple-600" }
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-sm text-gray-900">{block.name}</div>
                    <div className="text-xs text-gray-500">{block.description}</div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

// Surgical Properties Panel Component
const SurgicalPropertiesPanel = ({ selectedNode }) => {
  if (!selectedNode) {
    return (
      <div className="space-y-4">
        <Card className="p-4">
          <h4 className="font-medium text-gray-900 mb-2">Workflow Overview</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Total Nodes:</span>
              <span className="text-gray-900">6</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Surgical Level:</span>
              <span className="text-purple-600 font-medium">Critical</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">Avg Response Time:</span>
              <span className="text-gray-900">{"< 30 seconds"}</span>
            </div>
          </div>
        </Card>

        <Card className="p-4">
          <h4 className="font-medium text-gray-900 mb-2">Surgical Metrics</h4>
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-600">Risk Detection Rate:</span>
              <span className="text-green-600 font-medium">96.8%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">False Positive Rate:</span>
              <span className="text-yellow-600 font-medium">3.2%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-600">System Uptime:</span>
              <span className="text-green-600 font-medium">99.5%</span>
            </div>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <Card className="p-4">
        <h4 className="font-medium text-gray-900 mb-2">{selectedNode.data.label}</h4>
        <p className="text-sm text-gray-600 mb-3">{selectedNode.data.description}</p>

        <div className="space-y-2 text-sm">
          <div className="flex justify-between">
            <span className="text-gray-600">Category:</span>
            <span className="text-gray-900 capitalize">{selectedNode.data.category}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Priority:</span>
            <span className={`font-medium capitalize ${
              selectedNode.data.priority === 'critical' ? 'text-red-600' :
              selectedNode.data.priority === 'high' ? 'text-orange-600' :
              selectedNode.data.priority === 'medium' ? 'text-yellow-600' : 'text-green-600'
            }`}>
              {selectedNode.data.priority}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Threshold:</span>
            <span className="text-gray-900">{selectedNode.data.threshold}%</span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-600">Duration:</span>
            <span className="text-gray-900">{selectedNode.data.estimatedDuration}</span>
          </div>
        </div>
      </Card>

      {selectedNode.data.surgicalAgents && (
        <Card className="p-4">
          <h4 className="font-medium text-gray-900 mb-2">Surgical Agents</h4>
          <div className="space-y-2">
            {selectedNode.data.surgicalAgents.map((agent, index) => (
              <div key={index} className="p-2 bg-gray-50 rounded-lg">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-gray-900">{agent.name}</span>
                  <span className={`text-xs px-2 py-1 rounded-full ${
                    agent.type === 'ai' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'
                  }`}>
                    {agent.type.toUpperCase()}
                  </span>
                </div>
                <div className="text-xs text-gray-600">{agent.role}</div>
                {agent.accuracy && (
                  <div className="text-xs text-gray-500 mt-1">Accuracy: {agent.accuracy}%</div>
                )}
              </div>
            ))}
          </div>
        </Card>
      )}

      {selectedNode.data.surgicalQualityGates && (
        <Card className="p-4">
          <h4 className="font-medium text-gray-900 mb-2">Surgical Gates</h4>
          <div className="space-y-2">
            {selectedNode.data.surgicalQualityGates.map((gate, index) => (
              <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                <span className="text-sm text-gray-700">{gate.name}</span>
                <span className="text-sm font-medium text-purple-600">{gate.threshold}%</span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};

export default SurgicalWorkflowBuilder;
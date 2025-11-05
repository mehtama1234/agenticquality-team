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
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

import { BlockLibrary } from './BlockLibrary';
import { LiveOperationsDashboard } from './LiveOperationsDashboard';
import { LiveOpsViewNode } from './LiveOpsViewNode';
import { QualityDetailsPanel } from './QualityDetailsPanel';
import { QualityViewNode } from './QualityViewNode';
import { TemplateLibrary } from './TemplateLibrary';
import { WorkflowBlockNode } from './WorkflowBlockNode';
import { WorkflowErrorDemo } from './WorkflowErrorDemo';
import { WorkflowExecutionViewProvider } from './WorkflowExecutionView';
import { WorkflowPropertiesPanel } from './WorkflowPropertiesPanel';
import { WorkflowTemplateGallery } from './WorkflowTemplateGallery';

// Custom node types - changes based on view mode
const getNodeTypes = (viewMode: string) => {
  switch (viewMode) {
    case 'quality':
      return { workflowBlock: QualityViewNode };
    case 'live-ops':
      return { workflowBlock: LiveOpsViewNode };
    default:
      return { workflowBlock: WorkflowBlockNode };
  }
};

const defaultEdgeOptions = {
  animated: true,
  style: {
    stroke: '#9333ea',
    strokeWidth: 2,
  },
};

let nodeIdCounter = 1;

export function WorkflowCanvas() {
  // Medical workflow default nodes
  const medicalWorkflowNodes = [
    {
      id: 'dicom-upload',
      type: 'workflowBlock',
      position: { x: 100, y: 100 },
      data: {
        label: 'DICOM Data Upload & Validation',
        category: 'input',
        description: 'Upload and validate medical imaging data in DICOM format',
        icon: 'upload',
        threshold: 95,
        enabled: true,
        priority: 'high',
        timeout: 30,
        retries: 3,
        estimatedDuration: '15 minutes',
        medicalAgents: [
          {
            name: 'Data Manager',
            role: 'Data Management',
            type: 'human',
            skillLevel: 'Expert',
            timeAllocation: '30%',
            selectionReasoning: {
              sourceRequirements: ['REQ_0005: HIPAA compliance mandatory'],
              capabilityMatch: 95,
              confidence: 92,
              qualityImpact: 'Ensures 100% DICOM format compliance and data security',
              alternatives: [
                { agent: 'Automated Upload System', matchScore: 85, tradeoffs: ['Faster processing', 'Less human oversight'] }
              ]
            }
          },
          {
            name: 'DICOM Format Validator',
            role: 'Validation',
            type: 'ai',
            accuracy: 98.5,
            automationLevel: 95,
            selectionReasoning: {
              sourceRequirements: ['REQ_0001: 95% accuracy for medical image annotation'],
              capabilityMatch: 98,
              confidence: 96,
              qualityImpact: 'Validates DICOM format with 98.5% accuracy, reducing manual validation time by 90%',
              alternatives: [
                { agent: 'Manual DICOM Inspector', matchScore: 88, tradeoffs: ['Higher accuracy', 'Much slower processing'] }
              ]
            }
          }
        ],
        medicalQualityGates: [
          { name: 'DICOM Compliance', threshold: 100, type: 'compliance' },
          { name: 'Image Quality Check', threshold: 95, type: 'accuracy' }
        ]
      }
    },
    {
      id: 'medical-annotation',
      type: 'workflowBlock',
      position: { x: 450, y: 100 },
      data: {
        label: 'Medical Image Annotation',
        category: 'process',
        description: 'Professional annotation of medical images by qualified radiologists',
        icon: 'activity',
        threshold: 95,
        enabled: true,
        priority: 'high',
        timeout: 60,
        retries: 2,
        estimatedDuration: '45 minutes',
        medicalAgents: [
          {
            name: 'Senior Radiologist',
            role: 'Lead Annotation',
            type: 'human',
            skillLevel: 'Expert',
            timeAllocation: '80%',
            selectionReasoning: {
              sourceRequirements: ['REQ_0002: Board-certified radiologist review required'],
              capabilityMatch: 100,
              confidence: 95,
              qualityImpact: 'Provides expert medical interpretation and reduces diagnostic errors by 34%',
              alternatives: [
                { agent: 'Medical Resident', matchScore: 78, tradeoffs: ['15% cost reduction', '12% quality drop'] }
              ]
            }
          },
          {
            name: 'Annotation Specialist',
            role: 'Medical Annotation',
            type: 'human',
            skillLevel: 'Advanced',
            timeAllocation: '60%',
            selectionReasoning: {
              sourceRequirements: ['REQ_0003: 98% precision for diagnostic findings'],
              capabilityMatch: 92,
              confidence: 89,
              qualityImpact: 'Specialized in medical image annotation with 96% precision rate',
              alternatives: [
                { agent: 'General Medical Annotator', matchScore: 75, tradeoffs: ['Lower cost', 'Less specialized expertise'] }
              ]
            }
          },
          {
            name: 'Pre-annotation AI',
            role: 'Initial Analysis',
            type: 'ai',
            accuracy: 92.3,
            automationLevel: 75,
            selectionReasoning: {
              sourceRequirements: ['REQ_0004: Maximum 2-hour turnaround time'],
              capabilityMatch: 93,
              confidence: 91,
              qualityImpact: 'Accelerates initial annotation by 60%, maintaining 92.3% accuracy for routine cases',
              alternatives: [
                { agent: 'Manual-only Annotation', matchScore: 65, tradeoffs: ['Higher accuracy', '300% longer processing time'] }
              ]
            }
          },
          {
            name: 'Anomaly Detection AI',
            role: 'Pattern Detection',
            type: 'ai',
            accuracy: 89.7,
            automationLevel: 85,
            selectionReasoning: {
              sourceRequirements: ['REQ_0001: 95% accuracy for medical image annotation'],
              capabilityMatch: 89,
              confidence: 87,
              qualityImpact: 'Identifies subtle patterns and anomalies that humans might miss, flagging 94% of edge cases',
              alternatives: [
                { agent: 'Human Pattern Recognition', matchScore: 82, tradeoffs: ['Contextual understanding', 'Much slower processing'] }
              ]
            }
          }
        ],
        medicalQualityGates: [
          { name: 'Annotation Accuracy', threshold: 95, type: 'accuracy' },
          { name: 'Completeness Check', threshold: 98, type: 'completeness' }
        ]
      }
    },
    {
      id: 'quality-review',
      type: 'workflowBlock',
      position: { x: 800, y: 100 },
      data: {
        label: 'Quality Review & Validation',
        category: 'quality',
        description: 'Comprehensive quality review of annotations for medical accuracy',
        icon: 'shield',
        threshold: 98,
        enabled: true,
        priority: 'critical',
        timeout: 30,
        retries: 2,
        estimatedDuration: '20 minutes',
        medicalAgents: [
          {
            name: 'Quality Reviewer',
            role: 'Quality Assessment',
            type: 'human',
            skillLevel: 'Expert',
            timeAllocation: '50%',
            selectionReasoning: {
              sourceRequirements: ['REQ_0003: 98% precision for diagnostic findings'],
              capabilityMatch: 96,
              confidence: 92,
              qualityImpact: 'Ensures medical accuracy with expert human oversight and 98% precision validation',
              alternatives: [
                { agent: 'Automated Quality Check', matchScore: 81, tradeoffs: ['Faster processing', 'May miss nuanced medical errors'] }
              ]
            }
          },
          {
            name: 'Quality Assessment AI',
            role: 'Automated QA',
            type: 'ai',
            accuracy: 96.8,
            automationLevel: 90,
            selectionReasoning: {
              sourceRequirements: ['REQ_0004: Maximum 2-hour turnaround time'],
              capabilityMatch: 94,
              confidence: 88,
              qualityImpact: 'Accelerates quality review by 80% while maintaining 96.8% accuracy for standard checks',
              alternatives: [
                { agent: 'Manual Quality Review', matchScore: 76, tradeoffs: ['Higher accuracy', 'Significantly slower'] }
              ]
            }
          }
        ],
        medicalQualityGates: [
          { name: 'Medical Accuracy', threshold: 98, type: 'accuracy' },
          { name: 'Consistency Check', threshold: 95, type: 'consistency' }
        ]
      }
    },
    {
      id: 'final-approval',
      type: 'workflowBlock',
      position: { x: 1150, y: 100 },
      data: {
        label: 'Final Approval & Export',
        category: 'output',
        description: 'Final medical review and export of completed annotations',
        icon: 'check-circle',
        threshold: 99,
        enabled: true,
        priority: 'critical',
        timeout: 20,
        retries: 1,
        estimatedDuration: '10 minutes',
        medicalAgents: [
          {
            name: 'Chief Radiologist',
            role: 'Final Review',
            type: 'human',
            skillLevel: 'Expert',
            timeAllocation: '25%',
            selectionReasoning: {
              sourceRequirements: ['REQ_0002: Board-certified radiologist review required', 'REQ_0005: HIPAA compliance mandatory'],
              capabilityMatch: 100,
              confidence: 97,
              qualityImpact: 'Provides final medical authority and ensures patient safety with expert-level clinical judgment',
              alternatives: [
                { agent: 'Senior Medical Reviewer', matchScore: 85, tradeoffs: ['Lower cost', 'Less clinical authority'] }
              ]
            }
          },
          {
            name: 'Export Validator',
            role: 'Export Validation',
            type: 'ai',
            accuracy: 99.2,
            automationLevel: 95,
            selectionReasoning: {
              sourceRequirements: ['REQ_0005: HIPAA compliance mandatory'],
              capabilityMatch: 99,
              confidence: 95,
              qualityImpact: 'Ensures 99.2% accuracy in final export validation and complete HIPAA compliance verification',
              alternatives: [
                { agent: 'Manual Export Review', matchScore: 72, tradeoffs: ['Human oversight', 'Much slower processing'] }
              ]
            }
          }
        ],
        medicalQualityGates: [
          { name: 'Final Review', threshold: 99, type: 'accuracy' },
          { name: 'Export Compliance', threshold: 100, type: 'compliance' }
        ]
      }
    }
  ];

  // Medical workflow default edges
  const medicalWorkflowEdges = [
    {
      id: 'upload-to-annotation',
      source: 'dicom-upload',
      target: 'medical-annotation',
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#3B82F6', strokeWidth: 2 }
    },
    {
      id: 'annotation-to-review',
      source: 'medical-annotation',
      target: 'quality-review',
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#10B981', strokeWidth: 2 }
    },
    {
      id: 'review-to-approval',
      source: 'quality-review',
      target: 'final-approval',
      type: 'smoothstep',
      animated: true,
      style: { stroke: '#8B5CF6', strokeWidth: 2 }
    }
  ];

  const [nodes, setNodes, onNodesChange] = useNodesState(medicalWorkflowNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(medicalWorkflowEdges);
  const [selectedNode, setSelectedNode] = useState<Node | null>(null);
  const [isExecuting, setIsExecuting] = useState(false);
  const [showMiniMap, setShowMiniMap] = useState(true);
  const [activeTab, setActiveTab] = useState('builder');
  const [hasLoadedDefault, setHasLoadedDefault] = useState(false);
  const [leftPanelOpen, setLeftPanelOpen] = useState(false);
  const [rightPanelOpen, setRightPanelOpen] = useState(false);
  const [leftPanelMode, setLeftPanelMode] = useState<'library' | 'templates'>('library');
  const [viewMode, setViewMode] = useState<'pipeline' | 'quality' | 'live-ops'>('pipeline');

  const reactFlowWrapper = useRef<HTMLDivElement>(null);
  const [reactFlowInstance, setReactFlowInstance] = useState<any>(null);

  const onConnect = useCallback(
    (params: Connection) => {
      const edge = {
        ...params,
        id: `edge-${params.source}-${params.target}`,
        animated: true,
        style: {
          stroke: '#9333ea',
          strokeWidth: 2,
        },
      };
      setEdges((eds) => addEdge(edge, eds));
    },
    [setEdges]
  );

  const onDragOver = useCallback((event: React.DragEvent) => {
    event.preventDefault();
    event.dataTransfer.dropEffect = 'move';
  }, []);

  const onDrop = useCallback(
    (event: React.DragEvent) => {
      event.preventDefault();

      if (!reactFlowInstance) return;

      const blockData = JSON.parse(event.dataTransfer.getData('application/reactflow'));
      const position = reactFlowInstance.screenToFlowPosition({
        x: event.clientX,
        y: event.clientY,
      });

      const newNode: Node = {
        id: `node-${nodeIdCounter++}`,
        type: 'workflowBlock',
        position,
        data: {
          ...blockData,
          threshold: 90,
          enabled: true,
          priority: 'medium',
          timeout: 30,
          retries: 3,
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [reactFlowInstance, setNodes]
  );

  const onDragStart = (event: React.DragEvent, block: any) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify(block));
    event.dataTransfer.effectAllowed = 'move';
  };

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedNode(node);
    setRightPanelOpen(true); // Auto-open properties panel when node is selected
  }, []);

  const onPaneClick = useCallback(() => {
    setSelectedNode(null);
    // Close panels when clicking on empty canvas
    if (leftPanelOpen) {
      setLeftPanelOpen(false);
    }
    if (rightPanelOpen) {
      setRightPanelOpen(false);
    }
  }, [leftPanelOpen, rightPanelOpen]);

  const onUpdateNode = useCallback(
    (nodeId: string, updates: any) => {
      setNodes((nds) =>
        nds.map((node) =>
          node.id === nodeId ? { ...node, data: { ...node.data, ...updates } } : node
        )
      );
    },
    [setNodes]
  );

  const onDeleteNode = useCallback(
    (nodeId: string) => {
      setNodes((nds) => nds.filter((node) => node.id !== nodeId));
      setEdges((eds) => eds.filter((edge) => edge.source !== nodeId && edge.target !== nodeId));
      setSelectedNode(null);
    },
    [setNodes, setEdges]
  );

  const onDuplicateNode = useCallback(
    (nodeId: string) => {
      const nodeToDuplicate = nodes.find((node) => node.id === nodeId);
      if (!nodeToDuplicate) return;

      const newNode: Node = {
        ...nodeToDuplicate,
        id: `node-${nodeIdCounter++}`,
        position: {
          x: nodeToDuplicate.position.x + 50,
          y: nodeToDuplicate.position.y + 50,
        },
      };

      setNodes((nds) => nds.concat(newNode));
    },
    [nodes, setNodes]
  );

  // Load default template on component mount
  useEffect(() => {
    if (!hasLoadedDefault && nodes.length === 0) {
      // Load the sophisticated linear pipeline template by default
      const defaultTemplate = {
        id: 'sophisticated-linear-pipeline',
        nodes: [
          {
            id: 'data-ingestion',
            type: 'workflowBlock',
            position: { x: 100, y: 200 },
            data: {
              label: 'Data Ingestion',
              category: 'input',
              description: 'PDF, DICOM, HL7 documents',
              icon: 'upload',
              confidence: 100,
              accuracy: 100,
              status: 'active',
              estimatedTime: '2-5 min',
            },
          },
          {
            id: 'parse-extract',
            type: 'workflowBlock',
            position: { x: 350, y: 200 },
            data: {
              label: 'Parse & Extract',
              category: 'process',
              description: 'Document structure analysis',
              icon: 'fileText',
              confidence: 94,
              accuracy: 98,
              estimatedTime: '1-3 min',
            },
          },
          {
            id: 'feature-detection',
            type: 'workflowBlock',
            position: { x: 600, y: 150 },
            data: {
              label: 'Feature Detection',
              category: 'ai',
              description: 'Identify key data patterns',
              icon: 'search',
              confidence: 92,
              accuracy: 95,
              estimatedTime: '30s',
            },
          },
          {
            id: 'ai-preprocessing',
            type: 'workflowBlock',
            position: { x: 600, y: 250 },
            data: {
              label: 'AI Pre-Processing',
              category: 'ai',
              description: 'Machine learning preparation',
              icon: 'brain',
              confidence: 96,
              accuracy: 94,
              estimatedTime: '1-2 min',
            },
          },
          {
            id: 'human-annotation',
            type: 'workflowBlock',
            position: { x: 850, y: 200 },
            data: {
              label: 'Human Annotation',
              category: 'process',
              description: 'Expert review and labeling',
              icon: 'cpu',
              confidence: 98,
              accuracy: 99,
              estimatedTime: '10-30 min',
            },
          },
          {
            id: 'quality-gate',
            type: 'workflowBlock',
            position: { x: 1100, y: 200 },
            data: {
              label: 'Quality Checkpoints',
              category: 'quality',
              description: 'Automated compliance validation',
              icon: 'shield',
              confidence: 99,
              accuracy: 99,
              estimatedTime: '30s',
            },
          },
          {
            id: 'client-delivery',
            type: 'workflowBlock',
            position: { x: 1350, y: 200 },
            data: {
              label: 'Client Delivery',
              category: 'output',
              description: 'Final result transmission',
              icon: 'database',
              confidence: 100,
              accuracy: 100,
              estimatedTime: '1 min',
            },
          },
        ],
        edges: [
          {
            id: 'edge-1',
            source: 'data-ingestion',
            target: 'parse-extract',
            animated: true,
            style: { stroke: '#10b981', strokeWidth: 2 },
          },
          {
            id: 'edge-2',
            source: 'parse-extract',
            target: 'feature-detection',
            animated: true,
            style: { stroke: '#10b981', strokeWidth: 2 },
          },
          {
            id: 'edge-3',
            source: 'parse-extract',
            target: 'ai-preprocessing',
            animated: true,
            style: { stroke: '#10b981', strokeWidth: 2 },
          },
          {
            id: 'edge-4',
            source: 'feature-detection',
            target: 'human-annotation',
            animated: true,
            style: { stroke: '#10b981', strokeWidth: 2 },
          },
          {
            id: 'edge-5',
            source: 'ai-preprocessing',
            target: 'human-annotation',
            animated: true,
            style: { stroke: '#10b981', strokeWidth: 2 },
          },
          {
            id: 'edge-6',
            source: 'human-annotation',
            target: 'quality-gate',
            animated: true,
            style: { stroke: '#10b981', strokeWidth: 2 },
          },
          {
            id: 'edge-7',
            source: 'quality-gate',
            target: 'client-delivery',
            animated: true,
            style: { stroke: '#10b981', strokeWidth: 2 },
          },
        ],
      };

      setNodes(defaultTemplate.nodes);
      setEdges(defaultTemplate.edges);
      setHasLoadedDefault(true);
    }
  }, [hasLoadedDefault, nodes.length, setNodes, setEdges]);

  const onSelectTemplate = useCallback(
    (template: any) => {
      if (template.id === 'custom') {
        setActiveTab('builder');
        // Close template panel when choosing custom
        setLeftPanelOpen(false);
        return;
      }

      // Clear existing workflow
      setNodes([]);
      setEdges([]);
      setSelectedNode(null);

      // Use template nodes and edges directly (new format)
      if (template.nodes && template.edges) {
        setNodes(template.nodes);
        setEdges(template.edges);
        setActiveTab('builder');
        // Close template panel after selection
        setLeftPanelOpen(false);
        return;
      }

      // Legacy format handling
      const templateNodes: Node[] =
        template.nodes?.map((nodeData: any, index: number) => ({
          id: `template-node-${index}`,
          type: 'workflowBlock',
          position: { x: index * 250 + 100, y: 200 },
          data: {
            label: nodeData.label,
            category: nodeData.type,
            description: getNodeDescription(nodeData.type, nodeData.label),
            icon: getNodeIcon(nodeData.type),
            confidence: 90 + Math.random() * 8,
            accuracy: 92 + Math.random() * 6,
            threshold: 90,
            enabled: true,
            priority: 'medium',
            timeout: 30,
            retries: 3,
          },
        })) || [];

      // Create edges connecting the nodes
      const templateEdges: Edge[] = [];
      for (let i = 0; i < templateNodes.length - 1; i++) {
        templateEdges.push({
          id: `template-edge-${i}`,
          source: templateNodes[i].id,
          target: templateNodes[i + 1].id,
          animated: true,
          style: {
            stroke: '#9333ea',
            strokeWidth: 2,
          },
        });
      }

      setNodes(templateNodes);
      setEdges(templateEdges);
      setActiveTab('builder');
      // Close template panel after selection
      setLeftPanelOpen(false);
    },
    [setNodes, setEdges]
  );

  const handleStartExecution = () => {
    setIsExecuting(true);
    setActiveTab('execution');
    // Add a brief toast to indicate execution is starting
    setTimeout(() => {
      if (typeof window !== 'undefined') {
        // Toast will be handled by the execution view
      }
    }, 100);
  };

  const handlePauseExecution = () => {
    setIsExecuting(false);
  };

  const handleStopExecution = () => {
    setIsExecuting(false);
  };

  const handleResetExecution = () => {
    setIsExecuting(false);
  };

  return (
    <div className="h-screen flex flex-col">
      {/* Header */}
      <div className="flex-shrink-0 p-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Visual Workflow Builder</h2>
            <p className="text-sm text-gray-500">
              Build, configure, and execute AI-powered quality workflows
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm">
              <Upload className="w-4 h-4 mr-2" />
              Import
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" size="sm">
              <Save className="w-4 h-4 mr-2" />
              Save
            </Button>
            <Button
              onClick={handleStartExecution}
              disabled={nodes.length === 0 || isExecuting}
              className="bg-purple-600 hover:bg-purple-700 text-white transition-colors"
            >
              <Play className="w-4 h-4 mr-2" />
              Execute
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          {/* Tab Navigation */}
          <div className="flex-shrink-0 p-4 bg-gray-50 border-b border-gray-200">
            <TabsList className="grid w-full max-w-3xl grid-cols-5 mx-auto">
              <TabsTrigger value="templates" className="flex items-center gap-2">
                <Layers className="w-4 h-4" />
                Templates
              </TabsTrigger>
              <TabsTrigger value="builder" className="flex items-center gap-2">
                <Grid className="w-4 h-4" />
                Builder
              </TabsTrigger>
              <TabsTrigger value="live-operations" className="flex items-center gap-2">
                <Activity className="w-4 h-4" />
                Live Operations
              </TabsTrigger>
              <TabsTrigger value="execution" className="flex items-center gap-2">
                <Zap className="w-4 h-4" />
                Execution
              </TabsTrigger>
              <TabsTrigger value="debugging" className="flex items-center gap-2">
                <Eye className="w-4 h-4" />
                Debug
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Tab Content */}
          <div className="flex-1 overflow-hidden">
            <TabsContent value="templates" className="h-full p-6 overflow-y-auto">
              <WorkflowTemplateGallery onSelectTemplate={onSelectTemplate} />
            </TabsContent>

            <TabsContent value="live-operations" className="h-full">
              <div className="h-full relative">
                {/* Live Operations View Indicator */}
                <div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-10">
                  <Badge className="text-xs bg-purple-100 text-purple-700">
                    Live Operations View
                  </Badge>
                </div>

                {/* Center Panel - Canvas (Full Width) */}
                <div className="w-full h-full">
                  <div ref={reactFlowWrapper} className="w-full h-full">
                    <div style={{ width: '100%', height: 'calc(100vh - 200px)' }}>
                      <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onInit={setReactFlowInstance}
                        onDrop={onDrop}
                        onDragOver={onDragOver}
                        onNodeClick={onNodeClick}
                        onPaneClick={onPaneClick}
                        nodeTypes={{ workflowBlock: LiveOpsViewNode }}
                        defaultEdgeOptions={defaultEdgeOptions}
                        fitView
                        style={{
                          backgroundColor: '#fafafa',
                          width: '100%',
                          height: '100%',
                        }}
                      >
                        <Background
                          variant={BackgroundVariant.Dots}
                          gap={20}
                          size={1}
                          color="#e5e7eb"
                        />
                        <Controls
                          style={{
                            background: '#ffffff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            zIndex: 35,
                          }}
                        />
                        {showMiniMap && (
                          <MiniMap
                            style={{
                              background: '#ffffff',
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px',
                            }}
                            nodeColor="#9333ea"
                            maskColor="#f9fafb"
                          />
                        )}
                      </ReactFlow>
                    </div>
                  </div>

                  {/* Empty State for Live Operations */}
                  {nodes.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <Card className="glass-morphism-card p-8 text-center max-w-md">
                        <Activity className="w-12 h-12 mx-auto mb-4 text-purple-400" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          Live Operations Monitor
                        </h3>
                        <p className="text-sm text-gray-500 mb-4">
                          Load a workflow to view real-time operations and performance metrics
                        </p>
                        <div className="flex gap-2 justify-center">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setActiveTab('templates');
                            }}
                            className="pointer-events-auto"
                          >
                            <FileText className="w-4 h-4 mr-1" />
                            Load Template
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setActiveTab('builder');
                            }}
                            className="pointer-events-auto"
                          >
                            <Grid className="w-4 h-4 mr-1" />
                            Build Workflow
                          </Button>
                        </div>
                      </Card>
                    </div>
                  )}
                </div>

                <div className="absolute top-4 right-4 flex gap-2">
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setShowMiniMap(!showMiniMap)}
                    className="bg-white/90 backdrop-blur-sm hover:bg-gray-50"
                  >
                    {showMiniMap ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="builder" className="h-full">
              <div className="h-full relative">
                {/* View Mode Indicator */}
                {viewMode !== 'pipeline' && (
                  <div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-10">
                    <Badge
                      className={`text-xs ${
                        viewMode === 'quality'
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-purple-100 text-purple-700'
                      }`}
                    >
                      {viewMode === 'quality' ? 'Quality-Focused View' : 'Live Operations View'}
                    </Badge>
                  </div>
                )}

                {/* Center Panel - Canvas (Full Width) */}
                <div className="w-full h-full">
                  <div ref={reactFlowWrapper} className="w-full h-full">
                    <div style={{ width: '100%', height: 'calc(100vh - 200px)' }}>
                      <ReactFlow
                        nodes={nodes}
                        edges={edges}
                        onNodesChange={onNodesChange}
                        onEdgesChange={onEdgesChange}
                        onConnect={onConnect}
                        onInit={setReactFlowInstance}
                        onDrop={onDrop}
                        onDragOver={onDragOver}
                        onNodeClick={onNodeClick}
                        onPaneClick={onPaneClick}
                        nodeTypes={getNodeTypes(viewMode)}
                        defaultEdgeOptions={defaultEdgeOptions}
                        fitView
                        style={{
                          backgroundColor: '#fafafa',
                          width: '100%',
                          height: '100%',
                        }}
                      >
                        <Background
                          variant={BackgroundVariant.Dots}
                          gap={20}
                          size={1}
                          color="#e5e7eb"
                        />
                        <Controls
                          style={{
                            background: '#ffffff',
                            border: '1px solid #e5e7eb',
                            borderRadius: '8px',
                            zIndex: 35,
                          }}
                        />
                        {showMiniMap && (
                          <MiniMap
                            style={{
                              background: '#ffffff',
                              border: '1px solid #e5e7eb',
                              borderRadius: '8px',
                            }}
                            nodeColor="#9333ea"
                            maskColor="#f9fafb"
                          />
                        )}
                      </ReactFlow>
                    </div>
                  </div>

                  {/* Canvas Controls */}
                  <div className="absolute top-4 left-4 flex gap-2">
                    <Button
                      size="sm"
                      variant={leftPanelOpen && leftPanelMode === 'library' ? 'default' : 'outline'}
                      onClick={() => {
                        if (leftPanelOpen && leftPanelMode === 'library') {
                          setLeftPanelOpen(false);
                        } else {
                          setLeftPanelMode('library');
                          setLeftPanelOpen(true);
                        }
                      }}
                      className="bg-white/90 backdrop-blur-sm hover:bg-gray-50"
                    >
                      <Grid className="w-4 h-4" />
                      <span className="ml-2 text-xs">Library</span>
                    </Button>
                    <Button
                      size="sm"
                      variant={
                        leftPanelOpen && leftPanelMode === 'templates' ? 'default' : 'outline'
                      }
                      onClick={() => {
                        if (leftPanelOpen && leftPanelMode === 'templates') {
                          setLeftPanelOpen(false);
                        } else {
                          setLeftPanelMode('templates');
                          setLeftPanelOpen(true);
                        }
                      }}
                      className="bg-white/90 backdrop-blur-sm hover:bg-purple-50"
                    >
                      <FileText className="w-4 h-4" />
                      <span className="ml-2 text-xs">Templates</span>
                    </Button>
                  </div>

                  {/* View Mode Toggle - Center Top */}
                  <div className="absolute top-4 left-1/2 transform -translate-x-1/2 flex gap-1 bg-white/90 backdrop-blur-sm rounded-lg border border-gray-200 p-1">
                    <Button
                      size="sm"
                      variant={viewMode === 'pipeline' ? 'default' : 'ghost'}
                      onClick={() => setViewMode('pipeline')}
                      className="text-xs"
                    >
                      <GitBranch className="w-3 h-3 mr-1" />
                      Pipeline
                    </Button>
                    <Button
                      size="sm"
                      variant={viewMode === 'quality' ? 'default' : 'ghost'}
                      onClick={() => setViewMode('quality')}
                      className="text-xs"
                    >
                      <Target className="w-3 h-3 mr-1" />
                      Quality
                    </Button>
                    <Button
                      size="sm"
                      variant={viewMode === 'live-ops' ? 'default' : 'ghost'}
                      onClick={() => setViewMode('live-ops')}
                      className="text-xs"
                    >
                      <Activity className="w-3 h-3 mr-1" />
                      Live Ops
                    </Button>
                  </div>

                  <div className="absolute top-4 right-4 flex gap-2">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setRightPanelOpen(!rightPanelOpen)}
                      className="bg-white/90 backdrop-blur-sm hover:bg-gray-50"
                    >
                      <Settings2 className="w-4 h-4" />
                      <span className="ml-2 text-xs">Properties</span>
                      {rightPanelOpen ? (
                        <PanelRightClose className="w-3 h-3 ml-1" />
                      ) : (
                        <PanelRightOpen className="w-3 h-3 ml-1" />
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => setShowMiniMap(!showMiniMap)}
                      className="bg-white/90 backdrop-blur-sm hover:bg-gray-50"
                    >
                      {showMiniMap ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>

                  {/* Empty State */}
                  {nodes.length === 0 && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <Card className="glass-morphism-card p-8 text-center max-w-md">
                        <Grid className="w-12 h-12 mx-auto mb-4 text-gray-400" />
                        <h3 className="text-lg font-semibold text-gray-900 mb-2">
                          Start Building Your Workflow
                        </h3>
                        <p className="text-sm text-gray-500 mb-4">
                          Drag blocks from the Library or choose a Template to get started
                        </p>
                        <div className="flex gap-2 justify-center">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setLeftPanelMode('library');
                              setLeftPanelOpen(true);
                            }}
                            className="pointer-events-auto"
                          >
                            <Grid className="w-4 h-4 mr-1" />
                            Library
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setLeftPanelMode('templates');
                              setLeftPanelOpen(true);
                            }}
                            className="pointer-events-auto"
                          >
                            <FileText className="w-4 h-4 mr-1" />
                            Templates
                          </Button>
                        </div>
                      </Card>
                    </div>
                  )}
                </div>

                {/* Left Panel - Library/Templates (Collapsible Overlay) */}
                <div
                  className={`absolute left-0 top-0 h-full z-20 transition-all duration-300 ease-in-out ${
                    leftPanelOpen ? 'translate-x-0' : '-translate-x-full'
                  }`}
                >
                  <div className="w-80 h-full bg-white border-r border-gray-200 shadow-xl">
                    {/* Close Button */}
                    <div className="absolute top-4 right-4 z-30">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => setLeftPanelOpen(false)}
                        className="h-8 w-8 p-0 hover:bg-gray-100"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>

                    {leftPanelMode === 'library' ? (
                      <div className="h-full p-4 pr-12 overflow-y-auto">
                        <BlockLibrary onDragStart={onDragStart} />
                      </div>
                    ) : (
                      <TemplateLibrary onSelectTemplate={onSelectTemplate} />
                    )}
                  </div>
                </div>

                {/* Right Panel - Properties (Collapsible Overlay) */}
                <div
                  className={`absolute right-0 top-0 h-full z-20 transition-all duration-300 ease-in-out ${
                    rightPanelOpen ? 'translate-x-0' : 'translate-x-full'
                  }`}
                >
                  <div className="w-80 h-full bg-white border-l border-gray-200 shadow-xl">
                    {/* Close Button */}
                    <div className="absolute top-4 left-4 z-30">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => {
                          setRightPanelOpen(false);
                          setSelectedNode(null);
                        }}
                        className="h-8 w-8 p-0 hover:bg-gray-100"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>

                    <div className="h-full p-4 pl-12 overflow-y-auto">
                      {viewMode === 'quality' ? (
                        <QualityDetailsPanel
                          selectedNode={selectedNode}
                          onClose={() => {
                            setRightPanelOpen(false);
                            setSelectedNode(null);
                          }}
                        />
                      ) : (
                        <WorkflowPropertiesPanel
                          selectedNode={selectedNode}
                          onUpdateNode={onUpdateNode}
                          onDeleteNode={onDeleteNode}
                          onDuplicateNode={onDuplicateNode}
                        />
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="execution" className="h-full overflow-hidden">
              <WorkflowExecutionViewProvider
                nodes={nodes}
                isExecuting={isExecuting}
                onStartExecution={handleStartExecution}
                onPauseExecution={handlePauseExecution}
                onStopExecution={handleStopExecution}
                onResetExecution={handleResetExecution}
              />
            </TabsContent>

            <TabsContent value="debugging" className="h-full p-6 overflow-y-auto">
              <div className="space-y-6">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-gray-900 mb-2">
                    Workflow Error Debugging
                  </h2>
                  <p className="text-sm text-gray-500">
                    Visualize workflow execution, detect errors, and apply smart fixes
                  </p>
                </div>
                <WorkflowErrorDemo />
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </div>
  );
}

// Wrapper with ReactFlowProvider
export function WorkflowCanvasProvider() {
  return (
    <ReactFlowProvider>
      <WorkflowCanvas />
    </ReactFlowProvider>
  );
}

// Helper functions
function getNodeDescription(type: string, label: string): string {
  const descriptions: Record<string, string> = {
    'PDF Input': 'Import PDF documents for processing',
    'AI Extractor': 'Machine learning-powered data extraction',
    'Quality Gate': 'Automated quality validation checkpoint',
    'Database Output': 'Save processed data to database',
    'Image Input': 'Upload and process image files',
    'Smart Extractor': 'Advanced AI-powered extraction',
    'Confidence Checker': 'Verify decision confidence levels',
    'API Output': 'Send results to external API',
    'Pattern Recognizer': 'Identify patterns in data',
    'Anomaly Detector': 'Flag unusual cases and outliers',
    'Dashboard Output': 'Send to quality dashboard',
  };
  return descriptions[label] || 'Workflow processing block';
}

function getNodeIcon(type: string): string {
  const icons: Record<string, string> = {
    input: 'fileText',
    ai: 'brain',
    quality: 'shield',
    output: 'database',
    process: 'settings',
  };
  return icons[type] || 'settings';
}

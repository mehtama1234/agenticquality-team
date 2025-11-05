import React, { useCallback, useEffect, useState } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  Edge,
  MiniMap,
  Node,
  ReactFlowProvider,
  useEdgesState,
  useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';

import {
  Activity,
  AlertCircle,
  BarChart3,
  CheckCircle,
  Clock,
  Download,
  Eye,
  GitBranch,
  List,
  Monitor,
  Navigation,
  Network,
  Pause,
  Play,
  RotateCcw,
  Square,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { ScrollArea } from '../ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

import { SophisticatedLinearWorkflow } from './SophisticatedLinearWorkflow';
import { WorkflowBlockNode } from './WorkflowBlockNode';

// Custom node types for execution view
const nodeTypes = {
  workflowBlock: WorkflowBlockNode,
};

interface ExecutionState {
  status: 'idle' | 'running' | 'paused' | 'completed' | 'error';
  currentBlock: string | null;
  progress: number;
  processedItems: number;
  totalItems: number;
  avgConfidence: number;
  estimatedTimeRemaining: string;
  startTime?: Date;
  endTime?: Date;
  errors: number;
  warnings: number;
}

interface ExecutionStep {
  id: string;
  blockId: string;
  blockName: string;
  status: 'pending' | 'running' | 'completed' | 'error' | 'skipped';
  startTime?: Date;
  endTime?: Date;
  confidence?: number;
  accuracy?: number;
  processingTime?: number;
  itemsProcessed?: number;
  errorMessage?: string;
}

interface WorkflowExecutionViewProps {
  nodes: any[];
  isExecuting: boolean;
  onStartExecution: () => void;
  onPauseExecution: () => void;
  onStopExecution: () => void;
  onResetExecution: () => void;
}

export function WorkflowExecutionView({
  nodes: originalNodes,
  isExecuting,
  onStartExecution,
  onPauseExecution,
  onStopExecution,
  onResetExecution,
}: WorkflowExecutionViewProps) {
  const [executionState, setExecutionState] = useState<ExecutionState>({
    status: 'idle',
    currentBlock: null,
    progress: 0,
    processedItems: 0,
    totalItems: 240,
    avgConfidence: 0,
    estimatedTimeRemaining: '0s',
    errors: 0,
    warnings: 0,
  });

  const [executionSteps, setExecutionSteps] = useState<ExecutionStep[]>([]);
  const [activeTab, setActiveTab] = useState('linear');

  // ReactFlow state for execution visualization
  const [nodes, setNodes, onNodesChange] = useNodesState([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState([]);

  // Initialize execution nodes and edges from original workflow
  useEffect(() => {
    if (originalNodes.length > 0) {
      // Transform original nodes to execution nodes with status indicators
      const executionNodes = originalNodes.map((node, index) => ({
        ...node,
        data: {
          ...node.data,
          executionStatus: 'idle',
          executionProgress: 0,
          executionMetrics: {
            processed: 0,
            confidence: 0,
            accuracy: 0,
            timeElapsed: 0,
          },
        },
      }));

      // Create edges if they don't exist (simple sequential flow)
      const executionEdges: Edge[] = [];
      for (let i = 0; i < originalNodes.length - 1; i++) {
        executionEdges.push({
          id: `execution-edge-${i}`,
          source: originalNodes[i].id,
          target: originalNodes[i + 1].id,
          animated: false,
          style: {
            stroke: 'var(--border)',
            strokeWidth: 2,
            strokeDasharray: '5,5',
          },
        });
      }

      setNodes(executionNodes);
      setEdges(executionEdges);
    }
  }, [originalNodes, setNodes, setEdges]);

  // Mock execution simulation with visual updates
  useEffect(() => {
    if (!isExecuting) return;

    const interval = setInterval(() => {
      setExecutionState((prev) => {
        if (prev.status === 'completed') return prev;

        const newProgress = Math.min(prev.progress + Math.random() * 5, 100);
        const newProcessed = Math.floor((newProgress / 100) * prev.totalItems);
        const timeRemaining =
          newProgress < 100 ? Math.max(0, Math.floor((100 - newProgress) * 2.5)) + 's' : '0s';

        // Update visual nodes with execution progress
        const currentStepIndex = Math.floor((newProgress / 100) * originalNodes.length);

        setNodes((currentNodes) =>
          currentNodes.map((node, index) => {
            let executionStatus = 'idle';
            let executionProgress = 0;

            if (index < currentStepIndex) {
              executionStatus = 'completed';
              executionProgress = 100;
            } else if (index === currentStepIndex && newProgress < 100) {
              executionStatus = 'running';
              executionProgress =
                (newProgress % (100 / originalNodes.length)) * (originalNodes.length / 100) * 100;
            }

            return {
              ...node,
              data: {
                ...node.data,
                executionStatus,
                executionProgress,
                executionMetrics: {
                  processed: Math.floor(newProcessed / originalNodes.length),
                  confidence: executionStatus === 'completed' ? 90 + Math.random() * 8 : 0,
                  accuracy: executionStatus === 'completed' ? 92 + Math.random() * 6 : 0,
                  timeElapsed: executionStatus === 'completed' ? 1500 + Math.random() * 2000 : 0,
                },
              },
            };
          })
        );

        // Update edges with execution flow
        setEdges((currentEdges) =>
          currentEdges.map((edge, index) => ({
            ...edge,
            animated: index < currentStepIndex,
            style: {
              ...edge.style,
              stroke: index < currentStepIndex ? 'var(--confidence-high)' : 'var(--border)',
              strokeWidth: index < currentStepIndex ? 3 : 2,
              strokeDasharray: index < currentStepIndex ? 'none' : '5,5',
            },
          }))
        );

        return {
          ...prev,
          status: newProgress >= 100 ? 'completed' : 'running',
          progress: newProgress,
          processedItems: newProcessed,
          avgConfidence: Math.min(prev.avgConfidence + Math.random() * 2, 96.5),
          estimatedTimeRemaining: timeRemaining,
          endTime: newProgress >= 100 ? new Date() : undefined,
          currentBlock: originalNodes[currentStepIndex]?.id || null,
        };
      });

      // Update steps for list view
      setExecutionSteps((prev) => {
        const updated = [...prev];
        const currentStepIndex = Math.floor((executionState.progress / 100) * originalNodes.length);

        if (currentStepIndex < originalNodes.length && currentStepIndex < updated.length) {
          updated[currentStepIndex] = {
            ...updated[currentStepIndex],
            status: executionState.progress >= 100 ? 'completed' : 'running',
            confidence: 90 + Math.random() * 8,
            accuracy: 92 + Math.random() * 6,
            processingTime: 1500 + Math.random() * 2000,
            itemsProcessed: Math.floor(executionState.processedItems / originalNodes.length),
          };
        }

        return updated;
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isExecuting, originalNodes.length, executionState.progress, setNodes, setEdges]);

  // Initialize execution steps when original nodes change
  useEffect(() => {
    const steps: ExecutionStep[] = originalNodes.map((node, index) => ({
      id: `step-${index}`,
      blockId: node.id,
      blockName: node.data.label,
      status: 'pending',
    }));
    setExecutionSteps(steps);
  }, [originalNodes]);

  const handleStart = () => {
    setExecutionState((prev) => ({
      ...prev,
      status: 'running',
      startTime: new Date(),
      avgConfidence: 85,
      currentBlock: originalNodes[0]?.id || null,
    }));

    // Reset visual nodes to initial state
    setNodes((currentNodes) =>
      currentNodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          executionStatus: 'idle',
          executionProgress: 0,
          executionMetrics: {
            processed: 0,
            confidence: 0,
            accuracy: 0,
            timeElapsed: 0,
          },
        },
      }))
    );

    onStartExecution();
  };

  const handleReset = () => {
    setExecutionState({
      status: 'idle',
      currentBlock: null,
      progress: 0,
      processedItems: 0,
      totalItems: 240,
      avgConfidence: 0,
      estimatedTimeRemaining: '0s',
      errors: 0,
      warnings: 0,
    });

    setExecutionSteps((prev) => prev.map((step) => ({ ...step, status: 'pending' })));

    // Reset visual nodes
    setNodes((currentNodes) =>
      currentNodes.map((node) => ({
        ...node,
        data: {
          ...node.data,
          executionStatus: 'idle',
          executionProgress: 0,
          executionMetrics: {
            processed: 0,
            confidence: 0,
            accuracy: 0,
            timeElapsed: 0,
          },
        },
      }))
    );

    // Reset edges
    setEdges((currentEdges) =>
      currentEdges.map((edge) => ({
        ...edge,
        animated: false,
        style: {
          ...edge.style,
          stroke: 'var(--border)',
          strokeWidth: 2,
          strokeDasharray: '5,5',
        },
      }))
    );

    onResetExecution();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
        return 'var(--info)';
      case 'completed':
        return 'var(--confidence-high)';
      case 'error':
        return 'var(--destructive)';
      case 'paused':
        return 'var(--warning)';
      default:
        return 'var(--muted-foreground)';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'running':
        return Activity;
      case 'completed':
        return CheckCircle;
      case 'error':
        return AlertCircle;
      case 'paused':
        return Pause;
      default:
        return Clock;
    }
  };

  return (
    <div className="h-full flex flex-col">
      {/* Execution Header & Controls */}
      <Card className="glass-morphism-enhanced mb-6">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-heading-subsection text-primary">
                Live Workflow Execution
              </CardTitle>
              <p className="text-body-small text-muted-foreground mt-1">
                Real-time visualization and monitoring of workflow execution progress
              </p>
            </div>
            <Badge
              className="status-automated"
              style={{
                background: `${getStatusColor(executionState.status)}20`,
                color: getStatusColor(executionState.status),
                border: `1px solid ${getStatusColor(executionState.status)}`,
              }}
            >
              {executionState.status.toUpperCase()}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Progress */}
          <div>
            <div className="flex justify-between text-body-small mb-2">
              <span>Overall Progress</span>
              <span>{Math.round(executionState.progress)}%</span>
            </div>
            <Progress value={executionState.progress} className="h-3" />
            <div className="flex justify-between text-2xs text-muted-foreground mt-1">
              <span>
                {executionState.processedItems} / {executionState.totalItems} items
              </span>
              <span>ETA: {executionState.estimatedTimeRemaining}</span>
            </div>
          </div>

          {/* Metrics */}
          <div className="grid grid-cols-4 gap-4">
            <div className="glass-morphism-subtle p-3 rounded-lg text-center">
              <div className="text-metric-small text-primary">
                {executionState.avgConfidence.toFixed(1)}%
              </div>
              <div className="text-2xs text-muted-foreground">Avg Confidence</div>
            </div>
            <div className="glass-morphism-subtle p-3 rounded-lg text-center">
              <div className="text-metric-small text-confidence-high">
                {executionState.processedItems}
              </div>
              <div className="text-2xs text-muted-foreground">Processed</div>
            </div>
            <div className="glass-morphism-subtle p-3 rounded-lg text-center">
              <div className="text-metric-small text-warning">{executionState.warnings}</div>
              <div className="text-2xs text-muted-foreground">Warnings</div>
            </div>
            <div className="glass-morphism-subtle p-3 rounded-lg text-center">
              <div className="text-metric-small text-destructive">{executionState.errors}</div>
              <div className="text-2xs text-muted-foreground">Errors</div>
            </div>
          </div>

          {/* Controls */}
          <div className="flex items-center gap-3">
            {executionState.status === 'idle' || executionState.status === 'completed' ? (
              <Button onClick={handleStart} className="button-primary-sophisticated">
                <Play className="w-4 h-4 mr-2" />
                Start Execution
              </Button>
            ) : (
              <Button onClick={onPauseExecution} variant="outline">
                <Pause className="w-4 h-4 mr-2" />
                Pause
              </Button>
            )}

            <Button onClick={onStopExecution} variant="outline">
              <Square className="w-4 h-4 mr-2" />
              Stop
            </Button>

            <Button onClick={handleReset} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Execution Visualization */}
      <div className="flex-1 flex flex-col">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <div className="flex-shrink-0 mb-4">
            <TabsList className="grid w-full max-w-2xl grid-cols-4">
              <TabsTrigger value="linear" className="flex items-center gap-2">
                <Navigation className="w-4 h-4" />
                Linear Pipeline
              </TabsTrigger>
              <TabsTrigger value="canvas" className="flex items-center gap-2">
                <Network className="w-4 h-4" />
                Workflow View
              </TabsTrigger>
              <TabsTrigger value="steps" className="flex items-center gap-2">
                <List className="w-4 h-4" />
                Step Details
              </TabsTrigger>
              <TabsTrigger value="monitor" className="flex items-center gap-2">
                <Monitor className="w-4 h-4" />
                Live Monitor
              </TabsTrigger>
            </TabsList>
          </div>

          <div className="flex-1 overflow-hidden">
            <TabsContent value="linear" className="h-full p-6 overflow-y-auto">
              <SophisticatedLinearWorkflow />
            </TabsContent>

            <TabsContent value="canvas" className="h-full">
              <Card className="glass-morphism-card h-full">
                <CardContent className="p-0 h-full">
                  <div className="h-full w-full">
                    <ReactFlow
                      nodes={nodes}
                      edges={edges}
                      onNodesChange={onNodesChange}
                      onEdgesChange={onEdgesChange}
                      nodeTypes={nodeTypes}
                      fitView
                      fitViewOptions={{
                        padding: 0.2,
                        includeHiddenNodes: false,
                      }}
                      defaultEdgeOptions={{
                        animated: false,
                        style: { stroke: 'var(--border)', strokeWidth: 2 },
                      }}
                      style={{
                        background: 'var(--background)',
                      }}
                    >
                      <Background
                        variant={BackgroundVariant.Dots}
                        gap={20}
                        size={1}
                        color="var(--border-subtle)"
                      />
                      <Controls
                        style={{
                          background: 'var(--card)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-lg)',
                        }}
                      />
                      <MiniMap
                        style={{
                          background: 'var(--card)',
                          border: '1px solid var(--border)',
                          borderRadius: 'var(--radius-lg)',
                        }}
                        nodeColor="var(--primary)"
                        maskColor="var(--background-subtle)"
                      />
                    </ReactFlow>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="steps" className="h-full">
              <Card className="glass-morphism-card h-full">
                <CardHeader className="pb-4">
                  <CardTitle className="text-heading-subsection">Execution Steps</CardTitle>
                  <p className="text-caption">Detailed progress of each workflow block</p>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="space-y-3">
                      {executionSteps.map((step, index) => {
                        const StatusIcon = getStatusIcon(step.status);
                        const isActive = step.status === 'running';

                        return (
                          <div
                            key={step.id}
                            className={`glass-morphism-subtle p-4 rounded-lg transition-all duration-300 ${
                              isActive ? 'ring-2 ring-primary' : ''
                            }`}
                          >
                            <div className="flex items-center justify-between mb-3">
                              <div className="flex items-center gap-3">
                                <div
                                  className="icon-container icon-container-sm"
                                  style={{
                                    background: `${getStatusColor(step.status)}20`,
                                    color: getStatusColor(step.status),
                                    border: `1px solid ${getStatusColor(step.status)}`,
                                  }}
                                >
                                  <StatusIcon className="w-4 h-4" />
                                </div>
                                <div>
                                  <div className="text-label">{step.blockName}</div>
                                  <div className="text-2xs text-muted-foreground">
                                    Step {index + 1} of {executionSteps.length}
                                  </div>
                                </div>
                              </div>

                              <Badge
                                className="text-2xs"
                                style={{
                                  background: `${getStatusColor(step.status)}20`,
                                  color: getStatusColor(step.status),
                                  border: `1px solid ${getStatusColor(step.status)}`,
                                }}
                              >
                                {step.status}
                              </Badge>
                            </div>

                            {step.status === 'completed' && (
                              <div className="grid grid-cols-4 gap-3 text-2xs">
                                <div>
                                  <span className="text-muted-foreground">Confidence:</span>
                                  <span className="ml-1 font-weight-medium">
                                    {step.confidence?.toFixed(1)}%
                                  </span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Accuracy:</span>
                                  <span className="ml-1 font-weight-medium">
                                    {step.accuracy?.toFixed(1)}%
                                  </span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Time:</span>
                                  <span className="ml-1 font-weight-medium">
                                    {step.processingTime}ms
                                  </span>
                                </div>
                                <div>
                                  <span className="text-muted-foreground">Items:</span>
                                  <span className="ml-1 font-weight-medium">
                                    {step.itemsProcessed}
                                  </span>
                                </div>
                              </div>
                            )}

                            {step.errorMessage && (
                              <div className="mt-2 p-2 bg-destructive-subtle rounded text-2xs text-destructive">
                                {step.errorMessage}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="monitor" className="h-full">
              <Card className="glass-morphism-card h-full">
                <CardHeader className="pb-4">
                  <CardTitle className="text-heading-subsection">
                    Live Performance Monitor
                  </CardTitle>
                  <p className="text-caption">
                    Real-time execution metrics and performance indicators
                  </p>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 gap-6 h-80">
                    <div className="space-y-4">
                      <div className="glass-morphism-subtle p-4 rounded-lg">
                        <h4 className="text-label mb-3">Current Block Processing</h4>
                        {executionState.currentBlock ? (
                          <div className="space-y-2">
                            <div className="text-body-small">
                              Block:{' '}
                              <span className="font-weight-medium">
                                {originalNodes.find((n) => n.id === executionState.currentBlock)
                                  ?.data?.label || 'Unknown'}
                              </span>
                            </div>
                            <div className="realtime-activity-dot inline-block mr-2"></div>
                            <span className="text-2xs text-confidence-high">Processing...</span>
                          </div>
                        ) : (
                          <div className="text-2xs text-muted-foreground">No active block</div>
                        )}
                      </div>

                      <div className="glass-morphism-subtle p-4 rounded-lg">
                        <h4 className="text-label mb-3">Throughput</h4>
                        <div className="text-metric-small text-primary">
                          {Math.round(
                            executionState.processedItems /
                              Math.max(
                                1,
                                (Date.now() - (executionState.startTime?.getTime() || Date.now())) /
                                  60000
                              )
                          )}{' '}
                          items/min
                        </div>
                        <div className="text-2xs text-muted-foreground">
                          Average processing rate
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="glass-morphism-subtle p-4 rounded-lg">
                        <h4 className="text-label mb-3">Quality Metrics</h4>
                        <div className="space-y-3">
                          <div>
                            <div className="flex justify-between text-2xs mb-1">
                              <span>Confidence Level</span>
                              <span>{executionState.avgConfidence.toFixed(1)}%</span>
                            </div>
                            <div className="confidence-bar-sophisticated h-2">
                              <div
                                className="confidence-fill-sophisticated h-full bg-primary rounded-full"
                                style={{ width: `${executionState.avgConfidence}%` }}
                              />
                            </div>
                          </div>
                          <div>
                            <div className="flex justify-between text-2xs mb-1">
                              <span>Error Rate</span>
                              <span>
                                {(
                                  (executionState.errors /
                                    Math.max(1, executionState.processedItems)) *
                                  100
                                ).toFixed(2)}
                                %
                              </span>
                            </div>
                            <div className="confidence-bar-sophisticated h-2">
                              <div
                                className="confidence-fill-sophisticated h-full bg-destructive rounded-full"
                                style={{
                                  width: `${(executionState.errors / Math.max(1, executionState.processedItems)) * 100}%`,
                                }}
                              />
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Completion Actions */}
      {executionState.status === 'completed' && (
        <Card className="glass-morphism-card mt-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="text-label text-confidence-high">
                  Execution Completed Successfully
                </h4>
                <p className="text-2xs text-muted-foreground">
                  Processed {executionState.totalItems} items in{' '}
                  {executionState.startTime && executionState.endTime
                    ? Math.round(
                        (executionState.endTime.getTime() - executionState.startTime.getTime()) /
                          1000
                      )
                    : 0}
                  s
                </p>
              </div>
              <div className="flex gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toast.success('Results exported successfully!')}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Export Results
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => toast.info('Analytics view coming soon!')}
                >
                  <BarChart3 className="w-4 h-4 mr-2" />
                  View Analytics
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Wrapper with ReactFlowProvider
export function WorkflowExecutionViewProvider(props: WorkflowExecutionViewProps) {
  return (
    <ReactFlowProvider>
      <WorkflowExecutionView {...props} />
    </ReactFlowProvider>
  );
}

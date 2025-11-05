import React, { useCallback, useEffect, useRef, useState } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  BaseEdge,
  Connection,
  Controls,
  Edge,
  EdgeProps,
  Handle,
  MarkerType,
  MiniMap,
  Node,
  NodeProps,
  Position,
  ReactFlowProvider,
  addEdge,
  getBezierPath,
  useEdgesState,
  useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';

import {
  Activity,
  AlertCircle,
  Bot,
  Brain,
  CheckCircle,
  Clock,
  DollarSign,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Progress } from '../../ui/progress';
import { ScrollArea } from '../../ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';

// Quality-specific agent node component
const QualityAgentNode: React.FC<NodeProps> = ({ data, isConnectable }) => {
  const getStatusColor = () => {
    switch (data.status) {
      case 'processing':
        return 'border-blue-500 bg-blue-50';
      case 'validating':
        return 'border-green-500 bg-green-50';
      case 'reviewing':
        return 'border-purple-500 bg-purple-50';
      case 'error':
        return 'border-red-500 bg-red-50';
      case 'complete':
        return 'border-green-600 bg-green-50';
      default:
        return 'border-gray-300 bg-gray-50';
    }
  };

  const getAgentIcon = () => {
    switch (data.agentType) {
      case 'ai':
        return <Bot className="w-5 h-5 text-blue-600" />;
      case 'quality':
        return <Target className="w-5 h-5 text-green-600" />;
      case 'human':
        return <Users className="w-5 h-5 text-purple-600" />;
      default:
        return <Zap className="w-5 h-5 text-gray-600" />;
    }
  };

  return (
    <div className={`rounded-lg border-2 p-4 min-w-[280px] shadow-lg ${getStatusColor()}`}>
      <Handle type="target" position={Position.Top} isConnectable={isConnectable} />

      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getAgentIcon()}
            <h4 className="font-semibold text-sm">{data.agentName}</h4>
          </div>
          <Badge
            variant="outline"
            className={`text-xs ${data.status === 'processing' ? 'animate-pulse' : ''}`}
          >
            {data.status}
          </Badge>
        </div>

        {data.agentType === 'ai' && data.status === 'processing' && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Progress</span>
              <span className="font-medium">{data.progress}%</span>
            </div>
            <Progress value={data.progress} className="h-1.5" />
            <div className="flex justify-between text-xs text-gray-600">
              <span>Confidence: {data.confidence}%</span>
              <span>ETA: {data.estimatedTime}</span>
            </div>
          </div>
        )}

        {data.agentType === 'quality' && (
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span>Quality Score</span>
              <span className={`font-medium ${data.passed ? 'text-green-600' : 'text-red-600'}`}>
                {data.currentScore}%
              </span>
            </div>
            <Progress
              value={data.currentScore}
              className={`h-1.5 ${data.passed ? 'bg-green-100' : 'bg-red-100'}`}
            />
            <div className="text-xs text-gray-600">
              Threshold: {data.threshold}% • Tests: {data.testsRun}
            </div>
          </div>
        )}

        {data.agentType === 'human' && data.status === 'reviewing' && (
          <div className="space-y-2">
            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span>Reviewer:</span>
                <span className="font-medium">{data.assignee}</span>
              </div>
              <div className="flex justify-between">
                <span>Priority:</span>
                <Badge variant="destructive" className="text-xs h-4">
                  {data.priority}
                </Badge>
              </div>
              <div className="flex justify-between">
                <span>Decisions:</span>
                <span className="font-medium">{data.decisionsNeeded}</span>
              </div>
            </div>
          </div>
        )}

        {data.metrics && (
          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="bg-white/50 rounded p-1.5">
              <div className="text-gray-600">Accuracy</div>
              <div className="font-medium">{data.metrics.accuracy}%</div>
            </div>
            <div className="bg-white/50 rounded p-1.5">
              <div className="text-gray-600">Speed</div>
              <div className="font-medium">{data.metrics.speed}ms</div>
            </div>
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} isConnectable={isConnectable} />
    </div>
  );
};

// Animated edge component for data flow
const AnimatedEdge: React.FC<EdgeProps> = ({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  markerEnd,
}) => {
  const [edgePath] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={style} />
      <circle r="4" fill="#3b82f6" className="animate-flow">
        <animateMotion dur="2s" repeatCount="indefinite" path={edgePath} />
      </circle>
    </>
  );
};

const nodeTypes = {
  qualityAgent: QualityAgentNode,
};

const edgeTypes = {
  animated: AnimatedEdge,
};

interface QualityLivePipelineProps {
  qualityResult: any;
}

export const QualityLivePipeline: React.FC<QualityLivePipelineProps> = ({ qualityResult }) => {
  const [isRunning, setIsRunning] = useState(true);
  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [metrics, setMetrics] = useState({
    throughput: 247,
    avgLatency: 234,
    accuracy: 96.8,
    queueDepth: 42,
  });

  // Create pipeline nodes based on quality result
  const createPipelineNodes = (): Node[] => {
    const nodes: Node[] = [];
    let nodeId = 1;

    // Quality extraction agent
    nodes.push({
      id: String(nodeId++),
      type: 'qualityAgent',
      position: { x: 50, y: 100 },
      data: {
        agentName: 'Quality Extractor',
        agentType: 'ai',
        status: 'processing',
        progress: 87,
        confidence: 95,
        itemsProcessed: 156,
        estimatedTime: '1m 30s',
      },
    });

    // Add agents for each quality dimension
    qualityResult?.qualityRubric?.dimensions?.forEach((dim: any, idx: number) => {
      const threshold = qualityResult?.qualityRubric?.thresholds?.find(
        (t: any) => t.dimension === dim.name
      );

      nodes.push({
        id: String(nodeId++),
        type: 'qualityAgent',
        position: { x: 400, y: 50 + idx * 150 },
        data: {
          agentName: `${dim.name} Validator`,
          agentType: 'quality',
          status: 'validating',
          threshold: threshold?.target || 90,
          currentScore: 92 + Math.random() * 8,
          passed: true,
          testsRun: 150 + Math.floor(Math.random() * 100),
          failures: Math.floor(Math.random() * 5),
        },
      });
    });

    // Add agent contracts as processing nodes
    qualityResult?.agentContracts?.forEach((agent: any, idx: number) => {
      nodes.push({
        id: String(nodeId++),
        type: 'qualityAgent',
        position: { x: 750, y: 100 + idx * 150 },
        data: {
          agentName: agent.agentName,
          agentType: 'ai',
          status: idx === 0 ? 'processing' : 'idle',
          confidence: Math.round((agent.automationPotential || 0.8) * 100),
          queueDepth: Math.floor(Math.random() * 20),
          metrics: {
            accuracy: agent.qualityCommitments?.accuracy?.target || 95,
            speed: parseInt(agent.qualityCommitments?.speed?.target) || 500,
          },
        },
      });
    });

    // Human review node
    nodes.push({
      id: String(nodeId++),
      type: 'qualityAgent',
      position: { x: 1100, y: 200 },
      data: {
        agentName: 'Quality Analyst',
        agentType: 'human',
        status: 'reviewing',
        assignee: 'Dr. Sarah Chen',
        priority: 'high',
        deadline: '5 min',
        decisionsNeeded: 3,
      },
    });

    return nodes;
  };

  const createPipelineEdges = (nodes: Node[]): Edge[] => {
    const edges: Edge[] = [];

    // Connect extractor to validators
    for (let i = 1; i < nodes.length - 1; i++) {
      if (nodes[i].data.agentType === 'quality') {
        edges.push({
          id: `e1-${i + 1}`,
          source: '1',
          target: String(i + 1),
          type: 'animated',
          animated: true,
        });
      }
    }

    // Connect validators to processors
    const validators = nodes.filter((n) => n.data.agentType === 'quality');
    const processors = nodes.filter((n) => n.data.agentType === 'ai' && n.id !== '1');

    validators.forEach((validator, idx) => {
      if (processors[idx]) {
        edges.push({
          id: `e${validator.id}-${processors[idx].id}`,
          source: validator.id,
          target: processors[idx].id,
          type: 'animated',
          animated: true,
        });
      }
    });

    // Connect to human review
    const humanNode = nodes.find((n) => n.data.agentType === 'human');
    if (humanNode) {
      processors.forEach((processor) => {
        edges.push({
          id: `e${processor.id}-${humanNode.id}`,
          source: processor.id,
          target: humanNode.id,
          type: 'animated',
          animated: true,
          style: { stroke: '#dc2626' },
          label: 'Needs Review',
        });
      });
    }

    return edges;
  };

  const initialNodes = createPipelineNodes();
  const initialEdges = createPipelineEdges(initialNodes);

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onConnect = useCallback(
    (params: Connection) => setEdges((eds) => addEdge(params, eds)),
    [setEdges]
  );

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedAgent(node.data);
  }, []);

  // Simulate metrics updates
  useEffect(() => {
    if (isRunning) {
      const interval = setInterval(() => {
        setMetrics((prev) => ({
          throughput: Math.max(200, prev.throughput + Math.floor(Math.random() * 20 - 10)),
          avgLatency: Math.max(150, prev.avgLatency + Math.floor(Math.random() * 40 - 20)),
          accuracy: Math.min(99.9, Math.max(90, prev.accuracy + (Math.random() * 2 - 1))),
          queueDepth: Math.max(0, prev.queueDepth + Math.floor(Math.random() * 10 - 5)),
        }));
      }, 2000);

      return () => clearInterval(interval);
    }
  }, [isRunning]);

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <Button
                variant={isRunning ? 'destructive' : 'default'}
                size="sm"
                onClick={() => setIsRunning(!isRunning)}
              >
                {isRunning ? (
                  <>
                    <Pause className="w-4 h-4 mr-2" />
                    Pause Pipeline
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Start Pipeline
                  </>
                )}
              </Button>
              <Button variant="outline" size="sm">
                <RotateCcw className="w-4 h-4 mr-2" />
                Reset
              </Button>
            </div>

            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2">
                <Activity className="w-4 h-4 text-blue-600" />
                <div className="text-sm">
                  <span className="text-gray-600">Throughput:</span>
                  <span className="font-medium ml-1">{metrics.throughput}/min</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-amber-600" />
                <div className="text-sm">
                  <span className="text-gray-600">Latency:</span>
                  <span className="font-medium ml-1">{metrics.avgLatency}ms</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Target className="w-4 h-4 text-green-600" />
                <div className="text-sm">
                  <span className="text-gray-600">Accuracy:</span>
                  <span className="font-medium ml-1">{metrics.accuracy.toFixed(1)}%</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-purple-600" />
                <div className="text-sm">
                  <span className="text-gray-600">Queue:</span>
                  <span className="font-medium ml-1">{metrics.queueDepth}</span>
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pipeline Visualization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5" />
            Live Quality Processing Pipeline
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[600px] border rounded-lg overflow-hidden">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onConnect={onConnect}
              onNodeClick={onNodeClick}
              nodeTypes={nodeTypes}
              edgeTypes={edgeTypes}
              fitView
              attributionPosition="bottom-right"
            >
              <Background variant={BackgroundVariant.Dots} />
              <Controls />
              <MiniMap
                nodeColor={(node) => {
                  switch (node.data.agentType) {
                    case 'ai':
                      return '#3b82f6';
                    case 'quality':
                      return '#10b981';
                    case 'human':
                      return '#8b5cf6';
                    default:
                      return '#6b7280';
                  }
                }}
                style={{
                  backgroundColor: '#f3f4f6',
                }}
              />
            </ReactFlow>
          </div>
        </CardContent>
      </Card>

      {/* Agent Details */}
      {selectedAgent && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {selectedAgent.agentType === 'ai' && <Bot className="w-5 h-5" />}
              {selectedAgent.agentType === 'quality' && <Target className="w-5 h-5" />}
              {selectedAgent.agentType === 'human' && <Users className="w-5 h-5" />}
              {selectedAgent.agentName}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="status">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="status">Status</TabsTrigger>
                <TabsTrigger value="metrics">Metrics</TabsTrigger>
                <TabsTrigger value="logs">Activity Log</TabsTrigger>
              </TabsList>

              <TabsContent value="status" className="mt-4">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Type:</span>
                      <span className="font-medium ml-2 capitalize">{selectedAgent.agentType}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Status:</span>
                      <Badge className="ml-2">{selectedAgent.status}</Badge>
                    </div>
                    {selectedAgent.confidence && (
                      <div>
                        <span className="text-gray-600">Confidence:</span>
                        <span className="font-medium ml-2">{selectedAgent.confidence}%</span>
                      </div>
                    )}
                    {selectedAgent.progress && (
                      <div>
                        <span className="text-gray-600">Progress:</span>
                        <span className="font-medium ml-2">{selectedAgent.progress}%</span>
                      </div>
                    )}
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="metrics" className="mt-4">
                <div className="grid grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Gauge className="w-8 h-8 mx-auto mb-2 text-blue-600" />
                    <div className="text-2xl font-bold">{selectedAgent.itemsProcessed || 0}</div>
                    <div className="text-sm text-gray-600">Items Processed</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <Clock className="w-8 h-8 mx-auto mb-2 text-amber-600" />
                    <div className="text-2xl font-bold">{selectedAgent.estimatedTime || 'N/A'}</div>
                    <div className="text-sm text-gray-600">Est. Time</div>
                  </div>
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <DollarSign className="w-8 h-8 mx-auto mb-2 text-green-600" />
                    <div className="text-2xl font-bold">$0.042</div>
                    <div className="text-sm text-gray-600">Cost/Item</div>
                  </div>
                </div>
              </TabsContent>

              <TabsContent value="logs" className="mt-4">
                <ScrollArea className="h-40">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-start gap-2">
                      <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                      <div>
                        <span className="text-gray-500">2m ago</span>
                        <p className="text-gray-700">Validated quality threshold: 97.2%</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <Activity className="w-4 h-4 text-blue-600 mt-0.5" />
                      <div>
                        <span className="text-gray-500">5m ago</span>
                        <p className="text-gray-700">Processing batch #156</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5" />
                      <div>
                        <span className="text-gray-500">8m ago</span>
                        <p className="text-gray-700">
                          Quality warning: Score approaching threshold
                        </p>
                      </div>
                    </div>
                  </div>
                </ScrollArea>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

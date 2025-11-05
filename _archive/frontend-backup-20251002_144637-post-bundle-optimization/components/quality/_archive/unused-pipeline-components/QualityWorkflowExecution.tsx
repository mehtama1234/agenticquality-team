import React, { useCallback, useState } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  ConnectionLineType,
  Controls,
  Edge,
  Handle,
  Node,
  NodeProps,
  Position,
  useEdgesState,
  useNodesState,
} from 'reactflow';
import 'reactflow/dist/style.css';

import {
  Activity,
  AlertTriangle,
  Bot,
  Briefcase,
  CheckCircle2,
  ChevronRight,
  Clock,
  DollarSign,
  GraduationCap,
  Shield,
  Target,
  Users,
  Zap,
} from 'lucide-react';

import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Progress } from '../../ui/progress';

interface QualityWorkflowExecutionProps {
  qualityResult: any;
}

// Custom Node Component for Quality Workflow
const QualityWorkflowStepNode: React.FC<NodeProps> = ({ data }) => {
  const getStepIcon = () => {
    switch (data.type) {
      case 'quality_check':
        return <Target className="w-5 h-5" />;
      case 'ai_processing':
        return <Bot className="w-5 h-5" />;
      case 'human_review':
        return <Users className="w-5 h-5" />;
      case 'threshold_validation':
        return <CheckCircle2 className="w-5 h-5" />;
      case 'decision_point':
        return <Activity className="w-5 h-5" />;
      default:
        return <Zap className="w-5 h-5" />;
    }
  };

  const getStepColor = () => {
    switch (data.type) {
      case 'quality_check':
        return 'border-purple-400 bg-purple-50';
      case 'ai_processing':
        return 'border-blue-400 bg-blue-50';
      case 'human_review':
        return 'border-amber-400 bg-amber-50';
      case 'threshold_validation':
        return 'border-green-400 bg-green-50';
      case 'decision_point':
        return 'border-red-400 bg-red-50';
      default:
        return 'border-gray-400 bg-gray-50';
    }
  };

  return (
    <div className={`rounded-lg border-2 ${getStepColor()} p-4 min-w-[250px]`}>
      <Handle type="target" position={Position.Top} />

      <div className="flex items-center gap-2 mb-2">
        {getStepIcon()}
        <div className="font-semibold text-sm">{data.name}</div>
        <Badge variant="outline" className="ml-auto text-xs">
          Step {data.number}
        </Badge>
      </div>

      <div className="text-xs text-gray-600 mb-2">{data.description}</div>

      <div className="space-y-1">
        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Duration:</span>
          <span className="font-medium">{data.duration}</span>
        </div>

        <div className="flex items-center justify-between text-xs">
          <span className="text-gray-500">Automation:</span>
          <div className="flex items-center gap-2">
            <Progress value={data.automation * 100} className="w-16 h-1.5" />
            <span className="font-medium">{Math.round(data.automation * 100)}%</span>
          </div>
        </div>

        {data.qualityThreshold && (
          <div className="flex items-center justify-between text-xs">
            <span className="text-gray-500">Threshold:</span>
            <span className="font-medium text-green-600">{data.qualityThreshold}%</span>
          </div>
        )}
      </div>

      <div className="mt-2 pt-2 border-t border-gray-200">
        {data.aiAgent && (
          <Badge variant="secondary" className="text-xs mb-1">
            <Bot className="w-3 h-3 mr-1" />
            AI: {data.aiAgent}
          </Badge>
        )}
        {data.humanRole && (
          <Badge variant="secondary" className="text-xs mb-1">
            <Users className="w-3 h-3 mr-1" />
            Human: {data.humanRole}
          </Badge>
        )}
        {data.qualityAgent && (
          <Badge variant="secondary" className="text-xs">
            <Target className="w-3 h-3 mr-1" />
            QA: {data.qualityAgent}
          </Badge>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} />
    </div>
  );
};

const nodeTypes = {
  workflowStep: QualityWorkflowStepNode,
};

export const QualityWorkflowExecution: React.FC<QualityWorkflowExecutionProps> = ({
  qualityResult,
}) => {
  const [selectedStep, setSelectedStep] = useState<any>(null);

  // Generate workflow steps from quality result
  const generateWorkflowSteps = () => {
    const steps = [];
    let stepNumber = 1;

    // Initial quality assessment
    steps.push({
      id: 'step-1',
      name: 'Initial Quality Assessment',
      type: 'quality_check',
      description: 'Evaluate incoming data against quality dimensions',
      number: stepNumber++,
      duration: '30s',
      automation: 0.9,
      qualityAgent: 'Quality Validator',
      qualityThreshold: 95,
    });

    // Process each quality dimension
    qualityResult?.qualityRubric?.dimensions?.forEach((dim: any, idx: number) => {
      const threshold = qualityResult?.qualityRubric?.thresholds?.find(
        (t: any) => t.dimension === dim.name
      );

      steps.push({
        id: `step-${stepNumber}`,
        name: `Measure ${dim.name}`,
        type: 'ai_processing',
        description: `${dim.measurementMethod} for ${dim.name}`,
        number: stepNumber++,
        duration: '1-2m',
        automation: 0.85,
        aiAgent: `${dim.name} Processor`,
        qualityThreshold: threshold?.target || 90,
      });

      // Add validation step if threshold is critical
      if (threshold?.critical) {
        steps.push({
          id: `step-${stepNumber}`,
          name: `Validate ${dim.name}`,
          type: 'threshold_validation',
          description: `Ensure ${dim.name} meets minimum threshold`,
          number: stepNumber++,
          duration: '15s',
          automation: 1.0,
          qualityAgent: `${dim.name} Validator`,
          qualityThreshold: threshold.minAcceptable,
        });
      }
    });

    // Human review decision point
    steps.push({
      id: `step-${stepNumber}`,
      name: 'Quality Review Decision',
      type: 'decision_point',
      description: 'Determine if human review is needed',
      number: stepNumber++,
      duration: '5s',
      automation: 1.0,
      qualityAgent: 'Decision Engine',
    });

    // Human review step
    steps.push({
      id: `step-${stepNumber}`,
      name: 'Human Quality Review',
      type: 'human_review',
      description: 'Expert validation of quality metrics',
      number: stepNumber++,
      duration: '5-10m',
      automation: 0,
      humanRole: 'Quality Analyst',
    });

    // Final validation
    steps.push({
      id: `step-${stepNumber}`,
      name: 'Final Quality Certification',
      type: 'quality_check',
      description: 'Issue quality certificate and record results',
      number: stepNumber++,
      duration: '30s',
      automation: 0.95,
      qualityAgent: 'Quality Certifier',
    });

    return steps;
  };

  const workflowSteps = generateWorkflowSteps();

  // Convert workflow steps to React Flow nodes
  const initialNodes: Node[] = workflowSteps.map((step, index) => ({
    id: step.id,
    type: 'workflowStep',
    position: {
      x: 100 + (index % 3) * 350,
      y: 100 + Math.floor(index / 3) * 250,
    },
    data: step,
  }));

  // Create edges based on workflow flow
  const initialEdges: Edge[] = workflowSteps.slice(0, -1).map((step, index) => {
    const edge: Edge = {
      id: `e${step.id}-${workflowSteps[index + 1].id}`,
      source: step.id,
      target: workflowSteps[index + 1].id,
      type: ConnectionLineType.SmoothStep,
      animated: true,
      style: { stroke: '#6366f1' },
    };

    // Add conditional edge styling for decision points
    if (step.type === 'decision_point') {
      edge.label = 'Needs Review';
      edge.labelStyle = { fill: '#dc2626', fontWeight: 700 };
      edge.style = { stroke: '#dc2626' };
    }

    return edge;
  });

  const [nodes, setNodes, onNodesChange] = useNodesState(initialNodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initialEdges);

  const onNodeClick = useCallback((event: React.MouseEvent, node: Node) => {
    setSelectedStep(node.data);
  }, []);

  // Calculate statistics
  const statistics = {
    totalSteps: workflowSteps.length,
    avgAutomation: Math.round(
      (workflowSteps.reduce((sum, step) => sum + step.automation, 0) / workflowSteps.length) * 100
    ),
    humanSteps: workflowSteps.filter((step) => step.type === 'human_review').length,
    qualityGates: workflowSteps.filter(
      (step) => step.type === 'quality_check' || step.type === 'threshold_validation'
    ).length,
    totalDuration: '15-20 minutes',
    avgThroughput: 200,
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-6 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded">
                <Activity className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Total Steps</p>
                <p className="text-lg font-medium text-gray-900">{statistics.totalSteps}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-yellow-50 rounded">
                <Zap className="w-4 h-4 text-yellow-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Automation</p>
                <p className="text-lg font-medium text-gray-900">{statistics.avgAutomation}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded">
                <Users className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Human Steps</p>
                <p className="text-lg font-medium text-gray-900">{statistics.humanSteps}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 rounded">
                <Shield className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Quality Gates</p>
                <p className="text-lg font-medium text-gray-900">{statistics.qualityGates}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded">
                <Clock className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Avg Duration</p>
                <p className="text-lg font-medium text-gray-900">{statistics.totalDuration}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex justify-between items-start">
              <div>
                <p className="text-xs text-gray-600">Throughput</p>
                <p className="text-lg font-medium text-gray-900">{statistics.avgThroughput}/hr</p>
              </div>
              <Activity className="w-6 h-6 text-indigo-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Workflow Diagram */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5" />
            Quality-First Workflow Execution
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[600px] border rounded-lg overflow-hidden">
            <ReactFlow
              nodes={nodes}
              edges={edges}
              onNodesChange={onNodesChange}
              onEdgesChange={onEdgesChange}
              onNodeClick={onNodeClick}
              nodeTypes={nodeTypes}
              fitView
            >
              <Background variant={BackgroundVariant.Dots} gap={12} size={1} />
              <Controls />
            </ReactFlow>
          </div>
        </CardContent>
      </Card>

      {/* Selected Step Details */}
      {selectedStep && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              {selectedStep.type === 'quality_check' && <Target className="w-5 h-5" />}
              {selectedStep.type === 'ai_processing' && <Bot className="w-5 h-5" />}
              {selectedStep.type === 'human_review' && <Users className="w-5 h-5" />}
              {selectedStep.type === 'threshold_validation' && <CheckCircle2 className="w-5 h-5" />}
              {selectedStep.type === 'decision_point' && <Activity className="w-5 h-5" />}
              Step {selectedStep.number}: {selectedStep.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-3 gap-6">
              <div>
                <h4 className="font-medium text-sm text-gray-700 mb-2">Description</h4>
                <p className="text-sm text-gray-600">{selectedStep.description}</p>
              </div>
              <div>
                <h4 className="font-medium text-sm text-gray-700 mb-2">Performance Metrics</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Duration</span>
                    <span className="font-medium">{selectedStep.duration}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Automation</span>
                    <span className="font-medium">
                      {Math.round(selectedStep.automation * 100)}%
                    </span>
                  </div>
                  {selectedStep.qualityThreshold && (
                    <div className="flex justify-between">
                      <span className="text-gray-600">Quality Threshold</span>
                      <span className="font-medium text-green-600">
                        {selectedStep.qualityThreshold}%
                      </span>
                    </div>
                  )}
                </div>
              </div>
              <div>
                <h4 className="font-medium text-sm text-gray-700 mb-2">Resources</h4>
                <div className="space-y-2">
                  {selectedStep.aiAgent && (
                    <Badge variant="secondary" className="text-xs">
                      <Bot className="w-3 h-3 mr-1" />
                      {selectedStep.aiAgent}
                    </Badge>
                  )}
                  {selectedStep.humanRole && (
                    <Badge variant="secondary" className="text-xs">
                      <Users className="w-3 h-3 mr-1" />
                      {selectedStep.humanRole}
                    </Badge>
                  )}
                  {selectedStep.qualityAgent && (
                    <Badge variant="secondary" className="text-xs">
                      <Target className="w-3 h-3 mr-1" />
                      {selectedStep.qualityAgent}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

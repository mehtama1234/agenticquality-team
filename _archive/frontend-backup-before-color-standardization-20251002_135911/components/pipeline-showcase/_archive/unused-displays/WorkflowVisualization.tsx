import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Bot,
  Brain,
  CheckCircle,
  Clock,
  Eye,
  FileCheck,
  Filter,
  GitBranch,
  Info,
  Layers,
  MoreVertical,
  Pause,
  Play,
  RefreshCw,
  Settings,
  Shield,
  Target,
  TrendingUp,
  Users,
  Workflow,
  X,
  Zap,
} from 'lucide-react';

import {
  ClarityAlert,
  ClarityBadge,
  ClarityButton,
  ClarityCard,
  ClarityMetric,
  ClarityProgressiveDisclosure,
  ClaritySection,
  ClarityTooltip,
} from '../../ui/clarity';

interface WorkflowStage {
  id: string;
  name: string;
  type: 'start' | 'process' | 'quality' | 'decision' | 'end';
  description: string;
  agent: string;
  icon: React.ElementType;
  duration: string;
  inputs: string[];
  outputs: string[];
  qualityChecks: string[];
  nextStages: string[];
  status?: 'pending' | 'active' | 'completed' | 'error';
  metrics?: {
    processed: number;
    accuracy: number;
    avgTime: number;
  };
}

interface WorkflowConnection {
  from: string;
  to: string;
  condition?: string;
  probability?: number;
}

interface WorkflowVisualizationProps {
  stages?: WorkflowStage[];
  connections?: WorkflowConnection[];
  extractionResults?: any;
  isLive?: boolean;
}

// Mock workflow data
const mockWorkflowStages: WorkflowStage[] = [
  {
    id: 'start',
    name: 'Document Ingestion',
    type: 'start',
    description: 'Receives and validates incoming documents',
    agent: 'Document Receiver',
    icon: FileCheck,
    duration: '< 1s',
    inputs: ['PDF', 'DOCX', 'Images'],
    outputs: ['Validated Document'],
    qualityChecks: ['Format Validation', 'Size Check'],
    nextStages: ['text-extraction'],
    status: 'completed',
    metrics: { processed: 1523, accuracy: 99.8, avgTime: 0.8 },
  },
  {
    id: 'text-extraction',
    name: 'Text Extraction',
    type: 'process',
    description: 'Extracts text and metadata from documents',
    agent: 'Text Extraction Agent',
    icon: FileCheck,
    duration: '2-5s',
    inputs: ['Validated Document'],
    outputs: ['Extracted Text', 'Metadata', 'Sections'],
    qualityChecks: ['OCR Quality', 'Completeness'],
    nextStages: ['initial-processing'],
    status: 'completed',
    metrics: { processed: 1520, accuracy: 98.5, avgTime: 3.2 },
  },
  {
    id: 'initial-processing',
    name: 'Initial Processing',
    type: 'process',
    description: 'Performs initial annotation and classification',
    agent: 'Processing Agent',
    icon: Bot,
    duration: '5-10s',
    inputs: ['Extracted Text', 'Guidelines'],
    outputs: ['Initial Annotations', 'Classifications'],
    qualityChecks: ['Accuracy Check', 'Guideline Compliance'],
    nextStages: ['quality-check-1'],
    status: 'active',
    metrics: { processed: 1485, accuracy: 95.2, avgTime: 7.5 },
  },
  {
    id: 'quality-check-1',
    name: 'Primary Quality Check',
    type: 'quality',
    description: 'Validates initial annotations against quality rubrics',
    agent: 'Quality Validation Agent',
    icon: Shield,
    duration: '1-3s',
    inputs: ['Initial Annotations', 'Quality Rubrics'],
    outputs: ['Quality Score', 'Issues List'],
    qualityChecks: ['Rubric Scoring', 'Threshold Check'],
    nextStages: ['quality-decision'],
    status: 'pending',
    metrics: { processed: 1420, accuracy: 99.5, avgTime: 1.8 },
  },
  {
    id: 'quality-decision',
    name: 'Quality Decision Point',
    type: 'decision',
    description: 'Routes based on quality score',
    agent: 'Workflow Orchestrator',
    icon: GitBranch,
    duration: '< 1s',
    inputs: ['Quality Score'],
    outputs: ['Routing Decision'],
    qualityChecks: [],
    nextStages: ['enhancement', 'manual-review', 'final-processing'],
    status: 'pending',
  },
  {
    id: 'enhancement',
    name: 'AI Enhancement',
    type: 'process',
    description: 'Enhances annotations using advanced AI',
    agent: 'Enhancement Agent',
    icon: Zap,
    duration: '3-5s',
    inputs: ['Annotations', 'Issues List'],
    outputs: ['Enhanced Annotations'],
    qualityChecks: ['Improvement Validation'],
    nextStages: ['quality-check-2'],
    status: 'pending',
    metrics: { processed: 325, accuracy: 97.8, avgTime: 4.2 },
  },
  {
    id: 'manual-review',
    name: 'Manual Review',
    type: 'process',
    description: 'Human expert review for complex cases',
    agent: 'Human Reviewer',
    icon: Users,
    duration: '5-30min',
    inputs: ['Annotations', 'Quality Report'],
    outputs: ['Reviewed Annotations'],
    qualityChecks: ['Expert Validation'],
    nextStages: ['final-processing'],
    status: 'pending',
    metrics: { processed: 85, accuracy: 99.9, avgTime: 780 },
  },
  {
    id: 'quality-check-2',
    name: 'Secondary Quality Check',
    type: 'quality',
    description: 'Re-validates enhanced annotations',
    agent: 'Quality Validation Agent',
    icon: Shield,
    duration: '1-2s',
    inputs: ['Enhanced Annotations'],
    outputs: ['Final Quality Score'],
    qualityChecks: ['Final Validation'],
    nextStages: ['final-processing'],
    status: 'pending',
    metrics: { processed: 310, accuracy: 99.7, avgTime: 1.5 },
  },
  {
    id: 'final-processing',
    name: 'Final Processing',
    type: 'process',
    description: 'Prepares final output and reports',
    agent: 'Output Generator',
    icon: Target,
    duration: '2-3s',
    inputs: ['Validated Annotations'],
    outputs: ['Final Output', 'Reports', 'Metrics'],
    qualityChecks: ['Output Validation'],
    nextStages: ['complete'],
    status: 'pending',
    metrics: { processed: 1380, accuracy: 99.2, avgTime: 2.5 },
  },
  {
    id: 'complete',
    name: 'Workflow Complete',
    type: 'end',
    description: 'Delivers results and updates metrics',
    agent: 'Delivery Agent',
    icon: CheckCircle,
    duration: '< 1s',
    inputs: ['Final Output'],
    outputs: ['Delivered Results'],
    qualityChecks: [],
    nextStages: [],
    status: 'pending',
    metrics: { processed: 1375, accuracy: 99.5, avgTime: 0.5 },
  },
];

const mockConnections: WorkflowConnection[] = [
  { from: 'start', to: 'text-extraction' },
  { from: 'text-extraction', to: 'initial-processing' },
  { from: 'initial-processing', to: 'quality-check-1' },
  { from: 'quality-check-1', to: 'quality-decision' },
  { from: 'quality-decision', to: 'enhancement', condition: 'Score 70-90%', probability: 0.2 },
  { from: 'quality-decision', to: 'manual-review', condition: 'Score < 70%', probability: 0.05 },
  { from: 'quality-decision', to: 'final-processing', condition: 'Score > 90%', probability: 0.75 },
  { from: 'enhancement', to: 'quality-check-2' },
  { from: 'manual-review', to: 'final-processing' },
  { from: 'quality-check-2', to: 'final-processing' },
  { from: 'final-processing', to: 'complete' },
];

export const WorkflowVisualization: React.FC<WorkflowVisualizationProps> = ({
  stages = mockWorkflowStages,
  connections = mockConnections,
  extractionResults,
  isLive = false,
}) => {
  const [selectedStage, setSelectedStage] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'flow' | 'timeline' | 'metrics'>('flow');
  const [showDetails, setShowDetails] = useState(true);

  const getStageColor = (stage: WorkflowStage) => {
    if (stage.status === 'error') return 'border-purple-400 bg-purple-50';
    if (stage.status === 'active') return 'border-purple-400 bg-purple-50 animate-pulse';
    if (stage.status === 'completed') return 'border-purple-400 bg-purple-50';

    switch (stage.type) {
      case 'start':
        return 'border-purple-300 bg-purple-50';
      case 'end':
        return 'border-purple-300 bg-purple-50';
      case 'quality':
        return 'border-purple-300 bg-purple-50';
      case 'decision':
        return 'border-purple-300 bg-purple-50';
      default:
        return 'border-gray-300 bg-gray-50';
    }
  };

  const getStageIcon = (stage: WorkflowStage) => {
    const baseClass = 'w-6 h-6';
    const colorClass =
      stage.status === 'active'
        ? 'text-purple-600'
        : stage.status === 'completed'
          ? 'text-purple-600'
          : stage.status === 'error'
            ? 'text-purple-600'
            : 'text-gray-600';

    return <stage.icon className={`${baseClass} ${colorClass}`} />;
  };

  const totalProcessed = stages.reduce((sum, stage) => sum + (stage.metrics?.processed || 0), 0);
  const avgAccuracy =
    stages
      .filter((s) => s.metrics)
      .reduce((sum, stage) => sum + (stage.metrics?.accuracy || 0), 0) /
    stages.filter((s) => s.metrics).length;

  return (
    <ClaritySection
      title="Workflow Orchestration"
      description="End-to-end annotation workflow with intelligent routing and quality checks"
      icon={<Workflow className="w-5 h-5" />}
    >
      {/* Workflow Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
        <ClarityMetric label="Workflow Stages" value={stages.length} icon={<GitBranch className="w-5 h-5" />} />
        <ClarityMetric
          label="Active Stages"
          value={stages.filter((s) => s.status === 'active').length}
          icon={Activity}
          trend={{ value: 2, isPositive: true }}
        />
        <ClarityMetric
          label="Total Processed"
          value={`${(totalProcessed / 1000).toFixed(1)}K`}
          subLabel="Today"
          icon={TrendingUp}
        />
        <ClarityMetric label="Avg. Accuracy" value={`${avgAccuracy.toFixed(1)}%`} icon={Target} />
        <ClarityMetric
          label="Workflow Status"
          value={isLive ? 'Live' : 'Simulated'}
          icon={isLive ? Play : Pause}
          variant={isLive ? 'success' : 'secondary'}
        />
      </div>

      {/* View Controls */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex gap-2">
          {(['flow', 'timeline', 'metrics'] as const).map((mode) => (
            <button
              key={mode}
              onClick={() => setViewMode(mode)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                viewMode === mode
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {mode.charAt(0).toUpperCase() + mode.slice(1)} View
            </button>
          ))}
        </div>
        <div className="flex items-center gap-4">
          <button
            onClick={() => setShowDetails(!showDetails)}
            className="flex items-center gap-2 px-3 py-1.5 text-sm text-gray-600 hover:text-gray-800"
          >
            <Eye className="w-4 h-4" />
            {showDetails ? 'Hide' : 'Show'} Details
          </button>
          <ClarityButton variant="secondary" size="small">
            <Settings className="w-4 h-4" />
            Configure
          </ClarityButton>
        </div>
      </div>

      {viewMode === 'flow' && (
        <div className="bg-gradient-to-br from-gray-50 to-purple-50 rounded-xl p-8 overflow-x-auto">
          <div className="min-w-[1200px]">
            {/* Flow Visualization */}
            <div className="relative">
              {/* Render stages in a flow layout */}
              <div className="grid grid-cols-5 gap-8">
                {/* Column 1: Start */}
                <div className="space-y-4">
                  {stages
                    .filter((s) => s.type === 'start')
                    .map((stage) => (
                      <WorkflowStageCard
                        key={stage.id}
                        stage={stage}
                        isSelected={selectedStage === stage.id}
                        onClick={() => setSelectedStage(stage.id)}
                        showDetails={showDetails}
                      />
                    ))}
                </div>

                {/* Column 2: Initial Processing */}
                <div className="space-y-4">
                  {stages
                    .filter((s) => s.id === 'text-extraction' || s.id === 'initial-processing')
                    .map((stage) => (
                      <WorkflowStageCard
                        key={stage.id}
                        stage={stage}
                        isSelected={selectedStage === stage.id}
                        onClick={() => setSelectedStage(stage.id)}
                        showDetails={showDetails}
                      />
                    ))}
                </div>

                {/* Column 3: Quality & Decision */}
                <div className="space-y-4">
                  {stages
                    .filter((s) => s.type === 'quality' || s.type === 'decision')
                    .map((stage) => (
                      <WorkflowStageCard
                        key={stage.id}
                        stage={stage}
                        isSelected={selectedStage === stage.id}
                        onClick={() => setSelectedStage(stage.id)}
                        showDetails={showDetails}
                      />
                    ))}
                </div>

                {/* Column 4: Enhancement/Review */}
                <div className="space-y-4">
                  {stages
                    .filter(
                      (s) =>
                        s.id === 'enhancement' ||
                        s.id === 'manual-review' ||
                        s.id === 'final-processing'
                    )
                    .map((stage) => (
                      <WorkflowStageCard
                        key={stage.id}
                        stage={stage}
                        isSelected={selectedStage === stage.id}
                        onClick={() => setSelectedStage(stage.id)}
                        showDetails={showDetails}
                      />
                    ))}
                </div>

                {/* Column 5: End */}
                <div className="space-y-4">
                  {stages
                    .filter((s) => s.type === 'end')
                    .map((stage) => (
                      <WorkflowStageCard
                        key={stage.id}
                        stage={stage}
                        isSelected={selectedStage === stage.id}
                        onClick={() => setSelectedStage(stage.id)}
                        showDetails={showDetails}
                      />
                    ))}
                </div>
              </div>

              {/* Connection Lines */}
              <svg className="absolute inset-0 pointer-events-none" style={{ zIndex: 0 }}>
                {connections.map((conn, idx) => (
                  <ConnectionLine key={idx} connection={conn} stages={stages} />
                ))}
              </svg>
            </div>

            {/* Flow Legend */}
            <div className="mt-8 flex items-center justify-center gap-8">
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-purple-100 border-2 border-purple-400 rounded" />
                <span className="text-sm text-gray-600">Completed</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-purple-100 border-2 border-purple-400 rounded animate-pulse" />
                <span className="text-sm text-gray-600">Active</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-4 h-4 bg-gray-100 border-2 border-gray-300 rounded" />
                <span className="text-sm text-gray-600">Pending</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-purple-600" />
                <span className="text-sm text-gray-600">Quality Check</span>
              </div>
              <div className="flex items-center gap-2">
                <GitBranch className="w-4 h-4 text-purple-600" />
                <span className="text-sm text-gray-600">Decision Point</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {viewMode === 'timeline' && (
        <div className="bg-white rounded-xl shadow-lg p-6">
          <div className="space-y-4">
            {stages.map((stage, idx) => (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="flex items-center gap-4"
              >
                <div className="w-32 text-right">
                  <p className="text-sm font-medium text-gray-900">{stage.duration}</p>
                  {stage.metrics && (
                    <p className="text-xs text-gray-500">{stage.metrics.avgTime}s avg</p>
                  )}
                </div>
                <div className="relative">
                  <div
                    className={`w-4 h-4 rounded-full ${
                      stage.status === 'completed'
                        ? 'bg-purple-500'
                        : stage.status === 'active'
                          ? 'bg-purple-500 animate-pulse'
                          : 'bg-gray-300'
                    }`}
                  />
                  {idx < stages.length - 1 && (
                    <div className="absolute top-4 left-1.5 w-0.5 h-16 bg-gray-300" />
                  )}
                </div>
                <div className="flex-1">
                  <ClarityCard variant={stage.status === 'active' ? 'highlighted' : 'default'}>
                    <div className="p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getStageIcon(stage)}
                          <div>
                            <h4 className="font-medium text-gray-900">{stage.name}</h4>
                            <p className="text-sm text-gray-600">{stage.description}</p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <ClarityBadge variant="secondary" size="small">
                            {stage.agent}
                          </ClarityBadge>
                          {stage.metrics && (
                            <ClarityBadge variant="success" size="small">
                              {stage.metrics.accuracy}% accurate
                            </ClarityBadge>
                          )}
                        </div>
                      </div>
                    </div>
                  </ClarityCard>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {viewMode === 'metrics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {stages
            .filter((s) => s.metrics)
            .map((stage, idx) => (
              <motion.div
                key={stage.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
              >
                <ClarityCard>
                  <div className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-3">
                        {getStageIcon(stage)}
                        <div>
                          <h4 className="font-semibold text-gray-900">{stage.name}</h4>
                          <p className="text-sm text-gray-600">{stage.agent}</p>
                        </div>
                      </div>
                      <ClarityBadge
                        variant={
                          stage.status === 'completed'
                            ? 'success'
                            : stage.status === 'active'
                              ? 'primary'
                              : 'secondary'
                        }
                      >
                        {stage.status}
                      </ClarityBadge>
                    </div>

                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <p className="text-sm text-gray-600">Processed</p>
                        <p className="text-2xl font-bold text-gray-900">
                          {stage.metrics!.processed}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Accuracy</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {stage.metrics!.accuracy}%
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-600">Avg Time</p>
                        <p className="text-2xl font-bold text-purple-600">
                          {stage.metrics!.avgTime}s
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 pt-4 border-t">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600">Quality Checks:</span>
                        <div className="flex gap-1">
                          {stage.qualityChecks.map((check, checkIdx) => (
                            <ClarityTooltip key={checkIdx} content={check}>
                              <div className="w-2 h-2 bg-purple-500 rounded-full" />
                            </ClarityTooltip>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </ClarityCard>
              </motion.div>
            ))}
        </div>
      )}

      {/* Stage Details Panel */}
      <AnimatePresence>
        {selectedStage && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="mt-8"
          >
            <ClarityCard variant="highlighted">
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Stage Details</h3>
                  <button
                    onClick={() => setSelectedStage(null)}
                    className="text-gray-400 hover:text-gray-600"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {(() => {
                  const stage = stages.find((s) => s.id === selectedStage);
                  if (!stage) return null;

                  return (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Inputs</p>
                          <div className="space-y-1">
                            {stage.inputs.map((input, idx) => (
                              <ClarityBadge key={idx} variant="secondary" size="small">
                                {input}
                              </ClarityBadge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Outputs</p>
                          <div className="space-y-1">
                            {stage.outputs.map((output, idx) => (
                              <ClarityBadge key={idx} variant="primary" size="small">
                                {output}
                              </ClarityBadge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <p className="text-sm text-gray-600 mb-2">Quality Checks</p>
                          <div className="space-y-1">
                            {stage.qualityChecks.map((check, idx) => (
                              <ClarityBadge key={idx} variant="accent" size="small">
                                {check}
                              </ClarityBadge>
                            ))}
                          </div>
                        </div>
                      </div>

                      {stage.type === 'decision' && (
                        <div className="bg-purple-50 rounded-lg p-4">
                          <p className="text-sm font-medium text-purple-900 mb-2">
                            Decision Routing
                          </p>
                          <div className="space-y-2">
                            {connections
                              .filter((c) => c.from === stage.id)
                              .map((conn, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-center justify-between text-sm"
                                >
                                  <span className="text-purple-700">
                                    {conn.condition || 'Default'}
                                  </span>
                                  <div className="flex items-center gap-2">
                                    <ArrowRight className="w-4 h-4 text-purple-500" />
                                    <span className="font-medium">
                                      {stages.find((s) => s.id === conn.to)?.name}
                                    </span>
                                    {conn.probability && (
                                      <ClarityBadge variant="secondary" size="small">
                                        {(conn.probability * 100).toFixed(0)}%
                                      </ClarityBadge>
                                    )}
                                  </div>
                                </div>
                              ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
            </ClarityCard>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Live Status Alert */}
      {isLive && (
        <ClarityAlert variant="info" className="mt-8">
          <Activity className="w-5 h-5 animate-pulse" />
          <div>
            <p className="font-medium">Live Workflow Monitoring</p>
            <p className="text-sm mt-1">
              This workflow is actively processing documents. Metrics update in real-time as items
              move through the pipeline. Quality checks ensure consistent high-quality output.
            </p>
          </div>
        </ClarityAlert>
      )}
    </ClaritySection>
  );
};

// Helper Components
const WorkflowStageCard: React.FC<{
  stage: WorkflowStage;
  isSelected: boolean;
  onClick: () => void;
  showDetails: boolean;
}> = ({ stage, isSelected, onClick, showDetails }) => {
  const getStageColor = (stage: WorkflowStage) => {
    if (stage.status === 'error') return 'border-purple-400 bg-purple-50';
    if (stage.status === 'active') return 'border-purple-400 bg-purple-50';
    if (stage.status === 'completed') return 'border-purple-400 bg-purple-50';

    switch (stage.type) {
      case 'start':
        return 'border-purple-300 bg-purple-50';
      case 'end':
        return 'border-purple-300 bg-purple-50';
      case 'quality':
        return 'border-purple-300 bg-purple-50';
      case 'decision':
        return 'border-purple-300 bg-purple-50';
      default:
        return 'border-gray-300 bg-gray-50';
    }
  };

  return (
    <motion.div
      whileHover={{ scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className={`relative cursor-pointer rounded-lg border-2 p-4 transition-all ${getStageColor(stage)} ${
        isSelected ? 'ring-2 ring-purple-400 ring-offset-2' : ''
      }`}
      style={{ zIndex: 1 }}
    >
      <div className="flex items-start gap-3">
        <stage.icon
          className={`w-6 h-6 flex-shrink-0 ${
            stage.status === 'active'
              ? 'text-purple-600'
              : stage.status === 'completed'
                ? 'text-purple-600'
                : 'text-gray-600'
          }`}
        />
        <div className="flex-1">
          <h4 className="font-medium text-gray-900">{stage.name}</h4>
          {showDetails && (
            <>
              <p className="text-xs text-gray-600 mt-1">{stage.agent}</p>
              <p className="text-xs text-gray-500 mt-1">{stage.duration}</p>
              {stage.metrics && (
                <div className="flex gap-2 mt-2">
                  <span className="text-xs text-purple-600">{stage.metrics.accuracy}%</span>
                  <span className="text-xs text-gray-400">•</span>
                  <span className="text-xs text-purple-600">{stage.metrics.avgTime}s</span>
                </div>
              )}
            </>
          )}
        </div>
        {stage.type === 'quality' && <Shield className="w-4 h-4 text-purple-600" />}
        {stage.type === 'decision' && <GitBranch className="w-4 h-4 text-purple-600" />}
      </div>
      {stage.status === 'active' && (
        <div className="absolute -top-1 -right-1">
          <span className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-purple-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-purple-500"></span>
          </span>
        </div>
      )}
    </motion.div>
  );
};

const ConnectionLine: React.FC<{
  connection: WorkflowConnection;
  stages: WorkflowStage[];
}> = ({ connection, stages }) => {
  // This is a simplified version - in a real implementation, you'd calculate actual positions
  return null; // SVG path rendering would go here
};

export default WorkflowVisualization;

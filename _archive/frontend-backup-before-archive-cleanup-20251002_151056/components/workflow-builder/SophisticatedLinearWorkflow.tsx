import React, { useEffect, useMemo, useState } from 'react';

import {
  Activity,
  AlertCircle,
  Brain,
  CheckCircle,
  CheckCircle2,
  CircleDot,
  Clock,
  Cpu,
  Database,
  FileText,
  GitBranch,
  Package,
  Pause,
  Play,
  RotateCcw,
  Search,
  Send,
  Shield,
  Square,
  TrendingUp,
  Upload,
  Users,
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';

interface ProcessStage {
  id: string;
  label: string;
  description: string;
  icon: any;
  estimatedTime: string;
  timeRange: string;
  category: 'input' | 'processing' | 'human' | 'quality' | 'output';
  dependencies?: string[];
  canRunInParallel?: boolean;
  parallelGroup?: string;
}

interface ExecutionState {
  currentStage: string | null;
  completedStages: Set<string>;
  stageProgress: Record<string, number>;
  stageStartTimes: Record<string, Date>;
  overallProgress: number;
  isRunning: boolean;
  isPaused: boolean;
  totalEstimatedTime: number;
  elapsedTime: number;
  remainingTime: number;
}

const processStages: ProcessStage[] = [
  {
    id: 'data-ingestion',
    label: 'Data Ingestion',
    description: 'PDF, DICOM, HL7 documents',
    icon: Upload,
    estimatedTime: '2-5 min',
    timeRange: '120-300',
    category: 'input',
  },
  {
    id: 'parse-extract',
    label: 'Parse & Extract',
    description: 'Document structure analysis',
    icon: FileText,
    estimatedTime: '1-3 min',
    timeRange: '60-180',
    category: 'processing',
    dependencies: ['data-ingestion'],
  },
  {
    id: 'feature-detection',
    label: 'Feature Detection',
    description: 'Identify key data patterns',
    icon: Search,
    estimatedTime: '30s',
    timeRange: '20-40',
    category: 'processing',
    dependencies: ['parse-extract'],
    canRunInParallel: true,
    parallelGroup: 'analysis',
  },
  {
    id: 'ai-preprocessing',
    label: 'AI Pre-Processing',
    description: 'Machine learning preparation',
    icon: Brain,
    estimatedTime: '1-2 min',
    timeRange: '60-120',
    category: 'processing',
    dependencies: ['parse-extract'],
    canRunInParallel: true,
    parallelGroup: 'analysis',
  },
  {
    id: 'human-annotation',
    label: 'Human Annotation',
    description: 'Expert review and labeling',
    icon: Users,
    estimatedTime: '10-30 min',
    timeRange: '600-1800',
    category: 'human',
    dependencies: ['feature-detection', 'ai-preprocessing'],
  },
  {
    id: 'human-verification',
    label: 'Human Verification',
    description: 'Quality control validation',
    icon: CheckCircle,
    estimatedTime: '5-15 min',
    timeRange: '300-900',
    category: 'human',
    dependencies: ['human-annotation'],
  },
  {
    id: 'quality-checkpoints',
    label: 'Quality Checkpoints',
    description: 'Automated compliance validation',
    icon: Shield,
    estimatedTime: '30s',
    timeRange: '20-40',
    category: 'quality',
    dependencies: ['human-verification'],
  },
  {
    id: 'ai-postprocessing',
    label: 'AI Post-Processing',
    description: 'Final ML optimization',
    icon: Cpu,
    estimatedTime: '1-2 min',
    timeRange: '60-120',
    category: 'processing',
    dependencies: ['quality-checkpoints'],
  },
  {
    id: 'aggregation',
    label: 'Aggregation',
    description: 'Data consolidation',
    icon: Database,
    estimatedTime: '1 min',
    timeRange: '45-75',
    category: 'processing',
    dependencies: ['ai-postprocessing'],
  },
  {
    id: 'output-generation',
    label: 'Output Generation',
    description: 'Report and data formatting',
    icon: Package,
    estimatedTime: '2 min',
    timeRange: '90-150',
    category: 'output',
    dependencies: ['aggregation'],
  },
  {
    id: 'client-delivery',
    label: 'Client Delivery',
    description: 'Final result transmission',
    icon: Send,
    estimatedTime: '1 min',
    timeRange: '30-60',
    category: 'output',
    dependencies: ['output-generation'],
  },
];

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'input':
      return 'var(--info)';
    case 'processing':
      return 'var(--primary)';
    case 'human':
      return 'var(--warning)';
    case 'quality':
      return 'var(--confidence-high)';
    case 'output':
      return 'var(--success)';
    default:
      return 'var(--muted-foreground)';
  }
};

const getCategoryBg = (category: string) => {
  switch (category) {
    case 'input':
      return 'var(--info-subtle)';
    case 'processing':
      return 'var(--primary-subtle)';
    case 'human':
      return 'var(--warning-subtle)';
    case 'quality':
      return 'var(--confidence-high-subtle)';
    case 'output':
      return 'var(--success-subtle)';
    default:
      return 'var(--background-subtle)';
  }
};

export function SophisticatedLinearWorkflow() {
  const [executionState, setExecutionState] = useState<ExecutionState>({
    currentStage: null,
    completedStages: new Set(),
    stageProgress: {},
    stageStartTimes: {},
    overallProgress: 0,
    isRunning: false,
    isPaused: false,
    totalEstimatedTime: 0,
    elapsedTime: 0,
    remainingTime: 0,
  });

  // Calculate total estimated time
  const totalEstimatedSeconds = useMemo(() => {
    return processStages.reduce((total, stage) => {
      const [min, max] = stage.timeRange.split('-').map(Number);
      return total + (min + max) / 2; // Use average time
    }, 0);
  }, []);

  // Enhanced execution logic with parallel processing support
  useEffect(() => {
    if (!executionState.isRunning || executionState.isPaused) return;

    const interval = setInterval(() => {
      setExecutionState((prev) => {
        const runningStages = Object.keys(prev.stageProgress).filter(
          (stageId) => prev.stageProgress[stageId] > 0 && prev.stageProgress[stageId] < 100
        );

        // Handle parallel execution - find all stages that can run simultaneously
        const availableStages = processStages.filter((stage) => {
          if (prev.completedStages.has(stage.id)) return false;
          if (runningStages.includes(stage.id)) return true;

          // Check if all dependencies are met
          const dependenciesMet =
            !stage.dependencies || stage.dependencies.every((dep) => prev.completedStages.has(dep));

          return dependenciesMet;
        });

        // Start new stages that can run in parallel
        const newStageStartTimes = { ...prev.stageStartTimes };
        const newStageProgress = { ...prev.stageProgress };

        availableStages.forEach((stage) => {
          if (!newStageStartTimes[stage.id] && newStageProgress[stage.id] === undefined) {
            newStageStartTimes[stage.id] = new Date();
            newStageProgress[stage.id] = 0;
          }
        });

        // Progress all running stages
        const updatedStageProgress = { ...newStageProgress };
        const newCompletedStages = new Set(prev.completedStages);
        let totalProgressSum = 0;

        processStages.forEach((stage) => {
          if (prev.completedStages.has(stage.id)) {
            totalProgressSum += 100;
            return;
          }

          const startTime = newStageStartTimes[stage.id];
          if (startTime && updatedStageProgress[stage.id] !== undefined) {
            const [minTime, maxTime] = stage.timeRange.split('-').map(Number);
            const expectedDuration = (minTime + maxTime) / 2;
            const elapsed = (Date.now() - startTime.getTime()) / 1000;
            const stageProgress = Math.min((elapsed / expectedDuration) * 100, 100);

            updatedStageProgress[stage.id] = stageProgress;
            totalProgressSum += stageProgress;

            if (stageProgress >= 100) {
              newCompletedStages.add(stage.id);
            }
          }
        });

        const overallProgress = totalProgressSum / processStages.length;

        // Check if all stages are complete
        if (newCompletedStages.size === processStages.length) {
          return {
            ...prev,
            isRunning: false,
            overallProgress: 100,
            completedStages: newCompletedStages,
            stageProgress: updatedStageProgress,
            remainingTime: 0,
          };
        }

        return {
          ...prev,
          stageProgress: updatedStageProgress,
          completedStages: newCompletedStages,
          stageStartTimes: newStageStartTimes,
          overallProgress,
          elapsedTime: prev.elapsedTime + 1,
          remainingTime: Math.max(0, totalEstimatedSeconds - prev.elapsedTime - 1),
        };
      });
    }, 1000); // Update every second for smooth animation

    return () => clearInterval(interval);
  }, [executionState.isRunning, executionState.isPaused, totalEstimatedSeconds]);

  const handleStart = () => {
    const firstStage = processStages[0];
    setExecutionState((prev) => ({
      ...prev,
      isRunning: true,
      isPaused: false,
      currentStage: firstStage.id,
      completedStages: new Set(),
      stageProgress: {},
      stageStartTimes: {
        [firstStage.id]: new Date(),
      },
      overallProgress: 0,
      elapsedTime: 0,
      remainingTime: totalEstimatedSeconds,
    }));
  };

  const handlePause = () => {
    setExecutionState((prev) => ({
      ...prev,
      isPaused: !prev.isPaused,
    }));
  };

  const handleStop = () => {
    setExecutionState((prev) => ({
      ...prev,
      isRunning: false,
      isPaused: false,
      currentStage: null,
    }));
  };

  const handleReset = () => {
    setExecutionState({
      currentStage: null,
      completedStages: new Set(),
      stageProgress: {},
      stageStartTimes: {},
      overallProgress: 0,
      isRunning: false,
      isPaused: false,
      totalEstimatedTime: 0,
      elapsedTime: 0,
      remainingTime: 0,
    });
  };

  const getStageStatus = (stage: ProcessStage) => {
    if (executionState.completedStages.has(stage.id)) return 'completed';

    // Check if stage is currently running (has progress > 0 and < 100)
    const progress = executionState.stageProgress[stage.id] || 0;
    if (progress > 0 && progress < 100) return 'running';

    if (executionState.isRunning) {
      // Check if dependencies are met
      const dependenciesMet =
        !stage.dependencies ||
        stage.dependencies.every((dep) => executionState.completedStages.has(dep));
      return dependenciesMet ? 'ready' : 'waiting';
    }
    return 'pending';
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <Card className="glass-morphism-enhanced">
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-heading-subsection text-primary">
                Intelligence Infrastructure Pipeline
              </CardTitle>
              <p className="text-body-small text-muted-foreground mt-1">
                Enterprise-grade AI development workflow with sequential and parallel processing
              </p>
            </div>
            <Badge
              className="status-automated"
              style={{
                background: executionState.isRunning
                  ? 'var(--confidence-high-subtle)'
                  : 'var(--muted)',
                color: executionState.isRunning
                  ? 'var(--confidence-high)'
                  : 'var(--muted-foreground)',
              }}
            >
              {executionState.isRunning
                ? 'RUNNING'
                : executionState.overallProgress === 100
                  ? 'COMPLETED'
                  : 'IDLE'}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Overall Progress */}
          <div>
            <div className="flex justify-between text-body-small mb-2">
              <span>Pipeline Progress</span>
              <span>{Math.round(executionState.overallProgress)}%</span>
            </div>
            <Progress value={executionState.overallProgress} className="h-3" />
            <div className="flex justify-between text-2xs text-muted-foreground mt-1">
              <span>
                {executionState.completedStages.size} / {processStages.length} stages completed
              </span>
              <span>
                {executionState.isRunning
                  ? `${formatTime(executionState.remainingTime)} remaining`
                  : `${formatTime(totalEstimatedSeconds)} estimated`}
              </span>
            </div>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center gap-3">
            {!executionState.isRunning ? (
              <Button onClick={handleStart} className="button-primary-sophisticated">
                <Play className="w-4 h-4 mr-2" />
                Start Pipeline
              </Button>
            ) : (
              <Button onClick={handlePause} variant="outline">
                {executionState.isPaused ? (
                  <>
                    <Play className="w-4 h-4 mr-2" />
                    Resume
                  </>
                ) : (
                  <>
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </>
                )}
              </Button>
            )}

            <Button onClick={handleStop} variant="outline">
              <Square className="w-4 h-4 mr-2" />
              Stop
            </Button>

            <Button onClick={handleReset} variant="outline">
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>

            {executionState.isRunning && (
              <div className="flex items-center gap-2 ml-auto">
                <div className="realtime-activity-dot"></div>
                <span className="text-body-small text-confidence-high">
                  {(() => {
                    const runningStages = processStages.filter((s) => {
                      const progress = executionState.stageProgress[s.id] || 0;
                      return progress > 0 && progress < 100;
                    });

                    if (runningStages.length === 0) return 'Initializing...';
                    if (runningStages.length === 1) return `Processing: ${runningStages[0].label}`;
                    return `Processing: ${runningStages.length} parallel stages`;
                  })()}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Linear Process Flow */}
      <Card className="glass-morphism-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-heading-subsection">Linear Process Flow</CardTitle>
          <p className="text-caption">
            Sequential and parallel processing stages with real-time progress tracking
          </p>
        </CardHeader>

        <CardContent>
          <div className="relative">
            {/* Enhanced Process Timeline with Parallel Support */}
            <div className="mb-8 px-4">
              {/* Main pipeline flow */}
              <div className="flex items-center justify-between mb-6">
                {processStages.map((stage, index) => {
                  const IconComponent = stage.icon;
                  const status = getStageStatus(stage);
                  const progress = executionState.stageProgress[stage.id] || 0;
                  const categoryColor = getCategoryColor(stage.category);
                  const categoryBg = getCategoryBg(stage.category);

                  let statusColor = 'var(--muted-foreground)';
                  let statusBg = 'var(--background-subtle)';
                  let pulseClass = '';

                  switch (status) {
                    case 'completed':
                      statusColor = 'var(--confidence-high)';
                      statusBg = 'var(--confidence-high-subtle)';
                      break;
                    case 'running':
                      statusColor = categoryColor;
                      statusBg = categoryBg;
                      pulseClass = 'animate-pulse';
                      break;
                    case 'ready':
                      statusColor = 'var(--warning)';
                      statusBg = 'var(--warning-subtle)';
                      break;
                    case 'waiting':
                      statusColor = 'var(--muted-foreground)';
                      statusBg = 'var(--muted)';
                      break;
                  }

                  // Check for parallel processing
                  const isParallel = stage.canRunInParallel;
                  const parallelPartner = isParallel
                    ? processStages.find(
                        (s) => s.parallelGroup === stage.parallelGroup && s.id !== stage.id
                      )
                    : null;

                  return (
                    <div
                      key={stage.id}
                      className={`flex flex-col items-center relative ${isParallel ? 'parallel-group' : ''}`}
                    >
                      {/* Connection Line */}
                      {index < processStages.length - 1 && !isParallel && (
                        <div
                          className="absolute top-6 left-12 w-16 h-0.5 transition-all duration-500"
                          style={{
                            background:
                              status === 'completed'
                                ? 'var(--confidence-high)'
                                : 'var(--border-subtle)',
                            transform: 'translateX(50%)',
                          }}
                        />
                      )}

                      {/* Parallel Processing Indicator */}
                      {isParallel && (
                        <div className="absolute -top-3 -left-2 w-1 h-20 bg-info rounded-full opacity-60"></div>
                      )}

                      {/* Stage Icon */}
                      <div
                        className={`relative w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all duration-300 ${pulseClass}`}
                        style={{
                          background: statusBg,
                          borderColor: statusColor,
                          color: statusColor,
                          transform: isParallel ? 'scale(0.95)' : 'scale(1)',
                        }}
                      >
                        <IconComponent className="w-5 h-5" />

                        {/* Progress Ring for Running Stage */}
                        {status === 'running' && (
                          <div className="absolute inset-0">
                            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 24 24">
                              <circle
                                cx="12"
                                cy="12"
                                r="10"
                                fill="none"
                                stroke="var(--border-subtle)"
                                strokeWidth="2"
                              />
                              <circle
                                cx="12"
                                cy="12"
                                r="10"
                                fill="none"
                                stroke={statusColor}
                                strokeWidth="2"
                                strokeDasharray={`${2 * Math.PI * 10}`}
                                strokeDashoffset={`${2 * Math.PI * 10 * (1 - progress / 100)}`}
                                style={{ transition: 'stroke-dashoffset 0.5s ease' }}
                              />
                            </svg>
                          </div>
                        )}

                        {/* Completion Check */}
                        {status === 'completed' && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6 text-confidence-high" />
                          </div>
                        )}

                        {/* Parallel Processing Badge */}
                        {isParallel && status === 'running' && (
                          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-info rounded-full flex items-center justify-center">
                            <GitBranch className="w-2 h-2 text-white" />
                          </div>
                        )}
                      </div>

                      {/* Stage Info */}
                      <div className="mt-2 text-center max-w-24">
                        <div className="text-2xs font-weight-medium truncate" title={stage.label}>
                          {stage.label}
                        </div>
                        <div className="text-2xs text-muted-foreground mt-1">
                          {stage.estimatedTime}
                        </div>

                        {/* Progress Percentage */}
                        {status === 'running' && progress > 0 && (
                          <div className="text-2xs mt-1" style={{ color: statusColor }}>
                            {Math.round(progress)}%
                          </div>
                        )}

                        {/* Parallel Indicator */}
                        {isParallel && <div className="text-2xs mt-1 text-info">Parallel</div>}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Parallel Processing Legend */}
              <div className="flex items-center justify-center gap-6 text-2xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-confidence-high"></div>
                  <span>Completed</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-primary animate-pulse"></div>
                  <span>Running</span>
                </div>
                <div className="flex items-center gap-2">
                  <GitBranch className="w-3 h-3 text-info" />
                  <span>Parallel Processing</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-warning"></div>
                  <span>Ready</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-muted"></div>
                  <span>Waiting</span>
                </div>
              </div>
            </div>

            {/* Detailed Stage Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {processStages.map((stage) => {
                const IconComponent = stage.icon;
                const status = getStageStatus(stage);
                const progress = executionState.stageProgress[stage.id] || 0;
                const categoryColor = getCategoryColor(stage.category);
                const categoryBg = getCategoryBg(stage.category);

                return (
                  <Card
                    key={stage.id}
                    className={`glass-morphism-subtle transition-all duration-300 ${
                      status === 'running' ? 'ring-2' : ''
                    }`}
                    style={{
                      ringColor: status === 'running' ? categoryColor : 'transparent',
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div
                          className="icon-container icon-container-sm flex-shrink-0"
                          style={{
                            background: categoryBg,
                            color: categoryColor,
                            border: `1px solid ${categoryColor}`,
                          }}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-label truncate">{stage.label}</h4>
                            <Badge
                              className="text-2xs"
                              style={{
                                background: categoryBg,
                                color: categoryColor,
                                border: `1px solid ${categoryColor}`,
                              }}
                            >
                              {stage.category}
                            </Badge>
                          </div>

                          <p className="text-2xs text-muted-foreground mb-2">{stage.description}</p>

                          <div className="flex items-center justify-between text-2xs">
                            <span className="text-muted-foreground">
                              <Clock className="w-3 h-3 inline mr-1" />
                              {stage.estimatedTime}
                            </span>

                            {status === 'running' && (
                              <span style={{ color: categoryColor }}>
                                {Math.round(progress)}% complete
                              </span>
                            )}

                            {status === 'completed' && (
                              <span className="text-confidence-high">
                                <CheckCircle2 className="w-3 h-3 inline mr-1" />
                                Done
                              </span>
                            )}
                          </div>

                          {/* Progress Bar for Running Stage */}
                          {status === 'running' && (
                            <div className="mt-2">
                              <Progress
                                value={progress}
                                className="h-1"
                                style={
                                  {
                                    '--progress-foreground': categoryColor,
                                  } as React.CSSProperties
                                }
                              />
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Real-time Analytics */}
      {executionState.isRunning && (
        <Card className="glass-morphism-card">
          <CardHeader className="pb-4">
            <CardTitle className="text-heading-subsection flex items-center gap-2">
              <Activity className="w-5 h-5 text-primary" />
              Live Pipeline Analytics
            </CardTitle>
          </CardHeader>

          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <div className="glass-morphism-subtle p-4 rounded-lg text-center">
                <div className="text-metric-small text-primary">
                  {Math.round(executionState.overallProgress)}%
                </div>
                <div className="text-2xs text-muted-foreground">Complete</div>
              </div>

              <div className="glass-morphism-subtle p-4 rounded-lg text-center">
                <div className="text-metric-small text-confidence-high">
                  {formatTime(executionState.elapsedTime)}
                </div>
                <div className="text-2xs text-muted-foreground">Elapsed</div>
              </div>

              <div className="glass-morphism-subtle p-4 rounded-lg text-center">
                <div className="text-metric-small text-warning">
                  {formatTime(executionState.remainingTime)}
                </div>
                <div className="text-2xs text-muted-foreground">Remaining</div>
              </div>

              <div className="glass-morphism-subtle p-4 rounded-lg text-center">
                <div className="text-metric-small text-info">
                  {executionState.completedStages.size}/{processStages.length}
                </div>
                <div className="text-2xs text-muted-foreground">Stages</div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

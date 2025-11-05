import React, { useEffect, useMemo, useState } from 'react';

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  Brain,
  Bug,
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
  RefreshCw,
  RotateCcw,
  Search,
  Send,
  Shield,
  Square,
  TrendingUp,
  Upload,
  Users,
  Wrench,
  XCircle,
  Zap,
} from 'lucide-react';
import { toast } from 'sonner';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { Separator } from '../ui/separator';

interface ErrorProcessStage {
  id: string;
  label: string;
  description: string;
  icon: any;
  estimatedTime: string;
  timeRange: string;
  category: 'detection' | 'analysis' | 'diagnosis' | 'repair' | 'validation';
  dependencies?: string[];
  canRunInParallel?: boolean;
  parallelGroup?: string;
  hasError?: boolean;
  errorSeverity?: 'low' | 'medium' | 'high' | 'critical';
  errorType?: string;
  errorMessage?: string;
  autoFixAvailable?: boolean;
}

interface ErrorExecutionState {
  currentStages: string[];
  completedStages: Set<string>;
  errorStages: Set<string>;
  stageProgress: Record<string, number>;
  stageStartTimes: Record<string, Date>;
  overallProgress: number;
  isRunning: boolean;
  isPaused: boolean;
  totalEstimatedTime: number;
  elapsedTime: number;
  remainingTime: number;
  errorsFound: number;
  errorsFixed: number;
}

const errorProcessStages: ErrorProcessStage[] = [
  {
    id: 'error-detection',
    label: 'Error Detection',
    description: 'Scan workflow for issues',
    icon: Bug,
    estimatedTime: '10-30s',
    timeRange: '10-30',
    category: 'detection',
  },
  {
    id: 'node-analysis',
    label: 'Node Analysis',
    description: 'Analyze individual blocks',
    icon: Search,
    estimatedTime: '15-45s',
    timeRange: '15-45',
    category: 'analysis',
    dependencies: ['error-detection'],
    canRunInParallel: true,
    parallelGroup: 'deep-analysis',
  },
  {
    id: 'connection-analysis',
    label: 'Connection Analysis',
    description: 'Check data flow integrity',
    icon: GitBranch,
    estimatedTime: '10-20s',
    timeRange: '10-20',
    category: 'analysis',
    dependencies: ['error-detection'],
    canRunInParallel: true,
    parallelGroup: 'deep-analysis',
  },
  {
    id: 'pattern-recognition',
    label: 'Pattern Recognition',
    description: 'Identify error patterns',
    icon: Brain,
    estimatedTime: '20-60s',
    timeRange: '20-60',
    category: 'diagnosis',
    dependencies: ['node-analysis', 'connection-analysis'],
    hasError: true,
    errorSeverity: 'medium',
    errorType: 'Pattern Anomaly',
    errorMessage: 'Detected recurring validation failures in PDF parsing',
  },
  {
    id: 'root-cause-analysis',
    label: 'Root Cause Analysis',
    description: 'Find underlying issues',
    icon: AlertTriangle,
    estimatedTime: '30-120s',
    timeRange: '30-120',
    category: 'diagnosis',
    dependencies: ['pattern-recognition'],
    hasError: true,
    errorSeverity: 'high',
    errorType: 'Critical Path Error',
    errorMessage: 'PDF structure validation is blocking downstream processing',
  },
  {
    id: 'auto-repair',
    label: 'Auto Repair',
    description: 'Apply automated fixes',
    icon: Wrench,
    estimatedTime: '5-15s',
    timeRange: '5-15',
    category: 'repair',
    dependencies: ['root-cause-analysis'],
    canRunInParallel: true,
    parallelGroup: 'repair-validation',
    autoFixAvailable: true,
  },
  {
    id: 'manual-review',
    label: 'Manual Review',
    description: 'Human expert validation',
    icon: Users,
    estimatedTime: '2-10 min',
    timeRange: '120-600',
    category: 'repair',
    dependencies: ['root-cause-analysis'],
    canRunInParallel: true,
    parallelGroup: 'repair-validation',
  },
  {
    id: 'fix-validation',
    label: 'Fix Validation',
    description: 'Test applied solutions',
    icon: CheckCircle,
    estimatedTime: '15-30s',
    timeRange: '15-30',
    category: 'validation',
    dependencies: ['auto-repair', 'manual-review'],
  },
  {
    id: 'performance-check',
    label: 'Performance Check',
    description: 'Verify system health',
    icon: TrendingUp,
    estimatedTime: '10-20s',
    timeRange: '10-20',
    category: 'validation',
    dependencies: ['fix-validation'],
  },
  {
    id: 'deployment',
    label: 'Deploy Fixes',
    description: 'Apply fixes to workflow',
    icon: Send,
    estimatedTime: '5-10s',
    timeRange: '5-10',
    category: 'validation',
    dependencies: ['performance-check'],
  },
];

const getCategoryColor = (category: string) => {
  switch (category) {
    case 'detection':
      return 'var(--warning)';
    case 'analysis':
      return 'var(--info)';
    case 'diagnosis':
      return 'var(--destructive)';
    case 'repair':
      return 'var(--primary)';
    case 'validation':
      return 'var(--confidence-high)';
    default:
      return 'var(--muted-foreground)';
  }
};

const getCategoryBg = (category: string) => {
  switch (category) {
    case 'detection':
      return 'var(--warning-subtle)';
    case 'analysis':
      return 'var(--info-subtle)';
    case 'diagnosis':
      return 'var(--destructive-subtle)';
    case 'repair':
      return 'var(--primary-subtle)';
    case 'validation':
      return 'var(--confidence-high-subtle)';
    default:
      return 'var(--background-subtle)';
  }
};

export function SophisticatedErrorWorkflow() {
  const [executionState, setExecutionState] = useState<ErrorExecutionState>({
    currentStages: [],
    completedStages: new Set(),
    errorStages: new Set(['pattern-recognition', 'root-cause-analysis']),
    stageProgress: {},
    stageStartTimes: {},
    overallProgress: 0,
    isRunning: false,
    isPaused: false,
    totalEstimatedTime: 0,
    elapsedTime: 0,
    remainingTime: 0,
    errorsFound: 2,
    errorsFixed: 0,
  });

  // Calculate total estimated time
  const totalEstimatedSeconds = useMemo(() => {
    return errorProcessStages.reduce((total, stage) => {
      const [min, max] = stage.timeRange.split('-').map(Number);
      return total + (min + max) / 2;
    }, 0);
  }, []);

  // Enhanced execution logic with parallel processing and error handling
  useEffect(() => {
    if (!executionState.isRunning || executionState.isPaused) return;

    const interval = setInterval(() => {
      setExecutionState((prev) => {
        const runningStages = Object.keys(prev.stageProgress).filter(
          (stageId) => prev.stageProgress[stageId] > 0 && prev.stageProgress[stageId] < 100
        );

        // Find all stages that can run simultaneously
        const availableStages = errorProcessStages.filter((stage) => {
          if (prev.completedStages.has(stage.id)) return false;
          if (runningStages.includes(stage.id)) return true;

          const dependenciesMet =
            !stage.dependencies || stage.dependencies.every((dep) => prev.completedStages.has(dep));

          return dependenciesMet;
        });

        // Start new stages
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
        let errorsFixed = prev.errorsFixed;

        errorProcessStages.forEach((stage) => {
          if (prev.completedStages.has(stage.id)) {
            totalProgressSum += 100;
            return;
          }

          const startTime = newStageStartTimes[stage.id];
          if (startTime && updatedStageProgress[stage.id] !== undefined) {
            const [minTime, maxTime] = stage.timeRange.split('-').map(Number);
            const expectedDuration = (minTime + maxTime) / 2;
            const elapsed = (Date.now() - startTime.getTime()) / 1000;

            // Simulate errors slowing down certain stages
            const slowdownFactor = stage.hasError ? 1.5 : 1;
            const stageProgress = Math.min(
              (elapsed / (expectedDuration * slowdownFactor)) * 100,
              100
            );

            updatedStageProgress[stage.id] = stageProgress;
            totalProgressSum += stageProgress;

            if (stageProgress >= 100) {
              newCompletedStages.add(stage.id);

              // Track error fixes
              if (stage.hasError && stage.autoFixAvailable) {
                errorsFixed++;
              }
            }
          }
        });

        const overallProgress = totalProgressSum / errorProcessStages.length;

        // Check if all stages are complete
        if (newCompletedStages.size === errorProcessStages.length) {
          toast.success('Error workflow completed!', {
            description: `Found ${prev.errorsFound} errors, fixed ${errorsFixed}`,
          });

          return {
            ...prev,
            isRunning: false,
            overallProgress: 100,
            completedStages: newCompletedStages,
            stageProgress: updatedStageProgress,
            remainingTime: 0,
            errorsFixed,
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
          errorsFixed,
        };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [executionState.isRunning, executionState.isPaused, totalEstimatedSeconds]);

  const getStageStatus = (stage: ErrorProcessStage) => {
    if (executionState.completedStages.has(stage.id)) return 'completed';

    const progress = executionState.stageProgress[stage.id] || 0;
    if (progress > 0 && progress < 100) return 'running';

    if (executionState.isRunning) {
      const dependenciesMet =
        !stage.dependencies ||
        stage.dependencies.every((dep) => executionState.completedStages.has(dep));
      return dependenciesMet ? 'ready' : 'waiting';
    }
    return 'pending';
  };

  const handleStart = () => {
    setExecutionState((prev) => ({
      ...prev,
      isRunning: true,
      isPaused: false,
      completedStages: new Set(),
      stageProgress: {},
      stageStartTimes: {},
      overallProgress: 0,
      elapsedTime: 0,
      remainingTime: totalEstimatedSeconds,
      errorsFixed: 0,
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
    }));
  };

  const handleReset = () => {
    setExecutionState({
      currentStages: [],
      completedStages: new Set(),
      errorStages: new Set(['pattern-recognition', 'root-cause-analysis']),
      stageProgress: {},
      stageStartTimes: {},
      overallProgress: 0,
      isRunning: false,
      isPaused: false,
      totalEstimatedTime: 0,
      elapsedTime: 0,
      remainingTime: 0,
      errorsFound: 2,
      errorsFixed: 0,
    });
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
              <CardTitle className="text-heading-subsection text-destructive flex items-center gap-2">
                <Bug className="w-5 h-5" />
                Sophisticated Error Detection & Repair Pipeline
              </CardTitle>
              <p className="text-body-small text-muted-foreground mt-1">
                Advanced workflow debugging with parallel analysis and automated repair
              </p>
            </div>
            <Badge
              className="status-automated"
              style={{
                background: executionState.isRunning ? 'var(--destructive-subtle)' : 'var(--muted)',
                color: executionState.isRunning ? 'var(--destructive)' : 'var(--muted-foreground)',
              }}
            >
              {executionState.isRunning
                ? 'DEBUGGING'
                : executionState.overallProgress === 100
                  ? 'REPAIRED'
                  : 'IDLE'}
            </Badge>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Error Statistics */}
          <div className="grid grid-cols-4 gap-4">
            <div className="glass-morphism-subtle p-3 rounded-lg text-center">
              <div className="text-metric-small text-destructive">{executionState.errorsFound}</div>
              <div className="text-2xs text-muted-foreground">Errors Found</div>
            </div>
            <div className="glass-morphism-subtle p-3 rounded-lg text-center">
              <div className="text-metric-small text-confidence-high">
                {executionState.errorsFixed}
              </div>
              <div className="text-2xs text-muted-foreground">Auto-Fixed</div>
            </div>
            <div className="glass-morphism-subtle p-3 rounded-lg text-center">
              <div className="text-metric-small text-warning">
                {Math.round(executionState.overallProgress)}%
              </div>
              <div className="text-2xs text-muted-foreground">Complete</div>
            </div>
            <div className="glass-morphism-subtle p-3 rounded-lg text-center">
              <div className="text-metric-small text-info">
                {formatTime(executionState.remainingTime)}
              </div>
              <div className="text-2xs text-muted-foreground">Remaining</div>
            </div>
          </div>

          {/* Progress */}
          <div>
            <div className="flex justify-between text-body-small mb-2">
              <span>Debug Pipeline Progress</span>
              <span>{Math.round(executionState.overallProgress)}%</span>
            </div>
            <Progress value={executionState.overallProgress} className="h-3" />
          </div>

          {/* Control Buttons */}
          <div className="flex items-center gap-3">
            {!executionState.isRunning ? (
              <Button onClick={handleStart} className="button-primary-sophisticated">
                <Bug className="w-4 h-4 mr-2" />
                Start Debug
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
                <span className="text-body-small text-destructive">
                  {(() => {
                    const runningStages = errorProcessStages.filter((s) => {
                      const progress = executionState.stageProgress[s.id] || 0;
                      return progress > 0 && progress < 100;
                    });

                    if (runningStages.length === 0) return 'Initializing debug...';
                    if (runningStages.length === 1) return `Debugging: ${runningStages[0].label}`;
                    return `Debugging: ${runningStages.length} parallel processes`;
                  })()}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Error Debug Pipeline Flow */}
      <Card className="glass-morphism-card">
        <CardHeader className="pb-4">
          <CardTitle className="text-heading-subsection">Error Debug Pipeline Flow</CardTitle>
          <p className="text-caption">
            Parallel error detection, analysis, and automated repair processes
          </p>
        </CardHeader>

        <CardContent>
          <div className="relative">
            {/* Enhanced Process Timeline with Error Indicators and Parallel Support */}
            <div className="mb-8 px-4">
              <div className="flex items-center justify-between mb-6">
                {errorProcessStages.map((stage, index) => {
                  const IconComponent = stage.icon;
                  const status = getStageStatus(stage);
                  const progress = executionState.stageProgress[stage.id] || 0;
                  const categoryColor = getCategoryColor(stage.category);
                  const categoryBg = getCategoryBg(stage.category);

                  let statusColor = 'var(--muted-foreground)';
                  let statusBg = 'var(--background-subtle)';
                  let pulseClass = '';

                  // Handle error states
                  if (stage.hasError) {
                    statusColor =
                      stage.errorSeverity === 'high' ? 'var(--destructive)' : 'var(--warning)';
                    statusBg =
                      stage.errorSeverity === 'high'
                        ? 'var(--destructive-subtle)'
                        : 'var(--warning-subtle)';
                  } else {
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
                  }

                  const isParallel = stage.canRunInParallel;

                  return (
                    <div
                      key={stage.id}
                      className={`flex flex-col items-center relative ${isParallel ? 'parallel-group' : ''}`}
                    >
                      {/* Connection Line */}
                      {index < errorProcessStages.length - 1 && !isParallel && (
                        <div
                          className="absolute top-6 left-12 w-16 h-0.5 transition-all duration-500"
                          style={{
                            background:
                              status === 'completed'
                                ? 'var(--confidence-high)'
                                : stage.hasError
                                  ? 'var(--destructive)'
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

                        {/* Progress Ring */}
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
                        {status === 'completed' && !stage.hasError && (
                          <div className="absolute inset-0 flex items-center justify-center">
                            <CheckCircle2 className="w-6 h-6 text-confidence-high" />
                          </div>
                        )}

                        {/* Error Indicator */}
                        {stage.hasError && (
                          <div className="absolute -top-1 -right-1">
                            <XCircle className="w-4 h-4 text-destructive bg-white rounded-full" />
                          </div>
                        )}

                        {/* Auto-fix Available */}
                        {stage.autoFixAvailable && status === 'completed' && (
                          <div className="absolute -bottom-1 -right-1">
                            <Zap className="w-4 h-4 text-warning bg-white rounded-full p-0.5" />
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

                        {/* Error Type */}
                        {stage.hasError && (
                          <div className="text-2xs mt-1 text-destructive">{stage.errorType}</div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Debug Process Legend */}
              <div className="flex items-center justify-center gap-6 text-2xs text-muted-foreground">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-confidence-high"></div>
                  <span>Fixed</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-destructive animate-pulse"></div>
                  <span>Error Found</span>
                </div>
                <div className="flex items-center gap-2">
                  <GitBranch className="w-3 h-3 text-info" />
                  <span>Parallel Debug</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-3 h-3 text-warning" />
                  <span>Auto-Fix</span>
                </div>
                <div className="flex items-center gap-2">
                  <XCircle className="w-3 h-3 text-destructive" />
                  <span>Critical Error</span>
                </div>
              </div>
            </div>

            {/* Detailed Error Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {errorProcessStages.map((stage) => {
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
                    } ${stage.hasError ? 'border-destructive' : ''}`}
                    style={{
                      ringColor: status === 'running' ? categoryColor : 'transparent',
                    }}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-start gap-3">
                        <div
                          className="icon-container icon-container-sm flex-shrink-0"
                          style={{
                            background: stage.hasError ? 'var(--destructive-subtle)' : categoryBg,
                            color: stage.hasError ? 'var(--destructive)' : categoryColor,
                            border: `1px solid ${stage.hasError ? 'var(--destructive)' : categoryColor}`,
                          }}
                        >
                          <IconComponent className="w-4 h-4" />
                        </div>

                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between mb-1">
                            <h4 className="text-label truncate">{stage.label}</h4>
                            <div className="flex items-center gap-1">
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
                              {stage.hasError && (
                                <Badge className="text-2xs bg-destructive-subtle text-destructive border-destructive">
                                  ERROR
                                </Badge>
                              )}
                            </div>
                          </div>

                          <p className="text-2xs text-muted-foreground mb-2">{stage.description}</p>

                          {/* Error Message */}
                          {stage.hasError && stage.errorMessage && (
                            <div className="text-2xs text-destructive mb-2 p-2 bg-destructive-subtle rounded">
                              {stage.errorMessage}
                            </div>
                          )}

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

                            {status === 'completed' && !stage.hasError && (
                              <span className="text-confidence-high">
                                <CheckCircle2 className="w-3 h-3 inline mr-1" />
                                Fixed
                              </span>
                            )}

                            {stage.autoFixAvailable && (
                              <span className="text-warning">
                                <Zap className="w-3 h-3 inline mr-1" />
                                Auto-fix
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
                                    '--progress-foreground': stage.hasError
                                      ? 'var(--destructive)'
                                      : categoryColor,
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
    </div>
  );
}

import React, { useState } from 'react';
import { Handle, NodeProps, Position } from 'reactflow';

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Bot,
  Brain,
  Calculator,
  CheckCircle,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Download,
  Eye,
  FileOutput,
  FileText,
  Filter,
  Globe,
  Image,
  Layers,
  Network,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Shuffle,
  Target,
  TrendingUp,
  Upload,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';

import { WorkflowError, WorkflowErrorPanel } from './WorkflowErrorPanel';

interface BlockData {
  label: string;
  category: 'quality' | 'ai' | 'input' | 'process' | 'output';
  description: string;
  icon: string;
  confidence?: number;
  accuracy?: number;
  status?: 'active' | 'idle' | 'processing' | 'error';
  hasErrors?: boolean;
  errorCount?: number;
  errorSeverity?: 'low' | 'medium' | 'high' | 'critical';
  isDownstreamOfError?: boolean;
  errors?: WorkflowError[];
  // Execution-specific properties
  executionStatus?: 'idle' | 'running' | 'completed' | 'error';
  executionProgress?: number;
  executionMetrics?: {
    processed: number;
    confidence: number;
    accuracy: number;
    timeElapsed: number;
  };
  estimatedTime?: string;
  timeRemaining?: string;
  // Quality-specific properties
  qualityDimension?: string;
  qualityThreshold?: number;
  measurementMethod?: string;
  automationLevel?: number;
  // Agent properties (legacy - for single agents)
  aiAgent?: string;
  aiAgents?: any[];
  humanRole?: string;
  qualityAgent?: string;
  // Mixture of Experts properties
  moeExperts?: {
    name: string;
    role: string;
    type: 'extraction' | 'quality' | 'domain' | 'validation';
    confidence: number;
    contribution?: number;
  }[];
  consensusLevel?: number;
  expertCount?: number;
}

// Direct icon mapping for better type safety and visibility
const getBlockIcon = (icon: string) => {
  switch (icon) {
    case 'shield':
      return Shield;
    case 'brain':
      return Brain;
    case 'fileText':
      return FileText;
    case 'zap':
      return Zap;
    case 'database':
      return Database;
    case 'eye':
      return Eye;
    case 'checkCircle':
      return CheckCircle;
    case 'alertTriangle':
      return AlertTriangle;
    case 'target':
      return Target;
    case 'activity':
      return Activity;
    case 'upload':
      return Upload;
    case 'download':
      return Download;
    case 'barChart3':
      return BarChart3;
    case 'settings':
      return Settings;
    case 'search':
      return Search;
    case 'calculator':
      return Calculator;
    case 'refreshCw':
      return RefreshCw;
    case 'layers':
      return Layers;
    case 'network':
      return Network;
    case 'cpu':
      return Cpu;
    case 'trendingUp':
      return TrendingUp;
    case 'xCircle':
      return XCircle;
    case 'clock':
      return Clock;
    case 'alertCircle':
      return AlertCircle;
    case 'users':
      return Users;
    case 'bot':
      return Bot;
    case 'checkCircle2':
      return CheckCircle2;
    case 'image':
      return Image;
    case 'globe':
      return Globe;
    case 'filter':
      return Filter;
    case 'shuffle':
      return Shuffle;
    case 'fileOutput':
      return FileOutput;
    default:
      return Shield;
  }
};

// Simplified color scheme with purple accent and grays
const categoryStyles = {
  quality: {
    shape: 'rounded-rectangle',
    color: '#9333ea', // Purple accent
    bg: '#faf5ff',
    border: '#9333ea',
  },
  ai: {
    shape: 'rounded-rectangle',
    color: '#6b7280', // Gray
    bg: '#f9fafb',
    border: '#6b7280',
  },
  input: {
    shape: 'pill-left',
    color: '#4b5563', // Darker gray
    bg: '#f3f4f6',
    border: '#4b5563',
  },
  process: {
    shape: 'rectangle',
    color: '#374151', // Dark gray
    bg: '#f3f4f6',
    border: '#374151',
  },
  output: {
    shape: 'pill-right',
    color: '#9333ea', // Purple accent
    bg: '#faf5ff',
    border: '#9333ea',
  },
};

export function WorkflowBlockNode({ data, selected }: NodeProps<BlockData>) {
  const [errorPanelOpen, setErrorPanelOpen] = useState(false);
  const [selectedError, setSelectedError] = useState<WorkflowError | null>(null);

  const IconComponent = getBlockIcon(data.icon);
  const style = categoryStyles[data.category];

  const getErrorSeverityConfig = (severity: string | undefined) => {
    switch (severity) {
      case 'critical':
        return {
          color: '#ef4444',
          bg: '#fef2f2',
          pulseClass: 'pulse-critical',
        };
      case 'high':
        return {
          color: '#f59e0b',
          bg: '#fef3c7',
          pulseClass: 'pulse-warning',
        };
      case 'medium':
        return {
          color: '#f59e0b',
          bg: '#fef3c7',
          pulseClass: 'pulse-warning',
        };
      case 'low':
        return {
          color: '#3b82f6',
          bg: '#eff6ff',
          pulseClass: '',
        };
      default:
        return {
          color: '#ef4444',
          bg: '#fef2f2',
          pulseClass: '',
        };
    }
  };

  const handleErrorClick = () => {
    if (data.errors && data.errors.length > 0) {
      setSelectedError(data.errors[0]); // Show first error, could be enhanced to show all
      setErrorPanelOpen(true);
    }
  };

  const getShapeStyles = () => {
    const hasErrors = data.hasErrors || data.status === 'error';
    const isDownstream = data.isDownstreamOfError;
    const errorConfig = getErrorSeverityConfig(data.errorSeverity);

    let borderColor = selected ? style.color : style.border;
    let borderStyle = 'solid';
    let background = style.bg;
    let opacity = 1;

    // Error state styling
    if (hasErrors) {
      borderColor = errorConfig.color;
      borderStyle = 'solid';
      background = errorConfig.bg;
    }

    // Downstream error state styling
    if (isDownstream && !hasErrors) {
      opacity = 0.6;
      borderStyle = 'dashed';
      borderColor = 'var(--muted-foreground)';
      background = 'var(--muted)';
    }

    const baseStyles = {
      background,
      borderWidth: '2px',
      borderStyle: borderStyle,
      borderColor: borderColor,
      color: hasErrors ? errorConfig.color : style.color,
      opacity,
      transition: 'all 300ms var(--ease-ui)',
      position: 'relative' as const,
      minWidth: '180px',
      minHeight: '80px',
    };

    switch (style.shape) {
      case 'hexagon':
        // Legacy - now using rounded-rectangle instead
        return {
          ...baseStyles,
          borderRadius: 'var(--radius-xl)',
        };
      case 'rounded-rectangle':
        return {
          ...baseStyles,
          borderRadius: 'var(--radius-xl)',
          // Special quality block styling - distinctive without clipping
        };
      case 'pill-left':
        return {
          ...baseStyles,
          borderRadius: '40px 8px 8px 40px',
        };
      case 'pill-right':
        return {
          ...baseStyles,
          borderRadius: '8px 40px 40px 8px',
        };
      case 'rectangle':
        return {
          ...baseStyles,
          borderRadius: 'var(--radius-md)',
        };
      default:
        return {
          ...baseStyles,
          borderRadius: 'var(--radius-xl)',
        };
    }
  };

  const hasErrors = data.hasErrors || data.status === 'error';
  const isDownstream = data.isDownstreamOfError;
  const errorConfig = getErrorSeverityConfig(data.errorSeverity);
  const shapeStyles = getShapeStyles();

  return (
    <>
      <div
        className={`glass-morphism-card hover-sophisticated ${
          hasErrors && errorConfig.pulseClass ? errorConfig.pulseClass : ''
        }`}
        style={shapeStyles}
      >
        {/* Input Handle */}
        <Handle
          type="target"
          position={Position.Left}
          style={{
            background: hasErrors ? errorConfig.color : style.color,
            border: `2px solid ${hasErrors ? errorConfig.color : style.color}`,
            width: '12px',
            height: '12px',
            left: '-6px',
          }}
        />

        {/* Error Indicator Badge */}
        {hasErrors && data.errorCount && (
          <div className="absolute -top-2 -right-2 z-10 cursor-pointer" onClick={handleErrorClick}>
            <div
              className={`w-6 h-6 rounded-full flex items-center justify-center text-white text-xs font-bold ${
                errorConfig.pulseClass
              }`}
              style={{
                background: errorConfig.color,
                boxShadow: `0 0 0 2px white, 0 0 8px ${errorConfig.color}50`,
              }}
            >
              {data.errorCount}
            </div>
          </div>
        )}

        {/* Downstream Impact Indicator */}
        {isDownstream && !hasErrors && (
          <div className="absolute -top-1 -right-1 z-10">
            <AlertTriangle
              className="w-4 h-4 text-warning"
              style={{ filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.3))' }}
            />
          </div>
        )}

        {/* Node Content */}
        <div className="p-3 flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <div
              className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{
                background: hasErrors ? errorConfig.bg : style.bg,
                color: hasErrors ? errorConfig.color : style.color,
              }}
            >
              <IconComponent className="w-5 h-5" strokeWidth={1.5} />
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-semibold text-sm truncate">{data.label}</div>
              <div className="text-xs text-gray-600 truncate">{data.description}</div>

              {/* Execution Progress */}
              {data.executionStatus === 'running' && data.executionProgress !== undefined && (
                <div className="text-2xs mt-1 text-primary">
                  Processing... {Math.round(data.executionProgress)}%
                </div>
              )}

              {/* Time Estimates */}
              {data.estimatedTime && data.executionStatus !== 'completed' && (
                <div className="text-2xs mt-1 text-muted-foreground">
                  <Clock className="w-3 h-3 inline mr-1" />
                  {data.timeRemaining || data.estimatedTime}
                </div>
              )}

              {/* Completion Status */}
              {data.executionStatus === 'completed' && (
                <div className="text-2xs mt-1 text-confidence-high">
                  <CheckCircle className="w-3 h-3 inline mr-1" />
                  Completed
                </div>
              )}

              {/* Error Summary */}
              {hasErrors && (
                <div className="text-2xs mt-1" style={{ color: errorConfig.color }}>
                  {data.errorCount} error{data.errorCount !== 1 ? 's' : ''} • Click for details
                </div>
              )}

              {/* Downstream Message */}
              {isDownstream && !hasErrors && (
                <div className="text-2xs text-warning mt-1">Affected by upstream errors</div>
              )}
            </div>
          </div>

          {/* Quality Metrics Section */}
          {(data.qualityThreshold || data.automationLevel !== undefined) && (
            <div className="space-y-1 mt-2 pt-2 border-t border-gray-200">
              {data.qualityThreshold && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Threshold:</span>
                  <span className="font-medium text-green-600">≥{data.qualityThreshold}%</span>
                </div>
              )}
              {data.automationLevel !== undefined && (
                <div className="flex items-center justify-between text-xs">
                  <span className="text-gray-500">Automation:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-20 bg-gray-200 rounded-full h-1.5">
                      <div
                        className="h-1.5 rounded-full bg-purple-500 transition-all"
                        style={{ width: `${data.automationLevel}%` }}
                      />
                    </div>
                    <span className="font-medium text-xs">{data.automationLevel}%</span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Mixture of Experts Section */}
          {data.moeExperts && data.moeExperts.length > 0 ? (
            <div className="mt-2 pt-2 border-t border-gray-200">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-700">Mixture of Experts</span>
                <div className="flex items-center gap-2">
                  {data.consensusLevel && (
                    <span className="text-xs text-gray-500">
                      Consensus:{' '}
                      <span className="font-medium text-green-600">{data.consensusLevel}%</span>
                    </span>
                  )}
                  <Badge className="text-xs bg-gradient-to-r from-purple-100 to-blue-100 text-purple-700">
                    {data.moeExperts.length} experts
                  </Badge>
                </div>
              </div>

              {/* Expert Grid */}
              <div className="space-y-1">
                {/* Group experts by type */}
                {['extraction', 'quality', 'domain', 'validation'].map((type) => {
                  const expertsOfType = data.moeExperts?.filter((e) => e.type === type);
                  if (!expertsOfType || expertsOfType.length === 0) return null;

                  const typeConfig = {
                    extraction: {
                      color: 'blue',
                      icon: Brain,
                      label: 'Extraction',
                      bgClass: 'bg-blue-50',
                      textClass: 'text-blue-600',
                      badgeBg: 'bg-blue-50',
                      badgeText: 'text-blue-700',
                    },
                    quality: {
                      color: 'purple',
                      icon: Shield,
                      label: 'Quality',
                      bgClass: 'bg-purple-50',
                      textClass: 'text-purple-600',
                      badgeBg: 'bg-purple-50',
                      badgeText: 'text-purple-700',
                    },
                    domain: {
                      color: 'green',
                      icon: Cpu,
                      label: 'Domain',
                      bgClass: 'bg-green-50',
                      textClass: 'text-green-600',
                      badgeBg: 'bg-green-50',
                      badgeText: 'text-green-700',
                    },
                    validation: {
                      color: 'amber',
                      icon: CheckCircle2,
                      label: 'Validation',
                      bgClass: 'bg-amber-50',
                      textClass: 'text-amber-600',
                      badgeBg: 'bg-amber-50',
                      badgeText: 'text-amber-700',
                    },
                  }[type];

                  const IconComponent = typeConfig?.icon || Brain;

                  return (
                    <div key={type} className="flex items-start gap-1">
                      <div
                        className={`w-5 h-5 rounded flex items-center justify-center ${typeConfig?.bgClass}`}
                      >
                        <IconComponent className={`w-3 h-3 ${typeConfig?.textClass}`} />
                      </div>
                      <div className="flex-1">
                        <div className="text-2xs text-gray-500 font-medium mb-0.5">
                          {typeConfig?.label}
                        </div>
                        <div className="flex flex-wrap gap-0.5">
                          {expertsOfType.map((expert, idx) => (
                            <span
                              key={idx}
                              className={`text-2xs px-1 py-0.5 rounded ${typeConfig?.badgeBg} ${typeConfig?.badgeText}`}
                              title={`${expert.role} - Confidence: ${expert.confidence}%${expert.contribution ? ` - Contribution: ${expert.contribution}%` : ''}`}
                            >
                              {expert.name}
                              {expert.confidence && (
                                <span className="ml-0.5 opacity-60">{expert.confidence}%</span>
                              )}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Consensus Bar */}
              {data.consensusLevel && (
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-1">
                    <div
                      className="h-1 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 transition-all"
                      style={{ width: `${data.consensusLevel}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
          ) : (
            /* Legacy Agent Badges - for backward compatibility */
            (data.aiAgent || data.aiAgents || data.humanRole || data.qualityAgent) && (
              <div className="mt-2 pt-2 border-t border-gray-200">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-semibold text-gray-600">Agents</span>
                </div>
                <div className="flex gap-1 flex-wrap">
                  {/* Single agent badges */}
                  {data.aiAgent && (
                    <Badge variant="secondary" className="text-xs bg-blue-50 text-blue-700">
                      <Bot className="w-3 h-3 mr-1" />
                      {data.aiAgent}
                    </Badge>
                  )}
                  {data.humanRole && (
                    <Badge variant="secondary" className="text-xs bg-amber-50 text-amber-700">
                      <Users className="w-3 h-3 mr-1" />
                      {data.humanRole}
                    </Badge>
                  )}
                  {data.qualityAgent && (
                    <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                      <Target className="w-3 h-3 mr-1" />
                      {data.qualityAgent}
                    </Badge>
                  )}
                </div>
              </div>
            )
          )}

          {/* Execution Progress Bar */}
          {data.executionStatus === 'running' && data.executionProgress !== undefined && (
            <div className="mt-2">
              <div className="w-full bg-muted rounded-full h-1.5">
                <div
                  className="h-1.5 rounded-full transition-all duration-500 ease-out"
                  style={{
                    width: `${data.executionProgress}%`,
                    background: `linear-gradient(90deg, ${style.color}, ${style.border})`,
                  }}
                />
              </div>
            </div>
          )}

          {/* Status Indicators */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Badge
                className="text-2xs"
                style={{
                  background: hasErrors ? errorConfig.bg : style.bg,
                  color: hasErrors ? errorConfig.color : style.color,
                  border: `1px solid ${hasErrors ? errorConfig.color : style.color}`,
                }}
              >
                {data.category.toUpperCase()}
              </Badge>

              {/* Error Status Badge */}
              {hasErrors && (
                <Badge
                  className="text-2xs cursor-pointer"
                  style={{
                    background: errorConfig.color,
                    color: 'white',
                  }}
                  onClick={handleErrorClick}
                >
                  {data.errorSeverity?.toUpperCase()} ERROR
                </Badge>
              )}
            </div>

            {/* Performance Indicators (only if no errors) */}
            {!hasErrors && (data.category === 'quality' || data.category === 'ai') && (
              <div className="flex items-center gap-2">
                {/* Execution Metrics */}
                {data.executionStatus === 'completed' && data.executionMetrics && (
                  <>
                    <div className="text-2xs">
                      <span className="text-muted-foreground">Conf:</span>
                      <span className="ml-1 font-weight-medium">
                        {data.executionMetrics.confidence.toFixed(1)}%
                      </span>
                    </div>
                    <div className="text-2xs">
                      <span className="text-muted-foreground">Acc:</span>
                      <span className="ml-1 font-weight-medium">
                        {data.executionMetrics.accuracy.toFixed(1)}%
                      </span>
                    </div>
                  </>
                )}
                {/* Regular Metrics */}
                {!data.executionMetrics && data.confidence && (
                  <div className="text-2xs">
                    <span className="text-muted-foreground">Conf:</span>
                    <span className="ml-1 font-weight-medium">{data.confidence}%</span>
                  </div>
                )}
                {!data.executionMetrics && data.accuracy && (
                  <div className="text-2xs">
                    <span className="text-muted-foreground">Acc:</span>
                    <span className="ml-1 font-weight-medium">{data.accuracy}%</span>
                  </div>
                )}
                {/* Status Indicators */}
                {data.executionStatus === 'running' && (
                  <div className="w-2 h-2 bg-primary rounded-full animate-pulse" />
                )}
                {data.executionStatus === 'completed' && (
                  <div className="w-2 h-2 bg-confidence-high rounded-full" />
                )}
                {data.status === 'active' && !data.executionStatus && (
                  <div className="w-2 h-2 bg-confidence-high rounded-full animate-pulse" />
                )}
              </div>
            )}
          </div>
        </div>

        {/* Output Handle */}
        <Handle
          type="source"
          position={Position.Right}
          style={{
            background: hasErrors ? errorConfig.color : style.color,
            border: `2px solid ${hasErrors ? errorConfig.color : style.color}`,
            width: '12px',
            height: '12px',
            right: '-6px',
          }}
        />

        {/* Selection Indicator */}
        {selected && (
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              border: `3px solid ${hasErrors ? errorConfig.color : style.color}`,
              borderRadius: 'inherit',
              boxShadow: `0 0 0 2px ${hasErrors ? errorConfig.color : style.color}20`,
            }}
          />
        )}

        {/* Error Details Button */}
        {hasErrors && (
          <Button
            size="sm"
            variant="ghost"
            className="absolute bottom-2 right-2 h-6 px-2 text-2xs"
            style={{
              color: errorConfig.color,
              background: `${errorConfig.color}10`,
            }}
            onClick={handleErrorClick}
          >
            <AlertTriangle className="w-3 h-3 mr-1" />
            Debug
          </Button>
        )}
      </div>

      {/* Error Detail Panel */}
      <WorkflowErrorPanel
        error={selectedError}
        open={errorPanelOpen}
        onOpenChange={setErrorPanelOpen}
        onApplyFix={(errorId, fixId) => {
          console.log('Apply fix:', errorId, fixId);
          // Handle fix application
        }}
        onRetryNode={(nodeId) => {
          console.log('Retry node:', nodeId);
          // Handle node retry
        }}
        onIgnoreError={(errorId) => {
          console.log('Ignore error:', errorId);
          // Handle error ignoring
        }}
      />
    </>
  );
}

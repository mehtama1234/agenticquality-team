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
  Info,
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

// Icon mapping (same as WorkflowBlockNode)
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

// Category styles (same as WorkflowBlockNode)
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

export const QualityViewNode: React.FC<NodeProps> = ({ data, selected }) => {
  const [isHovered, setIsHovered] = useState(false);

  const IconComponent = getBlockIcon(data.icon);
  const style = categoryStyles[data.category];

  // Default quality criteria if none provided
  const getQualityCriteria = () => {
    if (data.qualityCriteria) {
      return data.qualityCriteria.map((c) => (typeof c === 'string' ? c : c.name));
    }

    // Generate context-appropriate quality criteria based on node type
    const baseContexts = {
      input: ['Data Completeness', 'Format Validation', 'Source Integrity'],
      ai: ['Model Accuracy', 'Prediction Confidence', 'Bias Detection'],
      process: ['Workflow Compliance', 'Time Efficiency', 'Error Rate'],
      quality: ['Validation Rules', 'Threshold Compliance', 'Audit Trail'],
      output: ['Result Accuracy', 'Format Compliance', 'Delivery Success'],
    };

    return (
      baseContexts[data.category] || [
        'Quality Standards',
        'Performance Metrics',
        'Compliance Check',
      ]
    );
  };

  const getShapeStyles = () => {
    const baseStyles = {
      background: style.bg,
      borderWidth: '2px',
      borderStyle: 'solid' as const,
      borderColor: selected ? style.color : style.border,
      color: style.color,
      transition: 'all 300ms var(--ease-ui)',
      position: 'relative' as const,
      minWidth: '180px',
      minHeight: '80px',
    };

    switch (style.shape) {
      case 'rounded-rectangle':
        return {
          ...baseStyles,
          borderRadius: 'var(--radius-xl)',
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

  const shapeStyles = getShapeStyles();

  return (
    <div
      className="glass-morphism-card hover-sophisticated relative"
      style={shapeStyles}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Input Handle */}
      <Handle
        type="target"
        position={Position.Left}
        style={{
          background: style.color,
          border: `2px solid ${style.color}`,
          width: '12px',
          height: '12px',
          left: '-6px',
        }}
      />

      {/* Quality Criteria Hover Preview */}
      {isHovered && (
        <div className="absolute -top-2 -right-2 z-50 bg-gray-900 text-white text-xs rounded-lg p-3 shadow-xl min-w-[200px] pointer-events-none">
          <div className="flex items-center gap-2 mb-2">
            <Info className="w-4 h-4" />
            <span className="font-semibold">Quality Criteria</span>
          </div>
          <ul className="space-y-1">
            {getQualityCriteria().map((criteria, index) => (
              <li key={index} className="flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-purple-400 rounded-full"></div>
                <span>{criteria}</span>
              </li>
            ))}
          </ul>
          <div className="mt-2 pt-2 border-t border-gray-700 text-gray-300">
            Click for detailed quality analysis
          </div>
        </div>
      )}

      {/* Node Content (matching WorkflowBlockNode structure) */}
      <div className="p-3 flex flex-col gap-2">
        <div className="flex items-center gap-2">
          <div
            className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{
              background: style.bg,
              color: style.color,
            }}
          >
            <IconComponent className="w-5 h-5" strokeWidth={1.5} />
          </div>
          <div className="flex-1 min-w-0">
            <div className="font-semibold text-sm truncate">{data.label}</div>
            <div className="text-xs text-gray-600 truncate">{data.description}</div>

            {/* Time Estimates */}
            {data.estimatedTime && (
              <div className="text-2xs mt-1 text-muted-foreground">
                <Clock className="w-3 h-3 inline mr-1" />
                {data.estimatedTime}
              </div>
            )}
          </div>
        </div>

        {/* Quality Metrics Section (similar to WorkflowBlockNode quality section) */}
        {(data.qualityThreshold || data.confidence || data.accuracy) && (
          <div className="space-y-1 mt-2 pt-2 border-t border-gray-200">
            {data.qualityThreshold && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Threshold:</span>
                <span className="font-medium text-purple-600">≥{data.qualityThreshold}%</span>
              </div>
            )}
            {data.confidence && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Confidence:</span>
                <span className="font-medium">{data.confidence}%</span>
              </div>
            )}
            {data.accuracy && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-gray-500">Accuracy:</span>
                <span className="font-medium">{data.accuracy}%</span>
              </div>
            )}
          </div>
        )}

        {/* Agents Section (matching WorkflowBlockNode structure) */}
        {(data.aiAgent || data.humanRole || data.category === 'quality') && (
          <div className="mt-2 pt-2 border-t border-gray-200">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-semibold text-gray-600">Quality Actors</span>
            </div>
            <div className="flex gap-1 flex-wrap">
              {data.aiAgent && (
                <Badge variant="secondary" className="text-xs bg-purple-50 text-purple-700">
                  <Bot className="w-3 h-3 mr-1" />
                  AI
                </Badge>
              )}
              {data.humanRole && (
                <Badge variant="secondary" className="text-xs bg-purple-50 text-purple-400">
                  <Users className="w-3 h-3 mr-1" />
                  Human
                </Badge>
              )}
              {data.category === 'quality' && (
                <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                  <Target className="w-3 h-3 mr-1" />
                  QA
                </Badge>
              )}
            </div>
          </div>
        )}

        {/* Status Indicators (matching WorkflowBlockNode) */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Badge
              className="text-2xs"
              style={{
                background: style.bg,
                color: style.color,
                border: `1px solid ${style.color}`,
              }}
            >
              {data.category.toUpperCase()}
            </Badge>
          </div>

          {/* Quality Performance Indicators */}
          {(data.category === 'quality' || data.category === 'ai') && (
            <div className="flex items-center gap-2">
              {data.confidence && (
                <div className="text-2xs">
                  <span className="text-muted-foreground">Conf:</span>
                  <span className="ml-1 font-weight-medium">{data.confidence}%</span>
                </div>
              )}
              {data.accuracy && (
                <div className="text-2xs">
                  <span className="text-muted-foreground">Acc:</span>
                  <span className="ml-1 font-weight-medium">{data.accuracy}%</span>
                </div>
              )}
              {/* Quality Status Indicator */}
              <div className="w-2 h-2 bg-purple-500 rounded-full" />
            </div>
          )}
        </div>
      </div>

      {/* Output Handle */}
      <Handle
        type="source"
        position={Position.Right}
        style={{
          background: style.color,
          border: `2px solid ${style.color}`,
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
            border: `3px solid ${style.color}`,
            borderRadius: 'inherit',
            boxShadow: `0 0 0 2px ${style.color}20`,
          }}
        />
      )}
    </div>
  );
};

import React, { useEffect, useState } from 'react';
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
  Loader2,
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
import { Progress } from '../ui/progress';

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
      return Activity;
  }
};

// Category styles (same as WorkflowBlockNode but with purple live-ops accent)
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

// Live operations node with real-time metrics
export const LiveOpsViewNode: React.FC<NodeProps> = ({ data, selected }) => {
  const IconComponent = getBlockIcon(data.icon);
  const style = categoryStyles[data.category];

  // Simulate live data updates
  const [liveMetrics, setLiveMetrics] = useState({
    status: 'processing', // idle, processing, complete, error
    throughput: Math.floor(Math.random() * 500),
    queueDepth: Math.floor(Math.random() * 20),
    avgProcessingTime: (Math.random() * 5).toFixed(1),
    currentConfidence: data.confidence || 90,
    successRate: 95 + Math.random() * 5,
  });

  // Simulate real-time updates with smooth transitions
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveMetrics((prev) => ({
        ...prev,
        throughput: Math.max(0, prev.throughput + Math.floor(Math.random() * 20 - 10)),
        queueDepth: Math.max(0, prev.queueDepth + Math.floor(Math.random() * 6 - 3)),
        avgProcessingTime: (Math.random() * 5).toFixed(1),
        currentConfidence: Math.min(
          100,
          Math.max(70, prev.currentConfidence + (Math.random() * 4 - 2))
        ),
        successRate: Math.min(100, Math.max(85, prev.successRate + (Math.random() * 2 - 1))),
      }));
    }, 2000); // Slightly faster updates for live feel

    return () => clearInterval(interval);
  }, []);

  const getStatusIcon = () => {
    switch (liveMetrics.status) {
      case 'processing':
        return <Loader2 className="w-4 h-4 animate-spin text-purple-600" />;
      case 'complete':
        return <CheckCircle className="w-4 h-4 text-purple-600" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-purple-600" />;
      default:
        return <Activity className="w-4 h-4 text-purple-600" />;
    }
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
      minWidth: '220px',
      minHeight: '140px',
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
    <div className="glass-morphism-card hover-sophisticated relative" style={shapeStyles}>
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

            {/* Live Status Indicator */}
            <div className="flex items-center gap-1 mt-1">
              {getStatusIcon()}
              <span className="text-2xs text-purple-600 font-medium">
                {liveMetrics.status.toUpperCase()}
              </span>
            </div>
          </div>
        </div>

        {/* Live Metrics Grid with smooth animations */}
        <div className="mt-2 pt-2 border-t border-gray-200">
          <div className="text-xs font-semibold text-gray-600 mb-2">Live Operations</div>
          <div className="grid grid-cols-2 gap-2">
            {/* Queue */}
            <div className="bg-purple-50 rounded p-2 transition-all duration-500">
              <div className="flex items-center gap-1 text-xs text-purple-600">
                <Users className="w-3 h-3" />
                <span>Queue</span>
              </div>
              <div className="text-sm font-bold text-purple-900 transition-all duration-300">
                {liveMetrics.queueDepth}
              </div>
            </div>

            {/* Success Rate */}
            <div className="bg-purple-50 rounded p-2 transition-all duration-500">
              <div className="flex items-center gap-1 text-xs text-purple-600">
                <CheckCircle className="w-3 h-3" />
                <span>Success</span>
              </div>
              <div className="text-sm font-bold text-purple-900 transition-all duration-300">
                {liveMetrics.successRate.toFixed(1)}%
              </div>
            </div>

            {/* Confidence */}
            <div className="bg-purple-50 rounded p-2 transition-all duration-500">
              <div className="flex items-center gap-1 text-xs text-purple-600">
                <Target className="w-3 h-3" />
                <span>Confidence</span>
              </div>
              <div className="text-sm font-bold text-purple-900 transition-all duration-300">
                {liveMetrics.currentConfidence.toFixed(1)}%
              </div>
            </div>

            {/* Avg Time */}
            <div className="bg-purple-50 rounded p-2 transition-all duration-500">
              <div className="flex items-center gap-1 text-xs text-purple-600">
                <Clock className="w-3 h-3" />
                <span>Avg Time</span>
              </div>
              <div className="text-sm font-bold text-purple-900 transition-all duration-300">
                {liveMetrics.avgProcessingTime}s
              </div>
            </div>
          </div>
        </div>

        {/* Live Progress Bar */}
        <div className="mt-2 pt-2 border-t border-gray-200">
          <div className="flex items-center justify-between text-xs mb-1">
            <span className="text-gray-500">Throughput:</span>
            <span className="font-medium text-purple-600 transition-all duration-300">
              {liveMetrics.throughput}/hr
            </span>
          </div>
          <div className="w-full bg-gray-200 rounded-full h-1.5">
            <div
              className="h-1.5 rounded-full bg-gradient-to-r from-purple-500 to-purple-600 transition-all duration-1000 ease-out"
              style={{
                width: `${Math.min(100, (liveMetrics.throughput / 600) * 100)}%`,
              }}
            />
          </div>
        </div>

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

            <Badge className="text-2xs bg-purple-100 text-purple-700">LIVE</Badge>
          </div>

          {/* Live Performance Indicators */}
          <div className="flex items-center gap-2">
            <div className="text-2xs">
              <span className="text-muted-foreground">Queue:</span>
              <span className="ml-1 font-weight-medium transition-all duration-300">
                {liveMetrics.queueDepth}
              </span>
            </div>
            {/* Live Status Indicator */}
            <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
          </div>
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

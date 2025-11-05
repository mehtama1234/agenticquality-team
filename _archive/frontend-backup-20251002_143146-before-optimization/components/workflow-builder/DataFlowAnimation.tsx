import { useEffect, useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  ArrowRight,
  BarChart3,
  Brain,
  Code,
  Database,
  Minus,
  Pause,
  Play,
  RotateCcw,
  Settings,
  TrendingDown,
  TrendingUp,
  Zap,
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';

interface CodePacket {
  id: string;
  type: string;
  language: string;
  size: number;
  priority: 'high' | 'medium' | 'low';
}

interface FlowLine {
  id: string;
  path: string;
  color: string;
  animated: boolean;
}

interface MetricData {
  label: string;
  value: string;
  trend: 'up' | 'down' | 'stable';
  change?: string;
}

const codePackets: CodePacket[] = [
  { id: '1', type: 'Medical AI', language: 'python', size: 245, priority: 'high' },
  { id: '2', type: 'Quality Gate', language: 'typescript', size: 189, priority: 'medium' },
  { id: '3', type: 'Preprocessing', language: 'python', size: 156, priority: 'high' },
  { id: '4', type: 'Analysis', language: 'python', size: 298, priority: 'high' },
  { id: '5', type: 'Feedback', language: 'javascript', size: 167, priority: 'medium' },
];

const flowLines: FlowLine[] = [
  {
    id: 'input-to-hub',
    path: 'M 200 200 Q 300 150 400 200',
    color: '#8b5cf6',
    animated: true,
  },
  {
    id: 'hub-to-assessment',
    path: 'M 600 180 Q 700 120 800 160',
    color: '#10b981',
    animated: true,
  },
  {
    id: 'hub-to-curation',
    path: 'M 600 220 Q 700 280 800 240',
    color: '#f59e0b',
    animated: true,
  },
];

function CodePacketStream({ packets, isActive }: { packets: CodePacket[]; isActive: boolean }) {
  const [visiblePackets, setVisiblePackets] = useState<CodePacket[]>([]);

  useEffect(() => {
    if (!isActive) {
      setVisiblePackets([]);
      return;
    }

    const interval = setInterval(() => {
      const randomPacket = packets[Math.floor(Math.random() * packets.length)];
      const newPacket = {
        ...randomPacket,
        id: `${randomPacket.id}-${Date.now()}`,
      };

      setVisiblePackets((prev) => [...prev.slice(-4), newPacket]);
    }, 1500);

    return () => clearInterval(interval);
  }, [packets, isActive]);

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'rgb(239, 68, 68)';
      case 'medium':
        return 'rgb(245, 158, 11)';
      default:
        return 'rgb(113, 113, 122)';
    }
  };

  return (
    <div className="space-y-2">
      <AnimatePresence>
        {visiblePackets.map((packet, index) => (
          <motion.div
            key={packet.id}
            className="flex items-center justify-center text-white text-xs rounded p-2 min-w-[80px]"
            style={{ backgroundColor: getPriorityColor(packet.priority) }}
            initial={{ x: -100, opacity: 0, scale: 0.8 }}
            animate={{ x: 0, opacity: 1, scale: 1 }}
            exit={{ x: 100, opacity: 0, scale: 0.8 }}
            transition={{
              duration: 0.5,
              delay: index * 0.1,
              type: 'spring',
              stiffness: 260,
              damping: 20,
            }}
          >
            <div className="text-center">
              <div className="font-medium">{packet.type}</div>
              <div className="text-xs opacity-80">{packet.size} lines</div>
            </div>
          </motion.div>
        ))}
      </AnimatePresence>
    </div>
  );
}

function ProcessingHub({
  activeAnalyzers,
  processingProgress,
  isActive,
  onHubClick,
}: {
  activeAnalyzers: number;
  processingProgress: number;
  isActive: boolean;
  onHubClick: () => void;
}) {
  return (
    <div className="relative w-48 h-48 cursor-pointer" onClick={onHubClick}>
      {/* Outer Ring */}
      <div className="absolute inset-0 rounded-full border-4 border-primary/20 animate-pulse" />

      {/* Rotating Indicators */}
      {Array.from({ length: activeAnalyzers }).map((_, i) => (
        <div
          key={i}
          className="absolute w-4 h-4 bg-primary rounded-full"
          style={{
            top: '50%',
            left: '50%',
            transform: `translate(-50%, -50%) rotate(${(360 / activeAnalyzers) * i}deg) translateY(-70px)`,
            animation: `spin ${2 + i * 0.5}s linear infinite`,
          }}
        />
      ))}

      {/* Central Hub */}
      <div className="absolute inset-4 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center shadow-lg">
        <div className="text-center text-white">
          <Brain className="w-8 h-8 mx-auto mb-2" />
          <div className="text-sm font-medium">AI Hub</div>
          <div className="text-xs opacity-90">{Math.round(processingProgress)}%</div>
        </div>
      </div>
    </div>
  );
}

function MetricsDisplay({ metrics, isActive }: { metrics: MetricData[]; isActive: boolean }) {
  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-confidence-high" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-confidence-low" />;
      default:
        return <Minus className="w-4 h-4 text-muted-foreground" />;
    }
  };

  return (
    <div className="space-y-4">
      {metrics.map((metric, index) => (
        <div key={metric.label} className="bg-card p-4 rounded-lg border">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium">{metric.label}</span>
            {getTrendIcon(metric.trend)}
          </div>
          <div className="text-2xl font-bold">{metric.value}</div>
          {metric.change && <div className="text-xs text-muted-foreground">{metric.change}</div>}
        </div>
      ))}
    </div>
  );
}

export function DataFlowAnimation() {
  const [isActive, setIsActive] = useState(true);
  const [activeAnalyzers, setActiveAnalyzers] = useState(6);
  const [processingProgress, setProcessingProgress] = useState(0);

  const metrics: MetricData[] = [
    { label: 'Processing Rate', value: '2.4k/min', trend: 'up', change: '+12% from last hour' },
    { label: 'Quality Score', value: '94.2%', trend: 'up', change: '+2.1% improvement' },
    { label: 'Active Agents', value: activeAnalyzers.toString(), trend: 'stable' },
    { label: 'Completion', value: `${Math.round(processingProgress)}%`, trend: 'up' },
  ];

  useEffect(() => {
    if (!isActive) return;

    const interval = setInterval(() => {
      setProcessingProgress((prev) => {
        const next = prev + Math.random() * 5;
        return next > 100 ? 0 : next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isActive]);

  const handleHubClick = () => {
    setActiveAnalyzers((prev) => (prev === 17 ? 6 : prev + 1));
  };

  return (
    <div className="space-y-6">
      {/* Control Panel */}
      <Card className="glass-morphism-enhanced">
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Activity className="w-5 h-5 text-primary" />
                Real-time Data Flow Visualization
              </CardTitle>
              <CardDescription>
                Live medical AI workflow processing with 17-agent ensemble
              </CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Badge
                className={isActive ? 'bg-confidence-high-subtle text-confidence-high' : 'bg-muted'}
              >
                {isActive ? 'LIVE' : 'PAUSED'}
              </Badge>
              <Button size="sm" variant="outline" onClick={() => setIsActive(!isActive)}>
                {isActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </Button>
              <Button size="sm" variant="outline" onClick={() => setProcessingProgress(0)}>
                <RotateCcw className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <Progress value={processingProgress} className="h-2" />
        </CardContent>
      </Card>

      {/* Main Flow Visualization */}
      <div className="grid grid-cols-12 gap-6 h-96">
        {/* Input Stream */}
        <div className="col-span-3">
          <Card className="glass-morphism-card h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <Code className="w-4 h-4" />
                Data Ingestion
              </CardTitle>
            </CardHeader>
            <CardContent>
              <CodePacketStream packets={codePackets} isActive={isActive} />
            </CardContent>
          </Card>
        </div>

        {/* Processing Hub */}
        <div className="col-span-6 flex items-center justify-center">
          <ProcessingHub
            activeAnalyzers={activeAnalyzers}
            processingProgress={processingProgress}
            isActive={isActive}
            onHubClick={handleHubClick}
          />
        </div>

        {/* Metrics */}
        <div className="col-span-3">
          <Card className="glass-morphism-card h-full">
            <CardHeader className="pb-3">
              <CardTitle className="text-sm flex items-center gap-2">
                <BarChart3 className="w-4 h-4" />
                Live Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <MetricsDisplay metrics={metrics} isActive={isActive} />
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Flow Lines SVG Overlay */}
      <div className="absolute inset-0 pointer-events-none">
        <svg className="w-full h-full">
          {flowLines.map((line) => (
            <g key={line.id}>
              <path
                d={line.path}
                stroke={line.color}
                strokeWidth="3"
                fill="none"
                opacity="0.6"
                className={line.animated ? 'animate-pulse' : ''}
              />
              {line.animated && (
                <circle r="4" fill={line.color}>
                  <animateMotion dur="3s" repeatCount="indefinite" path={line.path} />
                </circle>
              )}
            </g>
          ))}
        </svg>
      </div>
    </div>
  );
}

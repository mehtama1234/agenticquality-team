import React, { useEffect, useState } from 'react';

import {
  Activity,
  AlertCircle,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BarChart3,
  CheckCircle,
  Clock,
  Cpu,
  Database,
  Eye,
  Loader2,
  Minus,
  Network,
  Pause,
  Play,
  RefreshCw,
  Settings,
  Square,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';

interface LiveMetrics {
  throughput: number;
  queueDepth: number;
  avgProcessingTime: number;
  successRate: number;
  errorRate: number;
  totalProcessed: number;
  activeNodes: number;
  confidence: number;
  systemLoad: number;
  networkLatency: number;
}

interface WorkflowNode {
  id: string;
  name: string;
  status: 'idle' | 'processing' | 'complete' | 'error';
  throughput: number;
  queueDepth: number;
  avgTime: number;
  confidence: number;
  successRate: number;
}

export function LiveOperationsDashboard() {
  const [isLive, setIsLive] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(2000);
  const [selectedTimeRange, setSelectedTimeRange] = useState('1h');

  // Main system metrics
  const [systemMetrics, setSystemMetrics] = useState<LiveMetrics>({
    throughput: 450,
    queueDepth: 12,
    avgProcessingTime: 3.2,
    successRate: 97.8,
    errorRate: 2.2,
    totalProcessed: 15847,
    activeNodes: 6,
    confidence: 94.5,
    systemLoad: 68,
    networkLatency: 45,
  });

  // Individual workflow nodes
  const [workflowNodes, setWorkflowNodes] = useState<WorkflowNode[]>([
    {
      id: 'data-ingestion',
      name: 'Data Ingestion',
      status: 'processing',
      throughput: 120,
      queueDepth: 3,
      avgTime: 2.1,
      confidence: 99.2,
      successRate: 99.1,
    },
    {
      id: 'feature-detection',
      name: 'Feature Detection',
      status: 'processing',
      throughput: 95,
      queueDepth: 5,
      avgTime: 1.8,
      confidence: 93.7,
      successRate: 96.3,
    },
    {
      id: 'ai-preprocessing',
      name: 'AI Pre-Processing',
      status: 'processing',
      throughput: 88,
      queueDepth: 2,
      avgTime: 2.8,
      confidence: 94.8,
      successRate: 95.7,
    },
    {
      id: 'human-annotation',
      name: 'Human Annotation',
      status: 'processing',
      throughput: 25,
      queueDepth: 8,
      avgTime: 18.5,
      confidence: 98.9,
      successRate: 99.2,
    },
    {
      id: 'quality-gate',
      name: 'Quality Checkpoints',
      status: 'processing',
      throughput: 85,
      queueDepth: 1,
      avgTime: 0.9,
      confidence: 99.5,
      successRate: 98.8,
    },
    {
      id: 'client-delivery',
      name: 'Client Delivery',
      status: 'complete',
      throughput: 82,
      queueDepth: 0,
      avgTime: 1.2,
      confidence: 100,
      successRate: 99.9,
    },
  ]);

  // Live data updates
  useEffect(() => {
    if (!isLive) return;

    const interval = setInterval(() => {
      // Update system metrics
      setSystemMetrics((prev) => ({
        ...prev,
        throughput: Math.max(400, prev.throughput + Math.floor(Math.random() * 20 - 10)),
        queueDepth: Math.max(0, prev.queueDepth + Math.floor(Math.random() * 6 - 3)),
        avgProcessingTime: Math.max(1, prev.avgProcessingTime + (Math.random() * 0.4 - 0.2)),
        successRate: Math.min(100, Math.max(95, prev.successRate + (Math.random() * 1 - 0.5))),
        errorRate: Math.min(5, Math.max(0, prev.errorRate + (Math.random() * 0.5 - 0.25))),
        totalProcessed: prev.totalProcessed + Math.floor(Math.random() * 10),
        confidence: Math.min(100, Math.max(90, prev.confidence + (Math.random() * 2 - 1))),
        systemLoad: Math.min(
          100,
          Math.max(50, prev.systemLoad + Math.floor(Math.random() * 10 - 5))
        ),
        networkLatency: Math.max(20, prev.networkLatency + Math.floor(Math.random() * 10 - 5)),
      }));

      // Update individual node metrics
      setWorkflowNodes((prev) =>
        prev.map((node) => ({
          ...node,
          throughput: Math.max(0, node.throughput + Math.floor(Math.random() * 8 - 4)),
          queueDepth: Math.max(0, node.queueDepth + Math.floor(Math.random() * 4 - 2)),
          avgTime: Math.max(0.5, node.avgTime + (Math.random() * 0.8 - 0.4)),
          confidence: Math.min(100, Math.max(85, node.confidence + (Math.random() * 2 - 1))),
          successRate: Math.min(100, Math.max(92, node.successRate + (Math.random() * 1 - 0.5))),
        }))
      );
    }, refreshInterval);

    return () => clearInterval(interval);
  }, [isLive, refreshInterval]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'processing':
        return <Loader2 className="w-4 h-4 animate-spin text-purple-600" />;
      case 'complete':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'error':
        return <AlertTriangle className="w-4 h-4 text-red-600" />;
      default:
        return <Activity className="w-4 h-4 text-purple-600" />;
    }
  };

  const getMetricTrend = (value: number, threshold: number) => {
    if (value > threshold) return <ArrowUp className="w-3 h-3 text-green-500" />;
    if (value < threshold * 0.9) return <ArrowDown className="w-3 h-3 text-red-500" />;
    return <Minus className="w-3 h-3 text-yellow-500" />;
  };

  return (
    <div className="h-full flex flex-col space-y-6 p-6 overflow-y-auto bg-gray-50">
      {/* Header Controls */}
      <div className="flex-shrink-0">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <Activity className="w-6 h-6 text-purple-600" />
              Live Operations Dashboard
            </h2>
            <p className="text-sm text-gray-500">
              Real-time workflow monitoring and performance metrics
            </p>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2 text-sm">
              <div
                className={`w-2 h-2 rounded-full ${isLive ? 'bg-green-500 animate-pulse' : 'bg-gray-400'}`}
              />
              <span className="text-gray-600">{isLive ? 'Live' : 'Paused'}</span>
            </div>

            <select
              value={refreshInterval}
              onChange={(e) => setRefreshInterval(Number(e.target.value))}
              className="text-xs border border-gray-300 rounded px-2 py-1"
            >
              <option value={1000}>1s</option>
              <option value={2000}>2s</option>
              <option value={5000}>5s</option>
            </select>

            <Button
              size="sm"
              variant={isLive ? 'default' : 'outline'}
              onClick={() => setIsLive(!isLive)}
              className="bg-purple-600 hover:bg-purple-700 text-white"
            >
              {isLive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Time Range Selector */}
        <div className="flex gap-1 bg-white rounded-lg border border-gray-200 p-1 w-fit">
          {['15m', '1h', '4h', '1d'].map((range) => (
            <Button
              key={range}
              size="sm"
              variant={selectedTimeRange === range ? 'default' : 'ghost'}
              onClick={() => setSelectedTimeRange(range)}
              className="text-xs"
            >
              {range}
            </Button>
          ))}
        </div>
      </div>

      {/* System Overview Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-white border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Throughput</p>
                <p className="text-2xl font-bold text-purple-900 transition-all duration-300">
                  {systemMetrics.throughput}
                </p>
                <p className="text-xs text-gray-500">requests/hr</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1">
              {getMetricTrend(systemMetrics.throughput, 400)}
              <span className="text-xs text-gray-500">vs target</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Queue Depth</p>
                <p className="text-2xl font-bold text-purple-900 transition-all duration-300">
                  {systemMetrics.queueDepth}
                </p>
                <p className="text-xs text-gray-500">pending items</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1">
              {getMetricTrend(25 - systemMetrics.queueDepth, 20)}
              <span className="text-xs text-gray-500">optimal range</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Success Rate</p>
                <p className="text-2xl font-bold text-purple-900 transition-all duration-300">
                  {systemMetrics.successRate.toFixed(1)}%
                </p>
                <p className="text-xs text-gray-500">accuracy</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <CheckCircle className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1">
              {getMetricTrend(systemMetrics.successRate, 95)}
              <span className="text-xs text-gray-500">target 95%</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Avg Time</p>
                <p className="text-2xl font-bold text-purple-900 transition-all duration-300">
                  {systemMetrics.avgProcessingTime.toFixed(1)}s
                </p>
                <p className="text-xs text-gray-500">processing</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1">
              {getMetricTrend(5 - systemMetrics.avgProcessingTime, 3)}
              <span className="text-xs text-gray-500">target &lt;3s</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Workflow Nodes Live Status */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="w-5 h-5 text-purple-600" />
            Workflow Nodes Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {workflowNodes.map((node) => (
              <div
                key={node.id}
                className="p-4 border border-gray-200 rounded-lg bg-purple-50/50 transition-all duration-500"
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    {getStatusIcon(node.status)}
                    <div>
                      <h4 className="font-semibold text-gray-900">{node.name}</h4>
                      <span className="text-xs text-purple-600 font-medium">
                        {node.status.toUpperCase()}
                      </span>
                    </div>
                  </div>
                  <Badge
                    variant="outline"
                    className="border-purple-200 bg-purple-50 text-purple-700"
                  >
                    Node ID: {node.id}
                  </Badge>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Throughput</p>
                    <p className="text-lg font-bold text-purple-900 transition-all duration-300">
                      {node.throughput}
                    </p>
                    <p className="text-xs text-gray-500">/hr</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Queue</p>
                    <p className="text-lg font-bold text-purple-900 transition-all duration-300">
                      {node.queueDepth}
                    </p>
                    <p className="text-xs text-gray-500">items</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Avg Time</p>
                    <p className="text-lg font-bold text-purple-900 transition-all duration-300">
                      {node.avgTime.toFixed(1)}s
                    </p>
                    <p className="text-xs text-gray-500">process</p>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Confidence</p>
                    <p className="text-lg font-bold text-purple-900 transition-all duration-300">
                      {node.confidence.toFixed(1)}%
                    </p>
                    <div className="mt-1">
                      <Progress value={node.confidence} className="h-1.5" />
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-xs text-gray-500">Success</p>
                    <p className="text-lg font-bold text-purple-900 transition-all duration-300">
                      {node.successRate.toFixed(1)}%
                    </p>
                    <div className="mt-1">
                      <Progress value={node.successRate} className="h-1.5" />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* System Health & Performance */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Cpu className="w-5 h-5 text-purple-600" />
              System Health
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">System Load</span>
              <div className="flex items-center gap-2">
                <Progress value={systemMetrics.systemLoad} className="w-24 h-2" />
                <span className="text-sm font-bold text-purple-900">
                  {systemMetrics.systemLoad}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Network Latency</span>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-purple-900">
                  {systemMetrics.networkLatency}ms
                </span>
                {systemMetrics.networkLatency < 50 ? (
                  <CheckCircle className="w-4 h-4 text-green-500" />
                ) : (
                  <AlertTriangle className="w-4 h-4 text-amber-500" />
                )}
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Active Nodes</span>
              <span className="text-sm font-bold text-purple-900">
                {systemMetrics.activeNodes}/6
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Total Processed</span>
              <span className="text-sm font-bold text-purple-900">
                {systemMetrics.totalProcessed.toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="w-5 h-5 text-purple-600" />
              Quality Metrics
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Overall Confidence</span>
              <div className="flex items-center gap-2">
                <Progress value={systemMetrics.confidence} className="w-24 h-2" />
                <span className="text-sm font-bold text-purple-900">
                  {systemMetrics.confidence.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-sm text-gray-600">Error Rate</span>
              <div className="flex items-center gap-2">
                <Progress value={systemMetrics.errorRate} className="w-24 h-2" />
                <span className="text-sm font-bold text-red-600">
                  {systemMetrics.errorRate.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-gray-200">
              <div className="text-xs text-gray-500 mb-2">Quality Thresholds:</div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span>Success Rate</span>
                  <span className="text-green-600">≥95% ✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Confidence</span>
                  <span className="text-green-600">≥90% ✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Error Rate</span>
                  <span className="text-green-600">≤5% ✓</span>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Action Panel */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Settings className="w-5 h-5 text-purple-600" />
            Operations Control
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex gap-2 flex-wrap">
            <Button variant="outline" size="sm">
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh All
            </Button>
            <Button variant="outline" size="sm">
              <Eye className="w-4 h-4 mr-2" />
              Detailed View
            </Button>
            <Button variant="outline" size="sm">
              <BarChart3 className="w-4 h-4 mr-2" />
              Analytics
            </Button>
            <Button variant="outline" size="sm">
              <AlertCircle className="w-4 h-4 mr-2" />
              Alerts
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

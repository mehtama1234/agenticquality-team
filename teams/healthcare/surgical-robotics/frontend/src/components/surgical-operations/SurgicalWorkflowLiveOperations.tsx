import React, { useEffect, useState } from 'react';
import { useLiveData } from '../../data/hooks/useLiveData';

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
import { Button } from '../ui/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/Card';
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

export function SurgicalWorkflowLiveOperations() {
  const [isLive, setIsLive] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(2000);
  const [selectedTimeRange, setSelectedTimeRange] = useState('1h');

  // Main system metrics
  const [systemMetrics, setSystemMetrics] = useState<LiveMetrics>({
    throughput: 234,
    queueDepth: 8,
    avgProcessingTime: 1.8,
    successRate: 98.9,
    errorRate: 1.1,
    totalProcessed: 12456,
    activeNodes: 5,
    confidence: 96.7,
    systemLoad: 54,
    networkLatency: 32,
  });

  // Individual workflow nodes
  const [workflowNodes, setWorkflowNodes] = useState<WorkflowNode[]>([
    {
      id: 'risk-detection',
      name: 'Risk Detection',
      status: 'processing',
      throughput: 78,
      queueDepth: 2,
      avgTime: 1.4,
      confidence: 97.8,
      successRate: 98.5,
    },
    {
      id: 'procedure-analysis',
      name: 'Procedure Analysis',
      status: 'processing',
      throughput: 65,
      queueDepth: 3,
      avgTime: 2.1,
      confidence: 95.2,
      successRate: 97.1,
    },
    {
      id: 'perimeter-monitoring',
      name: 'Perimeter Monitoring',
      status: 'processing',
      throughput: 54,
      queueDepth: 1,
      avgTime: 1.2,
      confidence: 98.9,
      successRate: 99.2,
    },
    {
      id: 'incident-response',
      name: 'Incident Response',
      status: 'processing',
      throughput: 12,
      queueDepth: 4,
      avgTime: 8.5,
      confidence: 99.1,
      successRate: 98.8,
    },
    {
      id: 'alert-management',
      name: 'Alert Management',
      status: 'processing',
      throughput: 45,
      queueDepth: 1,
      avgTime: 0.6,
      confidence: 99.8,
      successRate: 99.4,
    },
    {
      id: 'surgical-reporting',
      name: 'Surgical Reporting',
      status: 'complete',
      throughput: 38,
      queueDepth: 0,
      avgTime: 0.9,
      confidence: 100,
      successRate: 99.9,
    },
  ]);

  // Live data integration
  const { metrics, systemMetrics: liveSystemMetrics, workflowMetrics, isConnected, error } = useLiveData();

  // Live data updates - integrate with useLiveData hook
  useEffect(() => {
    if (!isLive || !metrics || !liveSystemMetrics) return;

    // Update system metrics from live data
    setSystemMetrics((prev) => ({
      ...prev,
      throughput: metrics.throughput,
      queueDepth: metrics.queueDepth,
      avgProcessingTime: metrics.avgProcessingTime,
      successRate: metrics.successRate,
      errorRate: metrics.errorRate,
      totalProcessed: metrics.totalProcessed,
      confidence: metrics.confidence,
      systemLoad: liveSystemMetrics.systemLoad,
      networkLatency: liveSystemMetrics.networkLatency,
    }));

    // Update workflow nodes from live workflow metrics
    if (workflowMetrics && workflowMetrics.length > 0) {
      setWorkflowNodes((prev) =>
        prev.map((node, index) => {
          const liveNodeMetric = workflowMetrics[index];
          if (liveNodeMetric) {
            return {
              ...node,
              throughput: liveNodeMetric.throughput,
              queueDepth: liveNodeMetric.queueDepth,
              avgTime: liveNodeMetric.avgTime,
              confidence: liveNodeMetric.confidence,
              successRate: liveNodeMetric.successRate,
              status: liveNodeMetric.status as 'processing' | 'waiting' | 'complete' | 'error',
            };
          }
          return node;
        })
      );
    }
  }, [isLive, metrics, liveSystemMetrics, workflowMetrics]);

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
              Surgical Workflow Live Operations
            </h2>
            <p className="text-sm text-gray-500">
              Real-time surgical monitoring and risk response metrics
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
                <p className="text-xs text-gray-500">Risk Detection</p>
                <p className="text-2xl font-bold text-purple-900 transition-all duration-300">
                  {systemMetrics.throughput}
                </p>
                <p className="text-xs text-gray-500">events/hr</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1">
              {getMetricTrend(systemMetrics.throughput, 200)}
              <span className="text-xs text-gray-500">vs baseline</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Active Alerts</p>
                <p className="text-2xl font-bold text-purple-900 transition-all duration-300">
                  {systemMetrics.queueDepth}
                </p>
                <p className="text-xs text-gray-500">pending</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Users className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1">
              {getMetricTrend(15 - systemMetrics.queueDepth, 10)}
              <span className="text-xs text-gray-500">optimal range</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-white border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-gray-500">Detection Rate</p>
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
                <p className="text-xs text-gray-500">Response Time</p>
                <p className="text-2xl font-bold text-purple-900 transition-all duration-300">
                  {systemMetrics.avgProcessingTime.toFixed(1)}s
                </p>
                <p className="text-xs text-gray-500">avg response</p>
              </div>
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <Clock className="w-6 h-6 text-purple-600" />
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1">
              {getMetricTrend(3 - systemMetrics.avgProcessingTime, 2)}
              <span className="text-xs text-gray-500">target &lt;2s</span>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Workflow Nodes Live Status */}
      <Card className="bg-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Network className="w-5 h-5 text-purple-600" />
            Surgical Workflow Nodes Status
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
                {systemMetrics.activeNodes}/5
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
              Surgical Metrics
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
              <span className="text-sm text-gray-600">False Positive Rate</span>
              <div className="flex items-center gap-2">
                <Progress value={systemMetrics.errorRate} className="w-24 h-2" />
                <span className="text-sm font-bold text-red-600">
                  {systemMetrics.errorRate.toFixed(1)}%
                </span>
              </div>
            </div>
            <div className="pt-2 border-t border-gray-200">
              <div className="text-xs text-gray-500 mb-2">Surgical Thresholds:</div>
              <div className="space-y-1 text-xs">
                <div className="flex justify-between">
                  <span>Detection Rate</span>
                  <span className="text-green-600">≥95% ✓</span>
                </div>
                <div className="flex justify-between">
                  <span>Confidence</span>
                  <span className="text-green-600">≥90% ✓</span>
                </div>
                <div className="flex justify-between">
                  <span>False Positive</span>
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
            Surgical Operations Control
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
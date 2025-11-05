/**
 * Video Processing Intelligence Center
 *
 * Advanced video annotation analytics with real-time processing monitoring
 * Computer vision model performance, storage optimization, and frame-level analysis
 */

import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Brain,
  Camera,
  Clock,
  Cpu,
  Database,
  Download,
  Eye,
  FastForward,
  Film,
  Gauge,
  HardDrive,
  LineChart,
  Monitor,
  Pause,
  Play,
  PlayCircle,
  RefreshCw,
  Settings,
  Smartphone,
  Target,
  TrendingUp,
  TrendingDown,
  Workflow,
  Upload,
  Video,
  Wifi,
  Zap,
  Layers,
  Grid,
  Maximize2,
  Minimize2,
  RotateCw,
  Save,
  Share,
  Filter,
  Search,
  Calendar,
  Users,
  CheckCircle,
  XCircle,
  AlertCircle,
  Hash,
  Percent,
  Timer,
  ArrowUp,
  ArrowDown,
  Minus,
  Plus,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileVideo,
  SkipForward,
  SkipBack,
  Volume2,
  VolumeX,
  Headphones,
  Mic,
  MicOff,
  Radio,
  Waves,
  Signal,
  Network,
  Server,
  CloudDownload,
  CloudUpload,
  Folder,
  FolderOpen,
  MoreVertical
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
  Line,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  ComposedChart,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter
} from 'recharts';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Video Processing Interfaces
interface VideoQualityMetrics {
  resolution: {
    '4K': number;
    '1080p': number;
    '720p': number;
    '480p': number;
    other: number;
  };
  bitrate: {
    high: number;
    medium: number;
    low: number;
    average: number;
  };
  frameRate: {
    '60fps': number;
    '30fps': number;
    '24fps': number;
    variable: number;
  };
  duration: {
    short: number; // < 1 min
    medium: number; // 1-10 min
    long: number; // > 10 min
    average: number; // seconds
  };
  compressionRatio: number;
  qualityScore: number;
}

interface FrameAnnotationData {
  videoId: string;
  totalFrames: number;
  annotatedFrames: number;
  accuracy: number;
  objectsDetected: number;
  annotationDensity: number; // annotations per frame
  temporalConsistency: number;
  processingTime: number;
  errorRate: number;
}

interface ProcessingSpeedData {
  stage: string;
  averageTime: number;
  throughput: number; // videos per hour
  queueDepth: number;
  utilization: number;
  bottleneck: boolean;
}

interface StorageOptimizationData {
  totalStorage: number; // GB
  usedStorage: number; // GB
  compressionSavings: number; // GB
  archiveStorage: number; // GB
  distributionByFormat: {
    mp4: number;
    avi: number;
    mov: number;
    webm: number;
    other: number;
  };
  costOptimization: number; // $ saved
}

interface ComputerVisionMetrics {
  modelName: string;
  version: string;
  accuracy: number;
  precision: number;
  recall: number;
  f1Score: number;
  inferenceTime: number; // ms
  memoryUsage: number; // MB
  confidenceDistribution: number[];
  falsePositiveRate: number;
  falseNegativeRate: number;
  modelDrift: number;
  lastTrained: string;
}

interface RealTimeProcessing {
  liveStreams: number;
  processingLatency: number; // ms
  bufferUtilization: number;
  bandwidth: number; // Mbps
  droppedFrames: number;
  qualityAdaptation: boolean;
  edgeNodes: number;
  totalThroughput: number;
}

export const VideoProcessingIntelligenceCenter: React.FC = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [selectedMetric, setSelectedMetric] = useState('overview');
  const [isLiveProcessing, setIsLiveProcessing] = useState(true);
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview']);
  const [selectedVideoFormat, setSelectedVideoFormat] = useState('all');

  // Video Quality Metrics
  const videoQualityMetrics: VideoQualityMetrics = {
    resolution: {
      '4K': 15,
      '1080p': 45,
      '720p': 30,
      '480p': 8,
      other: 2
    },
    bitrate: {
      high: 25, // %
      medium: 60,
      low: 15,
      average: 8.5 // Mbps
    },
    frameRate: {
      '60fps': 20,
      '30fps': 65,
      '24fps': 12,
      variable: 3
    },
    duration: {
      short: 40, // %
      medium: 45,
      long: 15,
      average: 180 // seconds
    },
    compressionRatio: 0.75,
    qualityScore: 87.3
  };

  // Frame Annotation Data
  const frameAnnotationData: FrameAnnotationData[] = [
    {
      videoId: 'vid_001',
      totalFrames: 1800,
      annotatedFrames: 1650,
      accuracy: 94.2,
      objectsDetected: 2340,
      annotationDensity: 1.3,
      temporalConsistency: 89.1,
      processingTime: 45,
      errorRate: 5.8
    },
    {
      videoId: 'vid_002',
      totalFrames: 3600,
      annotatedFrames: 3420,
      accuracy: 91.8,
      objectsDetected: 4580,
      annotationDensity: 1.27,
      temporalConsistency: 92.3,
      processingTime: 78,
      errorRate: 8.2
    },
    {
      videoId: 'vid_003',
      totalFrames: 900,
      annotatedFrames: 885,
      accuracy: 96.5,
      objectsDetected: 1120,
      annotationDensity: 1.24,
      temporalConsistency: 94.7,
      processingTime: 22,
      errorRate: 3.5
    }
  ];

  // Processing Speed Data
  const processingSpeedData: ProcessingSpeedData[] = [
    {
      stage: 'Video Ingestion',
      averageTime: 2.3,
      throughput: 450,
      queueDepth: 12,
      utilization: 78,
      bottleneck: false
    },
    {
      stage: 'Frame Extraction',
      averageTime: 8.7,
      throughput: 180,
      queueDepth: 25,
      utilization: 85,
      bottleneck: false
    },
    {
      stage: 'Object Detection',
      averageTime: 45.2,
      throughput: 35,
      queueDepth: 48,
      utilization: 92,
      bottleneck: true
    },
    {
      stage: 'Annotation Review',
      averageTime: 15.8,
      throughput: 85,
      queueDepth: 18,
      utilization: 68,
      bottleneck: false
    },
    {
      stage: 'Quality Validation',
      averageTime: 6.5,
      throughput: 220,
      queueDepth: 8,
      utilization: 55,
      bottleneck: false
    },
    {
      stage: 'Export & Delivery',
      averageTime: 3.2,
      throughput: 380,
      queueDepth: 5,
      utilization: 42,
      bottleneck: false
    }
  ];

  // Storage Optimization Data
  const storageOptimizationData: StorageOptimizationData = {
    totalStorage: 2500, // GB
    usedStorage: 1850, // GB
    compressionSavings: 480, // GB
    archiveStorage: 650, // GB
    distributionByFormat: {
      mp4: 65,
      avi: 15,
      mov: 12,
      webm: 6,
      other: 2
    },
    costOptimization: 18500 // $ saved
  };

  // Computer Vision Metrics
  const computerVisionMetrics: ComputerVisionMetrics[] = [
    {
      modelName: 'YOLOv5-Custom',
      version: '2.1.3',
      accuracy: 94.2,
      precision: 91.8,
      recall: 88.9,
      f1Score: 90.3,
      inferenceTime: 125,
      memoryUsage: 2048,
      confidenceDistribution: [5, 8, 12, 25, 30, 20],
      falsePositiveRate: 8.2,
      falseNegativeRate: 11.1,
      modelDrift: 2.3,
      lastTrained: '2024-01-15'
    },
    {
      modelName: 'RCNN-FastTrack',
      version: '1.8.2',
      accuracy: 89.7,
      precision: 94.1,
      recall: 85.2,
      f1Score: 89.4,
      inferenceTime: 340,
      memoryUsage: 4096,
      confidenceDistribution: [3, 6, 18, 28, 32, 13],
      falsePositiveRate: 5.9,
      falseNegativeRate: 14.8,
      modelDrift: 1.8,
      lastTrained: '2024-01-10'
    }
  ];

  // Real-time Processing Data
  const realTimeProcessing: RealTimeProcessing = {
    liveStreams: 24,
    processingLatency: 180, // ms
    bufferUtilization: 68,
    bandwidth: 450, // Mbps
    droppedFrames: 12,
    qualityAdaptation: true,
    edgeNodes: 8,
    totalThroughput: 1200
  };

  // Time series data for performance trends
  const performanceTrendData = [
    { time: '00:00', accuracy: 92.1, throughput: 145, latency: 210 },
    { time: '04:00', accuracy: 93.4, throughput: 156, latency: 195 },
    { time: '08:00', accuracy: 94.8, throughput: 178, latency: 175 },
    { time: '12:00', accuracy: 91.2, throughput: 165, latency: 188 },
    { time: '16:00', accuracy: 95.1, throughput: 182, latency: 168 },
    { time: '20:00', accuracy: 93.7, throughput: 171, latency: 183 },
    { time: '24:00', accuracy: 94.2, throughput: 175, latency: 180 }
  ];

  // Quality distribution data
  const qualityDistributionData = [
    { quality: 'Excellent', count: 245, percentage: 49 },
    { quality: 'Good', count: 180, percentage: 36 },
    { quality: 'Fair', count: 55, percentage: 11 },
    { quality: 'Poor', count: 20, percentage: 4 }
  ];

  const COLORS = ['#22c55e', '#3b82f6', '#f59e0b', '#ef4444'];

  const getUtilizationColor = (utilization: number) => {
    if (utilization >= 90) return 'text-purple-600 bg-purple-50';
    if (utilization >= 75) return 'text-purple-400 bg-purple-50';
    if (utilization >= 50) return 'text-purple-600 bg-purple-50';
    return 'text-purple-600 bg-purple-50';
  };

  const getQualityColor = (score: number) => {
    if (score >= 95) return 'text-purple-600';
    if (score >= 85) return 'text-purple-600';
    if (score >= 75) return 'text-purple-400';
    return 'text-purple-600';
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl">
            <Video className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Video Processing Intelligence Center</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>Advanced Video Analytics</span>
              <span>•</span>
              <span>Computer Vision Performance</span>
              <span>•</span>
              <span>Real-time Processing Monitoring</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedVideoFormat}
            onChange={(e) => setSelectedVideoFormat(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Formats</option>
            <option value="mp4">MP4</option>
            <option value="avi">AVI</option>
            <option value="mov">MOV</option>
            <option value="webm">WebM</option>
          </select>

          <select
            value={selectedTimeRange}
            onChange={(e) => setSelectedTimeRange(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="1h">Last Hour</option>
            <option value="24h">Last 24 Hours</option>
            <option value="7d">Last 7 Days</option>
            <option value="30d">Last 30 Days</option>
          </select>

          <Button
            onClick={() => setIsLiveProcessing(!isLiveProcessing)}
            variant={isLiveProcessing ? 'default' : 'outline'}
            size="sm"
            className="flex items-center gap-2"
          >
            {isLiveProcessing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isLiveProcessing ? 'Pause' : 'Resume'} Live
          </Button>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Video className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Videos Processed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {frameAnnotationData.length * 167}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Accuracy</p>
                <p className={`text-2xl font-bold ${getQualityColor(videoQualityMetrics.qualityScore)}`}>
                  {videoQualityMetrics.qualityScore}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Zap className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Processing Speed</p>
                <p className="text-2xl font-bold text-gray-900">
                  {Math.round(processingSpeedData.reduce((sum, s) => sum + s.throughput, 0) / processingSpeedData.length)}/hr
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Timer className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Latency</p>
                <p className="text-2xl font-bold text-gray-900">
                  {realTimeProcessing.processingLatency}ms
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Database className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Storage Saved</p>
                <p className="text-2xl font-bold text-gray-900">
                  {storageOptimizationData.compressionSavings}GB
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Real-time Processing Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Radio className="w-5 h-5 text-purple-600" />
              Real-time Processing Status
              {isLiveProcessing && (
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse ml-2"></div>
              )}
            </CardTitle>
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <span>{realTimeProcessing.liveStreams} active streams</span>
              <span>•</span>
              <span>{realTimeProcessing.edgeNodes} edge nodes</span>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Processing Latency */}
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center gap-2 mb-3">
                <Clock className="w-4 h-4 text-purple-600" />
                <h4 className="font-medium text-gray-900">Processing Latency</h4>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {realTimeProcessing.processingLatency}ms
              </div>
              <div className="text-sm text-gray-600">Target: {'<'}200ms</div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    realTimeProcessing.processingLatency < 200 ? 'bg-purple-500' : 'bg-purple-500'
                  }`}
                  style={{ width: `${Math.min((realTimeProcessing.processingLatency / 300) * 100, 100)}%` }}
                />
              </div>
            </div>

            {/* Buffer Utilization */}
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center gap-2 mb-3">
                <Activity className="w-4 h-4 text-purple-600" />
                <h4 className="font-medium text-gray-900">Buffer Utilization</h4>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {realTimeProcessing.bufferUtilization}%
              </div>
              <div className="text-sm text-gray-600">Optimal: 60-80%</div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${realTimeProcessing.bufferUtilization}%` }}
                />
              </div>
            </div>

            {/* Bandwidth Usage */}
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center gap-2 mb-3">
                <Network className="w-4 h-4 text-purple-600" />
                <h4 className="font-medium text-gray-900">Bandwidth Usage</h4>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {realTimeProcessing.bandwidth} Mbps
              </div>
              <div className="text-sm text-gray-600">Capacity: 1000 Mbps</div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${(realTimeProcessing.bandwidth / 1000) * 100}%` }}
                />
              </div>
            </div>

            {/* Throughput */}
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center gap-2 mb-3">
                <TrendingUp className="w-4 h-4 text-purple-400" />
                <h4 className="font-medium text-gray-900">Total Throughput</h4>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {realTimeProcessing.totalThroughput}
              </div>
              <div className="text-sm text-gray-600">frames/sec</div>
              <div className="flex items-center gap-1 mt-2 text-sm">
                <ArrowUp className="w-3 h-3 text-purple-600" />
                <span className="text-purple-600 font-medium">+12%</span>
                <span className="text-gray-600">vs last hour</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Video Quality Assessment */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quality Distribution */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Gauge className="w-5 h-5 text-purple-600" />
              Video Quality Distribution
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={qualityDistributionData}
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  fill="#8884d8"
                  dataKey="count"
                  label={({ quality, percentage }) => `${quality}: ${percentage}%`}
                >
                  {qualityDistributionData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Resolution & Format Analysis */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Monitor className="w-5 h-5 text-purple-600" />
              Resolution & Format Analysis
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* Resolution Distribution */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Resolution Distribution</h4>
                <div className="space-y-2">
                  {Object.entries(videoQualityMetrics.resolution).map(([resolution, percentage]) => (
                    <div key={resolution} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{resolution}</span>
                      <div className="flex items-center gap-2 flex-1 ml-4">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-500 h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-8">{percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Format Distribution */}
              <div>
                <h4 className="font-medium text-gray-900 mb-3">Format Distribution</h4>
                <div className="space-y-2">
                  {Object.entries(storageOptimizationData.distributionByFormat).map(([format, percentage]) => (
                    <div key={format} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600 uppercase">{format}</span>
                      <div className="flex items-center gap-2 flex-1 ml-4">
                        <div className="flex-1 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-500 h-2 rounded-full"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium text-gray-900 w-8">{percentage}%</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Processing Pipeline Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Workflow className="w-5 h-5 text-purple-600" />
            Processing Pipeline Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {processingSpeedData.map((stage, index) => (
              <motion.div
                key={stage.stage}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 rounded-lg border ${
                  stage.bottleneck ? 'border-purple-200 bg-purple-50' : 'border-gray-200 bg-white'
                }`}
              >
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
                      stage.bottleneck ? 'bg-purple-100' : 'bg-gray-100'
                    }`}>
                      {index === 0 && <Upload className="w-4 h-4 text-gray-600" />}
                      {index === 1 && <Grid className="w-4 h-4 text-gray-600" />}
                      {index === 2 && <Eye className="w-4 h-4 text-gray-600" />}
                      {index === 3 && <CheckCircle className="w-4 h-4 text-gray-600" />}
                      {index === 4 && <Target className="w-4 h-4 text-gray-600" />}
                      {index === 5 && <Download className="w-4 h-4 text-gray-600" />}
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{stage.stage}</h4>
                      {stage.bottleneck && (
                        <p className="text-sm text-purple-600 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          Bottleneck detected
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-lg font-bold text-gray-900">{stage.throughput}/hr</div>
                    <div className="text-sm text-gray-500">throughput</div>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Avg Time</p>
                    <p className="text-sm font-semibold">{stage.averageTime} min</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Queue Depth</p>
                    <p className="text-sm font-semibold">{stage.queueDepth} items</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Utilization</p>
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${
                        stage.utilization >= 90 ? 'text-purple-600' :
                        stage.utilization >= 75 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {stage.utilization}%
                      </span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Status</p>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          stage.utilization >= 90 ? 'bg-purple-500' :
                          stage.utilization >= 75 ? 'bg-purple-500' : 'bg-purple-500'
                        }`}
                        style={{ width: `${stage.utilization}%` }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Frame-Level Annotation Analysis */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Layers className="w-5 h-5 text-purple-600" />
            Frame-Level Annotation Analysis
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {frameAnnotationData.map((video, index) => (
              <motion.div
                key={video.videoId}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Film className="w-4 h-4 text-purple-600" />
                    </div>
                    <div>
                      <h4 className="font-medium text-gray-900">{video.videoId}</h4>
                      <p className="text-sm text-gray-600">
                        {video.annotatedFrames}/{video.totalFrames} frames annotated
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className={`text-lg font-bold ${getQualityColor(video.accuracy)}`}>
                      {video.accuracy}%
                    </div>
                    <div className="text-xs text-gray-500">Accuracy</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Objects Detected</p>
                    <p className="text-sm font-semibold">{video.objectsDetected.toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Annotation Density</p>
                    <p className="text-sm font-semibold">{video.annotationDensity}/frame</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Temporal Consistency</p>
                    <p className="text-sm font-semibold">{video.temporalConsistency}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Processing Time</p>
                    <p className="text-sm font-semibold">{video.processingTime} min</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Error Rate</p>
                    <p className="text-sm font-semibold text-purple-600">{video.errorRate}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Completion</p>
                    <div className="w-full bg-gray-200 rounded-full h-2 mt-1">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${(video.annotatedFrames / video.totalFrames) * 100}%` }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Computer Vision Model Performance */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-600" />
            Computer Vision Model Performance
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {computerVisionMetrics.map((model, index) => (
              <motion.div
                key={model.modelName}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="p-4 bg-white rounded-lg border"
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h4 className="font-medium text-gray-900">{model.modelName}</h4>
                    <p className="text-sm text-gray-600">v{model.version} • Trained: {model.lastTrained}</p>
                  </div>
                  <div className="text-right">
                    <div className={`text-xl font-bold ${getQualityColor(model.accuracy)}`}>
                      {model.accuracy}%
                    </div>
                    <div className="text-xs text-gray-500">Accuracy</div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Precision</p>
                    <p className="text-sm font-semibold">{model.precision}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Recall</p>
                    <p className="text-sm font-semibold">{model.recall}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">F1 Score</p>
                    <p className="text-sm font-semibold">{model.f1Score}%</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide">Inference Time</p>
                    <p className="text-sm font-semibold">{model.inferenceTime}ms</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Memory Usage</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-500 h-2 rounded-full"
                          style={{ width: `${(model.memoryUsage / 8192) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold">{model.memoryUsage}MB</span>
                    </div>
                  </div>
                  <div>
                    <p className="text-xs text-gray-600 uppercase tracking-wide mb-1">Model Drift</p>
                    <div className="flex items-center gap-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            model.modelDrift < 5 ? 'bg-purple-500' : 'bg-purple-500'
                          }`}
                          style={{ width: `${(model.modelDrift / 10) * 100}%` }}
                        />
                      </div>
                      <span className="text-sm font-semibold">{model.modelDrift}%</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">False Positive Rate</span>
                    <span className="font-semibold text-purple-400">{model.falsePositiveRate}%</span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">False Negative Rate</span>
                    <span className="font-semibold text-purple-600">{model.falseNegativeRate}%</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Storage Optimization */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HardDrive className="w-5 h-5 text-purple-600" />
            Storage Optimization & Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Total Storage */}
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center gap-2 mb-3">
                <Database className="w-4 h-4 text-purple-600" />
                <h4 className="font-medium text-gray-900">Total Storage</h4>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {storageOptimizationData.totalStorage} GB
              </div>
              <div className="text-sm text-gray-600">
                {storageOptimizationData.usedStorage} GB used ({Math.round((storageOptimizationData.usedStorage / storageOptimizationData.totalStorage) * 100)}%)
              </div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${(storageOptimizationData.usedStorage / storageOptimizationData.totalStorage) * 100}%` }}
                />
              </div>
            </div>

            {/* Compression Savings */}
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center gap-2 mb-3">
                <RefreshCw className="w-4 h-4 text-purple-600" />
                <h4 className="font-medium text-gray-900">Compression Savings</h4>
              </div>
              <div className="text-2xl font-bold text-purple-600 mb-1">
                {storageOptimizationData.compressionSavings} GB
              </div>
              <div className="text-sm text-gray-600">
                {Math.round((storageOptimizationData.compressionSavings / storageOptimizationData.totalStorage) * 100)}% space saved
              </div>
              <div className="flex items-center gap-1 mt-2 text-sm">
                <TrendingUp className="w-3 h-3 text-purple-600" />
                <span className="text-purple-600 font-medium">+8%</span>
                <span className="text-gray-600">this month</span>
              </div>
            </div>

            {/* Archive Storage */}
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center gap-2 mb-3">
                <Folder className="w-4 h-4 text-purple-600" />
                <h4 className="font-medium text-gray-900">Archive Storage</h4>
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">
                {storageOptimizationData.archiveStorage} GB
              </div>
              <div className="text-sm text-gray-600">
                Cold storage tier
              </div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-500 h-2 rounded-full"
                  style={{ width: `${(storageOptimizationData.archiveStorage / storageOptimizationData.totalStorage) * 100}%` }}
                />
              </div>
            </div>

            {/* Cost Optimization */}
            <div className="p-4 bg-white rounded-lg border">
              <div className="flex items-center gap-2 mb-3">
                <Target className="w-4 h-4 text-purple-400" />
                <h4 className="font-medium text-gray-900">Cost Savings</h4>
              </div>
              <div className="text-2xl font-bold text-purple-400 mb-1">
                ${storageOptimizationData.costOptimization.toLocaleString()}
              </div>
              <div className="text-sm text-gray-600">
                Annual savings
              </div>
              <div className="flex items-center gap-1 mt-2 text-sm">
                <TrendingUp className="w-3 h-3 text-purple-600" />
                <span className="text-purple-600 font-medium">+15%</span>
                <span className="text-gray-600">vs last year</span>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Performance Trends */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <LineChart className="w-5 h-5 text-purple-600" />
            24-Hour Performance Trends
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={400}>
            <ComposedChart data={performanceTrendData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis yAxisId="left" />
              <YAxis yAxisId="right" orientation="right" />
              <Tooltip />
              <Legend />
              <Area
                yAxisId="left"
                type="monotone"
                dataKey="accuracy"
                fill="#22c55e"
                stroke="#16a34a"
                fillOpacity={0.3}
                name="Accuracy %"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="throughput"
                stroke="#3b82f6"
                strokeWidth={2}
                name="Throughput (videos/hr)"
              />
              <Line
                yAxisId="right"
                type="monotone"
                dataKey="latency"
                stroke="#ef4444"
                strokeWidth={2}
                name="Latency (ms)"
              />
            </ComposedChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
};
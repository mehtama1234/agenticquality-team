import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Video,
  Play,
  Pause,
  Eye,
  Clock,
  Target,
  Activity,
  BarChart3,
  Zap,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  FileText,
  Filter,
  Search,
  ChevronRight,
  ChevronDown,
  Maximize2,
  RotateCcw,
  FastForward
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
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
  Cell
} from 'recharts';

interface FrameAnnotationData {
  videoId: string;
  videoName: string;
  totalFrames: number;
  annotatedFrames: number;
  accuracy: number;
  objectsDetected: number;
  annotationDensity: number;
  temporalConsistency: number;
  processingTime: number; // minutes
  errorRate: number;
  completionPercentage: number;
  status: 'processing' | 'completed' | 'review' | 'failed';
  frameDetails: FrameDetail[];
  qualityMetrics: QualityMetric[];
}

interface FrameDetail {
  frameNumber: number;
  timestamp: number; // seconds
  objectCount: number;
  annotationScore: number;
  confidence: number;
  issues: string[];
  processingTime: number; // milliseconds
}

interface QualityMetric {
  frameNumber: number;
  accuracy: number;
  confidence: number;
  consistency: number;
  errorType?: string;
}

interface FrameLevelAnnotationAnalysisProps {
  className?: string;
}

export const FrameLevelAnnotationAnalysis: React.FC<FrameLevelAnnotationAnalysisProps> = ({
  className = ''
}) => {
  const [selectedVideo, setSelectedVideo] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'overview' | 'detailed' | 'timeline'>('overview');
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview']);

  // Frame-level annotation data based on your example
  const frameAnnotationData: FrameAnnotationData[] = [
    {
      videoId: 'vid_001',
      videoName: 'Security Camera Feed A - Entrance',
      totalFrames: 1800,
      annotatedFrames: 1650,
      accuracy: 94.2,
      objectsDetected: 2340,
      annotationDensity: 1.3,
      temporalConsistency: 89.1,
      processingTime: 45,
      errorRate: 5.8,
      completionPercentage: 91.7,
      status: 'completed',
      frameDetails: Array.from({ length: 50 }, (_, i) => ({
        frameNumber: i * 36, // Every 36th frame for sample
        timestamp: i * 1.5,
        objectCount: Math.floor(Math.random() * 5) + 1,
        annotationScore: 85 + Math.random() * 15,
        confidence: 80 + Math.random() * 20,
        issues: Math.random() > 0.8 ? ['Low confidence detection'] : [],
        processingTime: 50 + Math.random() * 100
      })),
      qualityMetrics: Array.from({ length: 50 }, (_, i) => ({
        frameNumber: i * 36,
        accuracy: 90 + Math.random() * 10,
        confidence: 85 + Math.random() * 15,
        consistency: 85 + Math.random() * 15,
        errorType: Math.random() > 0.9 ? 'false_positive' : undefined
      }))
    },
    {
      videoId: 'vid_002',
      videoName: 'Security Camera Feed B - Parking Lot',
      totalFrames: 3600,
      annotatedFrames: 3420,
      accuracy: 91.8,
      objectsDetected: 4580,
      annotationDensity: 1.27,
      temporalConsistency: 92.3,
      processingTime: 78,
      errorRate: 8.2,
      completionPercentage: 95.0,
      status: 'completed',
      frameDetails: Array.from({ length: 60 }, (_, i) => ({
        frameNumber: i * 60,
        timestamp: i * 2.5,
        objectCount: Math.floor(Math.random() * 7) + 1,
        annotationScore: 80 + Math.random() * 20,
        confidence: 75 + Math.random() * 25,
        issues: Math.random() > 0.7 ? ['Motion blur detected'] : [],
        processingTime: 60 + Math.random() * 120
      })),
      qualityMetrics: Array.from({ length: 60 }, (_, i) => ({
        frameNumber: i * 60,
        accuracy: 88 + Math.random() * 12,
        confidence: 80 + Math.random() * 20,
        consistency: 88 + Math.random() * 12,
        errorType: Math.random() > 0.85 ? 'occlusion' : undefined
      }))
    },
    {
      videoId: 'vid_003',
      videoName: 'Security Camera Feed C - Corridor',
      totalFrames: 900,
      annotatedFrames: 885,
      accuracy: 96.5,
      objectsDetected: 1120,
      annotationDensity: 1.24,
      temporalConsistency: 94.7,
      processingTime: 22,
      errorRate: 3.5,
      completionPercentage: 98.3,
      status: 'completed',
      frameDetails: Array.from({ length: 30 }, (_, i) => ({
        frameNumber: i * 30,
        timestamp: i * 1.0,
        objectCount: Math.floor(Math.random() * 3) + 1,
        annotationScore: 92 + Math.random() * 8,
        confidence: 90 + Math.random() * 10,
        issues: Math.random() > 0.9 ? ['Low light conditions'] : [],
        processingTime: 30 + Math.random() * 50
      })),
      qualityMetrics: Array.from({ length: 30 }, (_, i) => ({
        frameNumber: i * 30,
        accuracy: 94 + Math.random() * 6,
        confidence: 90 + Math.random() * 10,
        consistency: 92 + Math.random() * 8,
        errorType: Math.random() > 0.95 ? 'low_light' : undefined
      }))
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'bg-purple-100 text-purple-800';
      case 'processing': return 'bg-purple-200 text-purple-900';
      case 'review': return 'bg-purple-50 text-purple-700';
      case 'failed': return 'bg-purple-75 text-purple-600';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-purple-600" />;
      case 'processing': return <RotateCcw className="w-4 h-4 text-purple-600 animate-spin" />;
      case 'review': return <Eye className="w-4 h-4 text-purple-600" />;
      case 'failed': return <AlertTriangle className="w-4 h-4 text-purple-600" />;
      default: return <FileText className="w-4 h-4 text-purple-600" />;
    }
  };

  const getAccuracyColor = (accuracy: number) => {
    if (accuracy >= 95) return 'text-purple-700';
    if (accuracy >= 90) return 'text-purple-600';
    if (accuracy >= 85) return 'text-purple-500';
    return 'text-purple-400';
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl">
            <Video className="w-8 h-8 text-white" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Frame-Level Annotation Analysis</h2>
            <p className="text-gray-600">Detailed video processing quality metrics and frame-by-frame analysis</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={viewMode}
            onChange={(e) => setViewMode(e.target.value as any)}
            className="px-3 py-2 border border-purple-200 rounded-lg text-sm bg-white"
          >
            <option value="overview">Overview</option>
            <option value="detailed">Detailed Analysis</option>
            <option value="timeline">Timeline View</option>
          </select>

          <button className="px-3 py-2 border border-purple-200 rounded-lg text-sm bg-white hover:bg-purple-50 flex items-center gap-2">
            <Filter className="w-4 h-4 text-purple-600" />
            Filter
          </button>
        </div>
      </div>

      {/* Video Processing Overview Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {frameAnnotationData.map((video) => (
          <motion.div
            key={video.videoId}
            className="bg-white rounded-lg border border-purple-200 p-6 hover:shadow-lg transition-all duration-200 cursor-pointer"
            whileHover={{ y: -2 }}
            onClick={() => setSelectedVideo(selectedVideo === video.videoId ? null : video.videoId)}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  <Video className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">{video.videoId}</h3>
                  <p className="text-xs text-gray-600">{video.videoName}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getStatusIcon(video.status)}
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(video.status)}`}>
                  {video.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Completion Progress */}
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm text-gray-600">
                  {video.annotatedFrames}/{video.totalFrames} frames annotated
                </span>
                <span className="text-sm font-medium text-purple-700">
                  {video.completionPercentage.toFixed(1)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                  style={{ width: `${video.completionPercentage}%` }}
                />
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="bg-purple-50 rounded-lg p-3">
                <div className={`text-lg font-bold ${getAccuracyColor(video.accuracy)}`}>
                  {video.accuracy.toFixed(1)}%
                </div>
                <div className="text-xs text-gray-600">Accuracy</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-3">
                <div className="text-lg font-bold text-purple-700">{video.objectsDetected.toLocaleString()}</div>
                <div className="text-xs text-gray-600">Objects Detected</div>
              </div>
            </div>

            {/* Additional Metrics */}
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600">Annotation Density:</span>
                <span className="font-medium text-purple-700">{video.annotationDensity.toFixed(2)}/frame</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Temporal Consistency:</span>
                <span className="font-medium text-purple-700">{video.temporalConsistency.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Processing Time:</span>
                <span className="font-medium text-purple-700">{video.processingTime} min</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Error Rate:</span>
                <span className="font-medium text-purple-700">{video.errorRate.toFixed(1)}%</span>
              </div>
            </div>

            {/* Expand Button */}
            <div className="mt-4 pt-4 border-t border-purple-200">
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  setSelectedVideo(selectedVideo === video.videoId ? null : video.videoId);
                }}
                className="w-full flex items-center justify-center gap-2 text-purple-600 hover:text-purple-700 text-sm font-medium"
              >
                {selectedVideo === video.videoId ? (
                  <>
                    <ChevronDown className="w-4 h-4" />
                    Hide Details
                  </>
                ) : (
                  <>
                    <ChevronRight className="w-4 h-4" />
                    Show Frame Analysis
                  </>
                )}
              </button>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Detailed Frame Analysis */}
      <AnimatePresence>
        {selectedVideo && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-white rounded-lg border border-purple-200 p-6"
          >
            {(() => {
              const video = frameAnnotationData.find(v => v.videoId === selectedVideo);
              if (!video) return null;

              return (
                <div className="space-y-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-xl font-semibold text-gray-900">Detailed Analysis: {video.videoId}</h3>
                      <p className="text-gray-600">{video.videoName}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button className="px-3 py-2 border border-purple-200 rounded-lg text-sm bg-white hover:bg-purple-50 flex items-center gap-2">
                        <Maximize2 className="w-4 h-4 text-purple-600" />
                        Full Screen
                      </button>
                      <button className="px-3 py-2 border border-purple-200 rounded-lg text-sm bg-white hover:bg-purple-50 flex items-center gap-2">
                        <Play className="w-4 h-4 text-purple-600" />
                        Play Video
                      </button>
                    </div>
                  </div>

                  {/* Frame Quality Timeline */}
                  <div className="bg-purple-50 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-purple-600" />
                      Frame Quality Timeline
                    </h4>
                    <ResponsiveContainer width="100%" height={200}>
                      <LineChart data={video.qualityMetrics}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                        <XAxis
                          dataKey="frameNumber"
                          stroke="#6b7280"
                          label={{ value: 'Frame Number', position: 'insideBottom', offset: -5 }}
                        />
                        <YAxis stroke="#6b7280" />
                        <Tooltip
                          content={({ active, payload, label }) => {
                            if (active && payload && payload.length) {
                              return (
                                <div className="bg-white p-3 border border-purple-200 rounded-lg shadow-lg">
                                  <p className="font-medium text-purple-900">Frame {label}</p>
                                  {payload.map((entry, index) => (
                                    <p key={index} className="text-sm" style={{ color: entry.color }}>
                                      {entry.name}: {entry.value?.toFixed(1)}%
                                    </p>
                                  ))}
                                </div>
                              );
                            }
                            return null;
                          }}
                        />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="accuracy"
                          stroke="#7c3aed"
                          strokeWidth={2}
                          name="Accuracy"
                          dot={{ fill: '#7c3aed', strokeWidth: 2 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="confidence"
                          stroke="#a855f7"
                          strokeWidth={2}
                          name="Confidence"
                          dot={{ fill: '#a855f7', strokeWidth: 2 }}
                        />
                        <Line
                          type="monotone"
                          dataKey="consistency"
                          stroke="#c084fc"
                          strokeWidth={2}
                          name="Consistency"
                          dot={{ fill: '#c084fc', strokeWidth: 2 }}
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>

                  {/* Frame Details Table */}
                  <div className="bg-white border border-purple-200 rounded-lg overflow-hidden">
                    <div className="px-4 py-3 border-b border-purple-200 bg-purple-50">
                      <h4 className="font-medium text-gray-900 flex items-center gap-2">
                        <FileText className="w-5 h-5 text-purple-600" />
                        Frame-by-Frame Details
                      </h4>
                    </div>
                    <div className="overflow-x-auto max-h-64">
                      <table className="w-full">
                        <thead className="bg-purple-25">
                          <tr>
                            <th className="text-left py-2 px-4 text-sm font-medium text-gray-700">Frame</th>
                            <th className="text-left py-2 px-4 text-sm font-medium text-gray-700">Timestamp</th>
                            <th className="text-left py-2 px-4 text-sm font-medium text-gray-700">Objects</th>
                            <th className="text-left py-2 px-4 text-sm font-medium text-gray-700">Score</th>
                            <th className="text-left py-2 px-4 text-sm font-medium text-gray-700">Confidence</th>
                            <th className="text-left py-2 px-4 text-sm font-medium text-gray-700">Processing</th>
                            <th className="text-left py-2 px-4 text-sm font-medium text-gray-700">Issues</th>
                          </tr>
                        </thead>
                        <tbody>
                          {video.frameDetails.slice(0, 10).map((frame, index) => (
                            <tr key={frame.frameNumber} className={index % 2 === 0 ? 'bg-white' : 'bg-purple-25'}>
                              <td className="py-2 px-4 text-sm font-medium text-purple-700">#{frame.frameNumber}</td>
                              <td className="py-2 px-4 text-sm text-gray-600">{frame.timestamp.toFixed(1)}s</td>
                              <td className="py-2 px-4 text-sm text-gray-900">{frame.objectCount}</td>
                              <td className="py-2 px-4 text-sm">
                                <span className={`font-medium ${getAccuracyColor(frame.annotationScore)}`}>
                                  {frame.annotationScore.toFixed(1)}%
                                </span>
                              </td>
                              <td className="py-2 px-4 text-sm text-purple-700">{frame.confidence.toFixed(1)}%</td>
                              <td className="py-2 px-4 text-sm text-gray-600">{frame.processingTime.toFixed(0)}ms</td>
                              <td className="py-2 px-4 text-sm">
                                {frame.issues.length > 0 ? (
                                  <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                                    {frame.issues[0]}
                                  </span>
                                ) : (
                                  <span className="text-xs text-gray-500">None</span>
                                )}
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    {video.frameDetails.length > 10 && (
                      <div className="px-4 py-3 border-t border-purple-200 bg-purple-25 text-center">
                        <button className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                          View All {video.frameDetails.length} Frames
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })()}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Summary Statistics */}
      <div className="bg-white rounded-lg border border-purple-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5 text-purple-600" />
          Processing Intelligence Summary
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Target className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">Average Accuracy</span>
            </div>
            <div className="text-2xl font-bold text-purple-700">
              {(frameAnnotationData.reduce((sum, v) => sum + v.accuracy, 0) / frameAnnotationData.length).toFixed(1)}%
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Eye className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">Total Objects</span>
            </div>
            <div className="text-2xl font-bold text-purple-700">
              {frameAnnotationData.reduce((sum, v) => sum + v.objectsDetected, 0).toLocaleString()}
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Clock className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">Total Processing</span>
            </div>
            <div className="text-2xl font-bold text-purple-700">
              {frameAnnotationData.reduce((sum, v) => sum + v.processingTime, 0)} min
            </div>
          </div>

          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <BarChart3 className="w-5 h-5 text-purple-600" />
              <span className="text-sm font-medium text-gray-700">Avg Consistency</span>
            </div>
            <div className="text-2xl font-bold text-purple-700">
              {(frameAnnotationData.reduce((sum, v) => sum + v.temporalConsistency, 0) / frameAnnotationData.length).toFixed(1)}%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
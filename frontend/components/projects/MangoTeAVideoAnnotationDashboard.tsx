/**
 * MangoTeA Video Annotation Dashboard
 *
 * Specialized dashboard for MangoTeA video annotation project
 * Tracks batch processing, keypoint annotation, team calibration, and public safety compliance
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  CheckCircle,
  Clock,
  Eye,
  Film,
  GitBranch,
  Globe,
  HardDrive,
  LineChart,
  MapPin,
  Play,
  RefreshCw,
  Shield,
  Target,
  TrendingUp,
  TrendingDown,
  Users,
  Video,
  Zap,
  Calendar,
  FileText,
  Award,
  Settings,
  Database,
  Monitor,
  Brain,
  Layers,
  Cpu,
  Timer,
  ChevronDown,
  ChevronRight,
  Download,
  Upload,
  Gauge,
  AlertCircle,
  Star,
  ThumbsUp,
  ThumbsDown,
  MessageSquare,
  Bookmark,
  Flag
} from 'lucide-react';
import {
  LineChart as RechartsLineChart,
  Line,
  AreaChart,
  Area,
  BarChart as RechartsBarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Cell,
  Pie,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

// UI Components
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Types
interface BatchProgress {
  batchId: string;
  batchName: string;
  totalVideos: number;
  annotatedVideos: number;
  qualityScore: number;
  assignedAnnotators: number;
  completionDate: string;
  status: 'completed' | 'in-progress' | 'pending' | 'review';
  keypointAccuracy: number;
  publicSafetyCompliance: number;
}

interface KeypointMetrics {
  frameId: string;
  timestamp: number;
  keypointsDetected: number;
  accuracyScore: number;
  annotatorId: string;
  reviewStatus: 'approved' | 'revision-needed' | 'pending';
  publicSafetyFlags: number;
  objectTrackingQuality: number;
}

interface TeamCalibration {
  annotatorId: string;
  annotatorName: string;
  calibrationScore: number;
  trainingHours: number;
  batchesCompleted: number;
  avgAccuracy: number;
  specializations: string[];
  lastCalibration: string;
  nycpComplianceScore: number;
}

interface PublicSafetyMetrics {
  incidentType: string;
  detectionCount: number;
  accuracy: number;
  falsePositives: number;
  criticalFlags: number;
  complianceScore: number;
}

const MangoTeAVideoAnnotationDashboard: React.FC = () => {
  const [selectedBatch, setSelectedBatch] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<string>('7d');
  const [expandedSections, setExpandedSections] = useState<string[]>(['batch-progress', 'keypoint-quality']);

  // Mock data - In real implementation, this would come from your data provider
  const batchProgress: BatchProgress[] = [
    {
      batchId: 'batch-1',
      batchName: 'Initial Transit Videos',
      totalVideos: 245,
      annotatedVideos: 245,
      qualityScore: 96.8,
      assignedAnnotators: 5,
      completionDate: '2025-04-28',
      status: 'completed',
      keypointAccuracy: 94.2,
      publicSafetyCompliance: 98.1
    },
    {
      batchId: 'batch-2-3-4',
      batchName: 'Keypoint Frame Sequences',
      totalVideos: 180,
      annotatedVideos: 175,
      qualityScore: 94.5,
      assignedAnnotators: 6,
      completionDate: '2025-05-15',
      status: 'in-progress',
      keypointAccuracy: 91.7,
      publicSafetyCompliance: 96.3
    },
    {
      batchId: 'batch-5-6-7',
      batchName: 'Public Safety Scenarios',
      totalVideos: 320,
      annotatedVideos: 298,
      qualityScore: 97.2,
      assignedAnnotators: 8,
      completionDate: '2025-06-01',
      status: 'review',
      keypointAccuracy: 95.8,
      publicSafetyCompliance: 99.2
    },
    {
      batchId: 'batch-8-9',
      batchName: 'Object Tracking Complex',
      totalVideos: 150,
      annotatedVideos: 42,
      qualityScore: 88.9,
      assignedAnnotators: 4,
      completionDate: '2025-06-20',
      status: 'in-progress',
      keypointAccuracy: 87.3,
      publicSafetyCompliance: 94.7
    }
  ];

  const keypointMetrics: KeypointMetrics[] = [
    { frameId: 'frame-001', timestamp: 1.2, keypointsDetected: 18, accuracyScore: 96.8, annotatorId: 'ann-01', reviewStatus: 'approved', publicSafetyFlags: 0, objectTrackingQuality: 94.5 },
    { frameId: 'frame-002', timestamp: 2.8, keypointsDetected: 22, accuracyScore: 91.4, annotatorId: 'ann-02', reviewStatus: 'revision-needed', publicSafetyFlags: 1, objectTrackingQuality: 89.2 },
    { frameId: 'frame-003', timestamp: 4.1, keypointsDetected: 15, accuracyScore: 98.2, annotatorId: 'ann-01', reviewStatus: 'approved', publicSafetyFlags: 0, objectTrackingQuality: 97.8 },
    { frameId: 'frame-004', timestamp: 5.9, keypointsDetected: 20, accuracyScore: 93.7, annotatorId: 'ann-03', reviewStatus: 'pending', publicSafetyFlags: 2, objectTrackingQuality: 91.4 }
  ];

  const teamCalibration: TeamCalibration[] = [
    {
      annotatorId: 'ann-01',
      annotatorName: 'Sarah Chen',
      calibrationScore: 96.8,
      trainingHours: 24,
      batchesCompleted: 3,
      avgAccuracy: 95.2,
      specializations: ['Transit Systems', 'Public Safety'],
      lastCalibration: '2025-05-02',
      nycpComplianceScore: 98.4
    },
    {
      annotatorId: 'ann-02',
      annotatorName: 'Marcus Rodriguez',
      calibrationScore: 91.5,
      trainingHours: 18,
      batchesCompleted: 2,
      avgAccuracy: 89.7,
      specializations: ['Object Tracking', 'Keypoint Detection'],
      lastCalibration: '2025-04-28',
      nycpComplianceScore: 94.1
    },
    {
      annotatorId: 'ann-03',
      annotatorName: 'Emily Watson',
      calibrationScore: 94.3,
      trainingHours: 22,
      batchesCompleted: 4,
      avgAccuracy: 92.8,
      specializations: ['Video Analysis', 'Safety Compliance'],
      lastCalibration: '2025-05-01',
      nycpComplianceScore: 96.7
    }
  ];

  const publicSafetyMetrics: PublicSafetyMetrics[] = [
    { incidentType: 'Platform Edge Detection', detectionCount: 156, accuracy: 97.8, falsePositives: 3, criticalFlags: 12, complianceScore: 98.1 },
    { incidentType: 'Crowd Density Monitoring', detectionCount: 89, accuracy: 94.2, falsePositives: 5, criticalFlags: 7, complianceScore: 95.3 },
    { incidentType: 'Emergency Equipment', detectionCount: 43, accuracy: 99.1, falsePositives: 0, criticalFlags: 2, complianceScore: 99.5 },
    { incidentType: 'Unauthorized Access', detectionCount: 28, accuracy: 91.7, falsePositives: 2, criticalFlags: 18, complianceScore: 92.4 }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-purple-600';
      case 'in-progress': return 'text-purple-600';
      case 'review': return 'text-purple-400';
      case 'pending': return 'text-gray-600';
      default: return 'text-gray-600';
    }
  };

  const getQualityColor = (score: number) => {
    if (score >= 95) return 'text-purple-600';
    if (score >= 90) return 'text-purple-600';
    if (score >= 85) return 'text-purple-400';
    return 'text-purple-600';
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const totalVideos = batchProgress.reduce((sum, batch) => sum + batch.totalVideos, 0);
  const totalAnnotated = batchProgress.reduce((sum, batch) => sum + batch.annotatedVideos, 0);
  const overallProgress = (totalAnnotated / totalVideos) * 100;
  const avgQualityScore = batchProgress.reduce((sum, batch) => sum + batch.qualityScore, 0) / batchProgress.length;

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 flex items-center gap-3">
              <Film className="w-8 h-8 text-purple-600" />
              MangoTeA Video Annotation Dashboard
            </h1>
            <p className="text-gray-600 mt-2">
              Advanced video annotation tracking with keypoint analysis, batch processing, and public safety compliance
            </p>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
              className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
            >
              <option value="all">All Batches</option>
              {batchProgress.map(batch => (
                <option key={batch.batchId} value={batch.batchId}>
                  {batch.batchName}
                </option>
              ))}
            </select>
            <Button variant="outline" size="sm" className="flex items-center gap-2">
              <RefreshCw className="w-4 h-4" />
              Refresh
            </Button>
          </div>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Video className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Videos</p>
                <p className="text-2xl font-bold text-gray-900">{totalVideos.toLocaleString()}</p>
              </div>
            </div>
            <div className="mt-2 text-sm text-gray-600">
              {totalAnnotated} annotated ({overallProgress.toFixed(1)}%)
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
                <p className="text-sm text-gray-600">Avg Quality Score</p>
                <p className={`text-2xl font-bold ${getQualityColor(avgQualityScore)}`}>
                  {avgQualityScore.toFixed(1)}%
                </p>
              </div>
            </div>
            <div className="mt-2 text-sm text-purple-600">
              +2.3% from last week
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Annotators</p>
                <p className="text-2xl font-bold text-gray-900">
                  {teamCalibration.length}
                </p>
              </div>
            </div>
            <div className="mt-2 text-sm text-purple-600">
              Avg calibration: 94.2%
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Shield className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Safety Compliance</p>
                <p className="text-2xl font-bold text-purple-600">97.1%</p>
              </div>
            </div>
            <div className="mt-2 text-sm text-purple-600">
              NYCT Standards Met
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Batch Progress Tracking */}
      <Card>
        <CardHeader>
          <CardTitle
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => toggleSection('batch-progress')}
          >
            {expandedSections.includes('batch-progress') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
            <GitBranch className="w-5 h-5 text-purple-600" />
            Batch Processing Progress
          </CardTitle>
        </CardHeader>
        <AnimatePresence>
          {expandedSections.includes('batch-progress') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent>
                <div className="space-y-4">
                  {batchProgress.map((batch) => (
                    <div key={batch.batchId} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{batch.batchName}</h3>
                          <p className="text-sm text-gray-600">
                            {batch.annotatedVideos}/{batch.totalVideos} videos •
                            {batch.assignedAnnotators} annotators
                          </p>
                        </div>
                        <div className="text-right">
                          <div className={`text-sm font-medium ${getStatusColor(batch.status)}`}>
                            {batch.status.replace('-', ' ').toUpperCase()}
                          </div>
                          <div className="text-sm text-gray-600">
                            Due: {batch.completionDate}
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs text-gray-600">Progress</p>
                          <div className="flex items-center gap-2">
                            <div className="flex-1 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-purple-600 h-2 rounded-full"
                                style={{
                                  width: `${(batch.annotatedVideos / batch.totalVideos) * 100}%`
                                }}
                              />
                            </div>
                            <span className="text-sm font-medium">
                              {Math.round((batch.annotatedVideos / batch.totalVideos) * 100)}%
                            </span>
                          </div>
                        </div>

                        <div>
                          <p className="text-xs text-gray-600">Quality Score</p>
                          <p className={`text-sm font-bold ${getQualityColor(batch.qualityScore)}`}>
                            {batch.qualityScore}%
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-600">Keypoint Accuracy</p>
                          <p className={`text-sm font-bold ${getQualityColor(batch.keypointAccuracy)}`}>
                            {batch.keypointAccuracy}%
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-600">Safety Compliance</p>
                          <p className={`text-sm font-bold ${getQualityColor(batch.publicSafetyCompliance)}`}>
                            {batch.publicSafetyCompliance}%
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Keypoint Quality Analysis */}
      <Card>
        <CardHeader>
          <CardTitle
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => toggleSection('keypoint-quality')}
          >
            {expandedSections.includes('keypoint-quality') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
            <Target className="w-5 h-5 text-purple-600" />
            Keypoint Annotation Quality
          </CardTitle>
        </CardHeader>
        <AnimatePresence>
          {expandedSections.includes('keypoint-quality') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-4">Frame Analysis Accuracy</h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsLineChart data={keypointMetrics}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="timestamp" />
                        <YAxis domain={[80, 100]} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="accuracyScore"
                          stroke="#8b5cf6"
                          strokeWidth={2}
                          name="Accuracy Score"
                        />
                        <Line
                          type="monotone"
                          dataKey="objectTrackingQuality"
                          stroke="#06b6d4"
                          strokeWidth={2}
                          name="Object Tracking"
                        />
                      </RechartsLineChart>
                    </ResponsiveContainer>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-4">Recent Frame Reviews</h4>
                    <div className="space-y-3">
                      {keypointMetrics.map((frame) => (
                        <div key={frame.frameId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{frame.frameId}</p>
                            <p className="text-sm text-gray-600">
                              {frame.keypointsDetected} keypoints • {frame.timestamp}s
                            </p>
                          </div>
                          <div className="text-right">
                            <div className={`text-sm font-medium ${
                              frame.reviewStatus === 'approved' ? 'text-purple-600' :
                              frame.reviewStatus === 'revision-needed' ? 'text-purple-400' :
                              'text-gray-600'
                            }`}>
                              {frame.reviewStatus.replace('-', ' ').toUpperCase()}
                            </div>
                            <div className="text-sm text-gray-600">
                              {frame.accuracyScore}% accuracy
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Team Calibration & Training */}
      <Card>
        <CardHeader>
          <CardTitle
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => toggleSection('team-calibration')}
          >
            {expandedSections.includes('team-calibration') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
            <Users className="w-5 h-5 text-purple-600" />
            Team Calibration & Performance
          </CardTitle>
        </CardHeader>
        <AnimatePresence>
          {expandedSections.includes('team-calibration') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent>
                <div className="space-y-4">
                  {teamCalibration.map((member) => (
                    <div key={member.annotatorId} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-3">
                        <div>
                          <h3 className="font-semibold text-gray-900">{member.annotatorName}</h3>
                          <p className="text-sm text-gray-600">
                            {member.batchesCompleted} batches completed • {member.trainingHours}h training
                          </p>
                        </div>
                        <div className="text-right">
                          <div className={`text-lg font-bold ${getQualityColor(member.calibrationScore)}`}>
                            {member.calibrationScore}%
                          </div>
                          <div className="text-sm text-gray-600">
                            Calibration Score
                          </div>
                        </div>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs text-gray-600">Avg Accuracy</p>
                          <p className={`text-sm font-bold ${getQualityColor(member.avgAccuracy)}`}>
                            {member.avgAccuracy}%
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-600">NYCP Compliance</p>
                          <p className={`text-sm font-bold ${getQualityColor(member.nycpComplianceScore)}`}>
                            {member.nycpComplianceScore}%
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-600">Last Calibration</p>
                          <p className="text-sm font-medium text-gray-900">
                            {member.lastCalibration}
                          </p>
                        </div>

                        <div>
                          <p className="text-xs text-gray-600">Specializations</p>
                          <div className="flex flex-wrap gap-1">
                            {member.specializations.map((spec, index) => (
                              <span
                                key={index}
                                className="text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded"
                              >
                                {spec}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>

      {/* Public Safety Compliance */}
      <Card>
        <CardHeader>
          <CardTitle
            className="flex items-center gap-2 cursor-pointer"
            onClick={() => toggleSection('public-safety')}
          >
            {expandedSections.includes('public-safety') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
            <Shield className="w-5 h-5 text-purple-600" />
            Public Safety Compliance (NYCT Standards)
          </CardTitle>
        </CardHeader>
        <AnimatePresence>
          {expandedSections.includes('public-safety') && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <CardContent>
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div>
                    <h4 className="font-medium text-gray-900 mb-4">Safety Detection Metrics</h4>
                    <ResponsiveContainer width="100%" height={300}>
                      <RechartsBarChart data={publicSafetyMetrics}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="incidentType" angle={-45} textAnchor="end" height={100} />
                        <YAxis />
                        <Tooltip />
                        <Bar dataKey="accuracy" fill="#10b981" name="Accuracy %" />
                        <Bar dataKey="complianceScore" fill="#8b5cf6" name="Compliance %" />
                      </RechartsBarChart>
                    </ResponsiveContainer>
                  </div>

                  <div>
                    <h4 className="font-medium text-gray-900 mb-4">Compliance Summary</h4>
                    <div className="space-y-3">
                      {publicSafetyMetrics.map((metric, index) => (
                        <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                          <div>
                            <p className="font-medium text-gray-900">{metric.incidentType}</p>
                            <p className="text-sm text-gray-600">
                              {metric.detectionCount} detections • {metric.criticalFlags} critical
                            </p>
                          </div>
                          <div className="text-right">
                            <div className={`text-sm font-bold ${getQualityColor(metric.complianceScore)}`}>
                              {metric.complianceScore}%
                            </div>
                            <div className="text-xs text-gray-600">
                              {metric.falsePositives} false positives
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </CardContent>
            </motion.div>
          )}
        </AnimatePresence>
      </Card>
    </div>
  );
};

export default MangoTeAVideoAnnotationDashboard;
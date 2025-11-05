/**
 * Live Video Processing Component
 *
 * Real-time video annotation quality monitoring and intelligent task routing
 * Based on our discussions about video annotation quality agents
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  PlayCircle,
  PauseCircle,
  Users,
  Brain,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Eye,
  Target,
  Activity,
  Zap,
  TrendingUp,
  Video,
  FileText,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface VideoAnnotationTask {
  id: string;
  videoTitle: string;
  duration: string;
  annotationType: string;
  clientRequirements: string[];
  assignedAnnotator: string;
  qualityAgent: string;
  status: 'processing' | 'review' | 'approved' | 'needs_attention';
  progress: number;
  qualityScore: number;
  timestamp: string;
}

interface QualityAlert {
  id: string;
  type: 'accuracy' | 'completeness' | 'consistency' | 'client_requirement';
  message: string;
  videoTitle: string;
  severity: 'low' | 'medium' | 'high';
  timestamp: string;
}

export const LiveVideoProcessing: React.FC = () => {
  const [activeTasks, setActiveTasks] = useState<VideoAnnotationTask[]>([
    {
      id: 'vid_001',
      videoTitle: 'Medical Training Session - Heart Surgery',
      duration: '45:32',
      annotationType: 'Medical Procedure Annotation',
      clientRequirements: ['Mark surgical instruments', 'Identify anatomical structures', 'Note procedure steps'],
      assignedAnnotator: 'Dr. Sarah Kim',
      qualityAgent: 'MedicalQA-Agent-v2',
      status: 'processing',
      progress: 67,
      qualityScore: 92,
      timestamp: '2024-01-15T10:30:00Z'
    },
    {
      id: 'vid_002',
      videoTitle: 'Customer Service Call - Product Return',
      duration: '12:15',
      annotationType: 'Customer Interaction Analysis',
      clientRequirements: ['Identify customer emotions', 'Mark key conversation points', 'Rate service quality'],
      assignedAnnotator: 'Alex Rodriguez',
      qualityAgent: 'ServiceQA-Agent-v1',
      status: 'review',
      progress: 100,
      qualityScore: 88,
      timestamp: '2024-01-15T09:45:00Z'
    },
    {
      id: 'vid_003',
      videoTitle: 'Security Footage - Parking Lot',
      duration: '2:08:45',
      annotationType: 'Security Event Detection',
      clientRequirements: ['Detect vehicle movements', 'Identify people', 'Mark unusual activities'],
      assignedAnnotator: 'Mike Chen',
      qualityAgent: 'SecurityQA-Agent-v3',
      status: 'needs_attention',
      progress: 45,
      qualityScore: 76,
      timestamp: '2024-01-15T08:20:00Z'
    }
  ]);

  const [qualityAlerts, setQualityAlerts] = useState<QualityAlert[]>([
    {
      id: 'alert_001',
      type: 'client_requirement',
      message: 'Missing anatomical structure labels in cardiac procedure',
      videoTitle: 'Medical Training Session - Heart Surgery',
      severity: 'high',
      timestamp: '2024-01-15T10:45:00Z'
    },
    {
      id: 'alert_002',
      type: 'accuracy',
      message: 'Emotion detection confidence below threshold',
      videoTitle: 'Customer Service Call - Product Return',
      severity: 'medium',
      timestamp: '2024-01-15T10:42:00Z'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'processing': return 'text-purple-600 bg-purple-50';
      case 'review': return 'text-purple-400 bg-purple-50';
      case 'approved': return 'text-purple-600 bg-purple-50';
      case 'needs_attention': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'high': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'medium': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'low': return 'text-purple-400 bg-purple-50 border-purple-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    return `${Math.floor(diffMins / 60)}h ago`;
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Live Video Processing</h1>
          <p className="text-gray-600">Real-time video annotation quality monitoring and intelligent task routing</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">Live Processing Active</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Video className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Videos</p>
                <p className="text-2xl font-bold text-gray-900">{activeTasks.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Brain className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Quality Agents</p>
                <p className="text-2xl font-bold text-gray-900">8</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <TrendingUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Quality</p>
                <p className="text-2xl font-bold text-gray-900">85%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Alerts</p>
                <p className="text-2xl font-bold text-gray-900">{qualityAlerts.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quality Alerts */}
      {qualityAlerts.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-purple-400" />
              Quality Alerts
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {qualityAlerts.map((alert) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-4 rounded-lg border ${getSeverityColor(alert.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium capitalize">{alert.type.replace('_', ' ')}</span>
                        <span className="text-xs px-2 py-1 rounded-full bg-white/50 capitalize">{alert.severity}</span>
                      </div>
                      <p className="text-sm mb-1">{alert.message}</p>
                      <p className="text-xs text-gray-600">Video: {alert.videoTitle}</p>
                    </div>
                    <div className="text-xs text-gray-500">
                      {formatTimeAgo(alert.timestamp)}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Video Tasks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-purple-600" />
            Active Video Annotation Tasks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeTasks.map((task) => (
              <motion.div
                key={task.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <h3 className="font-semibold text-gray-900 mb-1">{task.videoTitle}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        {task.duration}
                      </span>
                      <span className="flex items-center gap-1">
                        <FileText className="w-4 h-4" />
                        {task.annotationType}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(task.status)}`}>
                      {task.status.replace('_', ' ')}
                    </span>
                    <span className="text-sm text-gray-600">{task.qualityScore}%</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mb-3">
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-1">
                    <span>Progress</span>
                    <span>{task.progress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${task.progress}%` }}
                    ></div>
                  </div>
                </div>

                {/* Team */}
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600">Annotator:</span>
                      <span className="font-medium">{task.assignedAnnotator}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Brain className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600">Quality Agent:</span>
                      <span className="font-medium">{task.qualityAgent}</span>
                    </div>
                  </div>
                  <span className="text-gray-500">{formatTimeAgo(task.timestamp)}</span>
                </div>

                {/* Client Requirements */}
                <div className="mt-3 pt-3 border-t border-gray-100">
                  <p className="text-sm text-gray-600 mb-2">Client Requirements:</p>
                  <div className="flex flex-wrap gap-2">
                    {task.clientRequirements.map((req, index) => (
                      <span key={index} className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs">
                        {req}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default LiveVideoProcessing;
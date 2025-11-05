/**
 * Video Quality Agents Dashboard
 *
 * Simple, everyday language interface showing what quality agents check for
 * Covers all quality rubric dimensions in clear, understandable terms
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Video,
  Brain,
  CheckCircle,
  AlertTriangle,
  Clock,
  Eye,
  Target,
  Activity,
  Zap,
  TrendingUp,
  Users,
  FileText,
  Shield,
  Play,
  Settings,
  Search,
  Calendar,
  Award,
  Globe,
  Lock,
  Gauge,
  Scale,
  BookOpen,
  UserCheck,
  Filter
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface QualityAgent {
  id: string;
  name: string;
  type: string;
  status: 'active' | 'idle' | 'processing' | 'offline';
  tasksCompleted: number;
  accuracyRate: number;
  avgProcessingTime: string;
  specialization: string[];
  currentTask?: {
    videoTitle: string;
    progress: number;
    timeRemaining: string;
  };
  performanceMetrics: {
    checksPerformed: number;
    issuesFound: number;
    clientComplianceRate: number;
    confidenceScore: number;
  };
}

interface QualityCheck {
  id: string;
  agentName: string;
  videoTitle: string;
  checkType: string;
  result: 'passed' | 'failed' | 'warning';
  details: string;
  timestamp: string;
  clientRequirement?: string;
  findings?: {
    found: string[];
    missing: string[];
    pattern: string;
  };
}

export const VideoQualityAgents: React.FC = () => {
  const [qualityAgents, setQualityAgents] = useState<QualityAgent[]>([
    {
      id: 'agent_001',
      name: 'MedicalQA-Agent-v2',
      type: 'Medical Video Specialist',
      status: 'processing',
      tasksCompleted: 247,
      accuracyRate: 94.2,
      avgProcessingTime: '3.2 min',
      specialization: ['Medical procedures', 'Anatomical identification', 'Surgical annotation'],
      currentTask: {
        videoTitle: 'Heart Surgery Training - Part 3',
        progress: 67,
        timeRemaining: '2.1 min'
      },
      performanceMetrics: {
        checksPerformed: 1847,
        issuesFound: 23,
        clientComplianceRate: 98.7,
        confidenceScore: 92.4
      }
    },
    {
      id: 'agent_002',
      name: 'ServiceQA-Agent-v1',
      type: 'Customer Service Specialist',
      status: 'active',
      tasksCompleted: 189,
      accuracyRate: 91.8,
      avgProcessingTime: '1.8 min',
      specialization: ['Customer emotions', 'Service quality', 'Call transcription'],
      performanceMetrics: {
        checksPerformed: 1245,
        issuesFound: 18,
        clientComplianceRate: 96.2,
        confidenceScore: 89.6
      }
    },
    {
      id: 'agent_003',
      name: 'SecurityQA-Agent-v3',
      type: 'Security Video Specialist',
      status: 'processing',
      tasksCompleted: 432,
      accuracyRate: 96.7,
      avgProcessingTime: '4.5 min',
      specialization: ['Person detection', 'Vehicle tracking', 'Incident identification'],
      currentTask: {
        videoTitle: 'Parking Lot Security - Camera 4',
        progress: 23,
        timeRemaining: '5.2 min'
      },
      performanceMetrics: {
        checksPerformed: 2156,
        issuesFound: 31,
        clientComplianceRate: 99.1,
        confidenceScore: 94.8
      }
    },
    {
      id: 'agent_004',
      name: 'GeneralQA-Agent-v1',
      type: 'General Purpose Checker',
      status: 'idle',
      tasksCompleted: 156,
      accuracyRate: 88.4,
      avgProcessingTime: '2.7 min',
      specialization: ['Basic annotation check', 'Completeness verification', 'Format validation'],
      performanceMetrics: {
        checksPerformed: 892,
        issuesFound: 45,
        clientComplianceRate: 93.8,
        confidenceScore: 86.2
      }
    }
  ]);

  const [recentChecks, setRecentChecks] = useState<QualityCheck[]>([
    {
      id: 'check_001',
      agentName: 'MedicalQA-Agent-v2',
      videoTitle: 'Heart Surgery Training - Part 3',
      checkType: 'Missing Required Labels',
      result: 'warning',
      details: 'Found 12 surgical instruments but only 8 are labeled. Missing labels for: forceps (frame 45), retractor (frame 52), cautery tool (frame 61), sutures (frame 67)',
      timestamp: '2024-01-15T10:45:00Z',
      clientRequirement: 'All surgical instruments must be labeled',
      findings: {
        found: ['Scalpel labeled correctly', 'Surgical scissors identified', 'Clamps properly marked'],
        missing: ['Forceps unlabeled', 'Retractor not marked', 'Cautery tool missing label', 'Sutures not identified'],
        pattern: 'Small instruments consistently missed - 3rd time this week'
      }
    },
    {
      id: 'check_002',
      agentName: 'ServiceQA-Agent-v1',
      videoTitle: 'Customer Call - Return Request',
      checkType: 'Emotion Analysis Complete',
      result: 'passed',
      details: 'Detected customer frustration at 2:15, satisfaction increase at 4:30, and resolution acceptance at 6:45. All emotion transitions properly marked.',
      timestamp: '2024-01-15T10:42:00Z',
      findings: {
        found: ['Initial frustration marked', 'Confusion phase identified', 'Resolution satisfaction captured'],
        missing: [],
        pattern: 'Typical customer service emotional journey - matches 87% of similar calls'
      }
    },
    {
      id: 'check_003',
      agentName: 'SecurityQA-Agent-v3',
      videoTitle: 'Parking Lot Security - Camera 4',
      checkType: 'Person Detection Gap',
      result: 'failed',
      details: 'Person walking behind vehicle at frame 156 not detected. Dark clothing against dark vehicle may have caused detection failure.',
      timestamp: '2024-01-15T10:38:00Z',
      findings: {
        found: ['2 people entering lot detected', 'Vehicle movements tracked', 'Lighting changes noted'],
        missing: ['Person in dark clothing missed', 'Shadow area not processed'],
        pattern: 'Low-contrast person detection issues - 4th similar case this month'
      }
    },
    {
      id: 'check_004',
      agentName: 'TextQA-Agent-v1',
      videoTitle: 'Medical Chart Transcription - Patient #4451',
      checkType: 'Medical Term Accuracy',
      result: 'warning',
      details: 'Found "hypertention" instead of "hypertension" and "diabetis" instead of "diabetes". 2 spelling errors in medical terminology detected.',
      timestamp: '2024-01-15T10:35:00Z',
      clientRequirement: 'Medical terminology must be 100% accurate',
      findings: {
        found: ['Blood pressure readings correct', 'Medication names accurate', 'Dosage amounts properly transcribed'],
        missing: ['Spell-check on medical terms', 'Dictionary validation'],
        pattern: 'Spelling errors in common medical terms - happens 15% of the time'
      }
    },
    {
      id: 'check_005',
      agentName: 'DocumentQA-Agent-v2',
      videoTitle: 'Financial Form Processing - Invoice #7789',
      checkType: 'Data Extraction Complete',
      result: 'passed',
      details: 'All required fields extracted: vendor name, amount ($2,847.50), date (Jan 12, 2024), tax amount ($227.80). Format validation passed.',
      timestamp: '2024-01-15T10:30:00Z',
      findings: {
        found: ['Vendor name extracted', 'Invoice amount captured', 'Date properly formatted', 'Tax calculation verified'],
        missing: [],
        pattern: 'Standard invoice format - 98% extraction success rate for this template'
      }
    },
    {
      id: 'check_006',
      agentName: 'VideoContentQA-v1',
      videoTitle: 'Training Video - Safety Procedures',
      checkType: 'Content Verification',
      result: 'failed',
      details: 'Required safety warning at 3:45 not highlighted. Hard hat usage demonstration missing timestamp marker.',
      timestamp: '2024-01-15T10:25:00Z',
      clientRequirement: 'All safety demonstrations must be clearly marked',
      findings: {
        found: ['Safety gear introduction marked', 'Procedure steps labeled', 'Warning signs identified'],
        missing: ['Safety warning not highlighted', 'Hard hat demo timestamp missing'],
        pattern: 'Safety content marking issues - critical for compliance training'
      }
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-purple-600 bg-purple-50';
      case 'processing': return 'text-purple-600 bg-purple-50';
      case 'idle': return 'text-gray-600 bg-gray-50';
      case 'offline': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'passed': return 'text-purple-600 bg-purple-50';
      case 'warning': return 'text-purple-400 bg-purple-50';
      case 'failed': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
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

  const activeAgents = qualityAgents.filter(agent => agent.status === 'active' || agent.status === 'processing').length;
  const avgAccuracy = qualityAgents.reduce((sum, agent) => sum + agent.accuracyRate, 0) / qualityAgents.length;
  const totalChecks = qualityAgents.reduce((sum, agent) => sum + agent.performanceMetrics.checksPerformed, 0);

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Video Quality Agents</h1>
          <p className="text-gray-600">AI agents checking video annotations for accuracy, completeness, and client requirements</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">{activeAgents} Agents Active</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Brain className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Agents</p>
                <p className="text-2xl font-bold text-gray-900">{activeAgents}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Target className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Avg Accuracy</p>
                <p className="text-2xl font-bold text-gray-900">{avgAccuracy.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Checks</p>
                <p className="text-2xl font-bold text-gray-900">{totalChecks.toLocaleString()}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Shield className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Client Compliance</p>
                <p className="text-2xl font-bold text-gray-900">97.2%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quality Agents Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {qualityAgents.map((agent) => (
          <motion.div
            key={agent.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 rounded-lg">
                      <Brain className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{agent.name}</CardTitle>
                      <p className="text-sm text-gray-600">{agent.type}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(agent.status)}`}>
                    {agent.status}
                  </span>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Current Task */}
                {agent.currentTask && (
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Play className="w-4 h-4 text-purple-600" />
                      <span className="text-sm font-medium text-purple-900">Currently Processing</span>
                    </div>
                    <p className="text-sm text-purple-800 mb-2">{agent.currentTask.videoTitle}</p>
                    <div className="flex items-center justify-between text-xs text-purple-700 mb-1">
                      <span>Progress</span>
                      <span>{agent.currentTask.progress}%</span>
                    </div>
                    <div className="w-full bg-purple-200 rounded-full h-1.5">
                      <div
                        className="bg-purple-600 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${agent.currentTask.progress}%` }}
                      ></div>
                    </div>
                    <p className="text-xs text-purple-600 mt-1">
                      <Clock className="w-3 h-3 inline mr-1" />
                      {agent.currentTask.timeRemaining} remaining
                    </p>
                  </div>
                )}

                {/* Performance Metrics */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-lg font-bold text-gray-900">{agent.tasksCompleted}</p>
                    <p className="text-xs text-gray-600">Tasks Completed</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-lg font-bold text-gray-900">{agent.accuracyRate}%</p>
                    <p className="text-xs text-gray-600">Accuracy Rate</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-lg font-bold text-gray-900">{agent.avgProcessingTime}</p>
                    <p className="text-xs text-gray-600">Avg Processing</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-lg font-bold text-gray-900">{agent.performanceMetrics.clientComplianceRate}%</p>
                    <p className="text-xs text-gray-600">Client Compliance</p>
                  </div>
                </div>

                {/* Specializations */}
                <div>
                  <p className="text-sm font-medium text-gray-900 mb-2">Specializations</p>
                  <div className="flex flex-wrap gap-2">
                    {agent.specialization.map((spec, index) => (
                      <span key={index} className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs">
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Performance Details */}
                <div className="pt-3 border-t border-gray-100">
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Checks Performed:</span>
                      <span className="font-medium">{agent.performanceMetrics.checksPerformed}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Issues Found:</span>
                      <span className="font-medium">{agent.performanceMetrics.issuesFound}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Confidence Score:</span>
                      <span className="font-medium">{agent.performanceMetrics.confidenceScore}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Status:</span>
                      <span className="font-medium capitalize">{agent.status}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {/* Recent Quality Checks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-purple-600" />
            Recent Quality Checks - What Agents Found
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {recentChecks.map((check) => (
              <motion.div
                key={check.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-5 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                {/* Header */}
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="font-medium text-gray-900">{check.agentName}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getResultColor(check.result)}`}>
                        {check.result}
                      </span>
                      <span className="text-sm text-gray-600">{check.checkType}</span>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-600 mb-2">
                      <span className="flex items-center gap-1">
                        <Video className="w-3 h-3" />
                        {check.videoTitle}
                      </span>
                      {check.clientRequirement && (
                        <span className="flex items-center gap-1">
                          <FileText className="w-3 h-3" />
                          {check.clientRequirement}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="text-xs text-gray-500">
                    {formatTimeAgo(check.timestamp)}
                  </span>
                </div>

                {/* Details */}
                <p className="text-sm text-gray-800 mb-4">{check.details}</p>

                {/* Findings */}
                {check.findings && (
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    {/* What Agent Found */}
                    {check.findings.found.length > 0 && (
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle className="w-4 h-4 text-purple-600" />
                          <span className="text-sm font-medium text-purple-800">What Agent Found</span>
                        </div>
                        <ul className="text-xs text-purple-700 space-y-1">
                          {check.findings.found.map((item, index) => (
                            <li key={index} className="flex items-start gap-1">
                              <span className="text-purple-500 mt-0.5">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* What's Missing */}
                    {check.findings.missing.length > 0 && (
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="w-4 h-4 text-purple-400" />
                          <span className="text-sm font-medium text-purple-400">What's Missing</span>
                        </div>
                        <ul className="text-xs text-purple-400 space-y-1">
                          {check.findings.missing.map((item, index) => (
                            <li key={index} className="flex items-start gap-1">
                              <span className="text-purple-400 mt-0.5">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Pattern Detected */}
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="w-4 h-4 text-purple-600" />
                        <span className="text-sm font-medium text-purple-800">Pattern Detected</span>
                      </div>
                      <p className="text-xs text-purple-700">{check.findings.pattern}</p>
                    </div>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default VideoQualityAgents;
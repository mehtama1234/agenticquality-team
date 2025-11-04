/**
 * Surgical Procedure Quality Agents Dashboard
 *
 * Simple, everyday language interface showing what quality agents check for
 * Covers all quality rubric dimensions in clear, understandable terms
 * Adapted for surgical procedure surveillance use cases
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Stethoscope,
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
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/Card';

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
    procedureTitle: string;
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
  procedureTitle: string;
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

export const SurgicalProcedureQualityAgents: React.FC = () => {
  const [qualityAgents, setQualityAgents] = useState<QualityAgent[]>([
    {
      id: 'agent_001',
      name: 'SurgicalQA-Agent-v3',
      type: 'Surgical Procedure Specialist',
      status: 'processing',
      tasksCompleted: 432,
      accuracyRate: 96.7,
      avgProcessingTime: '4.5 min',
      specialization: ['Person detection', 'Vehicle tracking', 'Incident identification'],
      currentTask: {
        procedureTitle: 'Parking Lot Surgical - Camera 4',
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
      id: 'agent_002',
      name: 'RiskDetection-Agent-v2',
      type: 'Risk Analysis Specialist',
      status: 'active',
      tasksCompleted: 298,
      accuracyRate: 94.3,
      avgProcessingTime: '3.1 min',
      specialization: ['Weapon detection', 'Suspicious behavior', 'Crowd analysis'],
      performanceMetrics: {
        checksPerformed: 1687,
        issuesFound: 22,
        clientComplianceRate: 97.8,
        confidenceScore: 92.4
      }
    },
    {
      id: 'agent_003',
      name: 'PerimeterQA-Agent-v4',
      type: 'Perimeter Surgical Specialist',
      status: 'processing',
      tasksCompleted: 356,
      accuracyRate: 98.1,
      avgProcessingTime: '2.8 min',
      specialization: ['Fence line monitoring', 'Access point surgical', 'Intrusion detection'],
      currentTask: {
        procedureTitle: 'North Perimeter - Zones 5-8',
        progress: 67,
        timeRemaining: '2.1 min'
      },
      performanceMetrics: {
        checksPerformed: 1934,
        issuesFound: 18,
        clientComplianceRate: 98.7,
        confidenceScore: 96.2
      }
    },
    {
      id: 'agent_004',
      name: 'QualityControl-Agent-v1',
      type: 'General Surgical Checker',
      status: 'idle',
      tasksCompleted: 189,
      accuracyRate: 91.2,
      avgProcessingTime: '3.7 min',
      specialization: ['Basic surgical check', 'Coverage verification', 'Camera validation'],
      performanceMetrics: {
        checksPerformed: 1243,
        issuesFound: 67,
        clientComplianceRate: 95.4,
        confidenceScore: 88.9
      }
    }
  ]);

  const [recentChecks, setRecentChecks] = useState<QualityCheck[]>([
    {
      id: 'check_001',
      agentName: 'SurgicalQA-Agent-v3',
      procedureTitle: 'Parking Lot Surgical - Camera 4',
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
      id: 'check_002',
      agentName: 'RiskDetection-Agent-v2',
      procedureTitle: 'Main Entrance Surgical - Camera 1',
      checkType: 'Suspicious Object Analysis',
      result: 'warning',
      details: 'Unattended bag detected at entrance for 8 minutes. Object classification confidence low due to bag position. Manual review recommended.',
      timestamp: '2024-01-15T10:35:00Z',
      clientRequirement: 'All unattended objects must be flagged within 5 minutes',
      findings: {
        found: ['Object stationary for required time', 'Location properly logged', 'Alert generated correctly'],
        missing: ['Owner identification incomplete', 'Bag contents unknown'],
        pattern: 'Unattended object detection working - typical morning rush pattern'
      }
    },
    {
      id: 'check_003',
      agentName: 'PerimeterQA-Agent-v4',
      procedureTitle: 'North Perimeter - Zone 7',
      checkType: 'Fence Line Monitoring',
      result: 'passed',
      details: 'Complete perimeter scan completed. All fence sections properly monitored, no breaches detected. Motion tracking functioning within parameters.',
      timestamp: '2024-01-15T10:32:00Z',
      findings: {
        found: ['Full perimeter coverage confirmed', 'Motion sensors active', 'No surgical breaches detected'],
        missing: [],
        pattern: 'Standard perimeter monitoring - all systems operational'
      }
    },
    {
      id: 'check_004',
      agentName: 'QualityControl-Agent-v1',
      procedureTitle: 'Building Interior - Camera Network',
      checkType: 'Camera Health Check',
      result: 'warning',
      details: 'Camera 12 showing intermittent focus issues. Image quality degraded by 15% over past 2 hours. Maintenance notification sent.',
      timestamp: '2024-01-15T10:29:00Z',
      clientRequirement: 'All cameras must maintain 95% clarity rating',
      findings: {
        found: ['Focus degradation detected', 'Maintenance alert triggered', 'Backup camera activated'],
        missing: ['Root cause analysis pending'],
        pattern: 'Scheduled maintenance due - typical equipment aging pattern'
      }
    },
    {
      id: 'check_005',
      agentName: 'RiskDetection-Agent-v2',
      procedureTitle: 'Loading Dock Surgical - Camera 8',
      checkType: 'Access Control Verification',
      result: 'passed',
      details: 'All dock access properly verified. Badge scans matched with facial recognition. No unauthorized access attempts detected during shift.',
      timestamp: '2024-01-15T10:26:00Z',
      findings: {
        found: ['Badge authentication working', 'Facial recognition matched', 'Access logs complete'],
        missing: [],
        pattern: 'Normal access control operation - shift change period'
      }
    },
    {
      id: 'check_006',
      agentName: 'SurgicalQA-Agent-v3',
      procedureTitle: 'Visitor Parking - Camera 6',
      checkType: 'Vehicle License Tracking',
      result: 'failed',
      details: 'License plate ABC-789 could not be read due to mud covering. Vehicle classification successful but identification incomplete.',
      timestamp: '2024-01-15T10:23:00Z',
      clientRequirement: 'All vehicle plates must be readable and logged',
      findings: {
        found: ['Vehicle detected and tracked', 'Entry time logged', 'Make/model identified'],
        missing: ['License plate number unreadable', 'Owner identification failed'],
        pattern: 'Weather-related plate obscuring - rain season issue'
      }
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-50';
      case 'processing': return 'text-blue-600 bg-blue-50';
      case 'idle': return 'text-gray-600 bg-gray-50';
      case 'offline': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getResultColor = (result: string) => {
    switch (result) {
      case 'passed': return 'text-green-600 bg-green-50';
      case 'warning': return 'text-orange-600 bg-orange-50';
      case 'failed': return 'text-red-600 bg-red-50';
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
          <h1 className="text-2xl font-bold text-gray-900">Surgical Procedure Quality Agents</h1>
          <p className="text-gray-600">AI agents checking surgical procedure for risks, compliance, and safety requirements</p>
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
                <p className="text-2xl font-bold text-gray-900">97.8%</p>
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
                    <p className="text-sm text-purple-800 mb-2">{agent.currentTask.procedureTitle}</p>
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
            Recent Surgical Checks - What Agents Found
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
                        <Stethoscope className="w-3 h-3" />
                        {check.procedureTitle}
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
                      <div className="p-3 bg-green-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <CheckCircle className="w-4 h-4 text-green-600" />
                          <span className="text-sm font-medium text-green-800">What Agent Found</span>
                        </div>
                        <ul className="text-xs text-green-700 space-y-1">
                          {check.findings.found.map((item, index) => (
                            <li key={index} className="flex items-start gap-1">
                              <span className="text-green-500 mt-0.5">•</span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* What's Missing */}
                    {check.findings.missing.length > 0 && (
                      <div className="p-3 bg-orange-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <AlertTriangle className="w-4 h-4 text-orange-600" />
                          <span className="text-sm font-medium text-orange-800">What's Missing</span>
                        </div>
                        <ul className="text-xs text-orange-700 space-y-1">
                          {check.findings.missing.map((item, index) => (
                            <li key={index} className="flex items-start gap-1">
                              <span className="text-orange-500 mt-0.5">•</span>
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

export default SurgicalProcedureQualityAgents;
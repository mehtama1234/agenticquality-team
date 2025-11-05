/**
 * Video Project Status Component
 *
 * Track video annotation projects against client requirements and deadlines
 * Based on our discussions about client compliance and project management
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Film,
  Calendar,
  CheckCircle,
  Clock,
  AlertTriangle,
  Users,
  FileText,
  Target,
  BarChart,
  TrendingUp,
  Play,
  Pause,
  Eye,
  Shield,
  Zap
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface VideoProject {
  id: string;
  clientName: string;
  projectTitle: string;
  videosTotal: number;
  videosCompleted: number;
  videosInProgress: number;
  status: 'planning' | 'in_progress' | 'review' | 'completed' | 'overdue';
  deadline: string;
  daysRemaining: number;
  requirements: {
    annotationType: string;
    qualityThreshold: number;
    specificRequirements: string[];
    deliverables: string[];
  };
  compliance: {
    overallScore: number;
    requirementsMet: number;
    totalRequirements: number;
    qualityScore: number;
  };
  team: {
    humanExperts: string[];
    aiAgents: string[];
    projectManager: string;
  };
  budget: {
    allocated: number;
    spent: number;
    remaining: number;
  };
}

interface ComplianceIssue {
  id: string;
  projectId: string;
  type: 'quality' | 'requirement' | 'deadline' | 'deliverable';
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  affectedVideos: string[];
  dueDate: string;
  assignedTo: string;
  status: 'open' | 'in_progress' | 'resolved';
}

export const VideoProjectStatus: React.FC = () => {
  const [projects, setProjects] = useState<VideoProject[]>([
    {
      id: 'proj_001',
      clientName: 'MedTech Solutions',
      projectTitle: 'Medical Training Video Annotation',
      videosTotal: 45,
      videosCompleted: 28,
      videosInProgress: 12,
      status: 'in_progress',
      deadline: '2024-01-25T00:00:00Z',
      daysRemaining: 10,
      requirements: {
        annotationType: 'Medical Procedure Annotation',
        qualityThreshold: 95,
        specificRequirements: [
          'All surgical instruments labeled',
          'Anatomical structures identified',
          'Procedure steps timestamped',
          'Medical terminology validated'
        ],
        deliverables: [
          'Annotated video files',
          'Quality assessment report',
          'Training documentation',
          'Compliance certificate'
        ]
      },
      compliance: {
        overallScore: 92.4,
        requirementsMet: 3,
        totalRequirements: 4,
        qualityScore: 94.2
      },
      team: {
        humanExperts: ['Dr. Sarah Kim', 'Dr. Michael Chen'],
        aiAgents: ['MedicalQA-Agent-v2', 'AnatomyDetector-v1'],
        projectManager: 'Jennifer Walsh'
      },
      budget: {
        allocated: 125000,
        spent: 87500,
        remaining: 37500
      }
    },
    {
      id: 'proj_002',
      clientName: 'SecureView Corp',
      projectTitle: 'Security Footage Analysis',
      videosTotal: 120,
      videosCompleted: 95,
      videosInProgress: 18,
      status: 'review',
      deadline: '2024-01-20T00:00:00Z',
      daysRemaining: 5,
      requirements: {
        annotationType: 'Security Event Detection',
        qualityThreshold: 90,
        specificRequirements: [
          'Person detection accuracy >95%',
          'Vehicle tracking complete',
          'Incident timestamps accurate',
          'Privacy compliance verified'
        ],
        deliverables: [
          'Event detection reports',
          'Security incident log',
          'Privacy compliance audit',
          'System performance metrics'
        ]
      },
      compliance: {
        overallScore: 88.7,
        requirementsMet: 4,
        totalRequirements: 4,
        qualityScore: 91.3
      },
      team: {
        humanExperts: ['Mike Rodriguez', 'Lisa Park'],
        aiAgents: ['SecurityQA-Agent-v3', 'PersonDetector-v2'],
        projectManager: 'David Thompson'
      },
      budget: {
        allocated: 85000,
        spent: 78200,
        remaining: 6800
      }
    },
    {
      id: 'proj_003',
      clientName: 'Customer First Inc',
      projectTitle: 'Customer Service Call Analysis',
      videosTotal: 200,
      videosCompleted: 180,
      videosInProgress: 15,
      status: 'completed',
      deadline: '2024-01-18T00:00:00Z',
      daysRemaining: -2,
      requirements: {
        annotationType: 'Customer Interaction Analysis',
        qualityThreshold: 88,
        specificRequirements: [
          'Emotion detection accuracy',
          'Key conversation points marked',
          'Service quality scored',
          'Resolution tracking'
        ],
        deliverables: [
          'Emotion analysis reports',
          'Service quality metrics',
          'Customer satisfaction scores',
          'Training recommendations'
        ]
      },
      compliance: {
        overallScore: 95.1,
        requirementsMet: 4,
        totalRequirements: 4,
        qualityScore: 89.7
      },
      team: {
        humanExperts: ['Alex Rodriguez', 'Sarah Johnson'],
        aiAgents: ['ServiceQA-Agent-v1', 'EmotionDetector-v2'],
        projectManager: 'Maria Santos'
      },
      budget: {
        allocated: 65000,
        spent: 63200,
        remaining: 1800
      }
    }
  ]);

  const [complianceIssues, setComplianceIssues] = useState<ComplianceIssue[]>([
    {
      id: 'issue_001',
      projectId: 'proj_001',
      type: 'requirement',
      severity: 'medium',
      description: 'Medical terminology validation pending for 5 videos',
      affectedVideos: ['video_041', 'video_042', 'video_043', 'video_044', 'video_045'],
      dueDate: '2024-01-22T00:00:00Z',
      assignedTo: 'Dr. Sarah Kim',
      status: 'in_progress'
    },
    {
      id: 'issue_002',
      projectId: 'proj_002',
      type: 'deadline',
      severity: 'high',
      description: 'Project approaching deadline with 7 videos remaining',
      affectedVideos: ['security_113', 'security_114', 'security_115', 'security_116', 'security_117', 'security_118', 'security_119'],
      dueDate: '2024-01-20T00:00:00Z',
      assignedTo: 'Mike Rodriguez',
      status: 'open'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'planning': return 'text-gray-600 bg-gray-50';
      case 'in_progress': return 'text-purple-600 bg-purple-50';
      case 'review': return 'text-purple-400 bg-purple-50';
      case 'completed': return 'text-purple-600 bg-purple-50';
      case 'overdue': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'medium': return 'text-purple-400 bg-purple-50 border-purple-200';
      case 'high': return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'critical': return 'text-purple-700 bg-purple-100 border-purple-300';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const totalProjects = projects.length;
  const activeProjects = projects.filter(p => p.status === 'in_progress' || p.status === 'review').length;
  const completedProjects = projects.filter(p => p.status === 'completed').length;
  const avgCompliance = projects.reduce((sum, p) => sum + p.compliance.overallScore, 0) / projects.length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Video Project Status</h1>
          <p className="text-gray-600">Track video annotation projects against client requirements and deadlines</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">{activeProjects} Active Projects</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Film className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Total Projects</p>
                <p className="text-2xl font-bold text-gray-900">{totalProjects}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Play className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Projects</p>
                <p className="text-2xl font-bold text-gray-900">{activeProjects}</p>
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
                <p className="text-sm text-gray-600">Completed</p>
                <p className="text-2xl font-bold text-gray-900">{completedProjects}</p>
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
                <p className="text-sm text-gray-600">Avg Compliance</p>
                <p className="text-2xl font-bold text-gray-900">{avgCompliance.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Compliance Issues */}
      {complianceIssues.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-purple-400" />
              Compliance Issues
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {complianceIssues.map((issue) => (
                <motion.div
                  key={issue.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  className={`p-4 rounded-lg border ${getSeverityColor(issue.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-sm font-medium capitalize">{issue.type.replace('_', ' ')}</span>
                        <span className="text-xs px-2 py-1 rounded-full bg-white/50 capitalize">{issue.severity}</span>
                      </div>
                      <p className="text-sm mb-2">{issue.description}</p>
                      <div className="flex items-center gap-4 text-xs text-gray-600">
                        <span>Assigned to: {issue.assignedTo}</span>
                        <span>Due: {formatDate(issue.dueDate)}</span>
                        <span>{issue.affectedVideos.length} videos affected</span>
                      </div>
                    </div>
                    <span className="text-xs px-2 py-1 bg-white/50 rounded capitalize">
                      {issue.status.replace('_', ' ')}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Project Details */}
      <div className="space-y-6">
        {projects.map((project) => (
          <motion.div
            key={project.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
          >
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">{project.projectTitle}</CardTitle>
                    <p className="text-gray-600">{project.clientName}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(project.status)}`}>
                      {project.status.replace('_', ' ')}
                    </span>
                    {project.daysRemaining > 0 ? (
                      <span className="text-sm text-gray-600">{project.daysRemaining} days left</span>
                    ) : (
                      <span className="text-sm text-purple-600">{Math.abs(project.daysRemaining)} days overdue</span>
                    )}
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Progress Overview */}
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div className="text-center p-3 bg-gray-50 rounded-lg">
                    <p className="text-2xl font-bold text-gray-900">{project.videosTotal}</p>
                    <p className="text-sm text-gray-600">Total Videos</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{project.videosCompleted}</p>
                    <p className="text-sm text-gray-600">Completed</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{project.videosInProgress}</p>
                    <p className="text-sm text-gray-600">In Progress</p>
                  </div>
                  <div className="text-center p-3 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-400">{project.videosTotal - project.videosCompleted - project.videosInProgress}</p>
                    <p className="text-sm text-gray-600">Remaining</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
                    <span>Overall Progress</span>
                    <span>{Math.round((project.videosCompleted / project.videosTotal) * 100)}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-purple-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${(project.videosCompleted / project.videosTotal) * 100}%` }}
                    ></div>
                  </div>
                </div>

                {/* Compliance Score */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{project.compliance.overallScore}%</p>
                    <p className="text-sm text-gray-600">Overall Compliance</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{project.compliance.requirementsMet}/{project.compliance.totalRequirements}</p>
                    <p className="text-sm text-gray-600">Requirements Met</p>
                  </div>
                  <div className="text-center p-4 bg-purple-50 rounded-lg">
                    <p className="text-2xl font-bold text-purple-600">{project.compliance.qualityScore}%</p>
                    <p className="text-sm text-gray-600">Quality Score</p>
                  </div>
                </div>

                {/* Requirements */}
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-3">Client Requirements</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Specific Requirements</p>
                      <div className="space-y-1">
                        {project.requirements.specificRequirements.map((req, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <CheckCircle className="w-4 h-4 text-purple-600" />
                            <span>{req}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-2">Deliverables</p>
                      <div className="space-y-1">
                        {project.requirements.deliverables.map((deliverable, index) => (
                          <div key={index} className="flex items-center gap-2 text-sm">
                            <FileText className="w-4 h-4 text-purple-600" />
                            <span>{deliverable}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Team and Budget */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Project Team</h3>
                    <div className="space-y-3">
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Project Manager</p>
                        <p className="text-sm">{project.team.projectManager}</p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">Human Experts</p>
                        <div className="flex flex-wrap gap-1">
                          {project.team.humanExperts.map((expert, index) => (
                            <span key={index} className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs">
                              {expert}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-1">AI Agents</p>
                        <div className="flex flex-wrap gap-1">
                          {project.team.aiAgents.map((agent, index) => (
                            <span key={index} className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs">
                              {agent}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 mb-3">Budget Status</h3>
                    <div className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Allocated:</span>
                        <span className="text-sm font-medium">{formatCurrency(project.budget.allocated)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Spent:</span>
                        <span className="text-sm font-medium">{formatCurrency(project.budget.spent)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm text-gray-600">Remaining:</span>
                        <span className="text-sm font-medium">{formatCurrency(project.budget.remaining)}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full"
                          style={{ width: `${(project.budget.spent / project.budget.allocated) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default VideoProjectStatus;
/**
 * Expert-Agent Teams Component
 *
 * Human experts and AI agents working together on video annotation quality
 * Based on our discussions about collaborative quality assurance
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Users,
  Brain,
  CheckCircle,
  Clock,
  Eye,
  MessageCircle,
  FileText,
  Play,
  User,
  Zap,
  Target,
  TrendingUp,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
  ArrowRight
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

interface TeamMember {
  id: string;
  name: string;
  type: 'human' | 'ai';
  role: string;
  status: 'active' | 'reviewing' | 'discussing' | 'offline';
  expertise: string[];
  currentTask?: string;
  performance: {
    tasksCompleted: number;
    accuracyRate: number;
    collaborationScore: number;
  };
}

interface Collaboration {
  id: string;
  videoTitle: string;
  teamMembers: string[];
  status: 'in_progress' | 'under_review' | 'consensus_reached' | 'needs_discussion';
  startTime: string;
  lastActivity: string;
  consensusLevel: number;
  disagreements: number;
  finalDecision?: string;
  discussionPoints: {
    point: string;
    raisedBy: string;
    responses: number;
    resolved: boolean;
  }[];
}

interface QualityDecision {
  id: string;
  videoTitle: string;
  decisionType: string;
  humanExpert: string;
  aiAgent: string;
  agreement: 'agree' | 'disagree' | 'partial';
  humanReason: string;
  aiConfidence: number;
  finalDecision: string;
  timestamp: string;
}

export const ExpertAgentTeams: React.FC = () => {
  const [teams, setTeams] = useState<TeamMember[]>([
    {
      id: 'human_001',
      name: 'Dr. Sarah Kim',
      type: 'human',
      role: 'Medical Video Expert',
      status: 'reviewing',
      expertise: ['Cardiac procedures', 'Surgical annotation', 'Medical training'],
      currentTask: 'Heart Surgery Training - Part 3',
      performance: {
        tasksCompleted: 127,
        accuracyRate: 97.8,
        collaborationScore: 94.2
      }
    },
    {
      id: 'ai_001',
      name: 'MedicalQA-Agent-v2',
      type: 'ai',
      role: 'Medical Quality AI',
      status: 'reviewing',
      expertise: ['Medical procedures', 'Anatomical detection', 'Compliance checking'],
      currentTask: 'Heart Surgery Training - Part 3',
      performance: {
        tasksCompleted: 247,
        accuracyRate: 94.2,
        collaborationScore: 91.8
      }
    },
    {
      id: 'human_002',
      name: 'Alex Rodriguez',
      type: 'human',
      role: 'Customer Service Expert',
      status: 'active',
      expertise: ['Customer interaction', 'Emotion analysis', 'Service quality'],
      performance: {
        tasksCompleted: 89,
        accuracyRate: 92.1,
        collaborationScore: 88.7
      }
    },
    {
      id: 'ai_002',
      name: 'ServiceQA-Agent-v1',
      type: 'ai',
      role: 'Service Quality AI',
      status: 'active',
      expertise: ['Emotion detection', 'Call analysis', 'Quality metrics'],
      performance: {
        tasksCompleted: 189,
        accuracyRate: 91.8,
        collaborationScore: 89.3
      }
    }
  ]);

  const [activeCollaborations, setActiveCollaborations] = useState<Collaboration[]>([
    {
      id: 'collab_001',
      videoTitle: 'Heart Surgery Training - Part 3',
      teamMembers: ['Dr. Sarah Kim', 'MedicalQA-Agent-v2'],
      status: 'under_review',
      startTime: '2024-01-15T10:30:00Z',
      lastActivity: '2024-01-15T10:45:00Z',
      consensusLevel: 87,
      disagreements: 2,
      discussionPoints: [
        {
          point: 'Surgical instrument labeling accuracy in frames 45-67',
          raisedBy: 'MedicalQA-Agent-v2',
          responses: 1,
          resolved: false
        },
        {
          point: 'Anatomical structure identification standards',
          raisedBy: 'Dr. Sarah Kim',
          responses: 2,
          resolved: true
        }
      ]
    },
    {
      id: 'collab_002',
      videoTitle: 'Customer Service Call - Return Request',
      teamMembers: ['Alex Rodriguez', 'ServiceQA-Agent-v1'],
      status: 'consensus_reached',
      startTime: '2024-01-15T09:45:00Z',
      lastActivity: '2024-01-15T10:15:00Z',
      consensusLevel: 95,
      disagreements: 0,
      finalDecision: 'Approved with minor emotion detection adjustments',
      discussionPoints: []
    }
  ]);

  const [recentDecisions, setRecentDecisions] = useState<QualityDecision[]>([
    {
      id: 'decision_001',
      videoTitle: 'Heart Surgery Training - Part 3',
      decisionType: 'Surgical Instrument Labeling',
      humanExpert: 'Dr. Sarah Kim',
      aiAgent: 'MedicalQA-Agent-v2',
      agreement: 'partial',
      humanReason: 'Some labels need medical context that AI missed',
      aiConfidence: 87.3,
      finalDecision: 'Requires manual review for medical accuracy',
      timestamp: '2024-01-15T10:45:00Z'
    },
    {
      id: 'decision_002',
      videoTitle: 'Customer Service Call - Return Request',
      decisionType: 'Customer Emotion Detection',
      humanExpert: 'Alex Rodriguez',
      aiAgent: 'ServiceQA-Agent-v1',
      agreement: 'agree',
      humanReason: 'AI correctly identified frustration and resolution points',
      aiConfidence: 92.1,
      finalDecision: 'Approved - meets client requirements',
      timestamp: '2024-01-15T10:15:00Z'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-purple-600 bg-purple-50';
      case 'reviewing': return 'text-purple-600 bg-purple-50';
      case 'discussing': return 'text-purple-400 bg-purple-50';
      case 'offline': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getCollabStatusColor = (status: string) => {
    switch (status) {
      case 'in_progress': return 'text-purple-600 bg-purple-50';
      case 'under_review': return 'text-purple-400 bg-purple-50';
      case 'consensus_reached': return 'text-purple-600 bg-purple-50';
      case 'needs_discussion': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getAgreementColor = (agreement: string) => {
    switch (agreement) {
      case 'agree': return 'text-purple-600 bg-purple-50';
      case 'partial': return 'text-purple-400 bg-purple-50';
      case 'disagree': return 'text-purple-600 bg-purple-50';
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

  const activeTeams = teams.filter(member => member.status !== 'offline').length;
  const avgCollabScore = teams.reduce((sum, member) => sum + member.performance.collaborationScore, 0) / teams.length;
  const activeCollabs = activeCollaborations.filter(collab => collab.status !== 'consensus_reached').length;

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Expert-Agent Teams</h1>
          <p className="text-gray-600">Human experts and AI agents working together on video annotation quality</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 bg-purple-500 rounded-full animate-pulse"></div>
          <span className="text-sm text-gray-600">{activeTeams} Team Members Active</span>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Teams</p>
                <p className="text-2xl font-bold text-gray-900">{activeTeams}</p>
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
                <p className="text-sm text-gray-600">Collaboration Score</p>
                <p className="text-2xl font-bold text-gray-900">{avgCollabScore.toFixed(1)}%</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <MessageCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Active Reviews</p>
                <p className="text-2xl font-bold text-gray-900">{activeCollabs}</p>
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
                <p className="text-sm text-gray-600">Consensus Rate</p>
                <p className="text-2xl font-bold text-gray-900">91%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Team Members */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="w-5 h-5 text-purple-600" />
            Team Members
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {teams.map((member) => (
              <motion.div
                key={member.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${member.type === 'human' ? 'bg-purple-100' : 'bg-purple-100'}`}>
                      {member.type === 'human' ? (
                        <User className="w-5 h-5 text-purple-600" />
                      ) : (
                        <Brain className="w-5 h-5 text-purple-600" />
                      )}
                    </div>
                    <div>
                      <h3 className="font-semibold text-gray-900">{member.name}</h3>
                      <p className="text-sm text-gray-600">{member.role}</p>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(member.status)}`}>
                    {member.status.replace('_', ' ')}
                  </span>
                </div>

                {member.currentTask && (
                  <div className="mb-3 p-2 bg-purple-50 rounded text-sm">
                    <span className="text-purple-700">Currently working on: {member.currentTask}</span>
                  </div>
                )}

                <div className="grid grid-cols-3 gap-3 mb-3">
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{member.performance.tasksCompleted}</p>
                    <p className="text-xs text-gray-600">Tasks</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{member.performance.accuracyRate}%</p>
                    <p className="text-xs text-gray-600">Accuracy</p>
                  </div>
                  <div className="text-center">
                    <p className="text-lg font-bold text-gray-900">{member.performance.collaborationScore}%</p>
                    <p className="text-xs text-gray-600">Collaboration</p>
                  </div>
                </div>

                <div>
                  <p className="text-sm font-medium text-gray-900 mb-2">Expertise</p>
                  <div className="flex flex-wrap gap-1">
                    {member.expertise.map((skill, index) => (
                      <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 rounded text-xs">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Active Collaborations */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="w-5 h-5 text-purple-600" />
            Active Collaborations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {activeCollaborations.map((collab) => (
              <motion.div
                key={collab.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 border border-gray-200 rounded-lg"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{collab.videoTitle}</h3>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        {collab.teamMembers.join(', ')}
                      </span>
                      <span className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        Started {formatTimeAgo(collab.startTime)}
                      </span>
                    </div>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getCollabStatusColor(collab.status)}`}>
                    {collab.status.replace('_', ' ')}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-4 mb-3">
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-lg font-bold text-gray-900">{collab.consensusLevel}%</p>
                    <p className="text-xs text-gray-600">Consensus Level</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-lg font-bold text-gray-900">{collab.disagreements}</p>
                    <p className="text-xs text-gray-600">Disagreements</p>
                  </div>
                  <div className="text-center p-3 bg-gray-50 rounded">
                    <p className="text-lg font-bold text-gray-900">{collab.discussionPoints.length}</p>
                    <p className="text-xs text-gray-600">Discussion Points</p>
                  </div>
                </div>

                {collab.discussionPoints.length > 0 && (
                  <div>
                    <p className="text-sm font-medium text-gray-900 mb-2">Discussion Points</p>
                    <div className="space-y-2">
                      {collab.discussionPoints.map((point, index) => (
                        <div key={index} className="p-2 bg-gray-50 rounded text-sm">
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{point.point}</span>
                            <div className="flex items-center gap-2">
                              {point.resolved ? (
                                <CheckCircle className="w-4 h-4 text-purple-600" />
                              ) : (
                                <AlertTriangle className="w-4 h-4 text-purple-400" />
                              )}
                            </div>
                          </div>
                          <p className="text-xs text-gray-600 mt-1">
                            Raised by {point.raisedBy} • {point.responses} responses
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {collab.finalDecision && (
                  <div className="mt-3 p-3 bg-purple-50 rounded-lg">
                    <p className="text-sm font-medium text-purple-800">Final Decision</p>
                    <p className="text-sm text-purple-700">{collab.finalDecision}</p>
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Recent Decisions */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <CheckCircle className="w-5 h-5 text-purple-600" />
            Recent Quality Decisions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentDecisions.map((decision) => (
              <motion.div
                key={decision.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="p-4 border border-gray-200 rounded-lg"
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <h3 className="font-semibold text-gray-900 mb-1">{decision.decisionType}</h3>
                    <p className="text-sm text-gray-600">{decision.videoTitle}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${getAgreementColor(decision.agreement)}`}>
                      {decision.agreement}
                    </span>
                    <span className="text-xs text-gray-500">{formatTimeAgo(decision.timestamp)}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-3">
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <User className="w-4 h-4 text-purple-600" />
                      <span className="text-sm font-medium text-purple-800">{decision.humanExpert}</span>
                    </div>
                    <p className="text-sm text-purple-700">{decision.humanReason}</p>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg">
                    <div className="flex items-center gap-2 mb-2">
                      <Brain className="w-4 h-4 text-purple-600" />
                      <span className="text-sm font-medium text-purple-800">{decision.aiAgent}</span>
                    </div>
                    <p className="text-sm text-purple-700">Confidence: {decision.aiConfidence}%</p>
                  </div>
                </div>

                <div className="p-3 bg-gray-50 rounded-lg">
                  <p className="text-sm font-medium text-gray-900 mb-1">Final Decision</p>
                  <p className="text-sm text-gray-700">{decision.finalDecision}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ExpertAgentTeams;
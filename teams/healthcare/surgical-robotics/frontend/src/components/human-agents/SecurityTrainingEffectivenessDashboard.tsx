import React from 'react';
import { motion } from 'framer-motion';
import {
  BookOpen,
  TrendingUp,
  TrendingDown,
  Users,
  Clock,
  Award,
  Target,
  CheckCircle,
  BarChart3,
  Activity,
  AlertTriangle,
  Star
} from 'lucide-react';

interface SecurityTrainingEffectivenessDashboardProps {
  timeRange: string;
}

interface TrainingProgram {
  id: string;
  name: string;
  level: 'Basic' | 'Intermediate' | 'Advanced' | 'Expert';
  participants: number;
  completionRate: number;
  avgScore: number;
  effectivenessScore: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
  duration: string;
  status: 'active' | 'completed' | 'scheduled';
}

interface TrainingMetrics {
  totalPrograms: number;
  totalParticipants: number;
  avgCompletionRate: number;
  avgEffectivenessScore: number;
  certificationsEarned: number;
  skillsImproved: number;
}

const SecurityTrainingEffectivenessDashboard: React.FC<SecurityTrainingEffectivenessDashboardProps> = ({
  timeRange
}) => {
  // Mock data for Security training programs
  const trainingPrograms: TrainingProgram[] = [
    {
      id: 'security-fundamentals-1',
      name: 'Security Fundamentals - Video Surveillance Basics',
      level: 'Basic',
      participants: 28,
      completionRate: 92.3,
      avgScore: 87.5,
      effectivenessScore: 89.2,
      trend: 'up',
      trendValue: 5.3,
      duration: '4 weeks',
      status: 'active'
    },
    {
      id: 'threat-detection-1',
      name: 'Threat Detection - Advanced Analysis Techniques',
      level: 'Intermediate',
      participants: 15,
      completionRate: 86.7,
      avgScore: 91.2,
      effectivenessScore: 88.9,
      trend: 'up',
      trendValue: 2.1,
      duration: '6 weeks',
      status: 'active'
    },
    {
      id: 'security-leadership-1',
      name: 'Security Leadership - Team Management & Operations',
      level: 'Advanced',
      participants: 8,
      completionRate: 87.5,
      avgScore: 94.3,
      effectivenessScore: 91.7,
      trend: 'stable',
      trendValue: 0.8,
      duration: '8 weeks',
      status: 'active'
    },
    {
      id: 'security-expert-1',
      name: 'Security Expert - System Architecture & Innovation',
      level: 'Expert',
      participants: 5,
      completionRate: 80.0,
      avgScore: 96.8,
      effectivenessScore: 94.1,
      trend: 'up',
      trendValue: 7.2,
      duration: '12 weeks',
      status: 'scheduled'
    }
  ];

  const metrics: TrainingMetrics = {
    totalPrograms: trainingPrograms.length,
    totalParticipants: trainingPrograms.reduce((sum, p) => sum + p.participants, 0),
    avgCompletionRate: trainingPrograms.reduce((sum, p) => sum + p.completionRate, 0) / trainingPrograms.length,
    avgEffectivenessScore: trainingPrograms.reduce((sum, p) => sum + p.effectivenessScore, 0) / trainingPrograms.length,
    certificationsEarned: 47,
    skillsImproved: 23.7
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'Basic': return 'bg-green-100 text-green-700';
      case 'Intermediate': return 'bg-blue-100 text-blue-700';
      case 'Advanced': return 'bg-purple-100 text-purple-700';
      case 'Expert': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-100 text-green-700';
      case 'completed': return 'bg-blue-100 text-blue-700';
      case 'scheduled': return 'bg-yellow-100 text-yellow-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up': return <TrendingUp className="w-4 h-4 text-green-600" />;
      case 'down': return <TrendingDown className="w-4 h-4 text-red-600" />;
      default: return <Activity className="w-4 h-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <BookOpen className="w-6 h-6 text-purple-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Security Training Effectiveness</h3>
          <p className="text-sm text-gray-600">Performance metrics for security training programs ({timeRange})</p>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Participants</span>
          </div>
          <div className="text-xl font-bold text-gray-900">{metrics.totalParticipants}</div>
          <div className="text-xs text-gray-500">across {metrics.totalPrograms} programs</div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Completion Rate</span>
          </div>
          <div className="text-xl font-bold text-gray-900">{metrics.avgCompletionRate.toFixed(1)}%</div>
          <div className="text-xs text-gray-500">average completion</div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Effectiveness</span>
          </div>
          <div className="text-xl font-bold text-gray-900">{metrics.avgEffectivenessScore.toFixed(1)}%</div>
          <div className="text-xs text-gray-500">avg effectiveness</div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Certifications</span>
          </div>
          <div className="text-xl font-bold text-gray-900">{metrics.certificationsEarned}</div>
          <div className="text-xs text-gray-500">earned total</div>
        </div>
      </div>

      {/* Training Programs List */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h4 className="text-lg font-semibold text-gray-900">Active Training Programs</h4>
          <p className="text-sm text-gray-600">Current status and performance metrics</p>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {trainingPrograms.map((program) => (
              <motion.div
                key={program.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200"
                whileHover={{ scale: 1.01 }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h5 className="font-semibold text-gray-900">{program.name}</h5>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getLevelColor(program.level)}`}>
                        {program.level}
                      </span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(program.status)}`}>
                        {program.status}
                      </span>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Users className="w-4 h-4" />
                        <span>{program.participants} participants</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{program.duration}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {getTrendIcon(program.trend)}
                    <span className={`text-sm font-medium ${
                      program.trend === 'up' ? 'text-green-600' :
                      program.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {program.trend === 'up' ? '+' : program.trend === 'down' ? '-' : ''}
                      {program.trendValue}%
                    </span>
                  </div>
                </div>

                {/* Progress Metrics */}
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Completion Rate</span>
                      <span className="font-medium text-gray-900">{program.completionRate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${program.completionRate}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Average Score</span>
                      <span className="font-medium text-gray-900">{program.avgScore}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${program.avgScore}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Effectiveness</span>
                      <span className="font-medium text-gray-900">{program.effectivenessScore}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-600 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${program.effectivenessScore}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Quick Actions */}
                <div className="flex items-center justify-between mt-4 pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-4 text-xs text-gray-500">
                    <div className="flex items-center gap-1">
                      <CheckCircle className="w-3 h-3" />
                      <span>Quality assured</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <Star className="w-3 h-3" />
                      <span>High performance</span>
                    </div>
                  </div>

                  {program.status === 'active' && (
                    <button className="text-xs text-purple-600 hover:text-purple-700 font-medium">
                      View Details →
                    </button>
                  )}
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Effectiveness Insights */}
      <div className="bg-gradient-to-br from-purple-50 to-white border border-purple-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-5 h-5 text-purple-600" />
          <h4 className="text-lg font-semibold text-gray-900">Training Effectiveness Insights</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="font-medium text-gray-900 mb-3">Key Performance Indicators</h5>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700">Skill improvement rate</span>
                </div>
                <span className="font-semibold text-green-600">+{metrics.skillsImproved}%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                <div className="flex items-center gap-2">
                  <Award className="w-4 h-4 text-purple-600" />
                  <span className="text-sm text-gray-700">Certification success rate</span>
                </div>
                <span className="font-semibold text-purple-600">94.3%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-white rounded-lg border border-gray-200">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-gray-700">Retention rate</span>
                </div>
                <span className="font-semibold text-blue-600">87.2%</span>
              </div>
            </div>
          </div>

          <div>
            <h5 className="font-medium text-gray-900 mb-3">Recommendations</h5>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-green-800">Expand Advanced Programs</div>
                  <div className="text-xs text-green-700">High demand and effectiveness scores</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                <Activity className="w-4 h-4 text-blue-600 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-blue-800">Enhance Threat Detection Content</div>
                  <div className="text-xs text-blue-700">Opportunity for improved completion rates</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-yellow-50 rounded-lg">
                <AlertTriangle className="w-4 h-4 text-yellow-600 mt-0.5" />
                <div>
                  <div className="text-sm font-medium text-yellow-800">Monitor Expert Program</div>
                  <div className="text-xs text-yellow-700">Lower completion rate needs attention</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityTrainingEffectivenessDashboard;
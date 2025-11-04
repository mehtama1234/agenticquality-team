import React from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  TrendingUp,
  TrendingDown,
  Star,
  Target,
  Award,
  Zap,
  CheckCircle,
  Clock,
  Users,
  BarChart3,
  Activity
} from 'lucide-react';

interface SkillsDevelopmentTrackerProps {
  timeRange: string;
}

interface Skill {
  id: string;
  name: string;
  category: 'Technical' | 'Quality' | 'Leadership' | 'Communication';
  currentLevel: number;
  targetLevel: number;
  progress: number;
  trend: 'up' | 'down' | 'stable';
  trendValue: number;
  trainingPrograms: number;
  competencyAreas: string[];
  nextMilestone: string;
  priority: 'high' | 'medium' | 'low';
}

interface AgentProgress {
  agentId: string;
  name: string;
  role: string;
  skillsImproved: number;
  overallProgress: number;
  recentAchievements: string[];
  nextGoals: string[];
  performanceRating: number;
}

const SkillsDevelopmentTracker: React.FC<SkillsDevelopmentTrackerProps> = ({ timeRange }) => {
  // Mock skills data
  const skills: Skill[] = [
    {
      id: 'video-analysis',
      name: 'Video Analysis & Processing',
      category: 'Technical',
      currentLevel: 3.8,
      targetLevel: 4.5,
      progress: 84.4,
      trend: 'up',
      trendValue: 12.3,
      trainingPrograms: 3,
      competencyAreas: ['Video Processing', 'Object Detection', 'Motion Analysis'],
      nextMilestone: 'Advanced Video Analytics Certification',
      priority: 'high'
    },
    {
      id: 'threat-detection',
      name: 'Threat Detection & Analysis',
      category: 'Technical',
      currentLevel: 4.2,
      targetLevel: 5.0,
      progress: 84.0,
      trend: 'up',
      trendValue: 8.7,
      trainingPrograms: 2,
      competencyAreas: ['Threat Recognition', 'Behavioral Analysis', 'Security Assessment'],
      nextMilestone: 'Expert Security Analyst Certification',
      priority: 'high'
    },
    {
      id: 'security-protocols',
      name: 'Security Protocols & Compliance',
      category: 'Quality',
      currentLevel: 3.5,
      targetLevel: 4.2,
      progress: 83.3,
      trend: 'up',
      trendValue: 15.2,
      trainingPrograms: 4,
      competencyAreas: ['Security Standards', 'Compliance Monitoring', 'Risk Assessment'],
      nextMilestone: 'Security Quality Lead Certification',
      priority: 'medium'
    },
    {
      id: 'team-leadership',
      name: 'Team Leadership',
      category: 'Leadership',
      currentLevel: 2.9,
      targetLevel: 3.8,
      progress: 76.3,
      trend: 'up',
      trendValue: 22.1,
      trainingPrograms: 2,
      competencyAreas: ['Team Management', 'Mentoring', 'Decision Making'],
      nextMilestone: 'Leadership Development Program',
      priority: 'medium'
    },
    {
      id: 'cross-functional-communication',
      name: 'Cross-functional Communication',
      category: 'Communication',
      currentLevel: 3.1,
      targetLevel: 4.0,
      progress: 77.5,
      trend: 'stable',
      trendValue: 3.2,
      trainingPrograms: 1,
      competencyAreas: ['Technical Communication', 'Stakeholder Management', 'Documentation'],
      nextMilestone: 'Communication Excellence Workshop',
      priority: 'low'
    }
  ];

  const agentProgress: AgentProgress[] = [
    {
      agentId: 'agent-001',
      name: 'Sarah Mitchell',
      role: 'Senior Security Analyst',
      skillsImproved: 4,
      overallProgress: 87.3,
      recentAchievements: ['Security Advanced Certification', 'Quality Leadership Badge'],
      nextGoals: ['Expert Security Analyst Status', 'Team Lead Training'],
      performanceRating: 4.6
    },
    {
      agentId: 'agent-002',
      name: 'David Chen',
      role: 'Video Security Specialist',
      overallProgress: 82.1,
      skillsImproved: 3,
      recentAchievements: ['Video Analysis Certification', 'Threat Detection Badge'],
      nextGoals: ['Advanced Security Training', 'Mentorship Program'],
      performanceRating: 4.3
    },
    {
      agentId: 'agent-003',
      name: 'Maria Rodriguez',
      role: 'Security Assessment Lead',
      overallProgress: 91.2,
      skillsImproved: 5,
      recentAchievements: ['Team Leadership Certification', 'Security Excellence Award'],
      nextGoals: ['Security Leadership Program'],
      performanceRating: 4.8
    }
  ];

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'Technical': return 'bg-blue-100 text-blue-700';
      case 'Quality': return 'bg-purple-100 text-purple-700';
      case 'Leadership': return 'bg-green-100 text-green-700';
      case 'Communication': return 'bg-orange-100 text-orange-700';
      default: return 'bg-gray-100 text-gray-700';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'border-red-200 bg-red-50';
      case 'medium': return 'border-yellow-200 bg-yellow-50';
      case 'low': return 'border-green-200 bg-green-50';
      default: return 'border-gray-200 bg-gray-50';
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
        <Brain className="w-6 h-6 text-purple-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Skills Development Tracker</h3>
          <p className="text-sm text-gray-600">Individual and team skill progression over {timeRange}</p>
        </div>
      </div>

      {/* Overall Progress Summary */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Active Skills</span>
          </div>
          <div className="text-xl font-bold text-gray-900">{skills.length}</div>
          <div className="text-xs text-gray-500">in development</div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Avg Progress</span>
          </div>
          <div className="text-xl font-bold text-gray-900">
            {(skills.reduce((sum, skill) => sum + skill.progress, 0) / skills.length).toFixed(1)}%
          </div>
          <div className="text-xs text-gray-500">across all skills</div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Award className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Milestones</span>
          </div>
          <div className="text-xl font-bold text-gray-900">12</div>
          <div className="text-xs text-gray-500">achieved this period</div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Agents Improving</span>
          </div>
          <div className="text-xl font-bold text-gray-900">{agentProgress.length}</div>
          <div className="text-xs text-gray-500">active participants</div>
        </div>
      </div>

      {/* Skills Grid */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h4 className="text-lg font-semibold text-gray-900">Skills Development Progress</h4>
          <p className="text-sm text-gray-600">Current status and improvement trends by skill category</p>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {skills.map((skill) => (
              <motion.div
                key={skill.id}
                className={`border-2 rounded-lg p-4 transition-all duration-200 ${getPriorityColor(skill.priority)}`}
                whileHover={{ scale: 1.01 }}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <h5 className="font-semibold text-gray-900">{skill.name}</h5>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getCategoryColor(skill.category)}`}>
                        {skill.category}
                      </span>
                      <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                        skill.priority === 'high' ? 'bg-red-100 text-red-700' :
                        skill.priority === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-green-100 text-green-700'
                      }`}>
                        {skill.priority} priority
                      </span>
                    </div>
                    <div className="text-sm text-gray-600">
                      Next milestone: {skill.nextMilestone}
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {getTrendIcon(skill.trend)}
                    <span className={`text-sm font-medium ${
                      skill.trend === 'up' ? 'text-green-600' :
                      skill.trend === 'down' ? 'text-red-600' : 'text-gray-600'
                    }`}>
                      {skill.trend === 'up' ? '+' : skill.trend === 'down' ? '-' : ''}
                      {skill.trendValue}%
                    </span>
                  </div>
                </div>

                {/* Skill Level Progress */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Current Level</span>
                      <span className="font-medium text-gray-900">{skill.currentLevel}/5.0</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-blue-600 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${(skill.currentLevel / 5) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Progress to Target</span>
                      <span className="font-medium text-gray-900">{skill.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-3">
                      <div
                        className="bg-purple-600 h-3 rounded-full transition-all duration-300"
                        style={{ width: `${skill.progress}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* Competency Areas */}
                <div className="mb-3">
                  <div className="text-sm text-gray-600 mb-2">Competency Areas:</div>
                  <div className="flex flex-wrap gap-2">
                    {skill.competencyAreas.map((area, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center px-2 py-1 rounded text-xs bg-white border border-gray-300 text-gray-700"
                      >
                        {area}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Training Programs */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <CheckCircle className="w-4 h-4" />
                    <span>{skill.trainingPrograms} training programs active</span>
                  </div>
                  <button className="text-sm text-purple-600 hover:text-purple-700 font-medium">
                    View Details →
                  </button>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Individual Agent Progress */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h4 className="text-lg font-semibold text-gray-900">Individual Progress Tracking</h4>
          <p className="text-sm text-gray-600">Personal development journeys and achievements</p>
        </div>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {agentProgress.map((agent) => (
              <motion.div
                key={agent.agentId}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200"
                whileHover={{ y: -2 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h5 className="font-semibold text-gray-900">{agent.name}</h5>
                    <div className="text-sm text-gray-600">{agent.role}</div>
                  </div>
                  <div className="flex items-center gap-1">
                    <Star className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm font-medium text-gray-900">{agent.performanceRating}</span>
                  </div>
                </div>

                {/* Overall Progress */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm mb-2">
                    <span className="text-gray-600">Overall Progress</span>
                    <span className="font-medium text-gray-900">{agent.overallProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-purple-500 to-blue-500 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${agent.overallProgress}%` }}
                    />
                  </div>
                </div>

                {/* Skills Improved */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-2">
                    <Zap className="w-4 h-4 text-purple-600" />
                    <span className="text-sm font-medium text-gray-900">Skills Improved</span>
                  </div>
                  <div className="text-2xl font-bold text-purple-600">{agent.skillsImproved}</div>
                  <div className="text-xs text-gray-500">this period</div>
                </div>

                {/* Recent Achievements */}
                <div className="mb-4">
                  <div className="text-sm font-medium text-gray-900 mb-2">Recent Achievements</div>
                  <div className="space-y-1">
                    {agent.recentAchievements.map((achievement, index) => (
                      <div key={index} className="flex items-center gap-2 text-xs">
                        <CheckCircle className="w-3 h-3 text-green-600" />
                        <span className="text-gray-700">{achievement}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Next Goals */}
                <div>
                  <div className="text-sm font-medium text-gray-900 mb-2">Next Goals</div>
                  <div className="space-y-1">
                    {agent.nextGoals.map((goal, index) => (
                      <div key={index} className="flex items-center gap-2 text-xs">
                        <Target className="w-3 h-3 text-blue-600" />
                        <span className="text-gray-700">{goal}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>

      {/* Development Insights */}
      <div className="bg-gradient-to-br from-purple-50 to-white border border-purple-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <BarChart3 className="w-5 h-5 text-purple-600" />
          <h4 className="text-lg font-semibold text-gray-900">Development Insights</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h5 className="font-medium text-gray-900 mb-3">Key Trends</h5>
            <div className="space-y-3">
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <div className="text-sm">
                  <span className="font-medium text-gray-900">Technical skills leading growth</span>
                  <div className="text-gray-600">Highest improvement rates in technical categories</div>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                <Clock className="w-4 h-4 text-blue-600" />
                <div className="text-sm">
                  <span className="font-medium text-gray-900">Leadership skills developing</span>
                  <div className="text-gray-600">Steady progress in management capabilities</div>
                </div>
              </div>
            </div>
          </div>

          <div>
            <h5 className="font-medium text-gray-900 mb-3">Recommendations</h5>
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-green-50 rounded-lg">
                <CheckCircle className="w-4 h-4 text-green-600 mt-0.5" />
                <div className="text-sm">
                  <span className="font-medium text-green-800">Accelerate high-performing agents</span>
                  <div className="text-green-700">Provide advanced opportunities for top performers</div>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 bg-blue-50 rounded-lg">
                <Target className="w-4 h-4 text-blue-600 mt-0.5" />
                <div className="text-sm">
                  <span className="font-medium text-blue-800">Focus on leadership development</span>
                  <div className="text-blue-700">Increase investment in management training</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SkillsDevelopmentTracker;
import React from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  Star,
  TrendingUp,
  TrendingDown,
  Crown,
  Medal,
  Target,
  Zap,
  Clock,
  CheckCircle,
  Users,
  BarChart3
} from 'lucide-react';

interface TopPerformer {
  id: string;
  name: string;
  rank: number;
  previousRank: number;
  score: number;
  accuracy: number;
  throughput: number;
  consistency: number;
  specializations: string[];
  certificationLevel: 'Basic' | 'Advanced' | 'Expert';
  streakDays: number;
  totalAnalyses: number;
  qualityBadges: string[];
  mentorshipActive: boolean;
}

const SecurityAnalystLeaderboard: React.FC = () => {
  const topPerformers: TopPerformer[] = [
    {
      id: 'performer-001',
      name: 'Sarah Mitchell',
      rank: 1,
      previousRank: 2,
      score: 98.7,
      accuracy: 99.2,
      throughput: 87.3,
      consistency: 96.8,
      specializations: ['Video Analysis', 'Threat Detection', 'Quality Control'],
      certificationLevel: 'Expert',
      streakDays: 47,
      totalAnalyses: 12847,
      qualityBadges: ['Precision Master', 'Speed Excellence', 'Consistency Champion'],
      mentorshipActive: true
    },
    {
      id: 'performer-002',
      name: 'David Chen',
      rank: 2,
      previousRank: 1,
      score: 97.4,
      accuracy: 98.9,
      throughput: 89.2,
      consistency: 94.1,
      specializations: ['Data Quality', 'Statistical Analysis', 'Error Detection'],
      certificationLevel: 'Advanced',
      streakDays: 32,
      totalAnalyses: 10934,
      qualityBadges: ['Accuracy Pro', 'Innovation Leader', 'Quality Guardian'],
      mentorshipActive: true
    },
    {
      id: 'performer-003',
      name: 'Maria Rodriguez',
      rank: 3,
      previousRank: 4,
      score: 96.8,
      accuracy: 97.8,
      throughput: 91.5,
      consistency: 95.2,
      specializations: ['Complex Cases', 'Multi-modal Analysis', 'Training'],
      certificationLevel: 'Advanced',
      streakDays: 28,
      totalAnalyses: 9876,
      qualityBadges: ['Complexity Expert', 'Mentor Excellence', 'Team Builder'],
      mentorshipActive: true
    },
    {
      id: 'performer-004',
      name: 'Alex Thompson',
      rank: 4,
      previousRank: 3,
      score: 95.9,
      accuracy: 97.1,
      throughput: 85.7,
      consistency: 93.8,
      specializations: ['Security Analysis', 'Threat Detection', 'Compliance'],
      certificationLevel: 'Advanced',
      streakDays: 19,
      totalAnalyses: 8654,
      qualityBadges: ['Security Specialist', 'Reliability Expert'],
      mentorshipActive: false
    },
    {
      id: 'performer-005',
      name: 'Lisa Park',
      rank: 5,
      previousRank: 6,
      score: 94.7,
      accuracy: 96.4,
      throughput: 88.9,
      consistency: 92.1,
      specializations: ['Performance Optimization', 'Workflow Design', 'Quality Metrics'],
      certificationLevel: 'Basic',
      streakDays: 15,
      totalAnalyses: 7532,
      qualityBadges: ['Efficiency Master', 'Process Innovator'],
      mentorshipActive: false
    }
  ];

  const getCertificationColor = (level: string) => {
    switch (level) {
      case 'Expert': return 'bg-blue-100 text-blue-700 border-blue-300';
      case 'Advanced': return 'bg-green-100 text-green-700 border-green-300';
      case 'Basic': return 'bg-purple-100 text-purple-700 border-purple-300';
      default: return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getRankIcon = (rank: number) => {
    switch (rank) {
      case 1: return <Crown className="w-6 h-6 text-yellow-500" />;
      case 2: return <Medal className="w-6 h-6 text-gray-400" />;
      case 3: return <Award className="w-6 h-6 text-orange-500" />;
      default: return <Star className="w-6 h-6 text-purple-500" />;
    }
  };

  const getRankChange = (current: number, previous: number) => {
    if (current < previous) {
      return { icon: <TrendingUp className="w-4 h-4 text-green-600" />, color: 'text-green-600', change: previous - current };
    } else if (current > previous) {
      return { icon: <TrendingDown className="w-4 h-4 text-red-600" />, color: 'text-red-600', change: current - previous };
    }
    return { icon: null, color: 'text-gray-600', change: 0 };
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <Award className="w-6 h-6 text-purple-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Security Analyst Leaderboard</h3>
          <p className="text-sm text-gray-600">Top performing security analysts and quality experts</p>
        </div>
      </div>

      {/* Leaderboard Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Crown className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Top Performer</span>
          </div>
          <div className="text-xl font-bold text-gray-900">{topPerformers[0].score}%</div>
          <div className="text-xs text-gray-500">{topPerformers[0].name}</div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Target className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Avg Score</span>
          </div>
          <div className="text-xl font-bold text-gray-900">
            {(topPerformers.reduce((sum, p) => sum + p.score, 0) / topPerformers.length).toFixed(1)}%
          </div>
          <div className="text-xs text-gray-500">top 5 average</div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <Zap className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Active Mentors</span>
          </div>
          <div className="text-xl font-bold text-gray-900">
            {topPerformers.filter(p => p.mentorshipActive).length}
          </div>
          <div className="text-xs text-gray-500">providing guidance</div>
        </div>

        <div className="bg-white rounded-lg border border-purple-200 p-4">
          <div className="flex items-center gap-2 mb-2">
            <CheckCircle className="w-4 h-4 text-purple-600" />
            <span className="text-sm text-gray-600">Total Analyses</span>
          </div>
          <div className="text-xl font-bold text-gray-900">
            {(topPerformers.reduce((sum, p) => sum + p.totalAnalyses, 0) / 1000).toFixed(1)}K
          </div>
          <div className="text-xs text-gray-500">completed tasks</div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <h4 className="text-lg font-semibold text-gray-900">Top Performers</h4>
          <p className="text-sm text-gray-600">Ranking based on overall performance score including accuracy, throughput, and consistency</p>
        </div>

        <div className="p-6">
          <div className="space-y-4">
            {topPerformers.map((performer, index) => {
              const rankChange = getRankChange(performer.rank, performer.previousRank);

              return (
                <motion.div
                  key={performer.id}
                  className={`border-2 rounded-lg p-4 transition-all duration-200 ${
                    performer.rank === 1 ? 'border-yellow-300 bg-yellow-50' :
                    performer.rank <= 3 ? 'border-purple-300 bg-purple-50' :
                    'border-gray-200 bg-white hover:border-purple-200 hover:bg-purple-50'
                  }`}
                  whileHover={{ scale: 1.01 }}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2">
                        {getRankIcon(performer.rank)}
                        <div className="text-center">
                          <div className="text-2xl font-bold text-gray-900">#{performer.rank}</div>
                          {rankChange.icon && (
                            <div className={`flex items-center gap-1 text-xs ${rankChange.color}`}>
                              {rankChange.icon}
                              <span>{rankChange.change}</span>
                            </div>
                          )}
                        </div>
                      </div>

                      <div>
                        <h5 className="text-lg font-semibold text-gray-900">{performer.name}</h5>
                        <div className="flex items-center gap-3 mt-1">
                          <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getCertificationColor(performer.certificationLevel)}`}>
                            {performer.certificationLevel} Certified
                          </span>
                          {performer.mentorshipActive && (
                            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                              <Users className="w-3 h-3 mr-1" />
                              Mentor
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-2xl font-bold text-purple-600">{performer.score}%</div>
                      <div className="text-sm text-gray-600">Overall Score</div>
                    </div>
                  </div>

                  {/* Performance Metrics */}
                  <div className="grid grid-cols-3 gap-4 mb-4">
                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Accuracy</span>
                        <span className="font-medium text-gray-900">{performer.accuracy}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-green-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${performer.accuracy}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Throughput</span>
                        <span className="font-medium text-gray-900">{performer.throughput}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${performer.throughput}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-600">Consistency</span>
                        <span className="font-medium text-gray-900">{performer.consistency}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                          style={{ width: `${performer.consistency}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Specializations */}
                  <div className="mb-3">
                    <div className="text-sm text-gray-600 mb-2">Specializations:</div>
                    <div className="flex flex-wrap gap-2">
                      {performer.specializations.map((spec, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded text-xs bg-gray-100 text-gray-700"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Quality Badges */}
                  <div className="mb-3">
                    <div className="text-sm text-gray-600 mb-2">Quality Badges:</div>
                    <div className="flex flex-wrap gap-2">
                      {performer.qualityBadges.map((badge, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 rounded text-xs bg-purple-100 text-purple-700"
                        >
                          <Star className="w-3 h-3 mr-1" />
                          {badge}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Stats Footer */}
                  <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                    <div className="flex items-center gap-4 text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Clock className="w-4 h-4" />
                        <span>{performer.streakDays} day streak</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <BarChart3 className="w-4 h-4" />
                        <span>{performer.totalAnalyses.toLocaleString()} analyses</span>
                      </div>
                    </div>

                    <button className="text-sm text-purple-600 hover:text-purple-700 font-medium">
                      View Profile →
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Achievement Highlights */}
      <div className="bg-gradient-to-br from-purple-50 to-white border border-purple-200 rounded-xl p-6">
        <div className="flex items-center gap-3 mb-4">
          <Star className="w-5 h-5 text-purple-600" />
          <h4 className="text-lg font-semibold text-gray-900">Achievement Highlights</h4>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-3">
              <Crown className="w-5 h-5 text-yellow-500" />
              <div className="text-sm font-medium text-gray-900">Leadership Excellence</div>
            </div>
            <div className="text-xs text-gray-600">
              Sarah Mitchell maintains the longest performance streak (47 days) while actively mentoring 3 junior analysts
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-3">
              <Target className="w-5 h-5 text-green-500" />
              <div className="text-sm font-medium text-gray-900">Accuracy Champion</div>
            </div>
            <div className="text-xs text-gray-600">
              David Chen achieved 98.9% accuracy rate this month, setting a new team record for complex video analysis tasks
            </div>
          </div>

          <div className="bg-white rounded-lg border border-gray-200 p-4">
            <div className="flex items-center gap-3 mb-3">
              <Zap className="w-5 h-5 text-blue-500" />
              <div className="text-sm font-medium text-gray-900">Innovation Award</div>
            </div>
            <div className="text-xs text-gray-600">
              Maria Rodriguez developed new quality assessment protocols, improving team efficiency by 15%
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityAnalystLeaderboard;
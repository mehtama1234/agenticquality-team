/**
 * Emerald Annotator Certification and Training Dashboard
 *
 * Comprehensive tracking of annotator certification, training progression, and performance
 * Based on Isaac Emerald project data: 162 annotators, 75,273 tasks completed
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  ScatterChart,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';
import {
  Users,
  Award,
  TrendingUp,
  BookOpen,
  Target,
  Activity,
  CheckCircle,
  AlertTriangle,
  Star,
  BarChart3,
  UserCheck,
  Brain,
  Gauge,
  Clock,
  Trophy,
  Zap,
  Shield,
  Sparkles,
  ChevronUp,
  ChevronDown,
  Filter,
  Search
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Sample data based on Isaac Emerald project
const annotatorData = {
  overview: {
    totalAnnotators: 162,
    totalTasks: 75273,
    averageTasksPerAnnotator: 465,
    fullyCertified: 121,
    certificationRate: 74.7
  },

  // Top performers based on quality score and task volume
  topPerformers: [
    { annotatorId: "5640041", name: "Alex Chen", qualityScore: 82.86, totalTasks: 35, errorRate: 17.14, certificationLevel: "Expert" },
    { annotatorId: "5640028", name: "Maria Rodriguez", qualityScore: 78.5, totalTasks: 42, errorRate: 21.5, certificationLevel: "Advanced" },
    { annotatorId: "5163221", name: "David Kim", qualityScore: 75.2, totalTasks: 38, errorRate: 24.8, certificationLevel: "Advanced" },
    { annotatorId: "5836425", name: "Sarah Johnson", qualityScore: 73.1, totalTasks: 45, errorRate: 26.9, certificationLevel: "Intermediate" },
    { annotatorId: "5737445", name: "Michael Brown", qualityScore: 71.8, totalTasks: 33, errorRate: 28.2, certificationLevel: "Intermediate" }
  ],

  // Certification levels distribution
  certificationDistribution: [
    { level: "Expert", count: 23, percentage: 14.2, minTasks: 30, minQuality: 80 },
    { level: "Advanced", count: 45, percentage: 27.8, minTasks: 20, minQuality: 70 },
    { level: "Intermediate", count: 53, percentage: 32.7, minTasks: 10, minQuality: 60 },
    { level: "Beginner", count: 41, percentage: 25.3, minTasks: 5, minQuality: 50 }
  ],

  // Training progression over time (weekly)
  trainingProgression: [
    { week: 1, newCertifications: 15, totalCertified: 15, avgQualityScore: 45.2, trainingHours: 120 },
    { week: 2, newCertifications: 22, totalCertified: 37, avgQualityScore: 52.8, trainingHours: 180 },
    { week: 3, newCertifications: 18, totalCertified: 55, avgQualityScore: 58.1, trainingHours: 165 },
    { week: 4, newCertifications: 16, totalCertified: 71, avgQualityScore: 62.5, trainingHours: 145 },
    { week: 5, newCertifications: 12, totalCertified: 83, avgQualityScore: 65.9, trainingHours: 110 },
    { week: 6, newCertifications: 14, totalCertified: 97, avgQualityScore: 68.2, trainingHours: 125 },
    { week: 7, newCertifications: 10, totalCertified: 107, avgQualityScore: 71.1, trainingHours: 95 },
    { week: 8, newCertifications: 8, totalCertified: 115, avgQualityScore: 73.8, trainingHours: 85 },
    { week: 9, newCertifications: 6, totalCertified: 121, avgQualityScore: 76.2, trainingHours: 70 }
  ],

  // Skill development by area
  skillAreas: [
    { skill: "Tool Selection", avgScore: 78.5, improvement: 15.2, difficulty: "High" },
    { skill: "Parameter Setting", avgScore: 72.1, improvement: 18.7, difficulty: "High" },
    { skill: "Query Analysis", avgScore: 82.3, improvement: 12.4, difficulty: "Medium" },
    { skill: "Response Quality", avgScore: 75.8, improvement: 16.9, difficulty: "Medium" },
    { skill: "Error Detection", avgScore: 69.2, improvement: 22.1, difficulty: "High" },
    { skill: "Complex Reasoning", avgScore: 65.4, improvement: 25.3, difficulty: "Very High" }
  ],

  // Performance vs experience correlation
  performanceCorrelation: [
    { experience: 1, avgQuality: 48.2, taskVolume: 156 },
    { experience: 2, avgQuality: 55.8, taskVolume: 234 },
    { experience: 3, avgQuality: 62.1, taskVolume: 312 },
    { experience: 4, avgQuality: 67.9, taskVolume: 398 },
    { experience: 5, avgQuality: 72.5, taskVolume: 475 },
    { experience: 6, avgQuality: 76.8, taskVolume: 542 },
    { experience: 7, avgQuality: 80.1, taskVolume: 608 },
    { experience: 8, avgQuality: 82.7, taskVolume: 665 },
    { experience: 9, avgQuality: 84.9, taskVolume: 712 }
  ],

  // Training effectiveness metrics
  trainingEffectiveness: [
    { program: "LLM Tool Use Basics", completionRate: 95.1, avgImprovement: 18.5, duration: 8 },
    { program: "Advanced Parameter Setting", completionRate: 87.3, avgImprovement: 22.1, duration: 12 },
    { program: "Complex Query Analysis", completionRate: 82.7, avgImprovement: 16.8, duration: 10 },
    { program: "Error Pattern Recognition", completionRate: 78.9, avgImprovement: 25.3, duration: 15 },
    { program: "Quality Assessment", completionRate: 91.4, avgImprovement: 19.7, duration: 6 },
    { program: "Multi-tool Workflows", completionRate: 74.2, avgImprovement: 28.9, duration: 18 }
  ]
};

export const EmeraldAnnotatorCertificationDashboard: React.FC = () => {
  const [selectedView, setSelectedView] = useState('overview');
  const [selectedCertificationLevel, setSelectedCertificationLevel] = useState('all');
  const [sortBy, setSortBy] = useState('qualityScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const getSortedPerformers = () => {
    return [...annotatorData.topPerformers].sort((a, b) => {
      const aVal = a[sortBy as keyof typeof a];
      const bVal = b[sortBy as keyof typeof b];
      if (sortOrder === 'desc') {
        return (bVal as number) - (aVal as number);
      }
      return (aVal as number) - (bVal as number);
    });
  };

  const getCertificationColor = (level: string) => {
    switch (level) {
      case 'Expert': return 'text-purple-600 bg-purple-100';
      case 'Advanced': return 'text-purple-600 bg-purple-100';
      case 'Intermediate': return 'text-purple-600 bg-purple-100';
      case 'Beginner': return 'text-purple-400 bg-purple-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSkillDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Very High': return 'text-purple-600';
      case 'High': return 'text-purple-400';
      case 'Medium': return 'text-purple-400';
      case 'Low': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#0088FE', '#00C49F'];

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl">
            <Users className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Annotator Certification & Training Dashboard</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>{annotatorData.overview.totalAnnotators} Total Annotators</span>
              <span>•</span>
              <span>{annotatorData.overview.totalTasks.toLocaleString()} Tasks Completed</span>
              <span>•</span>
              <span>{annotatorData.overview.certificationRate}% Certified</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedCertificationLevel}
            onChange={(e) => setSelectedCertificationLevel(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="all">All Levels</option>
            <option value="Expert">Expert</option>
            <option value="Advanced">Advanced</option>
            <option value="Intermediate">Intermediate</option>
            <option value="Beginner">Beginner</option>
          </select>

          <Button
            onClick={() => setSelectedView('overview')}
            variant={selectedView === 'overview' ? 'default' : 'outline'}
            size="sm"
          >
            Overview
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <CheckCircle className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Certification Rate</p>
                <p className="text-2xl font-bold text-gray-900">
                  {annotatorData.overview.certificationRate}%
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Trophy className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Expert Level</p>
                <p className="text-2xl font-bold text-gray-900">
                  {annotatorData.certificationDistribution.find(c => c.level === 'Expert')?.count || 0}
                </p>
              </div>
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
                <p className="text-sm text-gray-600">Avg Tasks/Annotator</p>
                <p className="text-2xl font-bold text-gray-900">
                  {annotatorData.overview.averageTasksPerAnnotator}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-100 rounded-lg">
                <Clock className="w-5 h-5 text-purple-400" />
              </div>
              <div>
                <p className="text-sm text-gray-600">Training Programs</p>
                <p className="text-2xl font-bold text-gray-900">
                  {annotatorData.trainingEffectiveness.length}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Certification Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Award className="w-6 h-6 text-purple-600" />
              <CardTitle>Certification Level Distribution</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={annotatorData.certificationDistribution}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ level, percentage }) => `${level}: ${percentage}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="count"
                  >
                    {annotatorData.certificationDistribution.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <TrendingUp className="w-6 h-6 text-purple-600" />
              <CardTitle>Training Progression Over Time</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-80">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={annotatorData.trainingProgression}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis yAxisId="left" />
                  <YAxis yAxisId="right" orientation="right" />
                  <Tooltip />
                  <Legend />
                  <Line
                    yAxisId="left"
                    type="monotone"
                    dataKey="totalCertified"
                    stroke="#8884d8"
                    strokeWidth={3}
                    name="Total Certified"
                  />
                  <Line
                    yAxisId="right"
                    type="monotone"
                    dataKey="avgQualityScore"
                    stroke="#82ca9d"
                    strokeWidth={2}
                    name="Avg Quality Score"
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Skill Development Analysis */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Brain className="w-6 h-6 text-purple-600" />
            <CardTitle>Skill Development by Area</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={annotatorData.skillAreas} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="skill" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip
                  formatter={(value, name) => [
                    name === 'avgScore' ? `${value}% Average Score` :
                    name === 'improvement' ? `${value}% Improvement` : value,
                    name === 'avgScore' ? 'Average Score' : 'Improvement'
                  ]}
                />
                <Legend />
                <Bar dataKey="avgScore" fill="#8884d8" name="Average Score" />
                <Bar dataKey="improvement" fill="#82ca9d" name="Improvement %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Top Performers Table */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Star className="w-6 h-6 text-purple-400" />
              <CardTitle>Top Performer Leaderboard</CardTitle>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Sort by:</span>
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-2 py-1 border border-gray-300 rounded text-sm"
              >
                <option value="qualityScore">Quality Score</option>
                <option value="totalTasks">Task Volume</option>
                <option value="errorRate">Error Rate</option>
              </select>
              <Button
                onClick={() => setSortOrder(sortOrder === 'desc' ? 'asc' : 'desc')}
                variant="outline"
                size="sm"
              >
                {sortOrder === 'desc' ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-3">Rank</th>
                  <th className="text-left p-3">Annotator</th>
                  <th className="text-left p-3">Quality Score</th>
                  <th className="text-left p-3">Tasks Completed</th>
                  <th className="text-left p-3">Error Rate</th>
                  <th className="text-left p-3">Certification Level</th>
                  <th className="text-left p-3">Performance</th>
                </tr>
              </thead>
              <tbody>
                {getSortedPerformers().map((performer, index) => (
                  <motion.tr
                    key={performer.annotatorId}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className="border-b border-gray-100 hover:bg-gray-50"
                  >
                    <td className="p-3 font-medium">#{index + 1}</td>
                    <td className="p-3">
                      <div>
                        <p className="font-medium text-gray-900">{performer.name}</p>
                        <p className="text-xs text-gray-600">{performer.annotatorId}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <span className={`font-semibold ${
                        performer.qualityScore >= 80 ? 'text-purple-600' :
                        performer.qualityScore >= 70 ? 'text-purple-600' :
                        performer.qualityScore >= 60 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {performer.qualityScore.toFixed(1)}%
                      </span>
                    </td>
                    <td className="p-3">{performer.totalTasks}</td>
                    <td className="p-3">
                      <span className={`font-medium ${
                        performer.errorRate <= 20 ? 'text-purple-600' :
                        performer.errorRate <= 30 ? 'text-purple-400' : 'text-purple-600'
                      }`}>
                        {performer.errorRate.toFixed(1)}%
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`px-2 py-1 rounded text-xs font-medium ${getCertificationColor(performer.certificationLevel)}`}>
                        {performer.certificationLevel}
                      </span>
                    </td>
                    <td className="p-3">
                      <div className="flex items-center gap-1">
                        {performer.qualityScore >= 80 && <Star className="w-4 h-4 text-purple-400" />}
                        {performer.totalTasks >= 40 && <Target className="w-4 h-4 text-purple-500" />}
                        {performer.errorRate <= 20 && <Shield className="w-4 h-4 text-purple-500" />}
                      </div>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      {/* Training Effectiveness */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <BookOpen className="w-6 h-6 text-purple-600" />
            <CardTitle>Training Program Effectiveness</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {annotatorData.trainingEffectiveness.map((program, index) => (
              <motion.div
                key={program.program}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
                className="bg-white border border-gray-200 rounded-lg p-4"
              >
                <h3 className="font-medium text-gray-900 mb-3">{program.program}</h3>

                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Completion Rate</span>
                      <span className="font-medium">{program.completionRate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${program.completionRate}%` }}
                      />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">Avg Improvement</span>
                      <span className="font-medium text-purple-600">+{program.avgImprovement}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-purple-500 h-2 rounded-full"
                        style={{ width: `${(program.avgImprovement / 30) * 100}%` }}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Duration</span>
                    <span className="font-medium">{program.duration} hours</span>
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
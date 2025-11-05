import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Users,
  TrendingUp,
  Target,
  Award,
  BookOpen,
  Calendar,
  Activity,
  AlertTriangle,
  CheckCircle,
  Clock,
  Star,
  ArrowRight,
  Zap
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  ComposedChart,
  Area,
  AreaChart,
  Scatter,
  ScatterChart
} from 'recharts';

// Domain Expertise Data based on RUBY RLHF project analysis
const domainExpertiseData = {
  // Domain Performance Overview (7 specialized domains)
  domainPerformance: [
    {
      domain: "Legal",
      expertiseLevel: 90,
      qualityScore: 90.0,
      errorRate: 10.0,
      totalReviews: 114,
      analystCount: 13,
      certificationRate: 15.4, // 2/13 certified
      avgCertScore: 75.2,
      complexityLevel: "High",
      specialization: "Contract Law, Compliance",
      growthRate: 12.5,
      mentorshipActive: true,
      status: "Excellent"
    },
    {
      domain: "Health",
      expertiseLevel: 73,
      qualityScore: 73.4,
      errorRate: 26.6,
      totalReviews: 192,
      analystCount: 9,
      certificationRate: 33.3, // 3/9 certified
      avgCertScore: 68.9,
      complexityLevel: "Very High",
      specialization: "Medical Terminology, Clinical Guidelines",
      growthRate: 8.7,
      mentorshipActive: true,
      status: "Improving"
    },
    {
      domain: "STEM",
      expertiseLevel: 85,
      qualityScore: 85.2,
      errorRate: 14.8,
      totalReviews: 256,
      analystCount: 42,
      certificationRate: 26.2, // 11/42 certified
      avgCertScore: 72.1,
      complexityLevel: "High",
      specialization: "Mathematics, Physics, Engineering",
      growthRate: 15.3,
      mentorshipActive: true,
      status: "Strong"
    },
    {
      domain: "General",
      expertiseLevel: 78,
      qualityScore: 78.1,
      errorRate: 21.9,
      totalReviews: 423,
      analystCount: 89,
      certificationRate: 20.2, // 18/89 certified
      avgCertScore: 70.5,
      complexityLevel: "Medium",
      specialization: "General Knowledge, Common Sense",
      growthRate: 6.4,
      mentorshipActive: false,
      status: "Stable"
    },
    {
      domain: "Finance",
      expertiseLevel: 82,
      qualityScore: 82.3,
      errorRate: 17.7,
      totalReviews: 89,
      analystCount: 15,
      certificationRate: 40.0, // 6/15 certified
      avgCertScore: 76.8,
      complexityLevel: "High",
      specialization: "Investment Analysis, Risk Assessment",
      growthRate: 18.2,
      mentorshipActive: true,
      status: "Growing"
    },
    {
      domain: "Writing",
      expertiseLevel: 88,
      qualityScore: 88.7,
      errorRate: 11.3,
      totalReviews: 345,
      analystCount: 67,
      certificationRate: 28.4, // 19/67 certified
      avgCertScore: 74.3,
      complexityLevel: "Medium",
      specialization: "Creative Writing, Technical Documentation",
      growthRate: 11.7,
      mentorshipActive: true,
      status: "Excellent"
    },
    {
      domain: "Coding",
      expertiseLevel: 91,
      qualityScore: 91.5,
      errorRate: 8.5,
      totalReviews: 298,
      analystCount: 63,
      certificationRate: 30.2, // 19/63 certified
      avgCertScore: 77.9,
      complexityLevel: "Very High",
      specialization: "Software Development, Code Review",
      growthRate: 22.1,
      mentorshipActive: true,
      status: "Excellent"
    }
  ],

  // Expertise Development Timeline (last 6 months)
  expertiseDevelopment: [
    { month: "May", Legal: 78, Health: 65, STEM: 80, General: 75, Finance: 74, Writing: 82, Coding: 85 },
    { month: "Jun", Legal: 82, Health: 68, STEM: 81, General: 76, Finance: 77, Writing: 84, Coding: 87 },
    { month: "Jul", Legal: 85, Health: 70, STEM: 83, General: 77, Finance: 79, Writing: 86, Coding: 88 },
    { month: "Aug", Legal: 87, Health: 71, STEM: 84, General: 77, Finance: 80, Writing: 87, Coding: 89 },
    { month: "Sep", Legal: 89, Health: 72, STEM: 84, General: 78, Finance: 81, Writing: 88, Coding: 90 },
    { month: "Oct", Legal: 90, Health: 73, STEM: 85, General: 78, Finance: 82, Writing: 89, Coding: 91 }
  ],

  // Cross-Domain Skill Transfer Analysis
  skillTransferMatrix: [
    { fromDomain: "Legal", toDomain: "Finance", transferSuccess: 85, commonSkills: ["Analysis", "Documentation"], analystCount: 3 },
    { fromDomain: "STEM", toDomain: "Coding", transferSuccess: 92, commonSkills: ["Logic", "Problem Solving"], analystCount: 8 },
    { fromDomain: "Writing", toDomain: "General", transferSuccess: 78, commonSkills: ["Communication", "Clarity"], analystCount: 12 },
    { fromDomain: "Coding", toDomain: "STEM", transferSuccess: 88, commonSkills: ["Mathematics", "Logic"], analystCount: 5 },
    { fromDomain: "Health", toDomain: "General", transferSuccess: 72, commonSkills: ["Research", "Critical Thinking"], analystCount: 4 },
    { fromDomain: "Finance", toDomain: "Legal", transferSuccess: 83, commonSkills: ["Regulation", "Analysis"], analystCount: 2 }
  ],

  // Mentorship Program Effectiveness
  mentorshipPrograms: [
    {
      domain: "Legal",
      activeMentors: 3,
      mentees: 8,
      avgProgressRate: 12.5,
      completionRate: 87.5,
      satisfactionScore: 4.3,
      programDuration: "3 months",
      focusAreas: ["Legal Research", "Case Analysis", "Compliance"]
    },
    {
      domain: "Health",
      activeMentors: 2,
      mentees: 5,
      avgProgressRate: 8.7,
      completionRate: 80.0,
      satisfactionScore: 4.1,
      programDuration: "4 months",
      focusAreas: ["Medical Terminology", "Clinical Guidelines", "Ethics"]
    },
    {
      domain: "STEM",
      activeMentors: 8,
      mentees: 25,
      avgProgressRate: 15.3,
      completionRate: 92.0,
      satisfactionScore: 4.5,
      programDuration: "3 months",
      focusAreas: ["Mathematical Modeling", "Scientific Method", "Research"]
    },
    {
      domain: "Finance",
      activeMentors: 4,
      mentees: 9,
      avgProgressRate: 18.2,
      completionRate: 94.4,
      satisfactionScore: 4.7,
      programDuration: "3 months",
      focusAreas: ["Financial Analysis", "Risk Management", "Market Research"]
    },
    {
      domain: "Writing",
      activeMentors: 6,
      mentees: 18,
      avgProgressRate: 11.7,
      completionRate: 88.9,
      satisfactionScore: 4.4,
      programDuration: "2 months",
      focusAreas: ["Style Development", "Technical Writing", "Editing"]
    },
    {
      domain: "Coding",
      activeMentors: 7,
      mentees: 22,
      avgProgressRate: 22.1,
      completionRate: 95.5,
      satisfactionScore: 4.8,
      programDuration: "4 months",
      focusAreas: ["Code Quality", "Best Practices", "Architecture"]
    }
  ]
};

const COLORS = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#00ff00', '#ff00ff', '#00ffff'];

export const RubyDomainExpertiseDashboard: React.FC = () => {
  const [selectedDomain, setSelectedDomain] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'overview' | 'development' | 'transfer' | 'mentorship'>('overview');

  const filteredData = selectedDomain === 'All'
    ? domainExpertiseData.domainPerformance
    : domainExpertiseData.domainPerformance.filter(item => item.domain === selectedDomain);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Excellent': return 'text-purple-600 bg-purple-50';
      case 'Strong': return 'text-purple-600 bg-purple-50';
      case 'Growing': return 'text-purple-600 bg-purple-50';
      case 'Improving': return 'text-purple-400 bg-purple-50';
      case 'Stable': return 'text-gray-600 bg-gray-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getComplexityColor = (level: string) => {
    switch (level) {
      case 'Very High': return 'text-purple-600 bg-purple-50';
      case 'High': return 'text-purple-400 bg-purple-50';
      case 'Medium': return 'text-purple-600 bg-purple-50';
      case 'Low': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-blue-50 via-white to-purple-50 overflow-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-b border-gray-200 px-6 py-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Brain className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">RUBY Domain Expertise Dashboard</h1>
              <p className="text-gray-600">7 specialized domains • 298 analysts • Advanced skill development tracking</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              RLHF Specialized
            </div>
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              Active Mentorship
            </div>
          </div>
        </div>
      </motion.div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex space-x-8">
          {[
            { id: 'overview', label: 'Domain Overview', icon: Target },
            { id: 'development', label: 'Skill Development', icon: TrendingUp },
            { id: 'transfer', label: 'Cross-Domain Transfer', icon: ArrowRight },
            { id: 'mentorship', label: 'Mentorship Programs', icon: Users }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as typeof activeTab)}
              className={`flex items-center space-x-2 py-4 px-2 border-b-2 transition-colors ${
                activeTab === id
                  ? 'border-purple-500 text-purple-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700'
              }`}
            >
              <Icon className="h-4 w-4" />
              <span className="font-medium">{label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="p-6">
        {/* Domain Filter */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center space-x-4">
            <span className="text-sm font-medium text-gray-700">Focus Domain:</span>
            <div className="flex flex-wrap gap-2">
              {['All', ...domainExpertiseData.domainPerformance.map(d => d.domain)].map((domain) => (
                <button
                  key={domain}
                  onClick={() => setSelectedDomain(domain)}
                  className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                    selectedDomain === domain
                      ? 'bg-purple-600 text-white'
                      : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                  }`}
                >
                  {domain}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Experts</p>
                    <p className="text-2xl font-bold text-gray-900">298</p>
                    <p className="text-xs text-purple-600">+23 this month</p>
                  </div>
                  <Users className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Quality Score</p>
                    <p className="text-2xl font-bold text-gray-900">83.2%</p>
                    <p className="text-xs text-purple-600">+2.1% vs last month</p>
                  </div>
                  <Star className="h-8 w-8 text-purple-400" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Certification Rate</p>
                    <p className="text-2xl font-bold text-gray-900">24.8%</p>
                    <p className="text-xs text-purple-600">78 certified experts</p>
                  </div>
                  <Award className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Active Mentorships</p>
                    <p className="text-2xl font-bold text-gray-900">87</p>
                    <p className="text-xs text-purple-600">92% completion rate</p>
                  </div>
                  <BookOpen className="h-8 w-8 text-purple-600" />
                </div>
              </motion.div>
            </div>

            {/* Domain Performance Chart */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Domain Expertise Levels</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="domain" />
                    <YAxis />
                    <Tooltip
                      formatter={(value: any, name: string) => [
                        `${value}%`,
                        name === 'expertiseLevel' ? 'Expertise Level' : name
                      ]}
                    />
                    <Bar dataKey="expertiseLevel" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Domain Details Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {filteredData.map((domain, index) => (
                <motion.div
                  key={domain.domain}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + index * 0.1 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{domain.domain}</h4>
                    <div className="flex items-center space-x-2">
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(domain.status)}`}>
                        {domain.status}
                      </span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${getComplexityColor(domain.complexityLevel)}`}>
                        {domain.complexityLevel}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Quality Score</span>
                      <span className="text-sm font-medium">{domain.qualityScore}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Analysts</span>
                      <span className="text-sm font-medium">{domain.analystCount}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Certification Rate</span>
                      <span className="text-sm font-medium">{domain.certificationRate}%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm text-gray-600">Growth Rate</span>
                      <span className="text-sm font-medium text-purple-600">+{domain.growthRate}%</span>
                    </div>
                    <div className="pt-2 border-t border-gray-100">
                      <p className="text-xs text-gray-500">Specialization: {domain.specialization}</p>
                    </div>
                    {domain.mentorshipActive && (
                      <div className="flex items-center text-purple-600 text-sm">
                        <CheckCircle className="h-4 w-4 mr-1" />
                        Active Mentorship Program
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'development' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Expertise Development Timeline (6 Months)</h3>
              <div className="h-96">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={domainExpertiseData.expertiseDevelopment}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="Legal" stroke="#8884d8" strokeWidth={2} />
                    <Line type="monotone" dataKey="Health" stroke="#82ca9d" strokeWidth={2} />
                    <Line type="monotone" dataKey="STEM" stroke="#ffc658" strokeWidth={2} />
                    <Line type="monotone" dataKey="General" stroke="#ff7300" strokeWidth={2} />
                    <Line type="monotone" dataKey="Finance" stroke="#00ff00" strokeWidth={2} />
                    <Line type="monotone" dataKey="Writing" stroke="#ff00ff" strokeWidth={2} />
                    <Line type="monotone" dataKey="Coding" stroke="#00ffff" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Growth Rate by Domain</h4>
                <div className="space-y-3">
                  {domainExpertiseData.domainPerformance
                    .sort((a, b) => b.growthRate - a.growthRate)
                    .map((domain) => (
                      <div key={domain.domain} className="flex items-center justify-between">
                        <span className="text-sm text-gray-600">{domain.domain}</span>
                        <div className="flex items-center space-x-2">
                          <div className="w-20 h-2 bg-gray-200 rounded-full">
                            <div
                              className="h-2 bg-purple-500 rounded-full"
                              style={{ width: `${Math.min(domain.growthRate * 4, 100)}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-purple-600">+{domain.growthRate}%</span>
                        </div>
                      </div>
                    ))}
                </div>
              </div>

              <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Certification Progress</h4>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={domainExpertiseData.domainPerformance}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="domain" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="certificationRate" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'transfer' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Cross-Domain Skill Transfer Analysis</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {domainExpertiseData.skillTransferMatrix.map((transfer, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-medium text-gray-900">
                        {transfer.fromDomain} → {transfer.toDomain}
                      </span>
                      <span className="text-sm font-medium text-purple-600">
                        {transfer.transferSuccess}%
                      </span>
                    </div>
                    <div className="text-xs text-gray-600 mb-2">
                      {transfer.analystCount} analysts transferred
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {transfer.commonSkills.map((skill) => (
                        <span key={skill} className="px-2 py-1 bg-purple-50 text-purple-700 text-xs rounded">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Transfer Success Rates</h4>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ScatterChart data={domainExpertiseData.skillTransferMatrix}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="analystCount" name="Analysts" />
                    <YAxis dataKey="transferSuccess" name="Success Rate" />
                    <Tooltip
                      formatter={(value: any, name: string) => [
                        name === 'transferSuccess' ? `${value}%` : value,
                        name === 'transferSuccess' ? 'Success Rate' : 'Analysts'
                      ]}
                      labelFormatter={(label) => `Transfer Path`}
                    />
                    <Scatter dataKey="transferSuccess" fill="#3B82F6" />
                  </ScatterChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}

        {activeTab === 'mentorship' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {domainExpertiseData.mentorshipPrograms.map((program, index) => (
                <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{program.domain} Mentorship</h4>
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 text-purple-400" />
                      <span className="text-sm font-medium">{program.satisfactionScore}/5</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-2xl font-bold text-purple-600">{program.activeMentors}</p>
                      <p className="text-sm text-gray-600">Active Mentors</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-600">{program.mentees}</p>
                      <p className="text-sm text-gray-600">Current Mentees</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-600">{program.avgProgressRate}%</p>
                      <p className="text-sm text-gray-600">Avg Progress Rate</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-400">{program.completionRate}%</p>
                      <p className="text-sm text-gray-600">Completion Rate</p>
                    </div>
                  </div>

                  <div className="border-t border-gray-100 pt-4">
                    <p className="text-sm text-gray-600 mb-2">
                      <Clock className="h-4 w-4 inline mr-1" />
                      Duration: {program.programDuration}
                    </p>
                    <div>
                      <p className="text-sm font-medium text-gray-700 mb-1">Focus Areas:</p>
                      <div className="flex flex-wrap gap-1">
                        {program.focusAreas.map((area) => (
                          <span key={area} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {area}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <h4 className="text-lg font-semibold text-gray-900 mb-4">Mentorship Program Overview</h4>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={domainExpertiseData.mentorshipPrograms}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="domain" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="mentees" fill="#3B82F6" name="Mentees" />
                    <Line type="monotone" dataKey="completionRate" stroke="#10B981" strokeWidth={2} name="Completion Rate %" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};
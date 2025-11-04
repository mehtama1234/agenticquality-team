import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Target,
  Languages,
  Users,
  BarChart3,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Globe,
  Clock,
  Star,
  Zap,
  RefreshCw,
  BookOpen,
  MessageSquare,
  Settings,
  Award
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ScatterChart, Scatter } from 'recharts';

const MiltonSFTPilotQualityDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data for Milton SFT Pilot Quality Dashboard
  const projectOverview = {
    totalPrompts: 4892,
    completedAnnotations: 4127,
    qualityScore: 87.3,
    averageRubricScore: 8.4,
    reworkRate: 14.2,
    annotatorCount: 23,
    languageVariants: ['ES-MX', 'ES-US', 'ES-AR', 'EN-US'],
    completionRate: 84.4,
    averageTimePerPrompt: 2.7,
    dailyThroughput: 267
  };

  const qualityMetrics = [
    { date: '2024-09-01', qualityScore: 82.1, rubricCompliance: 78.9, reworkRate: 18.2 },
    { date: '2024-09-08', qualityScore: 84.7, rubricCompliance: 81.3, reworkRate: 16.8 },
    { date: '2024-09-15', qualityScore: 85.9, rubricCompliance: 83.7, reworkRate: 15.4 },
    { date: '2024-09-22', qualityScore: 87.3, rubricCompliance: 86.2, reworkRate: 14.2 },
    { date: '2024-09-29', qualityScore: 88.1, rubricCompliance: 87.8, reworkRate: 13.6 },
    { date: '2024-10-06', qualityScore: 87.8, rubricCompliance: 88.4, reworkRate: 14.1 }
  ];

  const languageDistribution = [
    { language: 'ES-MX', prompts: 2456, percentage: 50.2, avgQuality: 88.7 },
    { language: 'ES-US', prompts: 1467, percentage: 30.0, avgQuality: 86.1 },
    { language: 'ES-AR', prompts: 587, percentage: 12.0, avgQuality: 84.9 },
    { language: 'EN-US', prompts: 382, percentage: 7.8, avgQuality: 91.2 }
  ];

  const annotatorPerformance = [
    { name: 'Maria Rodriguez', specialization: 'ES-MX Cultural', promptsCompleted: 267, qualityScore: 92.1, avgTime: 2.3, strongAreas: ['Cultural Context', 'Idiomatic Expressions'], improvementAreas: ['Technical Prompts'] },
    { name: 'Carlos Mendez', specialization: 'ES-US Business', promptsCompleted: 243, qualityScore: 89.7, avgTime: 2.9, strongAreas: ['Business Context', 'Formal Language'], improvementAreas: ['Casual Conversations'] },
    { name: 'Ana Gutierrez', specialization: 'Cross-Domain', promptsCompleted: 289, qualityScore: 91.3, avgTime: 2.1, strongAreas: ['Multi-domain', 'Code-switching'], improvementAreas: ['Regional Dialects'] },
    { name: 'Jorge Silva', specialization: 'ES-AR Regional', promptsCompleted: 198, qualityScore: 86.4, avgTime: 3.2, strongAreas: ['Regional Variations', 'Slang'], improvementAreas: ['Formal Writing'] },
    { name: 'Isabel Morales', specialization: 'EN-US Technical', promptsCompleted: 234, qualityScore: 93.8, avgTime: 2.5, strongAreas: ['Technical Accuracy', 'Clarity'], improvementAreas: ['Cultural Nuances'] }
  ];

  const promptCategories = [
    { category: 'Conversational', total: 1876, completed: 1623, avgQuality: 89.2, reworkRate: 11.3 },
    { category: 'Business Communication', total: 987, completed: 834, avgQuality: 85.7, reworkRate: 16.8 },
    { category: 'Cultural Context', total: 743, completed: 612, avgQuality: 91.4, reworkRate: 8.9 },
    { category: 'Technical Documentation', total: 589, completed: 467, avgQuality: 82.1, reworkRate: 21.4 },
    { category: 'Creative Writing', total: 456, completed: 389, avgQuality: 87.6, reworkRate: 14.7 },
    { category: 'Educational Content', total: 241, completed: 202, avgQuality: 90.3, reworkRate: 9.7 }
  ];

  const rubricAnalysis = [
    { criterion: 'Cultural Appropriateness', maxScore: 10, avgScore: 8.7, passRate: 91.2 },
    { criterion: 'Language Accuracy', maxScore: 10, avgScore: 8.9, passRate: 94.1 },
    { criterion: 'Prompt Clarity', maxScore: 10, avgScore: 8.2, passRate: 87.6 },
    { criterion: 'Response Relevance', maxScore: 10, avgScore: 8.6, passRate: 89.3 },
    { criterion: 'Tone Consistency', maxScore: 10, avgScore: 8.4, passRate: 88.7 },
    { criterion: 'Regional Specificity', maxScore: 10, avgScore: 7.9, passRate: 83.4 }
  ];

  const trainingProgress = [
    { week: 'Week 1', modelsTrained: 3, avgPerformance: 74.2, validationScore: 71.8 },
    { week: 'Week 2', modelsTrained: 5, avgPerformance: 78.9, validationScore: 76.4 },
    { week: 'Week 3', modelsTrained: 7, avgPerformance: 82.1, validationScore: 80.3 },
    { week: 'Week 4', modelsTrained: 9, avgPerformance: 85.7, validationScore: 83.9 },
    { week: 'Week 5', modelsTrained: 12, avgPerformance: 87.3, validationScore: 86.1 },
    { week: 'Week 6', modelsTrained: 14, avgPerformance: 89.2, validationScore: 87.8 }
  ];

  const workflowEfficiency = [
    { stage: 'Initial Annotation', avgTime: 1.8, throughput: 89.2, bottleneck: false },
    { stage: 'Quality Review', avgTime: 0.7, throughput: 92.7, bottleneck: false },
    { stage: 'Cultural Validation', avgTime: 1.2, throughput: 76.3, bottleneck: true },
    { stage: 'Final Approval', avgTime: 0.4, throughput: 94.8, bottleneck: false },
    { stage: 'Model Integration', avgTime: 0.6, throughput: 91.1, bottleneck: false }
  ];

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Prompts</p>
                    <p className="text-2xl font-bold text-gray-900">{projectOverview.totalPrompts.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <MessageSquare className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-green-600 font-medium">ES-MX Focus</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Quality Score</p>
                    <p className="text-2xl font-bold text-gray-900">{projectOverview.qualityScore}%</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Star className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-green-600 font-medium">Above Target</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Annotators</p>
                    <p className="text-2xl font-bold text-gray-900">{projectOverview.annotatorCount}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <Globe className="w-4 h-4 text-blue-500 mr-2" />
                  <span className="text-blue-600 font-medium">4 Languages</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Rework Rate</p>
                    <p className="text-2xl font-bold text-gray-900">{projectOverview.reworkRate}%</p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <RefreshCw className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-green-600 font-medium">Improving</span>
                </div>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <BarChart3 className="w-5 h-5 text-blue-600 mr-2" />
                  Quality Trends
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={qualityMetrics}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="qualityScore" stroke="#3B82F6" strokeWidth={2} name="Quality Score" />
                    <Line type="monotone" dataKey="rubricCompliance" stroke="#10B981" strokeWidth={2} name="Rubric Compliance" />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Languages className="w-5 h-5 text-green-600 mr-2" />
                  Language Distribution
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={languageDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ language, percentage }) => `${language} (${percentage}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="prompts"
                    >
                      {languageDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>
            </div>
          </div>
        );

      case 'quality-analysis':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Target className="w-5 h-5 text-blue-600 mr-2" />
                  Rubric Performance Analysis
                </h3>
                <div className="space-y-4">
                  {rubricAnalysis.map((criterion, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-gray-900">{criterion.criterion}</span>
                        <span className="text-lg font-bold text-blue-600">{criterion.avgScore}/{criterion.maxScore}</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${(criterion.avgScore / criterion.maxScore) * 100}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Pass Rate: {criterion.passRate}%</span>
                        <span>{criterion.passRate >= 90 ? '✅ Excellent' : criterion.passRate >= 85 ? '✅ Good' : '⚠️ Needs Improvement'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <BookOpen className="w-5 h-5 text-green-600 mr-2" />
                  Prompt Category Performance
                </h3>
                <div className="space-y-4">
                  {promptCategories.map((category, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-gray-900">{category.category}</span>
                        <span className="text-sm text-gray-600">{category.completed}/{category.total}</span>
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="text-gray-600">Quality: </span>
                          <span className={`font-medium ${category.avgQuality >= 88 ? 'text-green-600' : category.avgQuality >= 85 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {category.avgQuality}%
                          </span>
                        </div>
                        <div>
                          <span className="text-gray-600">Rework: </span>
                          <span className={`font-medium ${category.reworkRate <= 12 ? 'text-green-600' : category.reworkRate <= 18 ? 'text-yellow-600' : 'text-red-600'}`}>
                            {category.reworkRate}%
                          </span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                        <div
                          className="bg-green-600 h-2 rounded-full"
                          style={{ width: `${(category.completed / category.total) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <RefreshCw className="w-5 h-5 text-orange-600 mr-2" />
                Rework Rate Trends
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={qualityMetrics}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="reworkRate" stroke="#F59E0B" fill="#FEF3C7" strokeWidth={2} name="Rework Rate %" />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          </div>
        );

      case 'annotator-performance':
        return (
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <Users className="w-5 h-5 text-blue-600 mr-2" />
                Top Annotator Performance
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
                {annotatorPerformance.map((annotator, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-semibold text-gray-900">{annotator.name}</h4>
                        <p className="text-sm text-gray-600">{annotator.specialization}</p>
                      </div>
                      <div className="text-right">
                        <div className="text-lg font-bold text-blue-600">{annotator.qualityScore}%</div>
                        <div className="text-sm text-gray-600">{annotator.promptsCompleted} prompts</div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Avg Time:</span>
                        <span className="font-medium">{annotator.avgTime}h</span>
                      </div>

                      <div>
                        <div className="text-sm text-gray-600 mb-1">Strong Areas:</div>
                        <div className="flex flex-wrap gap-1">
                          {annotator.strongAreas.map((area, areaIndex) => (
                            <span key={areaIndex} className="px-2 py-1 bg-green-100 text-green-700 rounded-full text-xs">
                              {area}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div>
                        <div className="text-sm text-gray-600 mb-1">Improvement Areas:</div>
                        <div className="flex flex-wrap gap-1">
                          {annotator.improvementAreas.map((area, areaIndex) => (
                            <span key={areaIndex} className="px-2 py-1 bg-yellow-100 text-yellow-700 rounded-full text-xs">
                              {area}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <BarChart3 className="w-5 h-5 text-purple-600 mr-2" />
                  Quality vs Productivity
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <ScatterChart data={annotatorPerformance}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="promptsCompleted" name="Prompts Completed" />
                    <YAxis dataKey="qualityScore" name="Quality Score" />
                    <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                    <Scatter dataKey="qualityScore" fill="#8B5CF6" />
                  </ScatterChart>
                </ResponsiveContainer>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Clock className="w-5 h-5 text-orange-600 mr-2" />
                  Workflow Efficiency
                </h3>
                <div className="space-y-4">
                  {workflowEfficiency.map((stage, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-gray-900">{stage.stage}</span>
                        <div className="flex items-center space-x-2">
                          {stage.bottleneck && <AlertTriangle className="w-4 h-4 text-orange-500" />}
                          <span className="text-sm text-gray-600">{stage.avgTime}h avg</span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className={`h-2 rounded-full ${stage.bottleneck ? 'bg-orange-500' : 'bg-green-500'}`}
                          style={{ width: `${stage.throughput}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Throughput: {stage.throughput}%</span>
                        <span>{stage.bottleneck ? '⚠️ Bottleneck' : '✅ Efficient'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        );

      case 'training-progress':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Models Trained</p>
                    <p className="text-2xl font-bold text-gray-900">14</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Brain className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-green-600 font-medium">Progressive Training</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Avg Performance</p>
                    <p className="text-2xl font-bold text-gray-900">89.2%</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Target className="w-6 h-6 text-green-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <Award className="w-4 h-4 text-green-500 mr-2" />
                  <span className="text-green-600 font-medium">Above Baseline</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Validation Score</p>
                    <p className="text-2xl font-bold text-gray-900">87.8%</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <Zap className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Strong Validation</span>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 text-blue-600 mr-2" />
                Training Progress Over Time
              </h3>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={trainingProgress}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="week" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="modelsTrained" stroke="#3B82F6" strokeWidth={2} name="Models Trained" />
                  <Line type="monotone" dataKey="avgPerformance" stroke="#10B981" strokeWidth={2} name="Avg Performance %" />
                  <Line type="monotone" dataKey="validationScore" stroke="#8B5CF6" strokeWidth={2} name="Validation Score %" />
                </LineChart>
              </ResponsiveContainer>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Settings className="w-5 h-5 text-gray-600 mr-2" />
                  Model Configuration Summary
                </h3>
                <div className="space-y-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Training Parameters</h4>
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div><span className="text-gray-600">Learning Rate:</span> <span className="font-medium">2e-5</span></div>
                      <div><span className="text-gray-600">Batch Size:</span> <span className="font-medium">16</span></div>
                      <div><span className="text-gray-600">Epochs:</span> <span className="font-medium">3</span></div>
                      <div><span className="text-gray-600">Max Seq Length:</span> <span className="font-medium">512</span></div>
                    </div>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-2">Data Split</h4>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div><span className="text-gray-600">Train:</span> <span className="font-medium">70%</span></div>
                      <div><span className="text-gray-600">Validation:</span> <span className="font-medium">20%</span></div>
                      <div><span className="text-gray-600">Test:</span> <span className="font-medium">10%</span></div>
                    </div>
                  </div>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Languages className="w-5 h-5 text-green-600 mr-2" />
                  Language-Specific Performance
                </h3>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={languageDistribution}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="language" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="avgQuality" fill="#10B981" name="Avg Quality %" />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            </div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Brain className="w-8 h-8 text-blue-600 mr-3" />
                Milton SFT Pilot Quality Dashboard
              </h1>
              <p className="text-gray-600 mt-2">
                Supervised Fine-Tuning Quality Management for Multilingual Prompt Engineering (ES-MX Focus)
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-blue-600">{projectOverview.completionRate}%</div>
                <div className="text-sm text-gray-600">Overall Progress</div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="flex space-x-1 mb-8">
          {[
            { id: 'overview', label: 'Project Overview', icon: BarChart3 },
            { id: 'quality-analysis', label: 'Quality Analysis', icon: Target },
            { id: 'annotator-performance', label: 'Annotator Performance', icon: Users },
            { id: 'training-progress', label: 'Training Progress', icon: Brain }
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                activeTab === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </motion.button>
          ))}
        </div>

        {renderTabContent()}
      </div>
    </div>
  );
};

export { MiltonSFTPilotQualityDashboard };
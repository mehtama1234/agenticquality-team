import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Volume2,
  Video,
  FileAudio,
  Headphones,
  Mic,
  Speaker,
  Languages,
  Globe,
  Clock,
  Users,
  CheckCircle,
  AlertTriangle,
  Target,
  BarChart3,
  Activity,
  Zap,
  Calendar,
  Brain,
  Settings,
  Eye,
  ArrowRight,
  TrendingUp,
  TrendingDown,
  Play,
  Pause,
  FileText,
  Download,
  Upload,
  Search,
  Filter,
  Star,
  Award,
  Hash,
  Timer,
  MessageSquare,
  Edit,
  RefreshCw,
  Layers,
  Subtitles,
  Music
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  ComposedChart,
  Area,
  AreaChart,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ScatterChart,
  Scatter,
  Treemap
} from 'recharts';

// Botanix Audio Video Transcription Project Data
const botanixTranscriptionData = {
  // Project Overview
  projectOverview: {
    projectName: "Botanix Audio Video Transcription",
    projectType: "Multi-language Audio/Video Transcription with Spanglish Support",
    totalFiles: 1247,
    totalHours: 3892,
    languagesMixed: ["English", "Spanish", "Spanglish"],
    deliveryBatches: 3,
    completionRate: 87.4,
    qualityScore: 92.6,
    spanglishComplexity: "High",
    clientSatisfaction: 94.1
  },

  // Transcription Performance Metrics
  transcriptionMetrics: {
    totalTranscribed: 3892, // hours
    averageAccuracy: 94.7,
    averageWER: 5.3, // Word Error Rate
    averageTurnaroundTime: 18.5, // hours
    realtimeRatio: 4.2, // 1 hour audio = 4.2 hours work
    qualityControlPassed: 92.6,
    reworkRate: 7.4,
    customerAcceptanceRate: 96.8
  },

  // Language Distribution and Code-Switching Analysis
  languageAnalysis: [
    {
      language: "English (Monolingual)",
      fileCount: 456,
      totalHours: 1234,
      accuracy: 97.2,
      complexity: "Low",
      averageWER: 2.8,
      transcriptionSpeed: 3.8,
      qualityScore: 96.4,
      commonChallenges: ["Technical terminology", "Accents", "Background noise"]
    },
    {
      language: "Spanish (Monolingual)",
      fileCount: 387,
      totalHours: 1089,
      accuracy: 95.8,
      complexity: "Medium",
      averageWER: 4.2,
      transcriptionSpeed: 4.1,
      qualityScore: 94.7,
      commonChallenges: ["Regional dialects", "Formal vs informal", "Cultural references"]
    },
    {
      language: "Spanglish (Code-Switching)",
      fileCount: 404,
      totalHours: 1569,
      accuracy: 91.3,
      complexity: "Very High",
      averageWER: 8.7,
      transcriptionSpeed: 5.9,
      qualityScore: 89.2,
      commonChallenges: ["Language switching frequency", "Borrowed words", "Grammar mixing", "Cultural context"]
    }
  ],

  // Spanglish Complexity Analysis
  spanglishAnalysis: {
    codeSwitchingPatterns: [
      { pattern: "Intra-sentential (within sentence)", frequency: 45.2, difficulty: "Very High", accuracy: 87.3 },
      { pattern: "Inter-sentential (between sentences)", frequency: 32.8, difficulty: "High", accuracy: 92.1 },
      { pattern: "Tag switching (single words)", frequency: 15.7, difficulty: "Medium", accuracy: 95.4 },
      { pattern: "Borrowing (adapted words)", frequency: 6.3, difficulty: "Low", accuracy: 97.8 }
    ],
    validationMetrics: {
      batch1Accuracy: 88.9,
      batch2Accuracy: 90.1,
      batch3Accuracy: 92.7,
      overallImprovement: 4.3,
      validatorAgreement: 91.4,
      culturalContextAccuracy: 86.7
    },
    qualityCategories: [
      { category: "Phonetic Transcription", score: 94.2, issues: 23 },
      { category: "Code-Switch Identification", score: 89.7, issues: 41 },
      { category: "Cultural Context Preservation", score: 87.1, issues: 52 },
      { category: "Grammar Structure Handling", score: 91.8, issues: 34 }
    ]
  },

  // Batch Processing Timeline
  batchProcessing: [
    {
      batchId: "Batch 1",
      filesProcessed: 398,
      hoursTranscribed: 1234,
      spanglishFiles: 134,
      startDate: "2025-01-15",
      completionDate: "2025-02-28",
      processingDays: 44,
      accuracy: 88.9,
      qualityScore: 90.2,
      reworkPercentage: 11.2,
      deliveryStatus: "Completed",
      issues: [
        { issue: "Code-switching identification", frequency: 28 },
        { issue: "Cultural context accuracy", frequency: 19 },
        { issue: "Audio quality challenges", frequency: 15 }
      ]
    },
    {
      batchId: "Batch 2",
      filesProcessed: 421,
      hoursTranscribed: 1367,
      spanglishFiles: 142,
      startDate: "2025-02-15",
      completionDate: "2025-03-25",
      processingDays: 38,
      accuracy: 90.1,
      qualityScore: 92.1,
      reworkPercentage: 8.7,
      deliveryStatus: "Completed",
      issues: [
        { issue: "Technical terminology mixing", frequency: 22 },
        { issue: "Speaker identification", frequency: 16 },
        { issue: "Overlapping speech", frequency: 12 }
      ]
    },
    {
      batchId: "Batch 3",
      filesProcessed: 428,
      hoursTranscribed: 1291,
      spanglishFiles: 128,
      startDate: "2025-03-10",
      completionDate: "2025-04-15",
      processingDays: 36,
      accuracy: 92.7,
      qualityScore: 94.8,
      reworkPercentage: 5.3,
      deliveryStatus: "In Progress",
      issues: [
        { issue: "Background noise filtering", frequency: 14 },
        { issue: "Rapid speech patterns", frequency: 11 },
        { issue: "Dialect variations", frequency: 8 }
      ]
    }
  ],

  // Transcriptionist Performance
  transcriptionistPerformance: [
    {
      transcriptionistId: "TRANS-001",
      name: "Maria Rodriguez",
      specialization: "Spanglish Expert",
      filesCompleted: 234,
      hoursProcessed: 789,
      averageAccuracy: 95.8,
      averageSpeed: 4.2, // ratio
      qualityRating: 4.7,
      languageExpertise: ["Spanish Native", "English Fluent", "Spanglish Specialist"],
      reworkRate: 4.2,
      clientFeedback: "Exceptional cultural context preservation",
      strengthAreas: ["Code-switching", "Cultural nuances", "Technical terms"],
      improvementAreas: ["Audio quality challenges"]
    },
    {
      transcriptionistId: "TRANS-002",
      name: "Carlos Mendez",
      specialization: "Technical Audio",
      filesCompleted: 198,
      hoursProcessed: 623,
      averageAccuracy: 93.4,
      averageSpeed: 3.9,
      qualityRating: 4.5,
      languageExpertise: ["Spanish Native", "English Advanced", "Technical Terminology"],
      reworkRate: 6.1,
      clientFeedback: "Strong technical accuracy",
      strengthAreas: ["Technical content", "Clear audio", "Monolingual files"],
      improvementAreas: ["Complex code-switching", "Cultural references"]
    },
    {
      transcriptionistId: "TRANS-003",
      name: "Sofia Gutierrez",
      specialization: "General Transcription",
      filesCompleted: 287,
      hoursProcessed: 912,
      averageAccuracy: 94.1,
      averageSpeed: 4.5,
      qualityRating: 4.6,
      languageExpertise: ["English Native", "Spanish Fluent", "General Content"],
      reworkRate: 5.8,
      clientFeedback: "Consistent quality across languages",
      strengthAreas: ["Speed", "Consistency", "General content"],
      improvementAreas: ["Complex Spanglish patterns", "Regional dialects"]
    },
    {
      transcriptionistId: "TRANS-004",
      name: "Jorge Ramirez",
      specialization: "Quality Assurance",
      filesCompleted: 156,
      hoursProcessed: 445,
      averageAccuracy: 96.7,
      averageSpeed: 3.2,
      qualityRating: 4.8,
      languageExpertise: ["Bilingual Native", "Linguistics Background", "QA Specialist"],
      reworkRate: 2.1,
      clientFeedback: "Excellent review and validation skills",
      strengthAreas: ["Quality review", "Error detection", "Cultural validation"],
      improvementAreas: ["Processing speed"]
    }
  ],

  // Quality Control Workflow
  qualityControlWorkflow: {
    stages: [
      {
        stage: "Initial Transcription",
        description: "First-pass transcription by specialists",
        averageTime: 4.2,
        accuracy: 89.4,
        personnel: "Transcriptionists",
        completionRate: 100
      },
      {
        stage: "Quality Review",
        description: "Comprehensive accuracy and quality check",
        averageTime: 1.8,
        accuracy: 94.7,
        personnel: "QA Specialists",
        completionRate: 96.8
      },
      {
        stage: "Spanglish Validation",
        description: "Cultural and linguistic context verification",
        averageTime: 2.1,
        accuracy: 91.4,
        personnel: "Cultural Experts",
        completionRate: 89.3
      },
      {
        stage: "Client Review",
        description: "Final client approval and feedback",
        averageTime: 0.5,
        accuracy: 96.8,
        personnel: "Client Team",
        completionRate: 94.1
      }
    ],
    qualityMetrics: {
      passRate: 92.6,
      reworkRate: 7.4,
      escalationRate: 2.3,
      clientAcceptance: 96.8,
      avgQualityScore: 4.6,
      processingEfficiency: 87.9
    }
  },

  // Technology and Tools Usage
  technologyStack: {
    transcriptionSoftware: [
      { tool: "Botanix Transcription Platform", usage: 78.4, accuracy: 94.2, efficiency: "High" },
      { tool: "Manual Verification Tools", usage: 21.6, accuracy: 98.1, efficiency: "Medium" }
    ],
    audioProcessing: [
      { tool: "Noise Reduction AI", usage: 89.7, effectiveness: 91.3 },
      { tool: "Speaker Separation", usage: 67.2, effectiveness: 87.9 },
      { tool: "Audio Enhancement", usage: 94.1, effectiveness: 89.6 }
    ],
    qualityAssurance: [
      { tool: "Automated QA Checks", coverage: 45.8, accuracy: 92.1 },
      { tool: "Human Review Process", coverage: 54.2, accuracy: 96.7 },
      { tool: "Cultural Context Validation", coverage: 89.3, accuracy: 87.4 }
    ]
  },

  // Challenge Areas and Solutions
  challengeAnalysis: [
    {
      challenge: "Complex Code-Switching Patterns",
      frequency: "High",
      impact: "Very High",
      currentAccuracy: 87.3,
      targetAccuracy: 93.0,
      solutions: [
        "Enhanced linguist training",
        "Cultural context guidelines",
        "Improved validation tools"
      ],
      progress: 76.4,
      timeframe: "3 months"
    },
    {
      challenge: "Cultural Context Preservation",
      frequency: "Medium",
      impact: "High",
      currentAccuracy: 86.7,
      targetAccuracy: 92.0,
      solutions: [
        "Cultural expert reviews",
        "Context annotation tools",
        "Community validation"
      ],
      progress: 68.9,
      timeframe: "4 months"
    },
    {
      challenge: "Technical Audio Quality",
      frequency: "Medium",
      impact: "Medium",
      currentAccuracy: 91.8,
      targetAccuracy: 95.0,
      solutions: [
        "Advanced noise reduction",
        "AI-powered enhancement",
        "Quality preprocessing"
      ],
      progress: 84.2,
      timeframe: "2 months"
    },
    {
      challenge: "Rapid Speech and Overlaps",
      frequency: "Low",
      impact: "High",
      currentAccuracy: 89.4,
      targetAccuracy: 94.0,
      solutions: [
        "Specialized training",
        "Advanced segmentation",
        "Multi-pass processing"
      ],
      progress: 72.1,
      timeframe: "3 months"
    }
  ]
};

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export const BotanixAudioVideoTranscriptionDashboard: React.FC = () => {
  const [selectedBatch, setSelectedBatch] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'overview' | 'language' | 'spanglish' | 'quality'>('overview');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('All');
  const [selectedChallenge, setSelectedChallenge] = useState<string>('All');

  const filteredBatchData = selectedBatch === 'All'
    ? botanixTranscriptionData.batchProcessing
    : botanixTranscriptionData.batchProcessing.filter(batch => batch.batchId === selectedBatch);

  const getLanguageColor = (language: string) => {
    switch (language) {
      case 'English (Monolingual)': return 'text-purple-600 bg-purple-50';
      case 'Spanish (Monolingual)': return 'text-purple-600 bg-purple-50';
      case 'Spanglish (Code-Switching)': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'Very High': return 'text-purple-600';
      case 'High': return 'text-purple-400';
      case 'Medium': return 'text-purple-600';
      case 'Low': return 'text-purple-600';
      default: return 'text-gray-600';
    }
  };

  const getProgressColor = (progress: number) => {
    if (progress >= 80) return 'bg-purple-500';
    if (progress >= 60) return 'bg-purple-500';
    if (progress >= 40) return 'bg-purple-500';
    return 'bg-purple-500';
  };

  return (
    <div className="w-full h-full bg-gradient-to-br from-purple-50 via-white to-blue-50 overflow-auto">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white border-b border-gray-200 px-6 py-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Volume2 className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Botanix Audio Video Transcription Dashboard</h1>
              <p className="text-gray-600">Multi-language transcription • Spanglish expertise • 3,892 hours • 94.7% accuracy</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              Spanglish Specialist
            </div>
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              87.4% Complete
            </div>
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              94.7% Accuracy
            </div>
          </div>
        </div>
      </motion.div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex space-x-8">
          {[
            { id: 'overview', label: 'Project Overview', icon: BarChart3 },
            { id: 'language', label: 'Language Analysis', icon: Languages },
            { id: 'spanglish', label: 'Spanglish Complexity', icon: Globe },
            { id: 'quality', label: 'Quality Control', icon: Target }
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
        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-6"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium text-gray-700">Focus Batch:</span>
              <div className="flex flex-wrap gap-2">
                {['All', ...botanixTranscriptionData.batchProcessing.map(b => b.batchId)].map((batch) => (
                  <button
                    key={batch}
                    onClick={() => setSelectedBatch(batch)}
                    className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                      selectedBatch === batch
                        ? 'bg-purple-600 text-white'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {batch}
                  </button>
                ))}
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Language:</span>
                <select
                  value={selectedLanguage}
                  onChange={(e) => setSelectedLanguage(e.target.value)}
                  className="px-3 py-1 border border-gray-300 rounded-md text-sm"
                >
                  <option value="All">All Languages</option>
                  <option value="English">English</option>
                  <option value="Spanish">Spanish</option>
                  <option value="Spanglish">Spanglish</option>
                </select>
              </div>
            </div>
          </div>
        </motion.div>

        {/* Tab Content */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Project Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Total Files</p>
                    <p className="text-2xl font-bold text-gray-900">{botanixTranscriptionData.projectOverview.totalFiles}</p>
                    <p className="text-xs text-purple-600">{botanixTranscriptionData.projectOverview.totalHours} hours</p>
                  </div>
                  <FileAudio className="h-8 w-8 text-purple-600" />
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
                    <p className="text-sm font-medium text-gray-600">Accuracy Rate</p>
                    <p className="text-2xl font-bold text-purple-600">{botanixTranscriptionData.transcriptionMetrics.averageAccuracy}%</p>
                    <p className="text-xs text-gray-500">WER: {botanixTranscriptionData.transcriptionMetrics.averageWER}%</p>
                  </div>
                  <Target className="h-8 w-8 text-purple-600" />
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
                    <p className="text-sm font-medium text-gray-600">Spanglish Files</p>
                    <p className="text-2xl font-bold text-purple-600">404</p>
                    <p className="text-xs text-gray-500">High complexity</p>
                  </div>
                  <Languages className="h-8 w-8 text-purple-600" />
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
                    <p className="text-sm font-medium text-gray-600">Client Satisfaction</p>
                    <p className="text-2xl font-bold text-purple-400">{botanixTranscriptionData.projectOverview.clientSatisfaction}%</p>
                    <p className="text-xs text-gray-500">Quality rating</p>
                  </div>
                  <Star className="h-8 w-8 text-purple-400" />
                </div>
              </motion.div>
            </div>

            {/* Batch Processing Timeline */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Batch Processing Performance</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={botanixTranscriptionData.batchProcessing}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="batchId" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="filesProcessed" fill="#3B82F6" name="Files Processed" />
                    <Bar dataKey="spanglishFiles" fill="#8B5CF6" name="Spanglish Files" />
                    <Line type="monotone" dataKey="accuracy" stroke="#10B981" strokeWidth={2} name="Accuracy %" />
                    <Line type="monotone" dataKey="qualityScore" stroke="#F59E0B" strokeWidth={2} name="Quality Score" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Transcriptionist Performance */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Transcriptionist Performance</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {botanixTranscriptionData.transcriptionistPerformance.map((transcriptionist, index) => (
                  <div key={index} className="p-4 border border-gray-100 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-gray-900">{transcriptionist.name}</h4>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4 text-purple-400" />
                        <span className="text-sm font-medium">{transcriptionist.qualityRating}</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-3">
                      <div>
                        <p className="text-lg font-bold text-purple-600">{transcriptionist.filesCompleted}</p>
                        <p className="text-xs text-gray-600">Files</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-purple-600">{transcriptionist.averageAccuracy}%</p>
                        <p className="text-xs text-gray-600">Accuracy</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-purple-600">{transcriptionist.hoursProcessed}</p>
                        <p className="text-xs text-gray-600">Hours</p>
                      </div>
                      <div>
                        <p className="text-lg font-bold text-purple-400">{transcriptionist.reworkRate}%</p>
                        <p className="text-xs text-gray-600">Rework</p>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <div>
                        <p className="text-xs font-medium text-gray-700">Specialization:</p>
                        <p className="text-sm text-gray-900">{transcriptionist.specialization}</p>
                      </div>
                      <div>
                        <p className="text-xs font-medium text-gray-700">Strengths:</p>
                        <div className="flex flex-wrap gap-1">
                          {transcriptionist.strengthAreas.slice(0, 2).map((strength, i) => (
                            <span key={i} className="px-2 py-1 bg-purple-100 text-purple-700 text-xs rounded">
                              {strength}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'language' && (
          <div className="space-y-6">
            {/* Language Distribution */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {botanixTranscriptionData.languageAnalysis.map((language, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{language.language.split(' ')[0]}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getLanguageColor(language.language)}`}>
                      {language.complexity}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xl font-bold text-purple-600">{language.fileCount}</p>
                      <p className="text-xs text-gray-600">Files</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-600">{language.accuracy}%</p>
                      <p className="text-xs text-gray-600">Accuracy</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-600">{language.totalHours}</p>
                      <p className="text-xs text-gray-600">Hours</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-400">{language.averageWER}%</p>
                      <p className="text-xs text-gray-600">WER</p>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-gray-100 pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Transcription Speed</span>
                      <span className="font-medium">{language.transcriptionSpeed}x</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Quality Score</span>
                      <span className="font-medium">{language.qualityScore}%</span>
                    </div>
                    <div className="pt-2">
                      <p className="text-xs font-medium text-gray-700 mb-1">Common Challenges:</p>
                      <div className="flex flex-wrap gap-1">
                        {language.commonChallenges.slice(0, 2).map((challenge, i) => (
                          <span key={i} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded">
                            {challenge}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Language Performance Comparison */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Language Performance Comparison</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={botanixTranscriptionData.languageAnalysis.map(lang => ({
                    language: lang.language.split(' ')[0],
                    accuracy: lang.accuracy,
                    speed: (1/lang.transcriptionSpeed) * 100, // Inverse for radar chart
                    quality: lang.qualityScore,
                    complexity: lang.complexity === 'Low' ? 100 : lang.complexity === 'Medium' ? 75 : lang.complexity === 'High' ? 50 : 25
                  }))}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="language" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar name="Accuracy" dataKey="accuracy" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.1} />
                    <Radar name="Speed" dataKey="speed" stroke="#10B981" fill="#10B981" fillOpacity={0.1} />
                    <Radar name="Quality" dataKey="quality" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.1} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Technology Stack Performance */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Technology Stack Performance</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Transcription Software</h4>
                  <div className="space-y-2">
                    {botanixTranscriptionData.technologyStack.transcriptionSoftware.map((tool, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-700">{tool.tool}</span>
                        <div className="text-right">
                          <p className="text-sm font-medium">{tool.usage}%</p>
                          <p className="text-xs text-gray-500">{tool.accuracy}% acc</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Audio Processing</h4>
                  <div className="space-y-2">
                    {botanixTranscriptionData.technologyStack.audioProcessing.map((tool, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-700">{tool.tool}</span>
                        <div className="text-right">
                          <p className="text-sm font-medium">{tool.usage}%</p>
                          <p className="text-xs text-gray-500">{tool.effectiveness}% eff</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Quality Assurance</h4>
                  <div className="space-y-2">
                    {botanixTranscriptionData.technologyStack.qualityAssurance.map((tool, index) => (
                      <div key={index} className="flex justify-between items-center p-2 bg-gray-50 rounded">
                        <span className="text-sm text-gray-700">{tool.tool}</span>
                        <div className="text-right">
                          <p className="text-sm font-medium">{tool.coverage}%</p>
                          <p className="text-xs text-gray-500">{tool.accuracy}% acc</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'spanglish' && (
          <div className="space-y-6">
            {/* Code-Switching Patterns */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Code-Switching Pattern Analysis</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={botanixTranscriptionData.spanglishAnalysis.codeSwitchingPatterns}
                        cx="50%"
                        cy="50%"
                        outerRadius={80}
                        dataKey="frequency"
                        label={({ pattern, frequency }) => `${pattern.split(' ')[0]}: ${frequency}%`}
                      >
                        {botanixTranscriptionData.spanglishAnalysis.codeSwitchingPatterns.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {botanixTranscriptionData.spanglishAnalysis.codeSwitchingPatterns.map((pattern, index) => (
                    <div key={index} className="p-3 border border-gray-100 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium text-gray-900">{pattern.pattern.split(' (')[0]}</h5>
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getComplexityColor(pattern.difficulty)} bg-opacity-10`}>
                          {pattern.difficulty}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2 text-sm">
                        <div>
                          <span className="text-gray-600">Frequency: </span>
                          <span className="font-medium">{pattern.frequency}%</span>
                        </div>
                        <div>
                          <span className="text-gray-600">Accuracy: </span>
                          <span className="font-medium">{pattern.accuracy}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Spanglish Validation Progress */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Spanglish Validation Progress</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Batch Accuracy Improvement</h4>
                  <div className="h-64">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={[
                        { batch: 'Batch 1', accuracy: botanixTranscriptionData.spanglishAnalysis.validationMetrics.batch1Accuracy },
                        { batch: 'Batch 2', accuracy: botanixTranscriptionData.spanglishAnalysis.validationMetrics.batch2Accuracy },
                        { batch: 'Batch 3', accuracy: botanixTranscriptionData.spanglishAnalysis.validationMetrics.batch3Accuracy }
                      ]}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="batch" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="accuracy" stroke="#8B5CF6" strokeWidth={3} name="Spanglish Accuracy %" />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>
                <div>
                  <h4 className="font-medium text-gray-900 mb-3">Validation Metrics</h4>
                  <div className="space-y-4">
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <p className="text-sm text-gray-600">Overall Improvement</p>
                      <p className="text-2xl font-bold text-purple-600">
                        +{botanixTranscriptionData.spanglishAnalysis.validationMetrics.overallImprovement}%
                      </p>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <p className="text-sm text-gray-600">Validator Agreement</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {botanixTranscriptionData.spanglishAnalysis.validationMetrics.validatorAgreement}%
                      </p>
                    </div>
                    <div className="p-3 bg-purple-50 rounded-lg">
                      <p className="text-sm text-gray-600">Cultural Context Accuracy</p>
                      <p className="text-2xl font-bold text-purple-600">
                        {botanixTranscriptionData.spanglishAnalysis.validationMetrics.culturalContextAccuracy}%
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Quality Categories */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Spanglish Quality Categories</h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={botanixTranscriptionData.spanglishAnalysis.qualityCategories}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="category" angle={-45} textAnchor="end" height={100} fontSize={10} />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="score" fill="#8B5CF6" name="Quality Score %" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="space-y-3">
                  {botanixTranscriptionData.spanglishAnalysis.qualityCategories.map((category, index) => (
                    <div key={index} className="p-3 border border-gray-100 rounded-lg">
                      <div className="flex items-center justify-between mb-2">
                        <h5 className="font-medium text-gray-900">{category.category}</h5>
                        <span className="text-lg font-bold text-purple-600">{category.score}%</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Issues Found:</span>
                        <span className="font-medium text-purple-400">{category.issues}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'quality' && (
          <div className="space-y-6">
            {/* Quality Control Workflow */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Control Workflow</h3>
              <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
                {botanixTranscriptionData.qualityControlWorkflow.stages.map((stage, index) => (
                  <div key={index} className="p-4 border border-gray-200 rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-semibold text-gray-900">{stage.stage}</h4>
                      <span className="text-lg font-bold text-purple-600">{stage.accuracy}%</span>
                    </div>
                    <p className="text-sm text-gray-600 mb-3">{stage.description}</p>
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Time:</span>
                        <span className="font-medium">{stage.averageTime}h</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Completion:</span>
                        <span className="font-medium">{stage.completionRate}%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Personnel:</span>
                        <span className="font-medium text-xs">{stage.personnel}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Challenge Analysis & Solutions */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Challenge Analysis & Solutions</h3>
              <div className="space-y-4">
                {botanixTranscriptionData.challengeAnalysis.map((challenge, index) => (
                  <div key={index} className="p-4 border border-gray-100 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <h4 className="font-semibold text-gray-900">{challenge.challenge}</h4>
                      <div className="flex items-center space-x-2">
                        <span className={`px-2 py-1 rounded text-xs font-medium ${getComplexityColor(challenge.impact)} bg-opacity-10`}>
                          {challenge.impact} Impact
                        </span>
                        <span className="text-sm font-bold text-purple-600">{challenge.progress}%</span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                      <div>
                        <div className="space-y-2 mb-3">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Current Accuracy:</span>
                            <span className="font-medium">{challenge.currentAccuracy}%</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Target Accuracy:</span>
                            <span className="font-medium">{challenge.targetAccuracy}%</span>
                          </div>
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-600">Timeframe:</span>
                            <span className="font-medium">{challenge.timeframe}</span>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full ${getProgressColor(challenge.progress)}`}
                            style={{ width: `${challenge.progress}%` }}
                          />
                        </div>
                      </div>

                      <div>
                        <p className="text-sm font-medium text-gray-700 mb-2">Solutions:</p>
                        <div className="space-y-1">
                          {challenge.solutions.map((solution, i) => (
                            <div key={i} className="flex items-center space-x-2">
                              <CheckCircle className="h-4 w-4 text-purple-500" />
                              <span className="text-sm text-gray-700">{solution}</span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Quality Metrics Summary */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Metrics Summary</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                {Object.entries(botanixTranscriptionData.qualityControlWorkflow.qualityMetrics).map(([key, value], index) => (
                  <div key={index} className="p-3 bg-gray-50 rounded-lg text-center">
                    <p className="text-xl font-bold text-purple-600">{value}%</p>
                    <p className="text-xs text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').toLowerCase()}</p>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};
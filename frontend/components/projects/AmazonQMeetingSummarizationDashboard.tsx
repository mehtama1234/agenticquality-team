import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  MessageSquare,
  FileText,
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
  Play,
  Pause,
  Download,
  Upload,
  Search,
  Filter,
  Star,
  Award,
  Hash,
  Timer,
  Volume2,
  Video,
  FileAudio,
  Headphones,
  Mic,
  Speaker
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
  Scatter
} from 'recharts';

// Amazon Q Meeting Summarization Project Data
const amazonQMeetingData = {
  // Project Overview
  projectOverview: {
    projectName: "Amazon Q Meeting Summarization Q&A",
    client: "Amazon Confidential",
    contractor: "Centific",
    totalMeetingHours: 20,
    totalBatches: 3,
    batchSizes: [6, 7, 13], // meetings per batch
    totalMeetings: 26,
    annotationTarget: "Question & Answer pairs for meeting transcripts",
    lastModified: "February 3, 2025",
    status: "Active",
    completionRate: 84.6 // estimated based on 3 batches
  },

  // Batch Processing Data
  batchData: [
    {
      batchId: "Batch 1",
      meetings: 6,
      totalQuestions: 30, // 5 Q&A pairs per meeting
      questionsAnswerable: 24, // 4 answerable per meeting
      questionsUnanswerable: 6, // 1 unanswerable per meeting
      status: "Completed",
      deliveryDate: "2025-02-15",
      qualityScore: 92.5,
      annotatorCount: 3,
      avgProcessingTime: 2.5, // hours per meeting
      totalHours: 15.0,
      segmentIds: 245, // total segment references
      queryTypes: {
        meetingAgenda: 6,
        discussionPoints: 6,
        actionItems: 6,
        painPoints: 6,
        unanswerable: 6
      }
    },
    {
      batchId: "Batch 2",
      meetings: 7,
      totalQuestions: 35,
      questionsAnswerable: 28,
      questionsUnanswerable: 7,
      status: "Completed",
      deliveryDate: "2025-02-19",
      qualityScore: 89.7,
      annotatorCount: 4,
      avgProcessingTime: 2.8,
      totalHours: 19.6,
      segmentIds: 312,
      queryTypes: {
        meetingAgenda: 7,
        discussionPoints: 7,
        actionItems: 7,
        painPoints: 7,
        unanswerable: 7
      }
    },
    {
      batchId: "Batch 3",
      meetings: 13,
      totalQuestions: 65,
      questionsAnswerable: 52,
      questionsUnanswerable: 13,
      status: "In Progress",
      deliveryDate: "2025-02-24",
      qualityScore: 87.3,
      annotatorCount: 6,
      avgProcessingTime: 3.1,
      totalHours: 40.3,
      segmentIds: 589,
      queryTypes: {
        meetingAgenda: 13,
        discussionPoints: 13,
        actionItems: 13,
        painPoints: 13,
        unanswerable: 13
      }
    }
  ],

  // Query Type Performance Analysis
  queryTypeAnalysis: [
    {
      queryType: "Summary of Meeting Agenda",
      totalQueries: 26,
      successRate: 96.2,
      avgResponseLength: 145, // words
      avgSegmentReferences: 2.8,
      complexityScore: 7.2,
      annotatorAgreement: 94.5,
      commonChallenges: ["Implicit agenda items", "Multi-topic meetings"],
      qualityMetrics: {
        clarity: 8.9,
        completeness: 9.1,
        accuracy: 9.3
      }
    },
    {
      queryType: "Summary of Discussion Points",
      totalQueries: 26,
      successRate: 88.5,
      avgResponseLength: 267,
      avgSegmentReferences: 4.2,
      complexityScore: 8.7,
      annotatorAgreement: 87.3,
      commonChallenges: ["Distinguishing from agenda", "Capturing all key points"],
      qualityMetrics: {
        clarity: 8.4,
        completeness: 8.7,
        accuracy: 8.9
      }
    },
    {
      queryType: "Summary of Action Items",
      totalQueries: 26,
      successRate: 92.3,
      avgResponseLength: 198,
      avgSegmentReferences: 3.1,
      complexityScore: 6.8,
      annotatorAgreement: 91.2,
      commonChallenges: ["Implicit assignments", "Timeline ambiguity"],
      qualityMetrics: {
        clarity: 9.0,
        completeness: 8.8,
        accuracy: 9.2
      }
    },
    {
      queryType: "Summary of Pain Points/Concerns",
      totalQueries: 26,
      successRate: 84.6,
      avgResponseLength: 223,
      avgSegmentReferences: 3.8,
      complexityScore: 9.1,
      annotatorAgreement: 82.7,
      commonChallenges: ["Subjective interpretation", "Context dependency"],
      qualityMetrics: {
        clarity: 8.1,
        completeness: 8.3,
        accuracy: 8.6
      }
    },
    {
      queryType: "Unanswerable Queries (Control)",
      totalQueries: 26,
      successRate: 100.0, // N/A responses
      avgResponseLength: 3, // "N/A"
      avgSegmentReferences: 0,
      complexityScore: 2.1,
      annotatorAgreement: 98.5,
      commonChallenges: ["Ensuring truly unanswerable"],
      qualityMetrics: {
        clarity: 9.8,
        completeness: 9.9,
        accuracy: 9.9
      }
    }
  ],

  // Annotator Performance Metrics
  annotatorPerformance: [
    {
      annotatorId: "ANT-001",
      name: "Senior Annotator A",
      meetingsProcessed: 8,
      questionsGenerated: 40,
      avgQualityScore: 93.2,
      avgProcessingTime: 2.3,
      specialization: "Technical Meetings",
      accuracy: 95.8,
      consistency: 92.1,
      queryCreativity: 88.7,
      naturalLanguageScore: 91.4,
      batchesWorked: ["Batch 1", "Batch 2"],
      strongAreas: ["Action Items", "Meeting Agenda"],
      improvementAreas: ["Pain Points Context"]
    },
    {
      annotatorId: "ANT-002",
      name: "Annotator B",
      meetingsProcessed: 7,
      questionsGenerated: 35,
      avgQualityScore: 89.8,
      avgProcessingTime: 2.9,
      specialization: "Business Meetings",
      accuracy: 91.2,
      consistency: 88.9,
      queryCreativity: 92.3,
      naturalLanguageScore: 89.6,
      batchesWorked: ["Batch 1", "Batch 3"],
      strongAreas: ["Discussion Points", "Natural Language"],
      improvementAreas: ["Technical Context", "Segment References"]
    },
    {
      annotatorId: "ANT-003",
      name: "Annotator C",
      meetingsProcessed: 6,
      questionsGenerated: 30,
      avgQualityScore: 87.4,
      avgProcessingTime: 3.2,
      specialization: "Educational Meetings",
      accuracy: 88.7,
      consistency: 86.5,
      queryCreativity: 90.8,
      naturalLanguageScore: 87.2,
      batchesWorked: ["Batch 2", "Batch 3"],
      strongAreas: ["Pain Points", "Context Understanding"],
      improvementAreas: ["Processing Speed", "Consistency"]
    },
    {
      annotatorId: "ANT-004",
      name: "Junior Annotator D",
      meetingsProcessed: 5,
      questionsGenerated: 25,
      avgQualityScore: 84.1,
      avgProcessingTime: 3.8,
      specialization: "General Meetings",
      accuracy: 85.3,
      consistency: 83.7,
      queryCreativity: 86.2,
      naturalLanguageScore: 84.9,
      batchesWorked: ["Batch 3"],
      strongAreas: ["Query Creativity", "Learning Curve"],
      improvementAreas: ["Accuracy", "Processing Efficiency"]
    }
  ],

  // Quality Control Metrics
  qualityControlMetrics: {
    overallAccuracy: 91.2,
    interAnnotatorAgreement: 89.6,
    segmentReferenceAccuracy: 94.7,
    naturalLanguageQuality: 88.9,
    querySpecificity: 92.1,
    answerCompleteness: 90.4,
    commonIssues: [
      { issue: "Vague query language", frequency: 12, severity: "Medium" },
      { issue: "Missing segment references", frequency: 8, severity: "High" },
      { issue: "Over-specific queries", frequency: 15, severity: "Low" },
      { issue: "Incomplete answers", frequency: 6, severity: "High" },
      { issue: "Context ambiguity", frequency: 10, severity: "Medium" }
    ],
    improvementTrends: [
      { batch: "Batch 1", accuracy: 92.5, consistency: 88.2, naturalness: 86.7 },
      { batch: "Batch 2", accuracy: 89.7, consistency: 89.8, naturalness: 89.1 },
      { batch: "Batch 3", accuracy: 87.3, consistency: 91.2, naturalness: 91.4 }
    ]
  },

  // Amazon Q Integration Readiness
  integrationReadiness: {
    datasetCompleteness: 84.6,
    queryDiversity: 93.4,
    answerQuality: 90.8,
    technicalCompliance: 96.2,
    zoomConnectorCompatibility: 98.5,
    searchFunctionality: 94.7,
    extractionAccuracy: 92.3,
    businessValueScore: 89.1,
    readinessAreas: [
      { area: "Query Generation", score: 94.2, status: "Excellent" },
      { area: "Answer Extraction", score: 90.8, status: "Good" },
      { area: "Segment Mapping", score: 94.7, status: "Excellent" },
      { area: "Natural Language", score: 88.9, status: "Good" },
      { area: "Edge Case Handling", score: 85.3, status: "Needs Improvement" },
      { area: "Virtual Agent Responses", score: 91.6, status: "Good" }
    ]
  }
};

const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

export const AmazonQMeetingSummarizationDashboard: React.FC = () => {
  const [selectedBatch, setSelectedBatch] = useState<string>('All');
  const [activeTab, setActiveTab] = useState<'overview' | 'batches' | 'quality' | 'annotators'>('overview');
  const [selectedQueryType, setSelectedQueryType] = useState<string>('All');

  const filteredBatchData = selectedBatch === 'All'
    ? amazonQMeetingData.batchData
    : amazonQMeetingData.batchData.filter(batch => batch.batchId === selectedBatch);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed': return 'text-purple-600 bg-purple-50';
      case 'In Progress': return 'text-purple-600 bg-purple-50';
      case 'Pending': return 'text-purple-400 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'High': return 'text-purple-600 bg-purple-50';
      case 'Medium': return 'text-purple-400 bg-purple-50';
      case 'Low': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getReadinessColor = (status: string) => {
    switch (status) {
      case 'Excellent': return 'text-purple-600';
      case 'Good': return 'text-purple-600';
      case 'Needs Improvement': return 'text-purple-400';
      case 'Poor': return 'text-purple-600';
      default: return 'text-gray-600';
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
              <MessageSquare className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Amazon Q Meeting Summarization Dashboard</h1>
              <p className="text-gray-600">Q Business Zoom Connector • 20 hours • 26 meetings • Q&A dataset generation</p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              Amazon Confidential
            </div>
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              84.6% Complete
            </div>
            <div className="px-3 py-1 bg-purple-100 text-purple-700 text-sm font-medium rounded-full">
              91.2% Quality
            </div>
          </div>
        </div>
      </motion.div>

      {/* Navigation Tabs */}
      <div className="bg-white border-b border-gray-200 px-6">
        <div className="flex space-x-8">
          {[
            { id: 'overview', label: 'Project Overview', icon: Eye },
            { id: 'batches', label: 'Batch Processing', icon: Calendar },
            { id: 'quality', label: 'Quality Control', icon: Target },
            { id: 'annotators', label: 'Annotator Performance', icon: Users }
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
                {['All', ...amazonQMeetingData.batchData.map(b => b.batchId)].map((batch) => (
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
            <div className="flex items-center space-x-2">
              <span className="text-sm font-medium text-gray-700">Query Type:</span>
              <select
                value={selectedQueryType}
                onChange={(e) => setSelectedQueryType(e.target.value)}
                className="px-3 py-1 border border-gray-300 rounded-md text-sm"
              >
                <option value="All">All Types</option>
                <option value="Meeting Agenda">Meeting Agenda</option>
                <option value="Discussion Points">Discussion Points</option>
                <option value="Action Items">Action Items</option>
                <option value="Pain Points">Pain Points</option>
                <option value="Unanswerable">Unanswerable</option>
              </select>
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
                    <p className="text-sm font-medium text-gray-600">Total Meetings</p>
                    <p className="text-2xl font-bold text-gray-900">{amazonQMeetingData.projectOverview.totalMeetings}</p>
                    <p className="text-xs text-purple-600">20 hours processed</p>
                  </div>
                  <Video className="h-8 w-8 text-purple-600" />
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
                    <p className="text-sm font-medium text-gray-600">Q&A Pairs Generated</p>
                    <p className="text-2xl font-bold text-gray-900">130</p>
                    <p className="text-xs text-purple-600">104 answerable + 26 control</p>
                  </div>
                  <MessageSquare className="h-8 w-8 text-purple-600" />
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
                    <p className="text-sm font-medium text-gray-600">Quality Score</p>
                    <p className="text-2xl font-bold text-gray-900">91.2%</p>
                    <p className="text-xs text-purple-600">89.6% inter-annotator agreement</p>
                  </div>
                  <Star className="h-8 w-8 text-purple-600" />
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
                    <p className="text-sm font-medium text-gray-600">Integration Readiness</p>
                    <p className="text-2xl font-bold text-gray-900">89.1%</p>
                    <p className="text-xs text-purple-400">Amazon Q Business ready</p>
                  </div>
                  <Zap className="h-8 w-8 text-purple-400" />
                </div>
              </motion.div>
            </div>

            {/* Query Type Performance */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Query Type Performance Analysis</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={amazonQMeetingData.queryTypeAnalysis}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="queryType" angle={-45} textAnchor="end" height={100} fontSize={10} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="successRate" fill="#3B82F6" name="Success Rate %" />
                    <Line type="monotone" dataKey="annotatorAgreement" stroke="#10B981" strokeWidth={2} name="Annotator Agreement %" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Integration Readiness */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Amazon Q Integration Readiness</h3>
                <div className="space-y-3">
                  {amazonQMeetingData.integrationReadiness.readinessAreas.map((area, index) => (
                    <div key={index} className="flex items-center justify-between">
                      <span className="text-sm text-gray-600">{area.area}</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-20 h-2 bg-gray-200 rounded-full">
                          <div
                            className="h-2 bg-purple-500 rounded-full"
                            style={{ width: `${area.score}%` }}
                          />
                        </div>
                        <span className={`text-sm font-medium ${getReadinessColor(area.status)}`}>
                          {area.score}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.6 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Batch Completion Timeline</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={amazonQMeetingData.batchData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="batchId" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="meetings" fill="#8B5CF6" name="Meetings" />
                      <Bar dataKey="totalQuestions" fill="#10B981" name="Total Q&A Pairs" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </motion.div>
            </div>
          </div>
        )}

        {activeTab === 'batches' && (
          <div className="space-y-6">
            {/* Batch Processing Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {filteredBatchData.map((batch, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{batch.batchId}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(batch.status)}`}>
                      {batch.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-2xl font-bold text-purple-600">{batch.meetings}</p>
                      <p className="text-sm text-gray-600">Meetings</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-600">{batch.totalQuestions}</p>
                      <p className="text-sm text-gray-600">Q&A Pairs</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-600">{batch.qualityScore}%</p>
                      <p className="text-sm text-gray-600">Quality Score</p>
                    </div>
                    <div>
                      <p className="text-2xl font-bold text-purple-400">{batch.annotatorCount}</p>
                      <p className="text-sm text-gray-600">Annotators</p>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-gray-100 pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Processing Time</span>
                      <span className="font-medium">{batch.avgProcessingTime}h avg</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Total Hours</span>
                      <span className="font-medium">{batch.totalHours}h</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Segment References</span>
                      <span className="font-medium">{batch.segmentIds}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Delivery Date</span>
                      <span className="font-medium">{batch.deliveryDate}</span>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Batch Performance Comparison */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Batch Performance Comparison</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart data={amazonQMeetingData.batchData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="batchId" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="qualityScore" fill="#3B82F6" name="Quality Score %" />
                    <Line type="monotone" dataKey="avgProcessingTime" stroke="#EF4444" strokeWidth={2} name="Avg Processing Time (h)" />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </motion.div>

            {/* Query Type Distribution */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Query Type Distribution by Batch</h3>
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {amazonQMeetingData.batchData.map((batch, index) => (
                  <div key={index} className="border border-gray-100 rounded-lg p-4">
                    <h4 className="font-medium text-gray-900 mb-3">{batch.batchId}</h4>
                    <div className="space-y-2">
                      {Object.entries(batch.queryTypes).map(([type, count]) => (
                        <div key={type} className="flex justify-between text-sm">
                          <span className="text-gray-600 capitalize">{type.replace(/([A-Z])/g, ' $1')}</span>
                          <span className="font-medium">{count}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'quality' && (
          <div className="space-y-6">
            {/* Quality Metrics Overview */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Overall Accuracy</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {amazonQMeetingData.qualityControlMetrics.overallAccuracy}%
                    </p>
                    <p className="text-xs text-gray-500">Cross-batch average</p>
                  </div>
                  <Target className="h-8 w-8 text-purple-600" />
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
                    <p className="text-sm font-medium text-gray-600">Inter-Annotator Agreement</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {amazonQMeetingData.qualityControlMetrics.interAnnotatorAgreement}%
                    </p>
                    <p className="text-xs text-gray-500">Consistency measure</p>
                  </div>
                  <Users className="h-8 w-8 text-purple-600" />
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
                    <p className="text-sm font-medium text-gray-600">Natural Language Quality</p>
                    <p className="text-2xl font-bold text-purple-600">
                      {amazonQMeetingData.qualityControlMetrics.naturalLanguageQuality}%
                    </p>
                    <p className="text-xs text-gray-500">Conversational style</p>
                  </div>
                  <MessageSquare className="h-8 w-8 text-purple-600" />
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
                    <p className="text-sm font-medium text-gray-600">Segment Reference Accuracy</p>
                    <p className="text-2xl font-bold text-purple-400">
                      {amazonQMeetingData.qualityControlMetrics.segmentReferenceAccuracy}%
                    </p>
                    <p className="text-xs text-gray-500">Traceability score</p>
                  </div>
                  <Hash className="h-8 w-8 text-purple-400" />
                </div>
              </motion.div>
            </div>

            {/* Quality Issues Analysis */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Common Quality Issues</h3>
              <div className="space-y-3">
                {amazonQMeetingData.qualityControlMetrics.commonIssues.map((issue, index) => (
                  <div key={index} className="flex items-center justify-between p-3 border border-gray-100 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <AlertTriangle className={`h-5 w-5 ${
                        issue.severity === 'High' ? 'text-purple-500' :
                        issue.severity === 'Medium' ? 'text-purple-400' : 'text-purple-500'
                      }`} />
                      <div>
                        <p className="text-sm font-medium text-gray-900">{issue.issue}</p>
                        <p className="text-xs text-gray-600">Frequency: {issue.frequency} occurrences</p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${getSeverityColor(issue.severity)}`}>
                      {issue.severity}
                    </span>
                  </div>
                ))}
              </div>
            </motion.div>

            {/* Quality Improvement Trends */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Improvement Trends</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={amazonQMeetingData.qualityControlMetrics.improvementTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="batch" />
                    <YAxis />
                    <Tooltip />
                    <Line type="monotone" dataKey="accuracy" stroke="#3B82F6" strokeWidth={2} name="Accuracy %" />
                    <Line type="monotone" dataKey="consistency" stroke="#10B981" strokeWidth={2} name="Consistency %" />
                    <Line type="monotone" dataKey="naturalness" stroke="#8B5CF6" strokeWidth={2} name="Naturalness %" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        )}

        {activeTab === 'annotators' && (
          <div className="space-y-6">
            {/* Annotator Performance Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {amazonQMeetingData.annotatorPerformance.map((annotator, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: index * 0.1 }}
                  className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
                >
                  <div className="flex items-center justify-between mb-4">
                    <h4 className="text-lg font-semibold text-gray-900">{annotator.name}</h4>
                    <div className="flex items-center space-x-1">
                      <Star className="h-4 w-4 text-purple-400" />
                      <span className="text-sm font-medium">{annotator.avgQualityScore}</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xl font-bold text-purple-600">{annotator.meetingsProcessed}</p>
                      <p className="text-xs text-gray-600">Meetings Processed</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-600">{annotator.questionsGenerated}</p>
                      <p className="text-xs text-gray-600">Q&A Pairs</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-600">{annotator.accuracy}%</p>
                      <p className="text-xs text-gray-600">Accuracy</p>
                    </div>
                    <div>
                      <p className="text-xl font-bold text-purple-400">{annotator.avgProcessingTime}h</p>
                      <p className="text-xs text-gray-600">Avg Time</p>
                    </div>
                  </div>

                  <div className="space-y-2 border-t border-gray-100 pt-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Specialization</span>
                      <span className="font-medium">{annotator.specialization}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Consistency</span>
                      <span className="font-medium">{annotator.consistency}%</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600">Query Creativity</span>
                      <span className="font-medium">{annotator.queryCreativity}%</span>
                    </div>
                    <div className="pt-2">
                      <p className="text-xs text-gray-500">Batches: {annotator.batchesWorked.join(', ')}</p>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Annotator Performance Comparison */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="bg-white rounded-xl p-6 shadow-sm border border-gray-200"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Annotator Performance Comparison</h3>
              <div className="h-80">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart data={amazonQMeetingData.annotatorPerformance.map(a => ({
                    name: a.name.split(' ')[2] || a.name.split(' ')[1],
                    accuracy: a.accuracy,
                    consistency: a.consistency,
                    creativity: a.queryCreativity,
                    naturalLanguage: a.naturalLanguageScore,
                    qualityScore: a.avgQualityScore
                  }))}>
                    <PolarGrid />
                    <PolarAngleAxis dataKey="name" />
                    <PolarRadiusAxis angle={90} domain={[0, 100]} />
                    <Radar name="Accuracy" dataKey="accuracy" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.1} />
                    <Radar name="Consistency" dataKey="consistency" stroke="#10B981" fill="#10B981" fillOpacity={0.1} />
                    <Radar name="Creativity" dataKey="creativity" stroke="#8B5CF6" fill="#8B5CF6" fillOpacity={0.1} />
                    <Tooltip />
                  </RadarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>
        )}
      </div>
    </div>
  );
};
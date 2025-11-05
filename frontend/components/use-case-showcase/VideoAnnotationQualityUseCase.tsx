import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '../ui/buttons/Button';
import {
  Activity,
  AlertCircle,
  ArrowRight,
  Award,
  BarChart3,
  Brain,
  CheckCircle,
  ChevronRight,
  Clock,
  Cpu,
  Eye,
  Film,
  Flag,
  Layers,
  Network,
  PlayCircle,
  Settings,
  Shield,
  Star,
  Target,
  TrendingUp,
  Users,
  Video,
  Workflow,
  Zap,
  Clapperboard,
  Timer,
  FileVideo,
  UserCheck,
  AlertTriangle,
  ThumbsUp,
  ThumbsDown,
  RotateCcw
} from 'lucide-react';

// Video annotation quality use-case data combining rubrics, agents, and workflows
const videoQualityUseCase = {
  project: {
    name: "Medical Video Annotation Project",
    client: "HealthTech Research Institute",
    deadline: "2024-11-15",
    total_videos: 1250,
    completed_videos: 847,
    quality_target: 95,
    current_quality: 97.3
  },

  // Quality rubrics specifically for video annotation
  quality_rubrics: {
    video_annotation_framework: {
      framework_name: "Video Annotation Quality Framework",
      primary_dimensions: [
        {
          name: "Accuracy",
          symbol: "🎯",
          description: "Precise object detection and classification",
          current_score: 97.8,
          threshold: 95.0,
          criteria_count: 12
        },
        {
          name: "Completeness",
          symbol: "📋",
          description: "All required annotations present",
          current_score: 96.2,
          threshold: 90.0,
          criteria_count: 8
        },
        {
          name: "Consistency",
          symbol: "⚖️",
          description: "Uniform annotation standards across frames",
          current_score: 98.1,
          threshold: 92.0,
          criteria_count: 15
        }
      ],
      evaluation_criteria: [
        { name: "Bounding Box Precision", weight: 25, current: 98.2 },
        { name: "Classification Accuracy", weight: 30, current: 97.5 },
        { name: "Temporal Consistency", weight: 20, current: 96.8 },
        { name: "Edge Case Handling", weight: 15, current: 95.1 },
        { name: "Annotation Completeness", weight: 10, current: 99.0 }
      ]
    }
  },

  // AI agents working on quality assurance
  ai_agents: [
    {
      id: "frame_accuracy_agent",
      name: "Frame Accuracy Agent",
      type: "Quality Validator",
      status: "active",
      processed_today: 342,
      accuracy_rate: 98.7,
      specialization: "Validates bounding box accuracy and object classification",
      current_task: "Processing batch #47 - Surgical procedure videos",
      confidence_level: 0.94,
      performance_metrics: {
        throughput: "45 videos/hour",
        false_positive_rate: 1.2,
        false_negative_rate: 0.8
      }
    },
    {
      id: "consistency_monitor_agent",
      name: "Consistency Monitor",
      type: "Pattern Analyzer",
      status: "active",
      processed_today: 156,
      accuracy_rate: 96.4,
      specialization: "Ensures temporal consistency across video frames",
      current_task: "Cross-frame consistency check on ICU monitoring videos",
      confidence_level: 0.91,
      performance_metrics: {
        throughput: "28 videos/hour",
        consistency_score: 97.8,
        temporal_drift_detection: 99.2
      }
    },
    {
      id: "quality_escalation_agent",
      name: "Quality Escalation Agent",
      type: "Workflow Router",
      status: "monitoring",
      processed_today: 89,
      accuracy_rate: 99.1,
      specialization: "Routes complex cases to human experts",
      current_task: "Monitoring quality scores for escalation triggers",
      confidence_level: 0.97,
      performance_metrics: {
        escalation_precision: 95.6,
        false_escalation_rate: 2.1,
        expert_utilization: "Optimal"
      }
    }
  ],

  // Live workflow showing integration
  live_workflow: {
    current_stage: "quality_validation",
    stages: [
      {
        id: "video_intake",
        name: "Video Intake",
        status: "completed",
        agent: "intake_processor",
        quality_check: "File integrity validation",
        duration: "2-5 minutes"
      },
      {
        id: "initial_annotation",
        name: "Initial Annotation",
        status: "completed",
        agent: "annotation_specialist",
        quality_check: "Basic accuracy validation",
        duration: "15-45 minutes"
      },
      {
        id: "quality_validation",
        name: "AI Quality Validation",
        status: "in_progress",
        agent: "frame_accuracy_agent",
        quality_check: "Multi-dimensional rubric assessment",
        duration: "3-8 minutes",
        progress: 67
      },
      {
        id: "consistency_review",
        name: "Consistency Review",
        status: "pending",
        agent: "consistency_monitor_agent",
        quality_check: "Temporal consistency validation",
        duration: "5-12 minutes"
      },
      {
        id: "human_validation",
        name: "Expert Validation",
        status: "conditional",
        agent: "quality_escalation_agent",
        quality_check: "Complex case human review",
        duration: "10-30 minutes"
      }
    ]
  },

  // Real-time quality metrics
  quality_dashboard: {
    overall_score: 97.3,
    trend: "up",
    daily_processed: 127,
    flagged_for_review: 8,
    expert_escalations: 3,
    client_satisfaction: 98.7,
    efficiency_metrics: {
      avg_processing_time: "23 minutes",
      automation_rate: 89.2,
      human_intervention_rate: 10.8,
      quality_improvement_trend: "+2.1% this week"
    }
  }
};

interface VideoAnnotationQualityUseCaseProps {
  className?: string;
}

const VideoAnnotationQualityUseCase: React.FC<VideoAnnotationQualityUseCaseProps> = ({ className = '' }) => {
  const [activeTab, setActiveTab] = useState<'overview' | 'rubrics' | 'agents' | 'workflow'>('overview');
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);

  return (
    <div className={`max-w-7xl mx-auto space-y-8 ${className}`}>
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-purple-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-purple-100 rounded-xl">
              <Video className="w-8 h-8 text-purple-600" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{videoQualityUseCase.project.name}</h1>
              <p className="text-gray-600">Client: {videoQualityUseCase.project.client}</p>
            </div>
          </div>
          <div className="text-right">
            <div className="text-3xl font-bold text-purple-600">{videoQualityUseCase.quality_dashboard.overall_score}%</div>
            <div className="text-sm text-gray-600">Quality Score</div>
          </div>
        </div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white rounded-lg p-4 border border-purple-200">
            <div className="text-lg font-bold text-gray-900">{videoQualityUseCase.project.completed_videos}</div>
            <div className="text-sm text-gray-600">Videos Completed</div>
            <div className="text-xs text-purple-600 mt-1">
              {Math.round((videoQualityUseCase.project.completed_videos / videoQualityUseCase.project.total_videos) * 100)}% of total
            </div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-purple-200">
            <div className="text-lg font-bold text-gray-900">{videoQualityUseCase.ai_agents.length}</div>
            <div className="text-sm text-gray-600">AI Agents Active</div>
            <div className="text-xs text-purple-600 mt-1">All operational</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-purple-200">
            <div className="text-lg font-bold text-gray-900">{videoQualityUseCase.quality_dashboard.daily_processed}</div>
            <div className="text-sm text-gray-600">Processed Today</div>
            <div className="text-xs text-purple-600 mt-1">+12% vs yesterday</div>
          </div>
          <div className="bg-white rounded-lg p-4 border border-purple-200">
            <div className="text-lg font-bold text-gray-900">{videoQualityUseCase.quality_dashboard.flagged_for_review}</div>
            <div className="text-sm text-gray-600">Flagged for Review</div>
            <div className="text-xs text-purple-400 mt-1">{videoQualityUseCase.quality_dashboard.expert_escalations} need experts</div>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white border border-gray-200 rounded-xl p-2">
        <div className="flex space-x-1">
          {[
            { id: 'overview', label: 'Live Overview', icon: Activity },
            { id: 'rubrics', label: 'Quality Rubrics', icon: Award },
            { id: 'agents', label: 'AI Agents', icon: Brain },
            { id: 'workflow', label: 'Quality Workflow', icon: Workflow }
          ].map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`flex items-center gap-2 px-4 py-3 rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? 'bg-purple-100 text-purple-700 font-medium'
                    : 'text-gray-600 hover:bg-gray-50'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {activeTab === 'overview' && <LiveOverviewTab data={videoQualityUseCase} />}
          {activeTab === 'rubrics' && <QualityRubricsTab data={videoQualityUseCase.quality_rubrics} />}
          {activeTab === 'agents' && <AIAgentsTab agents={videoQualityUseCase.ai_agents} selectedAgent={selectedAgent} setSelectedAgent={setSelectedAgent} />}
          {activeTab === 'workflow' && <QualityWorkflowTab workflow={videoQualityUseCase.live_workflow} />}
        </motion.div>
      </AnimatePresence>
    </div>
  );
};

// Live Overview Tab Component
const LiveOverviewTab: React.FC<{ data: any }> = ({ data }) => (
  <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
    {/* Real-time Quality Dashboard */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <TrendingUp className="w-5 h-5" />
        Real-time Quality Metrics
      </h3>

      <div className="space-y-4">
        {data.quality_rubrics.video_annotation_framework.primary_dimensions.map((dimension: any, idx: number) => (
          <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center gap-3">
              <span className="text-xl">{dimension.symbol}</span>
              <div>
                <div className="font-medium text-gray-900">{dimension.name}</div>
                <div className="text-sm text-gray-600">Target: {dimension.threshold}%</div>
              </div>
            </div>
            <div className="text-right">
              <div className={`text-lg font-bold ${
                dimension.current_score >= dimension.threshold ? 'text-purple-600' : 'text-purple-400'
              }`}>
                {dimension.current_score}%
              </div>
              <div className="text-xs text-gray-500">Current</div>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* AI Agents Status */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Brain className="w-5 h-5" />
        AI Agents Status
      </h3>

      <div className="space-y-3">
        {data.ai_agents.map((agent: any, idx: number) => (
          <div key={idx} className="flex items-center justify-between p-3 border border-gray-200 rounded-lg">
            <div className="flex items-center gap-3">
              <div className={`w-3 h-3 rounded-full ${
                agent.status === 'active' ? 'bg-purple-500' : 'bg-purple-500'
              }`}></div>
              <div>
                <div className="font-medium text-gray-900">{agent.name}</div>
                <div className="text-sm text-gray-600">{agent.type}</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-medium text-gray-900">{agent.processed_today}</div>
              <div className="text-xs text-gray-500">processed today</div>
            </div>
          </div>
        ))}
      </div>
    </div>

    {/* Current Workflow Progress */}
    <div className="lg:col-span-2 bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
        <Workflow className="w-5 h-5" />
        Live Workflow Progress
      </h3>

      <div className="flex items-center space-x-4 overflow-x-auto pb-4">
        {data.live_workflow.stages.map((stage: any, idx: number) => (
          <div key={idx} className="flex items-center space-x-4 min-w-0">
            <div className={`flex flex-col items-center min-w-[120px] p-3 rounded-lg border-2 ${
              stage.status === 'completed' ? 'border-purple-200 bg-purple-50' :
              stage.status === 'in_progress' ? 'border-purple-200 bg-purple-50' :
              stage.status === 'conditional' ? 'border-purple-200 bg-purple-50' :
              'border-gray-200 bg-gray-50'
            }`}>
              <div className={`w-8 h-8 rounded-full flex items-center justify-center mb-2 ${
                stage.status === 'completed' ? 'bg-purple-500 text-white' :
                stage.status === 'in_progress' ? 'bg-purple-500 text-white' :
                stage.status === 'conditional' ? 'bg-purple-500 text-white' :
                'bg-gray-400 text-white'
              }`}>
                {stage.status === 'completed' ? <CheckCircle className="w-4 h-4" /> :
                 stage.status === 'in_progress' ? <Clock className="w-4 h-4" /> :
                 <Users className="w-4 h-4" />}
              </div>
              <div className="text-xs font-medium text-center text-gray-900">{stage.name}</div>
              <div className="text-xs text-gray-600 text-center mt-1">{stage.duration}</div>
              {stage.progress && (
                <div className="w-full bg-gray-200 rounded-full h-1 mt-2">
                  <div className="bg-purple-500 h-1 rounded-full" style={{ width: `${stage.progress}%` }}></div>
                </div>
              )}
            </div>
            {idx < data.live_workflow.stages.length - 1 && (
              <ArrowRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
            )}
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Quality Rubrics Tab Component
const QualityRubricsTab: React.FC<{ data: any }> = ({ data }) => {
  const framework = data.video_annotation_framework;

  return (
    <div className="space-y-6">
      {/* Framework Header */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-2">{framework.framework_name}</h3>
        <p className="text-gray-600">Multi-dimensional quality evaluation for video annotation accuracy</p>
      </div>

      {/* Primary Dimensions */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {framework.primary_dimensions.map((dimension: any, idx: number) => (
          <div key={idx} className="bg-white border border-gray-200 rounded-xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <span className="text-3xl">{dimension.symbol}</span>
              <div>
                <h4 className="font-bold text-gray-900">{dimension.name}</h4>
                <p className="text-sm text-gray-600">{dimension.criteria_count} criteria</p>
              </div>
            </div>
            <p className="text-gray-700 mb-4">{dimension.description}</p>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Current Score</span>
                <span className="font-medium">{dimension.current_score}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className={`h-2 rounded-full ${
                    dimension.current_score >= dimension.threshold ? 'bg-purple-500' : 'bg-purple-500'
                  }`}
                  style={{ width: `${dimension.current_score}%` }}
                ></div>
              </div>
              <div className="flex justify-between text-xs text-gray-500">
                <span>Target: {dimension.threshold}%</span>
                <span className={dimension.current_score >= dimension.threshold ? 'text-purple-600' : 'text-purple-400'}>
                  {dimension.current_score >= dimension.threshold ? '✓ Above target' : '⚠ Below target'}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Evaluation Criteria */}
      <div className="bg-white border border-gray-200 rounded-xl p-6">
        <h4 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <BarChart3 className="w-5 h-5" />
          Weighted Evaluation Criteria
        </h4>

        <div className="space-y-3">
          {framework.evaluation_criteria.map((criteria: any, idx: number) => (
            <div key={idx} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
              <div className="flex-1">
                <div className="font-medium text-gray-900">{criteria.name}</div>
                <div className="text-sm text-gray-600">Weight: {criteria.weight}%</div>
              </div>
              <div className="flex items-center gap-4">
                <div className="w-32 bg-gray-200 rounded-full h-2">
                  <div
                    className="bg-purple-500 h-2 rounded-full"
                    style={{ width: `${criteria.current}%` }}
                  ></div>
                </div>
                <div className="text-sm font-medium text-gray-900 w-12 text-right">
                  {criteria.current}%
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// AI Agents Tab Component
const AIAgentsTab: React.FC<{ agents: any[], selectedAgent: string | null, setSelectedAgent: (id: string | null) => void }> = ({
  agents, selectedAgent, setSelectedAgent
}) => (
  <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
    {/* Agents List */}
    <div className="lg:col-span-1 space-y-4">
      <h3 className="font-bold text-gray-900">Active Quality Agents</h3>
      {agents.map((agent) => (
        <motion.div
          key={agent.id}
          className={`p-4 border-2 rounded-xl cursor-pointer transition-all duration-200 ${
            selectedAgent === agent.id
              ? 'border-purple-500 bg-purple-50'
              : 'border-gray-200 bg-white hover:border-gray-300'
          }`}
          onClick={() => setSelectedAgent(agent.id)}
          whileHover={{ scale: 1.02 }}
        >
          <div className="flex items-center justify-between mb-2">
            <div className="font-medium text-gray-900">{agent.name}</div>
            <div className={`w-3 h-3 rounded-full ${
              agent.status === 'active' ? 'bg-purple-500' : 'bg-purple-500'
            }`}></div>
          </div>
          <div className="text-sm text-gray-600 mb-2">{agent.type}</div>
          <div className="text-xs text-gray-500">{agent.current_task}</div>
        </motion.div>
      ))}
    </div>

    {/* Agent Details */}
    <div className="lg:col-span-2">
      {selectedAgent ? (
        <AgentDetailView agent={agents.find(a => a.id === selectedAgent)} />
      ) : (
        <div className="bg-white border border-gray-200 rounded-xl p-8 text-center">
          <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="font-medium text-gray-900 mb-2">Select an AI Agent</h3>
          <p className="text-gray-600">Choose an agent from the list to view detailed performance metrics and current tasks</p>
        </div>
      )}
    </div>
  </div>
);

// Agent Detail View Component
const AgentDetailView: React.FC<{ agent: any }> = ({ agent }) => (
  <div className="bg-white border border-gray-200 rounded-xl p-6">
    <div className="flex items-center justify-between mb-6">
      <div>
        <h3 className="text-xl font-bold text-gray-900">{agent.name}</h3>
        <p className="text-gray-600">{agent.specialization}</p>
      </div>
      <div className={`px-3 py-1 rounded-full text-sm font-medium ${
        agent.status === 'active' ? 'bg-purple-100 text-purple-700' : 'bg-purple-100 text-purple-400'
      }`}>
        {agent.status}
      </div>
    </div>

    {/* Performance Metrics */}
    <div className="grid grid-cols-2 gap-4 mb-6">
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="text-2xl font-bold text-purple-600">{agent.accuracy_rate}%</div>
        <div className="text-sm text-gray-600">Accuracy Rate</div>
      </div>
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="text-2xl font-bold text-purple-600">{agent.processed_today}</div>
        <div className="text-sm text-gray-600">Processed Today</div>
      </div>
    </div>

    {/* Current Task */}
    <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-6">
      <h4 className="font-medium text-gray-900 mb-2">Current Task</h4>
      <p className="text-gray-700">{agent.current_task}</p>
      <div className="mt-3 flex items-center gap-2">
        <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
        <span className="text-sm text-purple-600">Processing</span>
      </div>
    </div>

    {/* Detailed Performance */}
    <div>
      <h4 className="font-medium text-gray-900 mb-3">Performance Metrics</h4>
      <div className="space-y-3">
        {Object.entries(agent.performance_metrics).map(([key, value]: [string, any], idx) => (
          <div key={idx} className="flex justify-between items-center">
            <span className="text-sm text-gray-600 capitalize">{key.replace(/_/g, ' ')}</span>
            <span className="text-sm font-medium text-gray-900">{value}</span>
          </div>
        ))}
      </div>
    </div>
  </div>
);

// Quality Workflow Tab Component
const QualityWorkflowTab: React.FC<{ workflow: any }> = ({ workflow }) => (
  <div className="space-y-6">
    {/* Workflow Header */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <h3 className="text-xl font-bold text-gray-900 mb-2">Quality Validation Workflow</h3>
      <p className="text-gray-600">End-to-end quality assurance process with AI agents and human experts</p>
    </div>

    {/* Workflow Stages */}
    <div className="bg-white border border-gray-200 rounded-xl p-6">
      <div className="space-y-6">
        {workflow.stages.map((stage: any, idx: number) => (
          <div key={idx} className="relative">
            {/* Connecting Line */}
            {idx < workflow.stages.length - 1 && (
              <div className="absolute left-6 top-12 w-0.5 h-12 bg-gray-300"></div>
            )}

            <div className="flex items-start space-x-4">
              {/* Stage Icon */}
              <div className={`w-12 h-12 rounded-full flex items-center justify-center ${
                stage.status === 'completed' ? 'bg-purple-500 text-white' :
                stage.status === 'in_progress' ? 'bg-purple-500 text-white' :
                stage.status === 'conditional' ? 'bg-purple-500 text-white' :
                'bg-gray-300 text-gray-600'
              }`}>
                {stage.status === 'completed' ? <CheckCircle className="w-6 h-6" /> :
                 stage.status === 'in_progress' ? <Clock className="w-6 h-6" /> :
                 stage.status === 'conditional' ? <Users className="w-6 h-6" /> :
                 <Timer className="w-6 h-6" />}
              </div>

              {/* Stage Content */}
              <div className="flex-1">
                <div className={`p-4 rounded-lg border-2 ${
                  stage.status === 'completed' ? 'border-purple-200 bg-purple-50' :
                  stage.status === 'in_progress' ? 'border-purple-200 bg-purple-50' :
                  stage.status === 'conditional' ? 'border-purple-200 bg-purple-50' :
                  'border-gray-200 bg-gray-50'
                }`}>
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="font-bold text-gray-900">{stage.name}</h4>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      stage.status === 'completed' ? 'bg-purple-100 text-purple-700' :
                      stage.status === 'in_progress' ? 'bg-purple-100 text-purple-700' :
                      stage.status === 'conditional' ? 'bg-purple-100 text-purple-400' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {stage.status.replace('_', ' ')}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div>
                      <span className="text-gray-600">Agent: </span>
                      <span className="font-medium text-gray-900">{stage.agent}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Quality Check: </span>
                      <span className="font-medium text-gray-900">{stage.quality_check}</span>
                    </div>
                    <div>
                      <span className="text-gray-600">Duration: </span>
                      <span className="font-medium text-gray-900">{stage.duration}</span>
                    </div>
                  </div>

                  {stage.progress && (
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{stage.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-500 h-2 rounded-full transition-all duration-300" style={{ width: `${stage.progress}%` }}></div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  </div>
);

export default VideoAnnotationQualityUseCase;
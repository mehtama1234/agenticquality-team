import React, { useState, useMemo, useEffect } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

/**
 * Security Video Agent Dashboard
 * ==============================
 *
 * Standardized dashboard showing:
 * 1. Agent Orchestration Pipeline (real-time workflow)
 * 2. Quality Validation Results (multi-dimensional scoring)
 * 3. Human-AI Collaboration Status (escalation patterns)
 * 4. Standards Compliance (threshold comparisons)
 * 5. Performance Analytics (agent effectiveness)
 */

const SecurityVideoAgentDashboard = () => {
  const [selectedWorkflow, setSelectedWorkflow] = useState('real-time');
  const [timeRange, setTimeRange] = useState('last-24h');
  const [agentFilter, setAgentFilter] = useState('all');
  const [workflowData, setWorkflowData] = useState(null);

  // Color schemes for standardized visualization
  const COLORS = {
    agents: {
      ai: '#3b82f6',           // Blue for AI agents
      quality: '#10b981',      // Green for quality agents
      human: '#f59e0b',        // Orange for human agents
      simulation: '#8b5cf6'    // Purple for simulated humans
    },
    quality: {
      excellent: '#22c55e',    // >0.95
      good: '#84cc16',         // 0.85-0.95
      acceptable: '#f59e0b',   // 0.75-0.85
      poor: '#ef4444'          // <0.75
    },
    workflow: {
      running: '#06b6d4',
      completed: '#22c55e',
      escalated: '#f59e0b',
      failed: '#ef4444'
    }
  };

  // Mock real-time workflow data (would come from WebSocket in production)
  const mockWorkflowData = {
    current_stage: "behavior_classification",
    stages_completed: ["face_detection", "face_quality_validation"],
    stages_remaining: ["behavior_quality_validation", "human_review_assessment", "final_integration"],

    // Stage Results
    stage_results: {
      face_detection: {
        agent_type: "ai",
        agent_name: "SecurityVideoFaceDetector",
        success: true,
        confidence: 0.92,
        processing_time_ms: 450,
        output: {
          faces_detected: 2,
          bounding_boxes: [
            { x: 100, y: 120, width: 80, height: 100, confidence: 0.95 },
            { x: 300, y: 150, width: 75, height: 95, confidence: 0.89 }
          ]
        }
      },
      face_quality_validation: {
        agent_type: "quality",
        agent_name: "SecurityVideoBboxValidator",
        success: true,
        confidence: 0.88,
        processing_time_ms: 120,
        quality_dimensions: {
          bbox_accuracy: { score: 0.92, weight: 0.35, threshold: 0.85, status: "pass" },
          temporal_consistency: { score: 0.96, weight: 0.25, threshold: 0.95, status: "pass" },
          completeness: { score: 0.87, weight: 0.15, threshold: 0.95, status: "fail" }
        },
        overall_quality_score: 0.88
      },
      behavior_classification: {
        agent_type: "ai",
        agent_name: "SecurityVideoBehaviorClassifier",
        success: true,
        confidence: 0.85,
        processing_time_ms: 380,
        output: {
          behaviors: [
            { category: "normal", confidence: 0.92, person_id: 1 },
            { category: "suspicious_looking", confidence: 0.78, person_id: 2 }
          ]
        }
      }
    },

    // Human Review Assessment
    human_review: {
      triggered: true,
      reason: "suspicious_behavior_detected",
      agent_type: "human",
      agent_name: "[SIMULATED] SecurityVideoReviewSpecialist",
      estimated_completion_time: "2024-01-01T14:30:00Z",
      is_simulation: true
    },

    // Overall Metrics
    overall_confidence: 0.88,
    quality_compliance: {
      total_checks: 12,
      passed: 10,
      failed: 2,
      compliance_rate: 0.83
    }
  };

  // KPI Card Component (Standardized)
  const KPICard = ({ title, value, subtitle, status, trend, icon }) => {
    const getStatusColor = (status) => {
      const statusColors = {
        success: COLORS.quality.excellent,
        warning: COLORS.quality.acceptable,
        error: COLORS.quality.poor,
        info: COLORS.agents.ai
      };
      return statusColors[status] || COLORS.agents.ai;
    };

    return (
      <div className="bg-white rounded-lg shadow-md p-6 border-l-4"
           style={{ borderLeftColor: getStatusColor(status) }}>
        <div className="flex justify-between items-start">
          <div className="flex items-center space-x-3">
            {icon && <span className="text-2xl">{icon}</span>}
            <div>
              <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">{title}</h3>
              <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
              {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
            </div>
          </div>
          {trend && (
            <span className={`text-sm font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {trend > 0 ? '↗' : '↘'} {Math.abs(trend)}%
            </span>
          )}
        </div>
      </div>
    );
  };

  // Workflow Progress Component
  const WorkflowProgressBar = ({ data }) => {
    const allStages = [
      "face_detection",
      "face_quality_validation",
      "behavior_classification",
      "behavior_quality_validation",
      "human_review_assessment",
      "human_review",
      "final_integration"
    ];

    const getStageStatus = (stage) => {
      if (data.stages_completed.includes(stage)) return 'completed';
      if (data.current_stage === stage) return 'running';
      if (data.stages_remaining.includes(stage)) return 'pending';
      return 'skipped';
    };

    const getStageColor = (status) => {
      const colors = {
        completed: COLORS.workflow.completed,
        running: COLORS.workflow.running,
        pending: '#e5e7eb',
        skipped: '#f3f4f6'
      };
      return colors[status];
    };

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">🔄 Agent Orchestration Pipeline</h3>
        <div className="space-y-3">
          {allStages.map((stage, index) => {
            const status = getStageStatus(stage);
            const isHumanStage = stage.includes('human');
            const stageData = data.stage_results[stage];

            return (
              <div key={stage} className="flex items-center space-x-4">
                <div
                  className="w-4 h-4 rounded-full flex-shrink-0"
                  style={{ backgroundColor: getStageColor(status) }}
                />
                <div className="flex-1">
                  <div className="flex justify-between items-center">
                    <span className="font-medium capitalize">
                      {isHumanStage ? '👥' : '🤖'} {stage.replace(/_/g, ' ')}
                    </span>
                    <div className="flex space-x-2">
                      {stageData && (
                        <>
                          <span className="text-sm text-gray-500">
                            {stageData.processing_time_ms}ms
                          </span>
                          <span className="text-sm font-medium"
                                style={{ color: COLORS.quality[stageData.confidence > 0.9 ? 'excellent' : 'good'] }}>
                            {(stageData.confidence * 100).toFixed(1)}%
                          </span>
                        </>
                      )}
                      {status === 'running' && (
                        <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded">
                          Running...
                        </span>
                      )}
                    </div>
                  </div>
                  {stageData && (
                    <div className="text-xs text-gray-500 mt-1">
                      Agent: {stageData.agent_name}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // Quality Radar Chart
  const QualityRadarChart = ({ qualityData }) => {
    const radarData = Object.entries(qualityData).map(([dimension, data]) => ({
      dimension: dimension.replace(/_/g, ' ').toUpperCase(),
      score: data.score * 100,
      threshold: data.threshold * 100,
      weight: data.weight * 100
    }));

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">🎯 Quality Validation Results</h3>
        <ResponsiveContainer width="100%" height={300}>
          <RadarChart data={radarData}>
            <PolarGrid />
            <PolarAngleAxis dataKey="dimension" className="text-xs" />
            <PolarRadiusAxis angle={90} domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
            <Radar
              name="Score"
              dataKey="score"
              stroke={COLORS.quality.good}
              fill={COLORS.quality.good}
              fillOpacity={0.3}
              strokeWidth={2}
            />
            <Radar
              name="Threshold"
              dataKey="threshold"
              stroke={COLORS.quality.poor}
              strokeDasharray="5 5"
              strokeWidth={2}
              dot={false}
            />
            <Tooltip formatter={(value) => [`${value}%`, '']} />
            <Legend />
          </RadarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  // Human-AI Collaboration Panel
  const HumanAICollaborationPanel = ({ humanData, stageResults }) => {
    const aiStages = Object.entries(stageResults).filter(([_, data]) => data.agent_type === 'ai');
    const qualityStages = Object.entries(stageResults).filter(([_, data]) => data.agent_type === 'quality');

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">🤝 Human-AI Collaboration</h3>

        {/* AI Agent Summary */}
        <div className="mb-4">
          <h4 className="font-medium text-gray-700 mb-2">🤖 AI Agent Results</h4>
          <div className="space-y-2">
            {aiStages.map(([stage, data]) => (
              <div key={stage} className="flex justify-between items-center p-2 bg-blue-50 rounded">
                <span className="text-sm">{data.agent_name}</span>
                <span className="text-sm font-medium" style={{ color: COLORS.agents.ai }}>
                  {(data.confidence * 100).toFixed(1)}% confidence
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Quality Validation Summary */}
        <div className="mb-4">
          <h4 className="font-medium text-gray-700 mb-2">🔍 Quality Validation</h4>
          <div className="space-y-2">
            {qualityStages.map(([stage, data]) => (
              <div key={stage} className="flex justify-between items-center p-2 bg-green-50 rounded">
                <span className="text-sm">Multi-dimensional Quality Check</span>
                <span className="text-sm font-medium" style={{ color: COLORS.agents.quality }}>
                  {(data.overall_quality_score * 100).toFixed(1)}% overall
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Human Review Status */}
        {humanData.triggered && (
          <div className="p-4 bg-orange-50 border border-orange-200 rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-medium text-gray-700">👥 Human Review Triggered</h4>
              {humanData.is_simulation && (
                <span className="text-xs bg-purple-100 text-purple-800 px-2 py-1 rounded">
                  [SIMULATED]
                </span>
              )}
            </div>
            <p className="text-sm text-gray-600 mb-2">
              <strong>Reason:</strong> {humanData.reason.replace(/_/g, ' ')}
            </p>
            <p className="text-sm text-gray-600">
              <strong>Agent:</strong> {humanData.agent_name}
            </p>
            <p className="text-sm text-gray-600">
              <strong>Est. Completion:</strong> {new Date(humanData.estimated_completion_time).toLocaleTimeString()}
            </p>
          </div>
        )}
      </div>
    );
  };

  // Standards Compliance Chart
  const StandardsComplianceChart = ({ complianceData, qualityDimensions }) => {
    const complianceDetails = Object.entries(qualityDimensions).map(([dimension, data]) => ({
      dimension: dimension.replace(/_/g, ' '),
      score: data.score * 100,
      threshold: data.threshold * 100,
      status: data.status,
      weight: data.weight * 100
    }));

    return (
      <div className="bg-white rounded-lg shadow-md p-6">
        <h3 className="text-lg font-semibold mb-4">📋 Standards Compliance</h3>

        {/* Overall Compliance */}
        <div className="mb-4 p-4 bg-gray-50 rounded-lg">
          <div className="flex justify-between items-center">
            <span className="font-medium">Overall Compliance Rate</span>
            <span className="text-lg font-bold"
                  style={{ color: complianceData.compliance_rate > 0.85 ? COLORS.quality.excellent : COLORS.quality.acceptable }}>
              {(complianceData.compliance_rate * 100).toFixed(1)}%
            </span>
          </div>
          <div className="text-sm text-gray-600 mt-1">
            {complianceData.passed}/{complianceData.total_checks} checks passed
          </div>
        </div>

        {/* Dimension Details */}
        <ResponsiveContainer width="100%" height={200}>
          <BarChart data={complianceDetails} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dimension" angle={-45} textAnchor="end" height={80} fontSize={12} />
            <YAxis domain={[0, 100]} tickFormatter={(value) => `${value}%`} />
            <Tooltip formatter={(value) => [`${value}%`, '']} />
            <Bar dataKey="score" fill={COLORS.quality.good} name="Actual Score" />
            <Bar dataKey="threshold" fill={COLORS.quality.poor} name="Required Threshold" opacity={0.5} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  };

  // Use mock data for demo
  useEffect(() => {
    setWorkflowData(mockWorkflowData);
  }, []);

  if (!workflowData) {
    return <div className="p-8">Loading agent dashboard...</div>;
  }

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">
          🔒 Security Video Agent Dashboard
        </h1>
        <p className="text-gray-600">
          Real-time monitoring of AI agents, quality validation, and human-AI collaboration
        </p>
      </div>

      {/* Controls */}
      <div className="mb-6 flex space-x-4">
        <select
          value={selectedWorkflow}
          onChange={(e) => setSelectedWorkflow(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md"
        >
          <option value="real-time">Real-time Workflow</option>
          <option value="historical">Historical Analysis</option>
        </select>

        <select
          value={timeRange}
          onChange={(e) => setTimeRange(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md"
        >
          <option value="last-1h">Last Hour</option>
          <option value="last-24h">Last 24 Hours</option>
          <option value="last-7d">Last 7 Days</option>
        </select>

        <select
          value={agentFilter}
          onChange={(e) => setAgentFilter(e.target.value)}
          className="px-3 py-2 border border-gray-300 rounded-md"
        >
          <option value="all">All Agents</option>
          <option value="ai">AI Agents Only</option>
          <option value="quality">Quality Agents Only</option>
          <option value="human">Human Agents Only</option>
        </select>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <KPICard
          title="Overall Confidence"
          value={`${(workflowData.overall_confidence * 100).toFixed(1)}%`}
          subtitle="Current workflow"
          status="success"
          icon="🎯"
          trend={5.2}
        />
        <KPICard
          title="Stages Completed"
          value={`${workflowData.stages_completed.length}/7`}
          subtitle="Workflow progress"
          status="info"
          icon="🔄"
        />
        <KPICard
          title="Quality Compliance"
          value={`${(workflowData.quality_compliance.compliance_rate * 100).toFixed(1)}%`}
          subtitle={`${workflowData.quality_compliance.passed}/${workflowData.quality_compliance.total_checks} checks`}
          status={workflowData.quality_compliance.compliance_rate > 0.85 ? "success" : "warning"}
          icon="📋"
        />
        <KPICard
          title="Human Review"
          value={workflowData.human_review.triggered ? "Triggered" : "Not Needed"}
          subtitle={workflowData.human_review.is_simulation ? "[SIMULATED]" : "[REAL]"}
          status={workflowData.human_review.triggered ? "warning" : "success"}
          icon="👥"
        />
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {/* Workflow Progress */}
        <WorkflowProgressBar data={workflowData} />

        {/* Human-AI Collaboration */}
        <HumanAICollaborationPanel
          humanData={workflowData.human_review}
          stageResults={workflowData.stage_results}
        />
      </div>

      {/* Quality Analysis Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Quality Radar Chart */}
        {workflowData.stage_results.face_quality_validation && (
          <QualityRadarChart
            qualityData={workflowData.stage_results.face_quality_validation.quality_dimensions}
          />
        )}

        {/* Standards Compliance */}
        {workflowData.stage_results.face_quality_validation && (
          <StandardsComplianceChart
            complianceData={workflowData.quality_compliance}
            qualityDimensions={workflowData.stage_results.face_quality_validation.quality_dimensions}
          />
        )}
      </div>
    </div>
  );
};

export default SecurityVideoAgentDashboard;
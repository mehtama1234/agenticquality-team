import React from 'react';
import { LoadingState, ErrorState } from '../components/ui';
import { MetricCard } from '../shared';
import { useSurgicalRoboticsData } from '../hooks/useSurgicalRoboticsData';
import { surgicalRoboticsDashboardConfig } from '../config/surgical-dashboard.config';
import {
  Target,
  Users,
  AlertTriangle,
  CheckCircle,
  Eye,
  Video,
  Shield,
  BarChart3,
  Clock,
  User,
  Bot,
  Search,
  RefreshCw,
  FileText,
  Activity,
  HelpCircle,
  DollarSign,
  Calendar,
  UserCheck,
  TrendingUp,
  TrendingDown,
  Package
} from 'lucide-react';

// Import shared components from local copy
import {
  HoverTooltip,
  SlidePanel,
  useMousePosition,
  useSlidePanel,
  type TooltipContent
} from '../shared';

// Import surgical-specific components
import {
  LiveProcedureFeed,
  RiskAssessmentTimeline,
  MedicalCompliancePanel
} from '../components/surgical';

// Import quality components
import QualityRubricsDashboard from '../components/quality/QualityRubricsDashboard';
import ErrorCategoriesWorkflows from '../components/quality/ErrorCategoriesWorkflows';
import EscalationIssuesManagement from '../components/quality/EscalationIssuesManagement';
import ErrorPatternIntelligence from '../components/quality/ErrorPatternIntelligence';

// Following Tier 1 requirements: Dashboard MUST have KPIs, Pipeline, Quality, HumanAI

const SurgicalRoboticsDashboard: React.FC = () => {
  const { data, isLoading, error, isRealTime } = useSurgicalRoboticsData({
    realTime: true
  });

  // Tier 1 requirement: Handle all states
  if (isLoading) return <LoadingState message="Loading surgical procedure analysis..." />;
  if (error) return <ErrorState error={error} />;
  if (!data) return <ErrorState error="No surgical procedure data available" />;

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex justify-between items-center">
          <div>
            <div className="flex items-center gap-3">
              <h1 className="text-3xl font-bold text-gray-900">
                Surgical Robotics Dashboard
              </h1>
              <div className="group relative">
                <HelpCircle className="w-5 h-5 text-purple-400 cursor-help" />
                <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50">
                  <div className="bg-purple-900 text-white text-sm rounded-lg px-3 py-2 whitespace-nowrap">
                    Monitor surgical procedures and robotic systems
                  </div>
                </div>
              </div>
            </div>
            <p className="text-gray-600">Monitor procedures and receive alerts about deviations or complications</p>
          </div>
          <div className="flex items-center gap-2">
            {isRealTime && (
              <div className="group relative flex items-center gap-2 text-purple-600 cursor-help">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse" />
                <span className="text-sm font-medium">Live</span>
                <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-50">
                  <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                    <CheckCircle className="w-3 h-3 mr-1 inline" /> Everything is updating in real-time
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tier 1 REQUIRED: KPI Cards Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {surgicalRoboticsDashboardConfig.kpis.map(kpi => {
          const value = data[kpi.dataKey as keyof typeof data];
          let status: 'primary' | 'success' | 'warning' | 'error' = 'primary';

          if ('getStatus' in kpi && typeof kpi.getStatus === 'function') {
            status = (kpi as any).getStatus(value);
          }

          // Map emoji icons to Lucide React icons
          const getIcon = (emojiIcon: string) => {
            switch (emojiIcon) {
              case '🎯': return <Target size={24} className="text-purple-500" />;
              case '👁️': return <Eye size={24} className="text-purple-500" />;
              case '⚠️': return <AlertTriangle size={24} className="text-purple-500" />;
              case '✅': return <CheckCircle size={24} className="text-purple-500" />;
              case '👥': return <Users size={24} className="text-purple-500" />;
              case '👤': return <User size={24} className="text-purple-500" />;
              case '🔍': return <Search size={24} className="text-purple-500" />;
              case '⏱️': return <Clock size={24} className="text-purple-500" />;
              case '🤖': return <Bot size={24} className="text-purple-500" />;
              case '🔄': return <RefreshCw size={24} className="text-purple-500" />;
              case '📋': return <FileText size={24} className="text-purple-500" />;
              default: return <BarChart3 size={24} className="text-purple-500" />;
            }
          };

          // Map status to StatusBadge for MetricCard
          const getStatusBadge = (status: string) => {
            switch (status) {
              case 'success':
                return {
                  label: 'All Good',
                  color: 'bg-purple-500',
                  icon: <CheckCircle className="w-3 h-3" />
                };
              case 'warning':
                return {
                  label: 'Check This',
                  color: 'bg-purple-600',
                  icon: <AlertTriangle className="w-3 h-3" />
                };
              case 'error':
                return {
                  label: 'Needs Action',
                  color: 'bg-purple-700',
                  icon: <AlertTriangle className="w-3 h-3" />
                };
              default:
                return {
                  label: 'Working',
                  color: 'bg-purple-500',
                  icon: <Target className="w-3 h-3" />
                };
            }
          };

          // Create metric value for the card
          const formattedValue = kpi.format === 'percentage' ? `${value}%` : String(value);

          return (
            <MetricCard
              key={kpi.key}
              title={kpi.title}
              subtitle={
                kpi.key === 'human_review_status' && data.humanReviewReason
                  ? data.humanReviewReason
                  : undefined
              }
              icon={getIcon(kpi.icon)}
              status={getStatusBadge(status)}
              metrics={[
                {
                  label: 'Current Value',
                  value: value,
                  format: kpi.format as any,
                  unit: kpi.format === 'percentage' ? undefined : undefined
                }
              ]}
              trending={
                kpi.key === 'overall_confidence' && value > 80 ? {
                  direction: 'up' as const,
                  value: '+5%',
                  label: 'vs last hour'
                } : kpi.key === 'risk_level' && value === 'high' ? {
                  direction: 'up' as const,
                  value: 'Elevated',
                  label: 'from medium'
                } : undefined
              }
            />
          );
        })}
      </div>

      {/* Project Status Section */}
      <ProjectStatusSection />

      {/* Primary Monitoring Zone */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Eye className="w-6 h-6 text-purple-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Live Procedure Monitoring</h2>
            <p className="text-sm text-gray-600">Real-time surgical feed and AI agent processing pipeline</p>
          </div>
        </div>
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        {/* Live Procedure Feed - Primary monitoring interface */}
        <LiveProcedureFeed />

        {/* Agent Pipeline Visualization */}
        <div className="bg-white rounded-xl border shadow-sm border-purple-200 bg-gradient-to-br from-purple-50 to-white p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Activity className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Agent Pipeline</h2>
              <p className="text-xs text-gray-500">Real-time processing orchestration</p>
            </div>
          </div>
          <AgentPipelineView pipeline={data.pipeline} />
        </div>
        </div>
      </div>

      {/* Quality & Surgical Analysis Zone */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Shield className="w-6 h-6 text-purple-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Quality & Surgical Analysis</h2>
            <p className="text-sm text-gray-600">AI quality validation, risk detection, and surgical monitoring</p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Risk Assessment Timeline - Real-time surgical alerts */}
        <RiskAssessmentTimeline />

        {/* Quality Validation Panel */}
        <QualityValidationPanel quality={data.quality} />
        </div>
      </div>

      {/* Advanced Quality Management Section */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <BarChart3 className="w-6 h-6 text-purple-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Advanced Quality Management</h2>
            <p className="text-sm text-gray-600">Comprehensive quality assessment, error analysis, and escalation management</p>
          </div>
        </div>

        {/* Quality Rubrics Dashboard */}
        <div className="mb-8">
          <QualityRubricsDashboard
            domain="surgical-robotics"
            showBenchmarks={true}
            onDimensionClick={(dimension) => {
              console.log('Quality dimension clicked:', dimension);
            }}
          />
        </div>

        {/* Error Categories & Workflows */}
        <div className="mb-8">
          <ErrorCategoriesWorkflows
            domain="surgical-robotics"
            onCategoryClick={(category) => {
              console.log('Error category clicked:', category);
            }}
            onWorkflowAction={(workflowId, action) => {
              console.log('Workflow action:', workflowId, action);
            }}
          />
        </div>

        {/* Escalation & Issues Management */}
        <div className="mb-8">
          <EscalationIssuesManagement
            onIssueClick={(issue) => {
              console.log('Issue clicked:', issue);
            }}
            onEscalate={(issueId) => {
              console.log('Escalating issue:', issueId);
            }}
            onComment={(issueId, comment) => {
              console.log('Adding comment to issue:', issueId, comment);
            }}
          />
        </div>

        {/* Error Pattern Intelligence */}
        <ErrorPatternIntelligence
          timeRange="7d"
          onPatternClick={(pattern) => {
            console.log('Pattern clicked:', pattern);
          }}
          onRecommendationAction={(patternId, recommendation) => {
            console.log('Implementing recommendation:', patternId, recommendation);
          }}
        />
      </div>

      {/* Compliance & Human Review Zone */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Users className="w-6 h-6 text-purple-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Medical Compliance & Surgical Review</h2>
            <p className="text-sm text-gray-600">Medical compliance monitoring and surgeon-AI collaboration workflow</p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Medical Compliance Panel */}
        <MedicalCompliancePanel />

        {/* Human-AI Collaboration Panel */}
        <HumanAICollaborationPanel
          aiResults={data.aiResults}
          humanReview={data.humanReview}
          escalationTriggers={[...surgicalRoboticsDashboardConfig.quality.escalationTriggers]}
        />
        </div>
      </div>

      {/* Advanced Surgical Analysis */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-6">
          <Activity className="w-6 h-6 text-purple-600" />
          <div>
            <h2 className="text-xl font-bold text-gray-900">Advanced Surgical Analysis</h2>
            <p className="text-sm text-gray-600">Procedure playback with annotations and advanced risk detection capabilities</p>
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <LiveProcedureFeed />
        <RiskAssessmentTimeline />
        </div>
      </div>
    </div>
  );
};

// Tier 1 REQUIRED: Agent Pipeline Component
const AgentPipelineView: React.FC<{ pipeline: any }> = ({ pipeline }) => {
  const { mousePosition, handleMouseMove } = useMousePosition();
  const [hoveredStage, setHoveredStage] = React.useState<number | null>(null);
  const slidePanel = useSlidePanel();

  // Map pipeline emoji icons to Lucide React icons
  const getPipelineIcon = (emojiIcon: string) => {
    switch (emojiIcon) {
      case '🤖': return <Bot size={16} />;
      case '🔍': return <Search size={16} />;
      case '🔄': return <RefreshCw size={16} />;
      case '👥': return <Users size={16} />;
      case '📋': return <FileText size={16} />;
      default: return <BarChart3 size={16} />;
    }
  };

  // Create tooltip content for hovered stage
  const getTooltipContent = (stage: any): TooltipContent => ({
    title: stage.name,
    description: `${stage.type} processing stage`,
    icon: getPipelineIcon(stage.icon),
    details: [
      'Processing procedure frames',
      'Quality validation checks',
      'Real-time risk detection',
      'Medical compliance monitoring'
    ],
    qualityControls: [
      { name: 'Accuracy threshold', status: 'passed' },
      { name: 'Performance metrics', status: 'passed' },
      { name: 'Medical compliance', status: 'warning' }
    ],
    duration: '2-5 min',
    automation: 0.95
  });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between text-sm text-gray-600 mb-2">
        <span>Current Stage: {pipeline.currentStage}</span>
        <span>{pipeline.stages.filter((s: any) => s.status === 'completed').length} / {pipeline.stages.length} Complete</span>
      </div>

      <div className="flex items-center space-x-2 overflow-x-auto pb-2" onMouseMove={handleMouseMove}>
        {pipeline.stages.map((stage: any, index: number) => (
          <div key={stage.key} className="flex items-center">
            <div
              className={`
                flex items-center justify-center w-10 h-10 rounded-full text-sm font-medium cursor-pointer
                transition-all duration-200 hover:scale-110
                ${stage.status === 'completed' ? 'bg-purple-100 text-green-700' :
                  stage.status === 'running' ? 'bg-purple-100 text-purple-700 animate-pulse' :
                  stage.status === 'failed' ? 'bg-purple-100 text-red-700' :
                  'bg-gray-100 text-gray-500'}
              `}
              onMouseEnter={() => setHoveredStage(index)}
              onMouseLeave={() => setHoveredStage(null)}
              onClick={() => slidePanel.open()}
            >
              {getPipelineIcon(stage.icon)}
            </div>
            <div className="ml-2 min-w-0">
              <div className="text-sm font-medium text-gray-900">{stage.name}</div>
              <div className="text-xs text-gray-500">{stage.type}</div>
            </div>
            {index < pipeline.stages.length - 1 && (
              <div className="w-8 h-px bg-gray-300 mx-2" />
            )}
          </div>
        ))}
      </div>

      {/* Hover Tooltip */}
      {hoveredStage !== null && (
        <HoverTooltip
          content={getTooltipContent(pipeline.stages[hoveredStage])}
          mousePosition={mousePosition}
        />
      )}

      {/* Slide Panel for detailed stage information */}
      <SlidePanel
        isOpen={slidePanel.isOpen}
        onClose={slidePanel.close}
        title="Stage Details"
        subtitle="Surgical Procedure Processing Pipeline"
        icon={<Shield className="w-7 h-7 text-purple-600" />}
        sections={[
          {
            title: "Processing Steps",
            icon: <BarChart3 className="w-5 h-5 text-purple-600" />,
            content: (
              <ul className="space-y-2 text-sm text-gray-600">
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                  Procedure frame extraction and preprocessing
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                  AI-powered risk detection analysis
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                  Quality assurance validation
                </li>
                <li className="flex items-start gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                  Compliance checking and reporting
                </li>
              </ul>
            )
          },
          {
            title: "Quality Controls",
            icon: <Shield className="w-5 h-5 text-purple-600" />,
            content: (
              <div className="bg-purple-50 rounded-lg p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-purple-800">Accuracy Threshold</span>
                    <span className="text-sm font-semibold text-green-600">✓ Passed</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-purple-800">Performance Metrics</span>
                    <span className="text-sm font-semibold text-green-600">✓ Passed</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-purple-800">Medical Compliance</span>
                    <span className="text-sm font-semibold text-yellow-600">⚠ Warning</span>
                  </div>
                </div>
              </div>
            )
          }
        ]}
      />
    </div>
  );
};

// Tier 1 REQUIRED: Quality Validation Component
const QualityValidationPanel: React.FC<{ quality: any }> = ({ quality }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Quality Validation</h3>

      <div className="space-y-4">
        <div className="text-center">
          <div className="text-3xl font-bold text-gray-900">{(quality.overallScore * 100).toFixed(1)}%</div>
          <div className="text-sm text-gray-600">Overall Quality Score</div>
        </div>

        <div className="space-y-3">
          {quality.dimensions.map((dim: any) => (
            <div key={dim.key} className="flex justify-between items-center">
              <span className="text-sm font-medium text-gray-700">{dim.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600">{(dim.score * 100).toFixed(1)}%</span>
                <span className={`
                  w-2 h-2 rounded-full
                  ${dim.status === 'pass' ? 'bg-green-500' : 'bg-red-500'}
                `} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

// Tier 1 REQUIRED: Human-AI Collaboration Component
const HumanAICollaborationPanel: React.FC<{
  aiResults: any;
  humanReview?: any;
  escalationTriggers: string[];
}> = ({ aiResults, humanReview, escalationTriggers }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Human-AI Collaboration</h3>

      <div className="space-y-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 size={16} className="text-purple-500" />
            <h4 className="font-medium text-gray-900">AI Results</h4>
          </div>
          <div className="text-sm text-gray-600">
            <div>Face Detection: {aiResults.faceDetection.confidence * 100}% confidence</div>
            <div>Behavior: {aiResults.behaviorClassification.behavior} ({aiResults.behaviorClassification.confidence * 100}%)</div>
          </div>
        </div>

        {humanReview && (
          <div>
            <div className="flex items-center gap-2 mb-2">
              <Users size={16} className="text-purple-500" />
              <h4 className="font-medium text-gray-900">Human Review</h4>
            </div>
            <div className="text-sm text-gray-600">
              <div>Status: {humanReview.status}</div>
              <div>Assigned: {humanReview.assignedTo}</div>
            </div>
          </div>
        )}

        <div>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle size={16} className="text-purple-500" />
            <h4 className="font-medium text-gray-900">Escalation Triggers</h4>
          </div>
          <div className="text-xs text-gray-500 space-y-1">
            {escalationTriggers.map(trigger => (
              <div key={trigger}>• {trigger.replace(/_/g, ' ')}</div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

// Tier 3: Surgical-Specific Components
const SurgicalProcedure_Player: React.FC<{
  procedureUrl: string;
  annotations: any[];
}> = ({ procedureUrl, annotations }) => {
  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <Video size={20} className="text-purple-500" />
        <h3 className="text-lg font-semibold">Live Procedure Feed</h3>
      </div>
      <div className="relative bg-gray-900 rounded-lg overflow-hidden" style={{ aspectRatio: '16/9' }}>
        <div className="absolute inset-0 flex items-center justify-center text-white">
          <div className="text-center">
            <Video size={48} className="mx-auto mb-2" />
            <div className="text-sm">Procedure Stream: {procedureUrl}</div>
            <div className="text-xs mt-2">{annotations.length} annotations</div>
          </div>
        </div>
      </div>
    </div>
  );
};

const SurgicalProcedure_RiskDetector: React.FC<{
  risks: any[];
  complianceStatus: any;
}> = ({ risks, complianceStatus }) => {
  const riskPanel = useSlidePanel();
  const [selectedThreat, setSelectedThreat] = React.useState<any>(null);

  const handleRiskClick = (risk: any) => {
    setSelectedThreat(threat);
    threatPanel.open();
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <div className="flex items-center gap-2 mb-4">
        <AlertTriangle size={20} className="text-purple-500" />
        <h3 className="text-lg font-semibold">Threat Detection</h3>
      </div>

      <div className="space-y-4">
        <div className="space-y-2">
          {threats.map(threat => (
            <div
              key={threat.id}
              className={`
                p-3 rounded-lg border-l-4 cursor-pointer transition-all duration-200
                hover:shadow-md hover:scale-[1.02]
                ${threat.level === 'critical' ? 'border-red-500 bg-red-50 hover:bg-purple-100' :
                  threat.level === 'high' ? 'border-red-500 bg-red-50 hover:bg-purple-100' :
                  threat.level === 'medium' ? 'border-purple-500 bg-purple-50 hover:bg-purple-100' :
                  'border-purple-500 bg-purple-50 hover:bg-purple-100'}
              `}
              onClick={() => handleThreatClick(threat)}
            >
              <div className="flex justify-between items-start">
                <div>
                  <div className="font-medium text-gray-900">{threat.description}</div>
                  <div className="text-sm text-gray-600">
                    {threat.type} • {threat.confidence * 100}% confidence
                  </div>
                </div>
                <span className={`
                  px-2 py-1 rounded text-xs font-medium
                  ${threat.level === 'critical' ? 'bg-purple-100 text-purple-800' :
                    threat.level === 'high' ? 'bg-purple-100 text-purple-800' :
                    threat.level === 'medium' ? 'bg-purple-100 text-purple-800' :
                    'bg-purple-100 text-purple-800'}
                `}>
                  {threat.level.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="pt-4 border-t">
          <div className="flex items-center gap-2 mb-2">
            <Shield size={16} className="text-purple-500" />
            <h4 className="font-medium text-gray-900">Compliance Status</h4>
          </div>
          <div className={`
            px-3 py-2 rounded text-sm
            ${complianceStatus.overall === 'compliant' ? 'bg-green-50 text-purple-800' :
              complianceStatus.overall === 'warning' ? 'bg-purple-50 text-purple-800' :
              'bg-red-50 text-purple-800'}
          `}>
            Status: {complianceStatus.overall}
            {complianceStatus.concerns.length > 0 && (
              <div className="mt-1 text-xs">
                Concerns: {complianceStatus.concerns.join(', ')}
              </div>
            )}
          </div>
        </div>

        {/* Threat Analysis Slide Panel */}
        {selectedThreat && (
          <SlidePanel
            isOpen={threatPanel.isOpen}
            onClose={threatPanel.close}
            title="Threat Analysis"
            subtitle={`${selectedThreat.level.toUpperCase()} Level • ${Math.round(selectedThreat.confidence * 100)}% Confidence`}
            icon={<AlertTriangle className="w-7 h-7 text-red-600" />}
            sections={[
              {
                title: "Threat Details",
                icon: <Eye className="w-5 h-5 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <div className="bg-gray-50 rounded-lg p-3">
                      <div className="text-sm font-medium text-gray-900 mb-1">Description</div>
                      <div className="text-sm text-gray-700">{selectedThreat.description}</div>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-500 mb-1">Type</div>
                        <div className="text-sm font-medium">{selectedThreat.type}</div>
                      </div>
                      <div className="bg-gray-50 rounded-lg p-3">
                        <div className="text-xs text-gray-500 mb-1">Confidence</div>
                        <div className="text-sm font-medium">{Math.round(selectedThreat.confidence * 100)}%</div>
                      </div>
                    </div>
                  </div>
                )
              },
              {
                title: "Security Analysis",
                icon: <Shield className="w-5 h-5 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <div className="bg-red-50 rounded-lg p-3 border border-red-200">
                      <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle className="w-4 h-4 text-red-600" />
                        <span className="text-sm font-semibold text-purple-800">Risk Assessment</span>
                      </div>
                      <ul className="text-sm text-red-700 space-y-1">
                        <li>• Potential security breach detected</li>
                        <li>• Behavioral pattern anomaly identified</li>
                        <li>• Immediate review recommended</li>
                        <li>• Escalation protocols activated</li>
                      </ul>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-3">
                      <div className="text-xs text-purple-600 font-medium mb-2">Recommended Actions</div>
                      <div className="space-y-2">
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-purple-600" />
                          <span className="text-sm text-purple-800">Alert security personnel</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-purple-600" />
                          <span className="text-sm text-purple-800">Increase monitoring frequency</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <CheckCircle className="w-4 h-4 text-purple-600" />
                          <span className="text-sm text-purple-800">Document incident details</span>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              }
            ]}
          />
        )}
      </div>
    </div>
  );
};

// Project Status Section Component
const ProjectStatusSection: React.FC = () => {
  const [selectedSection, setSelectedSection] = React.useState<string | null>(null);

  const projectData = {
    clientRequirements: [
      {
        id: 'person_detection',
        requirement: 'Person detection accuracy >95%',
        status: 'met',
        currentValue: '96.2%',
        target: '>95%'
      },
      {
        id: 'vehicle_tracking',
        requirement: 'Vehicle tracking complete',
        status: 'met',
        currentValue: 'Complete',
        target: '100%'
      },
      {
        id: 'incident_timestamps',
        requirement: 'Incident timestamps accurate',
        status: 'met',
        currentValue: '99.8%',
        target: '>99%'
      },
      {
        id: 'privacy_compliance',
        requirement: 'Privacy compliance verified',
        status: 'pending',
        currentValue: 'In Review',
        target: 'Verified'
      }
    ],
    deliverables: [
      {
        id: 'event_reports',
        name: 'Event detection reports',
        status: 'completed',
        completedDate: '2024-01-15'
      },
      {
        id: 'incident_log',
        name: 'Security incident log',
        status: 'in_progress',
        progressPercent: 85
      },
      {
        id: 'compliance_audit',
        name: 'Privacy compliance audit',
        status: 'pending',
        dueDate: '2024-01-25'
      },
      {
        id: 'performance_metrics',
        name: 'System performance metrics',
        status: 'completed',
        completedDate: '2024-01-18'
      }
    ],
    projectTeam: {
      projectManager: {
        name: 'David Thompson',
        role: 'Project Manager',
        avatar: 'DT'
      },
      humanExperts: [
        {
          name: 'Mike Rodriguez',
          role: 'Security Expert',
          avatar: 'MR'
        },
        {
          name: 'Lisa Park',
          role: 'Privacy Expert',
          avatar: 'LP'
        }
      ],
      aiAgents: [
        {
          name: 'SecurityQA-Agent-v3',
          role: 'Quality Assurance',
          status: 'active'
        },
        {
          name: 'PersonDetector-v2',
          role: 'Detection Agent',
          status: 'active'
        }
      ]
    },
    budgetStatus: {
      allocated: 85000,
      spent: 78200,
      remaining: 6800,
      utilizationPercent: 92
    },
    complianceIssues: [
      {
        id: 'medical_terminology',
        type: 'requirement',
        priority: 'medium',
        title: 'Medical terminology validation pending for 5 videos',
        assignedTo: 'Dr. Sarah Kim',
        dueDate: '2024-01-21',
        videosAffected: 5,
        status: 'pending'
      },
      {
        id: 'deadline_pressure',
        type: 'deadline',
        priority: 'high',
        title: 'Project approaching deadline with 7 videos remaining',
        assignedTo: 'Mike Rodriguez',
        dueDate: '2024-01-19',
        videosAffected: 7,
        status: 'in_progress'
      }
    ]
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'met':
      case 'completed':
      case 'active':
        return 'text-green-600 bg-green-100';
      case 'pending':
        return 'text-yellow-600 bg-yellow-100';
      case 'in_progress':
        return 'text-blue-600 bg-blue-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 bg-red-100';
      case 'medium':
        return 'text-yellow-600 bg-yellow-100';
      case 'low':
        return 'text-green-600 bg-green-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="mb-8">
      <div className="flex items-center gap-3 mb-6">
        <Package className="w-6 h-6 text-purple-600" />
        <div>
          <h2 className="text-xl font-bold text-gray-900">Video Project Status</h2>
          <p className="text-sm text-gray-600">Current project progress, requirements tracking, and team coordination</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Client Requirements */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
              <CheckCircle className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Client Requirements</h3>
              <p className="text-sm text-gray-600">Specific requirements tracking</p>
            </div>
          </div>

          <div className="space-y-3">
            {projectData.clientRequirements.map((req) => (
              <div key={req.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">{req.requirement}</div>
                  <div className="text-xs text-gray-600">Current: {req.currentValue} | Target: {req.target}</div>
                </div>
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(req.status)}`}>
                  {req.status === 'met' ? '✓ Met' : req.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Deliverables */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
              <Package className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Deliverables</h3>
              <p className="text-sm text-gray-600">Project deliverables status</p>
            </div>
          </div>

          <div className="space-y-3">
            {projectData.deliverables.map((deliverable) => (
              <div key={deliverable.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1">
                  <div className="text-sm font-medium text-gray-900">{deliverable.name}</div>
                  <div className="text-xs text-gray-600">
                    {deliverable.status === 'completed' && deliverable.completedDate && `Completed: ${deliverable.completedDate}`}
                    {deliverable.status === 'in_progress' && deliverable.progressPercent && `Progress: ${deliverable.progressPercent}%`}
                    {deliverable.status === 'pending' && deliverable.dueDate && `Due: ${deliverable.dueDate}`}
                  </div>
                </div>
                <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(deliverable.status)}`}>
                  {deliverable.status.replace('_', ' ')}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Project Team */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
              <Users className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Project Team</h3>
              <p className="text-sm text-gray-600">Team members and AI agents</p>
            </div>
          </div>

          <div className="space-y-4">
            {/* Project Manager */}
            <div>
              <div className="text-sm font-medium text-gray-900 mb-2">Project Manager</div>
              <div className="flex items-center gap-3 p-3 bg-purple-50 rounded-lg">
                <div className="w-8 h-8 rounded-full bg-purple-200 flex items-center justify-center text-xs font-medium text-purple-700">
                  {projectData.projectTeam.projectManager.avatar}
                </div>
                <div>
                  <div className="text-sm font-medium text-gray-900">{projectData.projectTeam.projectManager.name}</div>
                  <div className="text-xs text-gray-600">{projectData.projectTeam.projectManager.role}</div>
                </div>
              </div>
            </div>

            {/* Human Experts */}
            <div>
              <div className="text-sm font-medium text-gray-900 mb-2">Human Experts</div>
              <div className="space-y-2">
                {projectData.projectTeam.humanExperts.map((expert, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-gray-200 flex items-center justify-center text-xs font-medium text-gray-700">
                      {expert.avatar}
                    </div>
                    <div>
                      <div className="text-sm font-medium text-gray-900">{expert.name}</div>
                      <div className="text-xs text-gray-600">{expert.role}</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI Agents */}
            <div>
              <div className="text-sm font-medium text-gray-900 mb-2">AI Agents</div>
              <div className="space-y-2">
                {projectData.projectTeam.aiAgents.map((agent, idx) => (
                  <div key={idx} className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg">
                    <div className="w-8 h-8 rounded-full bg-blue-200 flex items-center justify-center">
                      <Bot className="w-4 h-4 text-blue-700" />
                    </div>
                    <div className="flex-1">
                      <div className="text-sm font-medium text-gray-900">{agent.name}</div>
                      <div className="text-xs text-gray-600">{agent.role}</div>
                    </div>
                    <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(agent.status)}`}>
                      {agent.status}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Budget Status */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center">
              <DollarSign className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Budget Status</h3>
              <p className="text-sm text-gray-600">Financial tracking and utilization</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div className="p-3 bg-gray-50 rounded-lg">
                <div className="text-2xl font-bold text-gray-900">${(projectData.budgetStatus.allocated / 1000).toFixed(0)}K</div>
                <div className="text-xs text-gray-600">Allocated</div>
              </div>
              <div className="p-3 bg-purple-50 rounded-lg">
                <div className="text-2xl font-bold text-purple-600">${(projectData.budgetStatus.spent / 1000).toFixed(1)}K</div>
                <div className="text-xs text-gray-600">Spent</div>
              </div>
              <div className="p-3 bg-green-50 rounded-lg">
                <div className="text-2xl font-bold text-green-600">${(projectData.budgetStatus.remaining / 1000).toFixed(1)}K</div>
                <div className="text-xs text-gray-600">Remaining</div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-sm mb-2">
                <span className="text-gray-600">Utilization</span>
                <span className="font-medium text-gray-900">{projectData.budgetStatus.utilizationPercent}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-3">
                <div
                  className="bg-purple-600 h-3 rounded-full transition-all duration-300"
                  style={{ width: `${projectData.budgetStatus.utilizationPercent}%` }}
                />
              </div>
            </div>

            <div className="flex items-center gap-2 p-3 bg-yellow-50 rounded-lg border border-yellow-200">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <div className="text-xs text-yellow-700">
                Budget utilization at {projectData.budgetStatus.utilizationPercent}% - monitor remaining funds
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Compliance Issues - Preview (Full details in Risk & Compliance page) */}
      <div className="mt-6 bg-gradient-to-br from-yellow-50 to-white border border-yellow-200 rounded-xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-6 h-6 text-yellow-600" />
            <div>
              <h3 className="text-lg font-semibold text-gray-900">Compliance Issues</h3>
              <p className="text-sm text-gray-600">Active issues requiring attention (view full details in Risk & Compliance)</p>
            </div>
          </div>
          <div className="text-sm text-yellow-600 font-medium">{projectData.complianceIssues.length} active issues</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {projectData.complianceIssues.map((issue) => (
            <div key={issue.id} className="bg-white rounded-lg border border-yellow-200 p-4">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getPriorityColor(issue.priority)}`}>
                    {issue.priority}
                  </div>
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(issue.status)}`}>
                    {issue.status.replace('_', ' ')}
                  </div>
                </div>
              </div>
              <div className="text-sm font-medium text-gray-900 mb-2">{issue.title}</div>
              <div className="text-xs text-gray-600 space-y-1">
                <div>Assigned to: {issue.assignedTo}</div>
                <div>Due: {issue.dueDate}</div>
                <div>{issue.videosAffected} videos affected</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};


export default SurgicalRoboticsDashboard;
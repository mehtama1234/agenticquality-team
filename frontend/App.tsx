import React, { useState, Suspense } from 'react';
import {
  Sparkles,
  Menu,
  Building2,
  Users,
  Briefcase,
  Activity,
  Lightbulb
} from 'lucide-react';

// Navigation Component (keep eager loaded)
import { SidebarNavigation } from './components/navigation/SidebarNavigation';
import { Button } from './components/ui/buttons/Button';

// Safe lazy loading helper to prevent cascade failures
const safeLazyLoad = (importFn: () => Promise<any>, componentName: string) => {
  return React.lazy(() =>
    importFn().catch((error) => {
      console.error(`Failed to load ${componentName}:`, error);
      // Return a fallback component instead of failing
      return {
        default: () => (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <div className="text-red-600 mb-4">Component temporarily unavailable</div>
              <div className="text-sm text-gray-500">{componentName}</div>
              <button
                onClick={() => window.location.reload()}
                className="mt-3 px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
              >
                Refresh Page
              </button>
            </div>
          </div>
        )
      };
    })
  );
};

// Lazy load heavy components for code splitting with safe error handling
const UnifiedQualityIntelligenceCenter = safeLazyLoad(
  () => import('./src/components/quality/ComprehensiveQualityDashboard').then(m => ({ default: m.default })),
  'Unified Quality Intelligence Center'
);
const ComprehensiveDashboard = safeLazyLoad(
  () => import('./components/dashboard/ComprehensiveDashboard'),
  'Comprehensive Dashboard'
);
const VideoQueryIntelligenceDashboard = safeLazyLoad(
  () => import('./components/vqi/VideoQueryIntelligenceDashboard'),
  'Video Query Intelligence Dashboard'
);
const ImprovedVQIDashboard = safeLazyLoad(
  () => import('./components/vqi/ImprovedVQIDashboard'),
  'Improved VQI Dashboard'
);
const QualityAgentsDashboard = safeLazyLoad(
  () => import('./components/quality-agents/QualityAgentsDashboard').then(m => ({ default: m.QualityAgentsDashboard })),
  'Quality Agents Dashboard'
);
const AquamarineWorkflowDashboard = safeLazyLoad(
  () => import('./components/aquamarine/AquamarineWorkflowDashboard').then(m => ({ default: m.AquamarineWorkflowDashboard })),
  'Aquamarine Workflow Dashboard'
);
const EmeraldToolUseWorkflowDashboard = safeLazyLoad(
  () => import('./components/emerald/EmeraldToolUseWorkflowDashboard').then(m => ({ default: m.EmeraldToolUseWorkflowDashboard })),
  'Emerald Tool Use Workflow Dashboard'
);
const EmeraldTemporalAnalyticsDashboard = safeLazyLoad(
  () => import('./components/emerald/EmeraldTemporalAnalyticsDashboard').then(m => ({ default: m.EmeraldTemporalAnalyticsDashboard })),
  'Emerald Temporal Analytics Dashboard'
);
const EmeraldAnnotatorCertificationDashboard = safeLazyLoad(
  () => import('./components/emerald/EmeraldAnnotatorCertificationDashboard').then(m => ({ default: m.EmeraldAnnotatorCertificationDashboard })),
  'Emerald Annotator Certification Dashboard'
);
const EmeraldQualityControlDashboard = safeLazyLoad(
  () => import('./components/emerald/EmeraldQualityControlDashboard').then(m => ({ default: m.EmeraldQualityControlDashboard })),
  'Emerald Quality Control Dashboard'
);
const EmeraldCrossDomainPerformanceDashboard = safeLazyLoad(
  () => import('./components/emerald/EmeraldCrossDomainPerformanceDashboard').then(m => ({ default: m.EmeraldCrossDomainPerformanceDashboard })),
  'Emerald Cross-Domain Performance Dashboard'
);
const EmeraldDeliverablesTrackingDashboard = safeLazyLoad(
  () => import('./components/emerald/EmeraldDeliverablesTrackingDashboard').then(m => ({ default: m.EmeraldDeliverablesTrackingDashboard })),
  'Emerald Deliverables Tracking Dashboard'
);
const RubyWorkerLifecycleDashboard = safeLazyLoad(
  () => import('./components/ruby/RubyWorkerLifecycleDashboard').then(m => ({ default: m.RubyWorkerLifecycleDashboard })),
  'RUBY Worker Lifecycle Dashboard'
);
const RubyRLHFQualityDashboard = safeLazyLoad(
  () => import('./components/ruby/RubyRLHFQualityDashboard').then(m => ({ default: m.RubyRLHFQualityDashboard })),
  'RUBY RLHF Quality Dashboard'
);
const RubyDomainExpertiseDashboard = safeLazyLoad(
  () => import('./components/ruby/RubyDomainExpertiseDashboard').then(m => ({ default: m.RubyDomainExpertiseDashboard })),
  'RUBY Domain Expertise Dashboard'
);
const RubyTrainingEffectivenessDashboard = safeLazyLoad(
  () => import('./components/ruby/RubyTrainingEffectivenessDashboard').then(m => ({ default: m.RubyTrainingEffectivenessDashboard })),
  'RUBY Training Effectiveness Dashboard'
);
const AnnotatorWorkflowDashboard = safeLazyLoad(
  () => import('./components/vqi/AnnotatorWorkflowDashboard'),
  'Annotator Workflow Dashboard'
);
const LiveOperations = safeLazyLoad(
  () => import('./components/quality/LiveOperations').then(m => ({ default: m.LiveOperations })),
  'Live Operations'
);
const WorkflowLiveOperations = safeLazyLoad(
  () => import('./components/quality/WorkflowLiveOperations').then(m => ({ default: m.WorkflowLiveOperations })),
  'Workflow Live Operations'
);
const DataDrivenCommandCenter = safeLazyLoad(
  () => import('./components/quality/DataDrivenCommandCenter').then(m => ({ default: m.DataDrivenCommandCenter })),
  'Data Driven Command Center'
);
const EnhancedQualityTimelineStudio = safeLazyLoad(
  () => import('./components/quality/EnhancedQualityTimelineStudio').then(m => ({ default: m.EnhancedQualityTimelineStudio })),
  'Enhanced Quality Timeline Studio'
);
const QualitySystemBuilder = safeLazyLoad(
  () => import('./components/quality/QualitySystemBuilder').then(m => ({ default: m.QualitySystemBuilder })),
  'Quality System Builder'
);

// NEW ADVANCED DASHBOARDS
const QualityProcessOptimizationDashboard = safeLazyLoad(
  () => import('./components/quality/QualityProcessOptimizationDashboard').then(m => ({ default: m.QualityProcessOptimizationDashboard })),
  'Quality Process Optimization Dashboard'
);
const QualityRiskManagementDashboard = safeLazyLoad(
  () => import('./components/quality/QualityRiskManagementDashboard').then(m => ({ default: m.QualityRiskManagementDashboard })),
  'Quality Risk Management Dashboard'
);
const VideoProcessingIntelligenceCenter = safeLazyLoad(
  () => import('./components/video/VideoProcessingIntelligenceCenter').then(m => ({ default: m.VideoProcessingIntelligenceCenter })),
  'Video Processing Intelligence Center'
);
const MultiLanguageQualityIntelligenceDashboard = safeLazyLoad(
  () => import('./components/language/MultiLanguageQualityIntelligenceDashboard').then(m => ({ default: m.MultiLanguageQualityIntelligenceDashboard })),
  'Multi-Language Quality Intelligence Dashboard'
);
const MangoTeAVideoAnnotationDashboard = safeLazyLoad(
  () => import('./components/projects/MangoTeAVideoAnnotationDashboard'),
  'MangoTeA Video Annotation Dashboard'
);
const AmazonQMeetingSummarizationDashboard = safeLazyLoad(
  () => import('./components/projects/AmazonQMeetingSummarizationDashboard').then(m => ({ default: m.AmazonQMeetingSummarizationDashboard })),
  'Amazon Q Meeting Summarization Dashboard'
);
const EscalationIssuesDashboard = safeLazyLoad(
  () => import('./components/quality/EscalationIssuesDashboard').then(m => ({ default: m.EscalationIssuesDashboard })),
  'Escalation Issues Dashboard'
);
const ErrorCategoriesQualityWorkflowsDashboard = safeLazyLoad(
  () => import('./components/quality/ErrorCategoriesQualityWorkflowsDashboard'),
  'Error Categories & Quality Workflows Dashboard'
);
const BotanixAudioVideoTranscriptionDashboard = safeLazyLoad(
  () => import('./components/projects/BotanixAudioVideoTranscriptionDashboard').then(m => ({ default: m.BotanixAudioVideoTranscriptionDashboard })),
  'Botanix Audio Video Transcription Dashboard'
);
const MiltonSFTPilotQualityDashboard = safeLazyLoad(
  () => import('./components/projects/MiltonSFTPilotQualityDashboard').then(m => ({ default: m.MiltonSFTPilotQualityDashboard })),
  'Milton SFT Pilot Quality Dashboard'
);
const Crystal2DataPipelineDashboard = safeLazyLoad(
  () => import('./components/projects/Crystal2DataPipelineDashboard').then(m => ({ default: m.Crystal2DataPipelineDashboard })),
  'Crystal 2.0 Data Pipeline Dashboard'
);
const BedrockSyntheticPIIDashboard = safeLazyLoad(
  () => import('./components/projects/BedrockSyntheticPIIDashboard').then(m => ({ default: m.BedrockSyntheticPIIDashboard })),
  'Bedrock Synthetic PII Dashboard'
);
const UnifiedClientPortal = safeLazyLoad(
  () => import('./components/quality/UnifiedClientPortal'),
  'Unified Client Portal'
);
const AIAgentsDashboard = safeLazyLoad(
  () => import('./components/agents/AIAgentsDashboard').then(m => ({ default: m.AIAgentsDashboard })),
  'AI Agents Dashboard'
);
const AIAgentsDisplayEnhanced = safeLazyLoad(
  () => import('./components/pipeline-showcase/displays/AIAgentsDisplayEnhanced'),
  'AI Agents Display Enhanced'
);
const WorkflowShowcase = safeLazyLoad(
  () => import('./components/workflow/WorkflowShowcase').then(m => ({ default: m.WorkflowShowcase })),
  'Workflow Showcase'
);
const EnhancedConsolidatedPipelineShowcase = safeLazyLoad(
  () => import('./components/pipeline-showcase/EnhancedConsolidatedPipelineShowcase'),
  'Enhanced Consolidated Pipeline Showcase'
);
const SmartProgressiveInterface = safeLazyLoad(
  () => import('./components/pipeline-showcase/ConsolidatedGuidelineIntelligenceCenter'),
  'Smart Progressive Interface'
);
const StakeholderReviewInterface = safeLazyLoad(
  () => import('./components/pipeline-showcase/StakeholderReviewInterface'),
  'Stakeholder Review Interface'
);
const PriorProjectsSimple = safeLazyLoad(
  () => import('./components/projects/PriorProjectsSimple'),
  'Prior Projects Simple'
);
const WorkflowCanvas = safeLazyLoad(
  () => import('./components/workflow-builder/WorkflowCanvas').then(m => ({ default: m.WorkflowCanvas })),
  'Workflow Canvas'
);
const ButtonTest = safeLazyLoad(
  () => import('./components/ui/buttons/ButtonTest'),
  'Button Test'
);
const DataProviderTest = safeLazyLoad(
  () => import('./src/components/test/DataProviderTest').then(m => ({ default: m.DataProviderTest })),
  'Data Provider Test'
);
const ComponentShowcase = safeLazyLoad(
  () => import('./src/components/test/ComponentShowcase').then(m => ({ default: m.ComponentShowcase })),
  'Component Showcase'
);

// Intelligence Systems Showcase
const IntelligenceSystemsShowcase = safeLazyLoad(
  () => import('./src/components/whowhathow/IntelligenceSystemsTest').then(m => ({ default: m.IntelligenceSystemsShowcase })),
  'Intelligence Systems Showcase'
);
// AgentQuality System Showcase
const AgentQualitySystemShowcase = safeLazyLoad(
  () => import('./components/pipeline-showcase/displays/AgentQualitySystemShowcase').then(m => ({ default: m.AgentQualitySystemShowcase })),
  'AgentQuality System Showcase'
);

// Video Annotation Quality Use Case
const VideoAnnotationQualityUseCase = safeLazyLoad(
  () => import('./components/use-case-showcase/VideoAnnotationQualityUseCase'),
  'Video Annotation Quality Use Case'
);
// ProjectIntelligence Showcase
const ProjectIntelligenceShowcase = safeLazyLoad(
  () => import('./src/components/projectintelligence/ProjectIntelligenceShowcase').then(m => ({ default: m.ProjectIntelligenceShowcase })),
  'ProjectIntelligence Showcase'
);

// ProjectIntelligence Stage Interface
const ProjectIntelligenceStageInterface = safeLazyLoad(
  () => import('./src/components/projectintelligence/ProjectIntelligenceStageInterface'),
  'ProjectIntelligence Stage Interface'
);

// ProjectIntelligence Pipeline Interface
const ProjectIntelligencePipelineInterface = safeLazyLoad(
  () => import('./src/components/projectintelligence/ProjectIntelligencePipelineInterface'),
  'ProjectIntelligence Pipeline Interface'
);

// Operational Intelligence Showcase
const OperationalIntelligenceShowcase = safeLazyLoad(
  () => import('./src/components/operationalintelligence/OperationalIntelligenceShowcase').then(m => ({ default: m.OperationalIntelligenceShowcase })),
  'Operational Intelligence Showcase'
);

// Clean Pipeline Interface
const CleanPipelineInterface = safeLazyLoad(
  () => import('./src/components/projectintelligence/CleanPipelineInterface'),
  'Clean Pipeline Interface'
);

// Video Annotation Components
const LiveVideoProcessing = safeLazyLoad(
  () => import('./components/video/LiveVideoProcessing'),
  'Live Video Processing'
);
const VideoQualityAgents = safeLazyLoad(
  () => import('./components/video/VideoQualityAgentsNew'),
  'Video Quality Agents'
);
const ExpertAgentTeams = safeLazyLoad(
  () => import('./components/video/ExpertAgentTeams'),
  'Expert Agent Teams'
);
const VideoProjectStatus = safeLazyLoad(
  () => import('./components/video/VideoProjectStatus'),
  'Video Project Status'
);

// Healthcare Annotation Quality Center
const HealthcareAnnotationQualityCenter = safeLazyLoad(
  () => import('./components/healthcare/HealthcareAnnotationQualityCenter'),
  'Healthcare Annotation Quality Center'
);

// Quality Rubrics Dashboard
const QualityRubricsDashboard = safeLazyLoad(
  () => import('./components/quality/QualityRubricsDashboard'),
  'Quality Rubrics Dashboard'
);
const QualityRubricsNew = safeLazyLoad(
  () => import('./components/quality/QualityRubricsNew'),
  'Quality Rubrics Enhanced'
);
const AmazonQConnectorsQuality = safeLazyLoad(
  () => import('./components/quality/AmazonQConnectorsQuality'),
  'Amazon Q Connectors Quality'
);
const ErrorPatternIntelligenceCenter = safeLazyLoad(
  () => import('./components/quality/ErrorPatternIntelligenceCenter'),
  'Error Pattern Intelligence Center'
);

// CONSOLIDATED Priority Dashboards
const ConsolidatedQualityIntelligenceCenter = safeLazyLoad(
  () => import('./components/consolidated/ConsolidatedQualityIntelligenceCenter'),
  'Quality Intelligence Center - CONSOLIDATED'
);
const ConsolidatedErrorPatternIntelligenceCenter = safeLazyLoad(
  () => import('./components/consolidated/ConsolidatedErrorPatternIntelligenceCenter'),
  'Error Pattern Intelligence Center - CONSOLIDATED'
);
const ConsolidatedQualitySystemBuilder = safeLazyLoad(
  () => import('./components/consolidated/ConsolidatedQualitySystemBuilder'),
  'Quality System Builder - CONSOLIDATED'
);
const ConsolidatedAIQualityAgentsHub = safeLazyLoad(
  () => import('./components/consolidated/ConsolidatedAIQualityAgentsHub'),
  'AI Quality Agents Hub - CONSOLIDATED'
);
const ConsolidatedAdvancedQualityRubrics = safeLazyLoad(
  () => import('./components/consolidated/ConsolidatedAdvancedQualityRubrics'),
  'Advanced Quality Rubrics - CONSOLIDATED'
);
const ConsolidatedQualityControlCenter = safeLazyLoad(
  () => import('./components/consolidated/ConsolidatedQualityControlCenter'),
  'Quality Control Center - CONSOLIDATED'
);
const ConsolidatedComplianceMonitoringHub = safeLazyLoad(
  () => import('./components/consolidated/ConsolidatedComplianceMonitoringHub'),
  'Compliance Monitoring Hub - CONSOLIDATED'
);
const ConsolidatedPerformanceAnalyticsExplorer = safeLazyLoad(
  () => import('./components/consolidated/ConsolidatedPerformanceAnalyticsExplorer'),
  'Performance Analytics Explorer - CONSOLIDATED'
);
const ConsolidatedProjectWorkflowDashboard = safeLazyLoad(
  () => import('./components/consolidated/ConsolidatedProjectWorkflowDashboard'),
  'Project Workflow Dashboard - CONSOLIDATED'
);

// Remove Advanced Guideline Intelligence - consolidating into single view

// Context Providers
import { ClientDataProvider } from './contexts/ClientDataContext';
import { DataProviderContextProvider } from './src/providers/DataProviderContext';
import { LanguageProvider } from './src/contexts/LanguageContext';

// Error Boundary
import { ErrorBoundary } from './src/components/ErrorBoundary';

// Language Components
import { LanguageToggle } from './src/components/ui/language/LanguageToggle';

// Performance and Accessibility Hooks
import { useWebVitals, useMemoryMonitor } from './src/hooks/usePerformance';
import { useScreenReader, useSkipLinks } from './src/hooks/useAccessibility';

// Lightweight Demo System
import { LightweightDemoWrapper } from './src/components/demo';

// Mock workspace context for demo
interface Workspace {
  id: string;
  name: string;
}

interface Project {
  id: string;
  name: string;
  status: 'active' | 'completed' | 'planning';
}

interface Agent {
  id: string;
  name: string;
  type: string;
  status: 'active' | 'idle' | 'training';
}

type View =
  | 'live-operations'
  | 'data-driven-command'
  | 'enhanced-quality-timeline-studio'
  | 'quality-system-builder'
  | 'quality-automation-agents'
  | 'agent-library'
  | 'guideline-intelligence-center'
  | 'workflow-architecture'
  | 'client-portal'
  | 'workflow-builder'
  | 'prior-projects'
  | string;

function App() {
  const [currentView, setCurrentView] = useState<View>('comprehensive-dashboard');
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

  // Performance and Accessibility Hooks
  const webVitals = useWebVitals();
  const memoryInfo = useMemoryMonitor();
  const { announce, AriaLiveRegion } = useScreenReader();
  const { SkipLinks } = useSkipLinks();

  // Log performance metrics in development
  React.useEffect(() => {
    if (process.env.NODE_ENV === 'development' && webVitals.LCP) {
      console.log('📊 Web Vitals:', webVitals);
    }
  }, [webVitals]);

  // Announce view changes for screen readers
  React.useEffect(() => {
    const viewNames: Record<string, string> = {
      'live-operations': 'Live Operations Dashboard',
      'data-driven-command': 'Data Driven Command Center',
      'enhanced-quality-timeline-studio': 'Enhanced Quality Timeline Studio',
      'quality-system-builder': 'Quality System Builder',
      'client-portal': 'Client Portal',
      'quality-automation-agents': 'Quality Automation Agents',
      'agent-library': 'Agent Library',
      'guideline-intelligence-center': 'Guideline Intelligence Center',
      'workflow-architecture': 'Workflow Architecture',
      'workflow-builder': 'Workflow Builder',
      'prior-projects': 'Prior Projects',
      'error-pattern-intelligence-center': 'Error Pattern Intelligence Center'
    };

    const viewName = viewNames[currentView] || currentView;
    announce(`Navigated to ${viewName}`);
  }, [currentView, announce]);

  // Mock data
  const currentWorkspace: Workspace = { id: '1', name: 'Quality Intelligence Hub' };
  const currentProject: Project = { id: '1', name: 'Frontend Optimization', status: 'active' };
  const agents: Agent[] = [
    { id: '1', name: 'Quality Analyzer', type: 'QA', status: 'active' },
    { id: '2', name: 'Code Reviewer', type: 'Review', status: 'active' },
    { id: '3', name: 'Performance Monitor', type: 'Performance', status: 'idle' }
  ];

  const renderMainContent = () => {
    switch (currentView) {
      case 'unified-quality-intelligence-center':
        return <UnifiedQualityIntelligenceCenter />;
      case 'comprehensive-dashboard':
        return <ComprehensiveDashboard />;
      case 'video-query-intelligence':
        return <VideoQueryIntelligenceDashboard />;
      case 'improved-vqi-dashboard':
        return <ImprovedVQIDashboard />;
      case 'quality-agents-dashboard':
        return <QualityAgentsDashboard />;
      case 'aquamarine-workflow-dashboard':
        return <AquamarineWorkflowDashboard />;
      case 'emerald-tool-use-workflow-dashboard':
        return <EmeraldToolUseWorkflowDashboard />;
      case 'emerald-temporal-analytics-dashboard':
        return <EmeraldTemporalAnalyticsDashboard />;
      case 'emerald-annotator-certification-dashboard':
        return <EmeraldAnnotatorCertificationDashboard />;
      case 'emerald-quality-control-dashboard':
        return <EmeraldQualityControlDashboard />;
      case 'emerald-cross-domain-performance-dashboard':
        return <EmeraldCrossDomainPerformanceDashboard />;
      case 'emerald-deliverables-tracking-dashboard':
        return <EmeraldDeliverablesTrackingDashboard />;
      case 'ruby-worker-lifecycle-dashboard':
        return <RubyWorkerLifecycleDashboard />;
      case 'ruby-rlhf-quality-dashboard':
        return <RubyRLHFQualityDashboard />;
      case 'ruby-domain-expertise-dashboard':
        return <RubyDomainExpertiseDashboard />;
      case 'ruby-training-effectiveness-dashboard':
        return <RubyTrainingEffectivenessDashboard />;
      case 'annotator-workflow-dashboard':
        return <AnnotatorWorkflowDashboard />;
      case 'live-operations':
        return <LiveOperations />;
      case 'workflow-live-operations':
        return <WorkflowLiveOperations />;
      case 'data-driven-command':
        return <DataDrivenCommandCenter />;
      case 'enhanced-quality-timeline-studio':
        return <EnhancedQualityTimelineStudio />;
      case 'quality-system-builder':
        return <QualitySystemBuilder />;
      // NEW ADVANCED DASHBOARDS
      case 'quality-process-optimization-dashboard':
        return <QualityProcessOptimizationDashboard />;
      case 'quality-risk-management-dashboard':
        return <QualityRiskManagementDashboard />;
      case 'video-processing-intelligence-center':
        return <VideoProcessingIntelligenceCenter />;
      case 'multi-language-quality-intelligence-dashboard':
        return <MultiLanguageQualityIntelligenceDashboard />;
      case 'mangotea-video-annotation-dashboard':
        return <MangoTeAVideoAnnotationDashboard />;
      case 'amazon-q-meeting-summarization-dashboard':
        return <AmazonQMeetingSummarizationDashboard />;
      case 'escalation-issues-dashboard':
        return <EscalationIssuesDashboard />;
      case 'error-categories-quality-workflows-dashboard':
        return <ErrorCategoriesQualityWorkflowsDashboard />;
      case 'botanix-audio-video-transcription-dashboard':
        return <BotanixAudioVideoTranscriptionDashboard />;
      case 'milton-sft-pilot-quality-dashboard':
        return <MiltonSFTPilotQualityDashboard />;
      case 'crystal-2-data-pipeline-dashboard':
        return <Crystal2DataPipelineDashboard />;
      case 'bedrock-synthetic-pii-dashboard':
        return <BedrockSyntheticPIIDashboard />;
      case 'client-portal':
        return <UnifiedClientPortal />;
      case 'quality-automation-agents':
        return <AIAgentsDashboard />;
      case 'agent-library':
        return <AIAgentsDisplayEnhanced />;
      case 'intelligence-systems-showcase':
        return <IntelligenceSystemsShowcase />;
      case 'agentquality-system-showcase':
        return <AgentQualitySystemShowcase />;
      case 'projectintelligence-showcase':
        return <ProjectIntelligenceShowcase />;
      case 'projectintelligence-stages':
        return <ProjectIntelligenceStageInterface />;
      case 'projectintelligence-pipeline':
        return <ProjectIntelligencePipelineInterface />;
      case 'clean-pipeline':
        return <CleanPipelineInterface />;
      case 'operational-intelligence-showcase':
        return <OperationalIntelligenceShowcase />;
      case 'guideline-intelligence-center':
        return <EnhancedConsolidatedPipelineShowcase />;
      case 'smart-progressive-interface':
        return <SmartProgressiveInterface />;
      case 'stakeholder-review-interface':
        return <StakeholderReviewInterface />;
      case 'workflow-architecture':
        return <WorkflowShowcase />;
      case 'workflow-builder':
        return <WorkflowCanvas />;
      case 'prior-projects':
        return <PriorProjectsSimple onNavigateToComponent={(componentId: string) => setCurrentView(componentId)} />;

      // Video Quality Processing Components
      case 'video-quality-processing':
        return <LiveVideoProcessing />;
      case 'video-quality-agents':
        return <VideoQualityAgents />;
      case 'video-expert-collaboration':
        return <ExpertAgentTeams />;
      case 'video-project-status':
        return <VideoProjectStatus />;
      case 'healthcare-annotation-quality':
        return <HealthcareAnnotationQualityCenter />;
      case 'quality-rubrics-dashboard':
        return <QualityRubricsDashboard />;

      case 'quality-rubrics-new':
        return <QualityRubricsNew />;

      case 'amazon-q-connectors-quality':
        return <AmazonQConnectorsQuality />;

      case 'error-pattern-intelligence-center':
        return <ErrorPatternIntelligenceCenter />;

      // CONSOLIDATED Priority Dashboard Routes
      case 'consolidated-quality-intelligence-center':
        return <ConsolidatedQualityIntelligenceCenter />;
      case 'consolidated-error-pattern-intelligence-center':
        return <ConsolidatedErrorPatternIntelligenceCenter />;
      case 'consolidated-quality-system-builder':
        return <ConsolidatedQualitySystemBuilder />;
      case 'consolidated-ai-quality-agents-hub':
        return <ConsolidatedAIQualityAgentsHub />;
      case 'consolidated-advanced-quality-rubrics':
        return <ConsolidatedAdvancedQualityRubrics />;
      case 'consolidated-quality-control-center':
        return <ConsolidatedQualityControlCenter />;
      case 'consolidated-compliance-monitoring-hub':
        return <ConsolidatedComplianceMonitoringHub />;
      case 'consolidated-performance-analytics-explorer':
        return <ConsolidatedPerformanceAnalyticsExplorer />;
      case 'consolidated-project-workflow-dashboard':
        return <ConsolidatedProjectWorkflowDashboard />;

      case 'button-test':
        return <ButtonTest />;
      case 'data-provider-test':
        return <DataProviderTest />;
      case 'component-showcase':
        return <ComponentShowcase />;
      case 'theatrical-demo':
        return (
          <div className="p-8 space-y-8">
            <div className="text-center">
              <h1 className="text-3xl font-bold text-gray-900 mb-4">🎭 Theatrical Demo System</h1>
              <p className="text-lg text-gray-600 mb-8">
                Welcome to the Director's Console! This page demonstrates the theatrical feature toggle system.
              </p>

              <div className="bg-gradient-to-r from-purple-100 to-blue-100 rounded-xl p-6 mb-8">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">🎮 Gaming Console Controls</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-left">
                  <div>
                    <h3 className="font-medium text-gray-700 mb-2">🎨 Paint Palette Features:</h3>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Live Metrics Canvas (Real-time data)</li>
                      <li>• System Pulse (Health monitoring)</li>
                      <li>• Flow Diagram (Workflow visualization)</li>
                      <li>• Alert Beacon (Notifications)</li>
                      <li>• Visual Spectrum (Data visualization)</li>
                      <li>• Interactive Paint (UI components)</li>
                    </ul>
                  </div>
                  <div>
                    <h3 className="font-medium text-gray-700 mb-2">🎬 Scene Presets:</h3>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• Executive Spotlight (C-Suite demos)</li>
                      <li>• Technical Theater (Full feature showcase)</li>
                      <li>• Sales Spectacle (Deal-closing demos)</li>
                      <li>• Operations Command (Operational focus)</li>
                      <li>• UX Showcase (User experience)</li>
                      <li>• Zen Mode (Minimalist view)</li>
                    </ul>
                  </div>
                </div>
              </div>

              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
                <h3 className="font-medium text-yellow-800 mb-2">⌨️ Keyboard Shortcuts</h3>
                <div className="text-sm text-yellow-700 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <strong>Navigation:</strong>
                    <br />Ctrl+Shift+D - Toggle Console
                    <br />Shift+? - Help
                  </div>
                  <div>
                    <strong>Features:</strong>
                    <br />Ctrl+Shift+1-6 - Toggle features
                    <br />Ctrl+Shift+A - Enable all
                  </div>
                  <div>
                    <strong>Presets:</strong>
                    <br />Ctrl+Shift+E - Executive
                    <br />Ctrl+Shift+T - Technical
                  </div>
                </div>
              </div>

              <div className="text-center">
                <p className="text-gray-600 mb-4">
                  Look for the floating 🎮 gamepad button in the bottom-right corner!
                </p>
                <p className="text-sm text-gray-500">
                  Click it or press <kbd className="px-2 py-1 bg-gray-200 rounded text-xs">Ctrl+Shift+D</kbd> to open the Director's Console
                </p>
              </div>
            </div>
          </div>
        );
      default:
        return (
          <div className="flex items-center justify-center h-full">
            <div className="text-center">
              <Sparkles className="w-16 h-16 mx-auto text-purple-600 mb-4" />
              <h2 className="text-2xl font-bold text-gray-800 mb-2">
                Lumina Quality Intelligence
              </h2>
              <p className="text-gray-600">
                Navigate using the sidebar to explore quality management tools
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <ErrorBoundary>
      <LanguageProvider defaultMode="simple" defaultUserType="executive">
        <DataProviderContextProvider initialMode="demo">
          <ClientDataProvider>
            <LightweightDemoWrapper>
              <SkipLinks />
              <AriaLiveRegion />
              <div className="flex h-screen bg-gray-50">
          <ErrorBoundary fallback={
            <div className="w-64 bg-white border-r border-gray-200 p-4">
              <div className="text-center text-gray-500 text-sm">Navigation temporarily unavailable</div>
            </div>
          }>
            <nav role="navigation" aria-label="Main navigation">
              <SidebarNavigation
                currentView={currentView}
                onNavigate={setCurrentView}
              />
            </nav>
          </ErrorBoundary>

          <div className="flex-1 flex flex-col">
            {/* Header */}
            <ErrorBoundary fallback={
              <div className="bg-red-50 border-b border-red-200 px-6 py-4">
                <div className="text-red-600 text-sm">Header temporarily unavailable</div>
              </div>
            }>
              <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4" role="banner">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <Button
                      onClick={() => setSidebarExpanded(!sidebarExpanded)}
                      variant="ghost"
                      size="icon"
                      className="h-10 w-10 hover:bg-gray-100"
                      aria-label={sidebarExpanded ? "Collapse sidebar" : "Expand sidebar"}
                      aria-expanded={sidebarExpanded}
                    >
                      <Menu className="w-5 h-5" />
                    </Button>
                    <div className="flex items-center space-x-2">
                      <Sparkles className="w-6 h-6 text-purple-600" aria-hidden="true" />
                      <h1 className="text-xl font-semibold text-gray-900">
                        Lumina Intelligence Platform
                      </h1>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4" role="status" aria-label="Current workspace and project status">
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Building2 className="w-4 h-4" aria-hidden="true" />
                      <span>{currentWorkspace.name}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Briefcase className="w-4 h-4" aria-hidden="true" />
                      <span>{currentProject.name}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-sm text-gray-600">
                      <Activity className="w-4 h-4" aria-hidden="true" />
                      <span>{agents.filter(a => a.status === 'active').length} Active Agents</span>
                    </div>

                    {/* Language Toggle */}
                    <LanguageToggle />
                  </div>
                </div>
              </header>
            </ErrorBoundary>

            {/* Main Content */}
            <main className="flex-1 overflow-auto" role="main" aria-label="Main content">
              <ErrorBoundary fallback={
                <div className="flex items-center justify-center h-full">
                  <div className="text-center">
                    <div className="text-red-600 mb-4">Component failed to load</div>
                    <button
                      onClick={() => window.location.reload()}
                      className="px-4 py-2 bg-purple-600 text-white rounded hover:bg-purple-700"
                    >
                      Refresh Page
                    </button>
                  </div>
                </div>
              }>
                <Suspense fallback={
                  <div className="flex items-center justify-center h-full">
                    <div className="text-center">
                      <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto mb-4"></div>
                      <p className="text-gray-600">Loading component...</p>
                    </div>
                  </div>
                }>
                  {renderMainContent()}
                </Suspense>
              </ErrorBoundary>
            </main>

            {/* Footer */}
            <ErrorBoundary fallback={
              <div className="bg-gray-100 border-t border-gray-200 px-6 py-3">
                <div className="text-gray-500 text-sm">Footer temporarily unavailable</div>
              </div>
            }>
              <footer className="bg-white border-t border-gray-200 px-6 py-3">
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <div className="flex items-center space-x-4">
                    <span>Status: Connected</span>
                    <span>•</span>
                    <span>Version 2.1.0</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Lightbulb className="w-4 h-4" />
                    <span>Quality Intelligence Active</span>
                  </div>
                </div>
              </footer>
            </ErrorBoundary>
          </div>
              </div>
            </LightweightDemoWrapper>
          </ClientDataProvider>
        </DataProviderContextProvider>
      </LanguageProvider>
    </ErrorBoundary>
  );
}

export default App;
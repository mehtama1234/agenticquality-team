import React, { useState } from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import Dashboard from './pages/Dashboard';
import ShowcasePage from './pages/ShowcasePage';
import QualityAnalysisPage from './pages/QualityAnalysisPage';
import RiskCompliancePage from './pages/RiskCompliancePage';
import HumanAgentsAnalytics from './pages/HumanAgentsAnalytics';
import QualityAgentsPage from './pages/QualityAgentsPage';
import SurgicalQualityAnalyticsPage from './pages/SurgicalQualityAnalyticsPage';
import SurgicalQualityBuilderPage from './pages/SurgicalQualityBuilderPage';
import QualityHubPage from './pages/QualityHubPage';
import AgentCommandCenterPage from './pages/AgentCommandCenterPage';
import ThreatDetectionPage from './pages/ThreatDetectionPage';
import LiveMonitoringPage from './pages/LiveMonitoringPage';
import AlertResponsePage from './pages/AlertResponsePage';
import { UniversalSidebarNavigation } from './components/navigation/UniversalSidebarNavigation';
import { UniversalMenuControls } from './components/ui/UniversalMenuControls';
import SurgicalProcedureQualityAgents from './components/surgical-quality-copy/video-agents/SurgicalProcedureQualityAgents';
import { SurgicalWorkflowLiveOperations } from './components/surgical-operations/SurgicalWorkflowLiveOperations';
import SurgicalQualityTimelineStudio from './components/surgical-timeline/SurgicalQualityTimelineStudio';
import SurgicalStakeholderReviewInterface from './components/surgical-stakeholder/SurgicalStakeholderReviewInterface';
import SurgicalWorkflowBuilder from './components/surgical-workflow-builder/SurgicalWorkflowBuilder';
import SurgicalSmartProgressiveInterface from './components/surgical-progressive/SurgicalSmartProgressiveInterface';
import { DemoDataProvider } from './components/demo/DemoDataProvider';
import { DemoIndicator } from './components/demo/DemoIndicator';
import { Shield, Eye } from 'lucide-react';
import surgicalConfig from './config/surgical-config.json';
import './index.css';

// Create a client following standardization framework
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 3,
      retryDelay: attemptIndex => Math.min(1000 * 2 ** attemptIndex, 30000),
      staleTime: 30000,
    },
  },
});

function App() {
  const [currentView, setCurrentView] = useState<'showcase' | 'dashboard' | 'quality' | 'risk' | 'human-agents' | 'quality-agents' | 'quality-analytics' | 'quality-builder' | 'quality-hub' | 'agent-command-center' | 'threat-detection' | 'live-monitoring' | 'alert-management' | 'alert-response' | 'incident-response' | 'compliance-tracking' | 'video-processing' | 'security-analytics' | 'system-health' | 'security-video-quality-agents' | 'security-workflow-operations' | 'security-timeline-studio' | 'security-stakeholder-review' | 'security-workflow-builder' | 'security-progressive-interface'>('showcase');

  return (
    <QueryClientProvider client={queryClient}>
      <DemoDataProvider
        apiKeys={{
          anthropicApiKey: import.meta.env.VITE_ANTHROPIC_API_KEY,
          openaiApiKey: import.meta.env.VITE_OPENAI_API_KEY
        }}
      >
        <div className="App flex h-screen bg-gray-50">
        {/* Sidebar Navigation */}
        <UniversalSidebarNavigation
          config={surgicalConfig}
          currentView={currentView}
          onNavigate={(viewId) => setCurrentView(viewId as any)}
        />

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col overflow-hidden">
          {/* Top Status Bar */}
          <div className="bg-white border-b border-gray-200 px-6 py-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-purple-600" />
                <div>
                  <h1 className="text-lg font-semibold text-gray-900">Surgical Robotics AI Platform</h1>
                  <p className="text-xs text-gray-500">Precision healthcare with intelligent surgical assistance</p>
                </div>
              </div>

              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2 text-sm text-gray-500">
                  <Eye className="w-4 h-4" />
                  <span>Real-time monitoring active</span>
                </div>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-xs text-gray-600">System Operational</span>
                </div>
              </div>
            </div>
          </div>

          {/* Content Area */}
          <div className="flex-1 overflow-auto">
            {currentView === 'showcase' && <ShowcasePage />}
            {currentView === 'dashboard' && <Dashboard />}
            {currentView === 'quality' && <QualityAnalysisPage />}
            {currentView === 'risk' && <RiskCompliancePage />}
            {currentView === 'human-agents' && <HumanAgentsAnalytics />}
            {currentView === 'quality-agents' && <QualityAgentsPage />}
            {currentView === 'quality-analytics' && <SurgicalQualityAnalyticsPage />}
            {currentView === 'quality-builder' && <SurgicalQualityBuilderPage />}

            {/* New Consolidated Pages */}
            {currentView === 'quality-hub' && <QualityHubPage />}
            {currentView === 'agent-command-center' && <AgentCommandCenterPage />}
            {currentView === 'threat-detection' && <ThreatDetectionPage />}
            {currentView === 'live-monitoring' && <LiveMonitoringPage />}
            {currentView === 'alert-response' && <AlertResponsePage />}

            {/* Remaining placeholder pages */}
            {currentView === 'alert-management' && <AlertResponsePage />}
            {currentView === 'incident-response' && <AlertResponsePage />}
            {currentView === 'compliance-tracking' && (
              <div className="p-8">
                <div className="max-w-4xl mx-auto">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Compliance Tracking</h2>
                  <p className="text-gray-600">Medical regulatory compliance monitoring, audit trails, and policy enforcement.</p>
                </div>
              </div>
            )}
            {currentView === 'video-processing' && (
              <div className="p-8">
                <div className="max-w-4xl mx-auto">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Surgical Video Processing</h2>
                  <p className="text-gray-600">Advanced surgical video analytics, computer vision processing, and procedure documentation.</p>
                </div>
              </div>
            )}
            {currentView === 'security-analytics' && (
              <div className="p-8">
                <div className="max-w-4xl mx-auto">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">Surgical Analytics</h2>
                  <p className="text-gray-600">Deep surgical insights, outcome analytics, and predictive surgical modeling.</p>
                </div>
              </div>
            )}
            {currentView === 'system-health' && (
              <div className="p-8">
                <div className="max-w-4xl mx-auto">
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">System Health</h2>
                  <p className="text-gray-600">Robotic system monitoring, performance metrics, and surgical equipment diagnostics.</p>
                </div>
              </div>
            )}

            {/* Specialized Surgical Components */}
            {currentView === 'security-video-quality-agents' && <SurgicalProcedureQualityAgents />}
            {currentView === 'security-workflow-operations' && <SurgicalWorkflowLiveOperations />}
            {currentView === 'security-timeline-studio' && <SurgicalQualityTimelineStudio />}
            {currentView === 'security-stakeholder-review' && <SurgicalStakeholderReviewInterface />}
            {currentView === 'security-workflow-builder' && <SurgicalWorkflowBuilder />}
            {currentView === 'security-progressive-interface' && <SurgicalSmartProgressiveInterface />}
          </div>
        </div>

        {/* Universal Menu Controls */}
        <UniversalMenuControls />

        {/* Demo Indicator - Floating controls */}
        <DemoIndicator position="bottom-right" />
        </div>
      </DemoDataProvider>
    </QueryClientProvider>
  );
}

export default App;
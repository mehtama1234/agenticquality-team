import React, { useState } from 'react';
import {
  Sparkles,
  Menu,
  Building2,
  Users,
  Briefcase,
  Activity,
  Lightbulb
} from 'lucide-react';

// Navigation Component
import { SidebarNavigation } from './components/navigation/SidebarNavigation';

// Quality Components (synced from frontend-moe)
import { LiveOperations } from './components/quality/LiveOperations';
import { DataDrivenCommandCenter } from './components/quality/DataDrivenCommandCenter';
import { QualitySystemBuilder } from './components/quality/QualitySystemBuilder';
import UnifiedClientPortal from './components/quality/UnifiedClientPortal';

// Existing Components (verified to exist)
import { AIAgentsDashboard } from './components/agents/AIAgentsDashboard';
import AIAgentsDisplayEnhanced from './components/pipeline-showcase/displays/AIAgentsDisplayEnhanced';
import { WorkflowShowcase } from './components/workflow/WorkflowShowcase';
import EnhancedConsolidatedPipelineShowcase from './components/pipeline-showcase/EnhancedConsolidatedPipelineShowcase';
import PriorProjectsSimple from './components/projects/PriorProjectsSimple';
import { WorkflowCanvas } from './components/workflow-builder/WorkflowCanvas';
import ButtonTest from './components/ui/buttons/ButtonTest';
import { Button } from './components/ui/buttons/Button';

// Context Provider
import { ClientDataProvider } from './contexts/ClientDataContext';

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
  const [currentView, setCurrentView] = useState<View>('live-operations');
  const [sidebarExpanded, setSidebarExpanded] = useState(true);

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
      case 'live-operations':
        return <LiveOperations />;
      case 'data-driven-command':
        return <DataDrivenCommandCenter />;
      case 'quality-system-builder':
        return <QualitySystemBuilder />;
      case 'client-portal':
        return <UnifiedClientPortal />;
      case 'quality-automation-agents':
        return <AIAgentsDashboard />;
      case 'agent-library':
        return <AIAgentsDisplayEnhanced />;
      case 'guideline-intelligence-center':
        return <EnhancedConsolidatedPipelineShowcase />;
      case 'workflow-architecture':
        return <WorkflowShowcase />;
      case 'workflow-builder':
        return <WorkflowCanvas />;
      case 'prior-projects':
        return <PriorProjectsSimple onNavigateToComponent={(componentId) => setCurrentView(componentId)} />;
      case 'button-test':
        return <ButtonTest />;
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
    <ClientDataProvider>
      <div className="flex h-screen bg-gray-50">
        <SidebarNavigation
          currentView={currentView}
          onNavigate={setCurrentView}
        />

        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <Button
                  onClick={() => setSidebarExpanded(!sidebarExpanded)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10 hover:bg-gray-100"
                >
                  <Menu className="w-5 h-5" />
                </Button>
                <div className="flex items-center space-x-2">
                  <Sparkles className="w-6 h-6 text-purple-600" />
                  <h1 className="text-xl font-semibold text-gray-900">
                    Lumina Intelligence Platform
                  </h1>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Building2 className="w-4 h-4" />
                  <span>{currentWorkspace.name}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Briefcase className="w-4 h-4" />
                  <span>{currentProject.name}</span>
                </div>
                <div className="flex items-center space-x-2 text-sm text-gray-600">
                  <Activity className="w-4 h-4" />
                  <span>{agents.filter(a => a.status === 'active').length} Active Agents</span>
                </div>
              </div>
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 overflow-auto">
            {renderMainContent()}
          </main>

          {/* Footer */}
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
        </div>
      </div>
    </ClientDataProvider>
  );
}

export default App;
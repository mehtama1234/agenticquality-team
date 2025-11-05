import React, { useState } from 'react';

import {
  ArrowRight,
  Brain,
  Calendar,
  CheckCircle,
  Clock,
  Cpu,
  Database,
  Edit,
  Eye,
  Factory,
  FolderOpen,
  Radar,
  Settings,
  Star,
  Target,
  TrendingUp,
  Users,
  Workflow,
} from 'lucide-react';

import { Button } from '../ui/buttons/Button';

interface PriorProject {
  id: string;
  name: string;
  industry: string;
  description: string;
  status: 'completed' | 'active' | 'archived';
  lastAccessed: string;
  availableComponents: string[];
  metrics: {
    costSavings: string;
    timeReduction: string;
    accuracy: string;
  };
  complexity: 'Simple' | 'Medium' | 'Complex';
  isRealProject: boolean;
}

// Real project data based on Amazon guideline analysis findings
const priorProjects: PriorProject[] = [
  {
    id: 'marketplace-product-categorization',
    name: 'Marketplace Product Categorization',
    industry: 'E-commerce',
    description:
      'AI-driven product categorization system achieving 96.8% accuracy across 12,000+ categories',
    status: 'active',
    lastAccessed: '2024-09-30',
    availableComponents: [
      'live-operations',
      'data-driven-command',
      'enhanced-qm-intuitive',
      'quality-automation-agents',
      'client-portal',
    ],
    metrics: {
      costSavings: '$45M',
      timeReduction: '78%',
      accuracy: '96.8%',
    },
    complexity: 'Complex',
    isRealProject: true,
  },
  {
    id: 'ecommerce-seller-onboarding',
    name: 'Seller Listing Compliance Automation',
    industry: 'E-commerce',
    description:
      'Automated compliance checking for 2.3M+ seller listings with quality assurance workflows',
    status: 'completed',
    lastAccessed: '2024-09-28',
    availableComponents: [
      'live-operations',
      'enhanced-qm',
      'enhanced-qm-editor',
      'quality-automation-agents',
    ],
    metrics: {
      costSavings: '$23M',
      timeReduction: '85%',
      accuracy: '94.2%',
    },
    complexity: 'Complex',
    isRealProject: true,
  },
  {
    id: 'content-moderation-pipeline',
    name: 'Content Moderation Pipeline',
    industry: 'E-commerce',
    description:
      'Multi-stage content review system processing 1.8M items daily with human-AI collaboration',
    status: 'completed',
    lastAccessed: '2024-09-29',
    availableComponents: [
      'live-operations',
      'enhanced-qm-workflow-aware',
      'agent-library',
      'guideline-intelligence-center',
    ],
    metrics: {
      costSavings: '$67M',
      timeReduction: '92%',
      accuracy: '98.1%',
    },
    complexity: 'Complex',
    isRealProject: true,
  },
  {
    id: 'ecommerce-product-reviews',
    name: 'Customer Review Quality Analysis',
    industry: 'E-commerce',
    description:
      'Authenticity detection and quality scoring for customer reviews using NLP and behavioral analysis',
    status: 'completed',
    lastAccessed: '2024-09-27',
    availableComponents: ['data-driven-command', 'quality-automation-agents', 'agent-library'],
    metrics: {
      costSavings: '$12M',
      timeReduction: '89%',
      accuracy: '97.3%',
    },
    complexity: 'Medium',
    isRealProject: true,
  },
  {
    id: 'search-relevance-optimization',
    name: 'Search Relevance Optimization',
    industry: 'E-commerce',
    description: 'ML-powered search result ranking optimization with quality feedback loops',
    status: 'active',
    lastAccessed: '2024-09-25',
    availableComponents: [
      'live-operations',
      'enhanced-qm-intuitive',
      'team-briefing',
      'workflow-builder',
    ],
    metrics: {
      costSavings: '$89M',
      timeReduction: '76%',
      accuracy: '95.7%',
    },
    complexity: 'Complex',
    isRealProject: true,
  },
];

// Professional component mapping with line icons
const componentInfo: Record<string, { label: string; icon: React.ReactNode; description: string }> =
  {
    'live-operations': {
      label: 'Quality Command Center',
      icon: <Radar className="w-4 h-4 stroke-1" />,
      description: 'Real-time quality monitoring',
    },
    'data-driven-command': {
      label: 'Performance Analytics',
      icon: <TrendingUp className="w-4 h-4 stroke-1" />,
      description: 'Quality trend analysis',
    },
    'enhanced-qm': {
      label: 'Rule Configuration',
      icon: <Target className="w-4 h-4 stroke-1" />,
      description: 'Quality rule management',
    },
    'quality-automation-agents': {
      label: 'Automation Oversight',
      icon: <Cpu className="w-4 h-4 stroke-1" />,
      description: 'AI agent monitoring',
    },
    'agent-library': {
      label: 'Agent Directory',
      icon: <Database className="w-4 h-4 stroke-1" />,
      description: 'Available AI agents',
    },
    'guideline-intelligence-center': {
      label: 'Guideline Processing',
      icon: <Brain className="w-4 h-4 stroke-1" />,
      description: 'Document transformation',
    },
    'enhanced-qm-intuitive': {
      label: 'Quality Rule Designer',
      icon: <Target className="w-4 h-4 stroke-1" />,
      description: 'Guided quality rule creation',
    },
    'enhanced-qm-editor': {
      label: 'Quality Rule Editor',
      icon: <Edit className="w-4 h-4 stroke-1" />,
      description: 'Professional rule editor',
    },
    'enhanced-qm-workflow-aware': {
      label: 'Workflow-Aware Quality Rules',
      icon: <Workflow className="w-4 h-4 stroke-1" />,
      description: 'Workflow stage connections',
    },
    'workflow-architecture': {
      label: 'Process Architecture',
      icon: <Factory className="w-4 h-4 stroke-1" />,
      description: 'Workflow design',
    },
    'quality-fix-center': {
      label: 'Issue Resolution',
      icon: <Settings className="w-4 h-4 stroke-1" />,
      description: 'Problem management',
    },
    'client-portal': {
      label: 'Stakeholder Reports',
      icon: <Eye className="w-4 h-4 stroke-1" />,
      description: 'Executive dashboards',
    },
    'team-briefing': {
      label: 'Team Communications',
      icon: <Users className="w-4 h-4 stroke-1" />,
      description: 'Status updates',
    },
    'workflow-builder': {
      label: 'Process Designer',
      icon: <Workflow className="w-4 h-4 stroke-1" />,
      description: 'Visual workflow creation',
    },
  };

interface PriorProjectsSimpleProps {
  onNavigateToComponent?: (componentId: string) => void;
}

const PriorProjectsSimple: React.FC<PriorProjectsSimpleProps> = ({ onNavigateToComponent }) => {
  const [statusFilter, setStatusFilter] = useState<'all' | 'active' | 'completed' | 'archived'>(
    'all'
  );

  const filteredProjects = priorProjects.filter(
    (project) => statusFilter === 'all' || project.status === statusFilter
  );

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'completed':
        return 'bg-purple-100 text-purple-700 border-purple-200';
      case 'archived':
        return 'bg-gray-100 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'Simple':
        return 'bg-purple-100 text-purple-700';
      case 'Medium':
        return 'bg-purple-100 text-purple-400';
      case 'Complex':
        return 'bg-purple-100 text-purple-700';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const handleComponentClick = (componentId: string, projectId: string) => {
    // Debug: Log what project we're switching to
    console.log('🚀 DEBUG: Clicking component button:', { componentId, projectId });

    // Store the project context in localStorage for the component to use
    localStorage.setItem('activeProjectId', projectId);
    console.log('💾 DEBUG: Stored in localStorage:', localStorage.getItem('activeProjectId'));

    // Navigate to the component
    if (onNavigateToComponent) {
      onNavigateToComponent(componentId);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-black flex items-center gap-2">
            <FolderOpen className="w-7 h-7 text-purple-700 stroke-1" />
            Prior Projects
          </h1>
          <p className="text-gray-500 mt-1">
            Browse and test different client projects with existing sidebar components
          </p>
        </div>

        {/* Status Filter */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-500">Filter:</span>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm bg-white"
          >
            <option value="all">All Projects</option>
            <option value="active">Active</option>
            <option value="completed">Completed</option>
            <option value="archived">Archived</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Database className="w-5 h-5 text-purple-600 stroke-2" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{priorProjects.length}</div>
              <div className="text-sm text-gray-600">Total Projects</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <CheckCircle className="w-5 h-5 text-purple-600 stroke-2" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {priorProjects.filter((p) => p.status === 'completed').length}
              </div>
              <div className="text-sm text-gray-600">Completed</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Star className="w-5 h-5 text-purple-400 stroke-2" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {priorProjects.filter((p) => p.isRealProject).length}
              </div>
              <div className="text-sm text-gray-600">Real Projects</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg p-6 border border-gray-200">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <TrendingUp className="w-5 h-5 text-purple-600 stroke-2" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">
                {priorProjects.filter((p) => p.status === 'active').length}
              </div>
              <div className="text-sm text-gray-600">Active</div>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredProjects.map((project) => (
          <div
            key={project.id}
            className="bg-white rounded-lg border border-gray-200 hover:border-purple-300 transition-all duration-200 hover:shadow-md"
          >
            <div className="p-6">
              {/* Project Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                    {project.isRealProject && <Star className="w-4 h-4 text-purple-400 stroke-2" />}
                    {project.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-1">{project.description}</p>
                </div>
              </div>

              {/* Status and Complexity */}
              <div className="flex items-center gap-2 mb-4">
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full border ${getStatusColor(project.status)}`}
                >
                  {project.status}
                </span>
                <span
                  className={`px-2 py-1 text-xs font-medium rounded-full ${getComplexityColor(project.complexity)}`}
                >
                  {project.complexity}
                </span>
                <span className="px-2 py-1 text-xs font-medium rounded-full bg-gray-100 text-gray-700">
                  {project.industry}
                </span>
              </div>

              {/* Metrics */}
              <div className="grid grid-cols-3 gap-3 mb-4">
                <div className="text-center">
                  <div className="text-lg font-bold text-purple-600">
                    {project.metrics.costSavings}
                  </div>
                  <div className="text-xs text-gray-600">Savings</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-purple-600">
                    {project.metrics.timeReduction}
                  </div>
                  <div className="text-xs text-gray-600">Time Reduction</div>
                </div>
                <div className="text-center">
                  <div className="text-lg font-bold text-purple-600">
                    {project.metrics.accuracy}
                  </div>
                  <div className="text-xs text-gray-600">Accuracy</div>
                </div>
              </div>

              {/* Last Accessed */}
              <div className="flex items-center gap-2 text-xs text-gray-500 mb-4">
                <Calendar className="w-3 h-3 stroke-2" />
                Last accessed: {project.lastAccessed}
              </div>

              {/* Available Components */}
              <div className="mb-4">
                <div className="text-xs text-gray-600 mb-2">
                  Available Components ({project.availableComponents.length}):
                </div>
                <div className="grid grid-cols-2 gap-1">
                  {project.availableComponents.slice(0, 4).map((componentId) => {
                    const component = componentInfo[componentId];
                    return (
                      <Button
                        key={componentId}
                        onClick={() => handleComponentClick(componentId, project.id)}
                        variant="ghost"
                        size="sm"
                        className="h-6 gap-1 px-2 text-xs text-purple-700 hover:bg-purple-100"
                        title={component?.description}
                      >
                        {component?.icon}
                        <span className="truncate">{component?.label}</span>
                      </Button>
                    );
                  })}
                  {project.availableComponents.length > 4 && (
                    <div className="flex items-center justify-center px-2 py-1 text-xs bg-gray-50 text-gray-500 rounded">
                      +{project.availableComponents.length - 4} more
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Instructions */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <div className="p-1 bg-purple-100 rounded">
            <Eye className="w-4 h-4 text-purple-600 stroke-2" />
          </div>
          <div>
            <h3 className="text-sm font-medium text-purple-900 mb-1">
              How to Test Client Data Integration
            </h3>
            <p className="text-sm text-purple-700">
              Click any component button above to navigate to that sidebar component with the
              project's data context. The component will automatically load with the selected
              project's data for testing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PriorProjectsSimple;

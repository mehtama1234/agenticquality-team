import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BarChart2,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Code,
  Copy,
  Download,
  Edit2,
  Eye,
  EyeOff,
  Grid,
  HelpCircle,
  Info,
  Layout,
  Lightbulb,
  MessageSquare,
  Monitor,
  Palette,
  Play,
  Plus,
  RotateCcw,
  Settings,
  Smartphone,
  Star,
  Tablet,
  Target,
  Trash2,
  Type,
  Users,
  Zap,
} from 'lucide-react';

interface UIComponent {
  id: string;
  name: string;
  description: string;
  type: 'form' | 'checklist' | 'dashboard' | 'workflow' | 'report';
  purpose: string;
  whoUses: string;
  complexity: 'simple' | 'medium' | 'complex';
  confidence: 'very_sure' | 'pretty_sure' | 'please_check';
  mockupUrl?: string;
  features: string[];
  source: string;
}

interface DesignSystem {
  colors: {
    primary: string;
    secondary: string;
    success: string;
    warning: string;
    error: string;
  };
  typography: {
    heading: string;
    body: string;
    caption: string;
  };
  spacing: string;
  borderRadius: string;
}

const UIGenerationShowcaseNew: React.FC = () => {
  const [selectedComponent, setSelectedComponent] = useState<string | null>('ui1');
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showCode, setShowCode] = useState(false);
  const [showGuidance, setShowGuidance] = useState(true);
  const [activeTab, setActiveTab] = useState<'components' | 'system' | 'export'>('components');

  const [components, setComponents] = useState<UIComponent[]>([
    {
      id: 'ui1',
      name: 'Quality Check Form',
      description: 'Simple form to check if work meets standards',
      type: 'form',
      purpose: 'Help reviewers check work consistently',
      whoUses: 'Quality reviewers, Team leads',
      complexity: 'simple',
      confidence: 'very_sure',
      features: [
        'Yes/No questions for each requirement',
        'Comments box for notes',
        'Overall pass/fail decision',
        'Submit button with confirmation',
      ],
      source: 'Page 12, Quality Checklist section',
    },
    {
      id: 'ui2',
      name: 'Work Progress Dashboard',
      description: "Shows how much work is done and what's left",
      type: 'dashboard',
      purpose: 'Keep everyone updated on project status',
      whoUses: 'Project managers, Team members',
      complexity: 'medium',
      confidence: 'pretty_sure',
      features: [
        'Progress bars for each stage',
        'Team member workload view',
        'Upcoming deadlines list',
        'Issue alerts section',
      ],
      source: 'Inferred from workflow requirements',
    },
    {
      id: 'ui3',
      name: 'Training Checklist',
      description: 'Step-by-step guide for new team members',
      type: 'checklist',
      purpose: 'Get new people up to speed quickly',
      whoUses: 'New team members, Trainers',
      complexity: 'simple',
      confidence: 'very_sure',
      features: [
        'Checkboxes for each training step',
        'Links to helpful resources',
        'Progress tracking',
        'Completion certificate',
      ],
      source: 'Page 23, Onboarding requirements',
    },
    {
      id: 'ui4',
      name: 'Weekly Report Generator',
      description: 'Automatically creates summary reports',
      type: 'report',
      purpose: 'Save time on status reporting',
      whoUses: 'Managers, Stakeholders',
      complexity: 'complex',
      confidence: 'please_check',
      features: [
        'Auto-generated charts and graphs',
        'Key metrics summary',
        'Issue highlights',
        'Export to PDF/Email',
      ],
      source: 'Pattern analysis from reporting needs',
    },
  ]);

  const [designSystem] = useState<DesignSystem>({
    colors: {
      primary: '#7c3aed', // Purple
      secondary: '#6B7280', // Gray
      success: '#9333ea', // Purple variant
      warning: '#a855f7', // Light purple
      error: '#6b7280', // Dark gray
    },
    typography: {
      heading: 'Inter, system-ui, sans-serif',
      body: 'Inter, system-ui, sans-serif',
      caption: 'Inter, system-ui, sans-serif',
    },
    spacing: '8px base unit',
    borderRadius: '8px standard',
  });

  const getComplexityIcon = (complexity: 'simple' | 'medium' | 'complex') => {
    switch (complexity) {
      case 'simple':
        return <Zap className="h-4 w-4 text-purple-500" />;
      case 'medium':
        return <Target className="h-4 w-4 text-purple-500" />;
      case 'complex':
        return <Settings className="h-4 w-4 text-purple-500" />;
    }
  };

  const getComplexityLabel = (complexity: 'simple' | 'medium' | 'complex') => {
    switch (complexity) {
      case 'simple':
        return 'Quick to build';
      case 'medium':
        return 'Medium effort';
      case 'complex':
        return 'Takes more time';
    }
  };

  const getComplexityColor = (complexity: 'simple' | 'medium' | 'complex') => {
    switch (complexity) {
      case 'simple':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'medium':
        return 'text-purple-600 bg-purple-50 border-purple-200';
      case 'complex':
        return 'text-purple-600 bg-purple-50 border-purple-200';
    }
  };

  const getTypeIcon = (type: string) => {
    const icons = {
      form: <Layout className="h-4 w-4" />,
      checklist: <CheckCircle className="h-4 w-4" />,
      dashboard: <Grid className="h-4 w-4" />,
      workflow: <Target className="h-4 w-4" />,
      report: <BarChart2 className="h-4 w-4" />,
    };
    return icons[type] || <Layout className="h-4 w-4" />;
  };

  const getTypeLabel = (type: string) => {
    const labels = {
      form: 'Interactive Form',
      checklist: 'Step Checklist',
      dashboard: 'Live Dashboard',
      workflow: 'Process Guide',
      report: 'Auto Report',
    };
    return labels[type] || type;
  };

  const getConfidenceIcon = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
    switch (confidence) {
      case 'very_sure':
        return <CheckCircle className="h-3 w-3 text-purple-500" />;
      case 'pretty_sure':
        return <AlertCircle className="h-3 w-3 text-purple-500" />;
      case 'please_check':
        return <AlertCircle className="h-3 w-3 text-purple-500" />;
    }
  };

  const getConfidenceLabel = (confidence: 'very_sure' | 'pretty_sure' | 'please_check') => {
    switch (confidence) {
      case 'very_sure':
        return 'Very confident';
      case 'pretty_sure':
        return 'Pretty confident';
      case 'please_check':
        return 'Please verify';
    }
  };

  const generateMockup = (component: UIComponent) => {
    // This would be replaced with actual UI generation
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6 min-h-64">
        <div className="text-center text-gray-400 flex flex-col items-center justify-center h-full">
          {getTypeIcon(component.type)}
          <h4 className="font-medium text-gray-600 mt-2">{component.name}</h4>
          <p className="text-sm text-gray-500 mt-1">Interactive mockup would appear here</p>
          <div className="mt-4 space-y-2 w-full max-w-xs">
            {component.features.slice(0, 3).map((feature, idx) => (
              <div key={idx} className="bg-gray-100 h-6 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-6"
    >
      {/* Header */}
      <div className="bg-white rounded-2xl shadow-sm p-8 border border-gray-100">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="bg-purple-100 p-3 rounded-full">
              <Layout className="h-8 w-8 text-purple-600" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-gray-900">We Designed Your Interfaces</h2>
              <p className="text-gray-600 mt-1">
                Ready-to-use screens and forms based on your needs
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <Download className="h-4 w-4" />
              Export All
            </button>
            <button className="text-sm text-gray-500 hover:text-gray-700 flex items-center gap-1">
              <RotateCcw className="h-4 w-4" />
              Regenerate
            </button>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">UI Components</p>
                <p className="text-2xl font-bold text-purple-700">{components.length}</p>
              </div>
              <Layout className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Quick Builds</p>
                <p className="text-2xl font-bold text-purple-700">
                  {components.filter((c) => c.complexity === 'simple').length}
                </p>
              </div>
              <Zap className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Ready to Use</p>
                <p className="text-2xl font-bold text-purple-700">
                  {components.filter((c) => c.confidence === 'very_sure').length}
                </p>
              </div>
              <CheckCircle className="h-8 w-8 text-purple-200" />
            </div>
          </div>
          <div className="bg-purple-50 rounded-xl p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-purple-600 font-medium">Users Covered</p>
                <p className="text-2xl font-bold text-purple-700">5+</p>
              </div>
              <Users className="h-8 w-8 text-purple-200" />
            </div>
          </div>
        </div>
      </div>

      {/* Guidance */}
      <AnimatePresence>
        {showGuidance && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="bg-purple-50 rounded-xl p-6 border border-purple-200"
          >
            <div className="flex items-start justify-between">
              <div className="flex items-start gap-3">
                <Lightbulb className="h-5 w-5 text-purple-600 mt-0.5 flex-shrink-0" />
                <div>
                  <h3 className="font-semibold text-purple-900 mb-1">What You're Looking At</h3>
                  <p className="text-sm text-purple-700">
                    We've created actual interface designs based on your requirements. These aren't
                    just ideas - they're ready-to-build screens and forms that your team can start
                    using. Each one is designed for real people doing real work.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowGuidance(false)}
                className="text-purple-600 hover:text-purple-700"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Tabs */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-100">
        <div className="flex border-b border-gray-200">
          {[
            { id: 'components', label: 'UI Components', icon: Layout },
            { id: 'system', label: 'Design System', icon: Palette },
            { id: 'export', label: 'Export Options', icon: Download },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 px-6 py-4 text-sm font-medium flex items-center justify-center gap-2 ${
                activeTab === tab.id
                  ? 'text-purple-600 border-b-2 border-purple-600 bg-purple-50'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              <tab.icon className="h-4 w-4" />
              {tab.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="p-6">
          {activeTab === 'components' && (
            <div className="space-y-6">
              {/* Component List */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-1 space-y-4">
                  <h3 className="font-semibold text-gray-900">Available Components</h3>
                  {components.map((component) => (
                    <div
                      key={component.id}
                      onClick={() => setSelectedComponent(component.id)}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedComponent === component.id
                          ? 'border-purple-200 bg-purple-50'
                          : 'border-gray-200 hover:bg-gray-50'
                      }`}
                    >
                      <div className="flex items-start gap-3">
                        <div className="bg-white p-2 rounded-lg shadow-sm">
                          {getTypeIcon(component.type)}
                        </div>
                        <div className="flex-1">
                          <h4 className="font-medium text-gray-900 mb-1">{component.name}</h4>
                          <p className="text-sm text-gray-600 mb-2">{component.description}</p>
                          <div className="flex items-center gap-2">
                            <span
                              className={`text-xs px-2 py-1 rounded border ${getComplexityColor(component.complexity)}`}
                            >
                              {getComplexityLabel(component.complexity)}
                            </span>
                            <span className="text-xs text-gray-500 flex items-center gap-1">
                              {getConfidenceIcon(component.confidence)}
                              {getConfidenceLabel(component.confidence)}
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Component Preview */}
                <div className="lg:col-span-2">
                  {selectedComponent && (
                    <div className="space-y-4">
                      {(() => {
                        const component = components.find((c) => c.id === selectedComponent);
                        return component ? (
                          <>
                            {/* Preview Header */}
                            <div className="flex items-center justify-between">
                              <div>
                                <h3 className="font-semibold text-gray-900 flex items-center gap-2">
                                  {getTypeIcon(component.type)}
                                  {component.name}
                                </h3>
                                <p className="text-sm text-gray-600 mt-1">{component.purpose}</p>
                              </div>
                              <div className="flex items-center gap-2">
                                {/* Device Toggle */}
                                <div className="flex bg-gray-100 rounded-lg p-1">
                                  {[
                                    { id: 'desktop', icon: Monitor },
                                    { id: 'tablet', icon: Tablet },
                                    { id: 'mobile', icon: Smartphone },
                                  ].map((device) => (
                                    <button
                                      key={device.id}
                                      onClick={() => setViewMode(device.id as any)}
                                      className={`p-2 rounded ${
                                        viewMode === device.id
                                          ? 'bg-white shadow-sm text-gray-900'
                                          : 'text-gray-500 hover:text-gray-700'
                                      }`}
                                    >
                                      <device.icon className="h-4 w-4" />
                                    </button>
                                  ))}
                                </div>
                                <button
                                  onClick={() => setShowCode(!showCode)}
                                  className="btn-ghost text-sm flex items-center gap-1"
                                >
                                  <Code className="h-4 w-4" />
                                  {showCode ? 'Hide Code' : 'Show Code'}
                                </button>
                              </div>
                            </div>

                            {/* Preview Content */}
                            <div
                              className={`border border-gray-200 rounded-lg overflow-hidden ${
                                viewMode === 'mobile'
                                  ? 'max-w-sm mx-auto'
                                  : viewMode === 'tablet'
                                    ? 'max-w-2xl mx-auto'
                                    : 'w-full'
                              }`}
                            >
                              {showCode ? (
                                <div className="bg-gray-900 text-gray-100 p-4 font-mono text-sm">
                                  <div className="text-purple-400">
                                    // {component.name} Component
                                  </div>
                                  <div className="text-purple-400">
                                    function {component.name.replace(/\s+/g, '')}() {`{`}
                                  </div>
                                  <div className="pl-4 text-gray-300">
                                    {component.features.map((feature, idx) => (
                                      <div key={idx}>// {feature}</div>
                                    ))}
                                  </div>
                                  <div className="text-purple-400">{`}`}</div>
                                </div>
                              ) : (
                                generateMockup(component)
                              )}
                            </div>

                            {/* Component Details */}
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              <div className="bg-gray-50 rounded-lg p-4">
                                <h5 className="text-sm font-medium text-gray-700 mb-2">
                                  Who Uses This:
                                </h5>
                                <p className="text-sm text-gray-600">{component.whoUses}</p>
                              </div>
                              <div className="bg-gray-50 rounded-lg p-4">
                                <h5 className="text-sm font-medium text-gray-700 mb-2">
                                  Based On:
                                </h5>
                                <p className="text-sm text-gray-600">{component.source}</p>
                              </div>
                            </div>

                            {/* Features List */}
                            <div className="bg-purple-50 rounded-lg p-4">
                              <h5 className="text-sm font-medium text-purple-700 mb-2">
                                Key Features:
                              </h5>
                              <ul className="space-y-1">
                                {component.features.map((feature, idx) => (
                                  <li
                                    key={idx}
                                    className="text-sm text-purple-600 flex items-start gap-2"
                                  >
                                    <CheckCircle className="h-3 w-3 text-purple-500 mt-0.5 flex-shrink-0" />
                                    {feature}
                                  </li>
                                ))}
                              </ul>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                              <div className="flex items-center gap-2">
                                <button className="btn-primary text-sm flex items-center gap-1">
                                  <Download className="h-4 w-4" />
                                  Export Component
                                </button>
                                <button className="btn-ghost text-sm flex items-center gap-1">
                                  <Copy className="h-4 w-4" />
                                  Copy Code
                                </button>
                              </div>
                              <div className="flex items-center gap-2">
                                <button className="btn-ghost text-sm flex items-center gap-1">
                                  <Edit2 className="h-4 w-4" />
                                  Customize
                                </button>
                                <button className="btn-ghost text-sm flex items-center gap-1">
                                  <Eye className="h-4 w-4" />
                                  Preview Live
                                </button>
                              </div>
                            </div>
                          </>
                        ) : null;
                      })()}
                    </div>
                  )}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'system' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Design System Guidelines</h3>
                <p className="text-sm text-gray-600 mb-6">
                  Consistent colors, fonts, and spacing for all your interfaces
                </p>
              </div>

              {/* Colors */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-medium text-gray-900 mb-4">Color Palette</h4>
                <div className="grid grid-cols-5 gap-4">
                  {Object.entries(designSystem.colors).map(([name, color]) => (
                    <div key={name} className="text-center">
                      <div
                        className="w-16 h-16 rounded-lg mx-auto mb-2 border border-gray-200"
                        style={{ backgroundColor: color }}
                      />
                      <div className="text-sm font-medium text-gray-700 capitalize">{name}</div>
                      <div className="text-xs text-gray-500">{color}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Typography */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-medium text-gray-900 mb-4">Typography</h4>
                <div className="space-y-4">
                  <div>
                    <div className="text-2xl font-bold text-gray-900 mb-1">Heading Text</div>
                    <div className="text-sm text-gray-500">
                      {designSystem.typography.heading} • Bold • 24px
                    </div>
                  </div>
                  <div>
                    <div className="text-base text-gray-700 mb-1">
                      Body text for readable content
                    </div>
                    <div className="text-sm text-gray-500">
                      {designSystem.typography.body} • Regular • 16px
                    </div>
                  </div>
                  <div>
                    <div className="text-sm text-gray-600 mb-1">Caption text for small details</div>
                    <div className="text-sm text-gray-500">
                      {designSystem.typography.caption} • Regular • 14px
                    </div>
                  </div>
                </div>
              </div>

              {/* Spacing & Layout */}
              <div className="bg-gray-50 rounded-lg p-6">
                <h4 className="font-medium text-gray-900 mb-4">Spacing & Layout</h4>
                <div className="grid grid-cols-2 gap-6">
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Spacing Scale</h5>
                    <div className="text-sm text-gray-600">{designSystem.spacing}</div>
                  </div>
                  <div>
                    <h5 className="text-sm font-medium text-gray-700 mb-2">Border Radius</h5>
                    <div className="text-sm text-gray-600">{designSystem.borderRadius}</div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'export' && (
            <div className="space-y-6">
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Export Your Designs</h3>
                <p className="text-sm text-gray-600 mb-6">
                  Get your UI components in the format you need for development
                </p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {[
                  {
                    title: 'React Components',
                    description: 'Ready-to-use React code with TypeScript',
                    icon: Code,
                    format: '.tsx files',
                  },
                  {
                    title: 'Design Files',
                    description: 'Figma or Sketch files for designers',
                    icon: Palette,
                    format: '.fig/.sketch files',
                  },
                  {
                    title: 'Style Guide',
                    description: 'Complete design system documentation',
                    icon: Type,
                    format: 'PDF/HTML guide',
                  },
                  {
                    title: 'Interactive Prototypes',
                    description: 'Clickable demos for testing',
                    icon: Play,
                    format: 'Web prototypes',
                  },
                ].map((option, idx) => (
                  <div key={idx} className="border border-gray-200 rounded-lg p-6 hover:bg-gray-50">
                    <div className="flex items-start gap-4">
                      <div className="bg-purple-100 p-3 rounded-lg">
                        <option.icon className="h-6 w-6 text-purple-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 mb-1">{option.title}</h4>
                        <p className="text-sm text-gray-600 mb-3">{option.description}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">{option.format}</span>
                          <button className="btn-primary text-sm flex items-center gap-1">
                            <Download className="h-4 w-4" />
                            Export
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Next Steps */}
      <div className="bg-gradient-to-br from-purple-50 to-purple-50 rounded-2xl p-8 border border-purple-100">
        <div className="flex items-start gap-4">
          <div className="bg-white p-3 rounded-full shadow-sm">
            <Layout className="h-6 w-6 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="font-semibold text-gray-900 mb-2">Ready to Build?</h3>
            <p className="text-sm text-gray-600 mb-4">
              Your UI components are designed and ready for development. Export the code, share with
              your development team, or start building right away. Everything follows your brand and
              usability standards.
            </p>
            <div className="flex items-center gap-3">
              <button className="btn-primary flex items-center gap-2">
                <Download className="h-4 w-4" />
                Export All Components
              </button>
              <button className="btn-secondary flex items-center gap-2">
                <MessageSquare className="h-4 w-4" />
                Share with Developers
              </button>
              <button className="btn-ghost flex items-center gap-2">
                <Play className="h-4 w-4" />
                Test Prototypes
              </button>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default UIGenerationShowcaseNew;

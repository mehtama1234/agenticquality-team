// @ts-nocheck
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

// Import clarity components
import {
  ClarityAccordion,
  ClarityAlert,
  ClarityBadge,
  ClarityButton,
  ClarityCard,
  ClarityLoadingState,
  ClarityMetric,
  ClarityProgress,
  ClarityProgressiveDisclosure,
  ClaritySection,
  ClarityTooltip,
} from '../../ui/clarity';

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

const getComplexityVariant = (
  complexity: 'simple' | 'medium' | 'complex'
): 'success' | 'warning' | 'error' => {
  switch (complexity) {
    case 'simple':
      return 'success';
    case 'medium':
      return 'warning';
    case 'complex':
      return 'error';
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

const getConfidenceVariant = (
  confidence: 'very_sure' | 'pretty_sure' | 'please_check'
): 'success' | 'warning' | 'error' => {
  switch (confidence) {
    case 'very_sure':
      return 'success';
    case 'pretty_sure':
      return 'warning';
    case 'please_check':
      return 'error';
  }
};

const UIGenerationShowcaseCLARITY: React.FC = () => {
  const [selectedComponent, setSelectedComponent] = useState<string | null>('ui1');
  const [viewMode, setViewMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [showCode, setShowCode] = useState(false);
  const [activeTab, setActiveTab] = useState<'components' | 'system' | 'export'>('components');

  const [components] = useState<UIComponent[]>([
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

  // Convert components to cards for selection
  const componentCards = components.map((component) => (
    <ClarityCard
      key={component.id}
      title={component.name}
      description={component.description}
      icon={getTypeIcon(component.type)}
      status={selectedComponent === component.id ? 'current' : 'pending'}
      badge={
        <div className="flex gap-2">
          <span
            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
              component.complexity === 'simple'
                ? 'bg-purple-100 text-purple-700'
                : component.complexity === 'medium'
                  ? 'bg-gray-100 text-gray-700'
                  : 'bg-gray-200 text-gray-800'
            }`}
          >
            {getComplexityLabel(component.complexity)}
          </span>
          <span
            className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
              component.confidence === 'very_sure'
                ? 'bg-purple-100 text-purple-700'
                : component.confidence === 'pretty_sure'
                  ? 'bg-gray-100 text-gray-700'
                  : 'bg-gray-200 text-gray-800'
            }`}
          >
            {getConfidenceLabel(component.confidence)}
          </span>
        </div>
      }
      onClick={() => setSelectedComponent(component.id)}
      className="cursor-pointer"
    />
  ));

  return (
    <div className="space-y-6">
      {/* Hero Section with ClarityCard */}
      <ClarityCard
        title="We Designed Your Interfaces"
        description="Ready-to-use screens and forms based on your needs"
        icon={<Layout className="w-6 h-6 text-purple-600" />}
        status="complete"
        badge={`${components.length} Components`}
        helpText="We've created actual interface designs based on your requirements. These aren't just ideas - they're ready-to-build screens and forms that your team can start using."
      >
        <div className="space-y-4">
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <CheckCircle className="w-4 h-4 text-purple-600" />
            <span>UI components generated from requirements</span>
          </div>

          {/* Progressive Disclosure for Understanding */}
          <ClarityProgressiveDisclosure
            title="Understanding Your UI Components"
            description="Learn about the generated interfaces"
            levels={[
              {
                id: 'basic',
                label: 'Simple Explanation',
                icon: <Info className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>We created screens and forms that your team can actually use.</p>
                    <p>Each one is designed for specific tasks from your requirements.</p>
                    <p>They're ready to build - just export and give to developers.</p>
                  </div>
                ),
              },
              {
                id: 'detailed',
                label: 'Component Types',
                icon: <Layout className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>Component types we created:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>
                        <strong>Forms:</strong> For data entry and validation
                      </li>
                      <li>
                        <strong>Checklists:</strong> For step-by-step processes
                      </li>
                      <li>
                        <strong>Dashboards:</strong> For monitoring and overview
                      </li>
                      <li>
                        <strong>Workflows:</strong> For guiding complex tasks
                      </li>
                      <li>
                        <strong>Reports:</strong> For automated summaries
                      </li>
                    </ul>
                    <p className="mt-3">Each component includes:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Responsive design (works on all devices)</li>
                      <li>Accessibility features</li>
                      <li>Your brand colors and style</li>
                      <li>Export-ready code</li>
                    </ul>
                  </div>
                ),
                requiredLevel: 'intermediate',
              },
            ]}
            defaultLevel={0}
            showLevelIndicator
            compact
          />
        </div>
      </ClarityCard>

      {/* Quick Stats with ClarityMetrics */}
      <div className="grid grid-cols-4 gap-4">
        <ClarityMetric
          label="UI Components"
          value={components.length}
          icon={<Layout className="w-5 h-5 text-purple-600" />}
          helpText="Total interfaces designed"
          emphasis
        />
        <ClarityMetric
          label="Quick Builds"
          value={components.filter((c) => c.complexity === 'simple').length}
          icon={<Zap className="w-5 h-5 text-purple-600" />}
          helpText="Easy to implement"
        />
        <ClarityMetric
          label="Ready to Use"
          value={components.filter((c) => c.confidence === 'very_sure').length}
          icon={<CheckCircle className="w-5 h-5 text-purple-600" />}
          helpText="High confidence designs"
        />
        <ClarityMetric
          label="Users Covered"
          value="5+"
          icon={<Users className="w-5 h-5 text-purple-600" />}
          helpText="Different user roles"
        />
      </div>

      {/* Tabs Section */}
      <ClaritySection title="" description="">
        {/* Tab Navigation */}
        <div className="flex border-b border-gray-200 -mx-6 px-6 -mt-6 mb-6">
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
        {activeTab === 'components' && (
          <div className="space-y-6">
            <ClarityAlert
              type="info"
              title="Component Library"
              message="Click any component to see its details and preview. Green badges are quick to build, yellow need more effort."
              showIcon
            />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Component List */}
              <div className="lg:col-span-1 space-y-4">
                <h3 className="font-semibold text-gray-900">Available Components</h3>
                <div className="space-y-3">{componentCards}</div>
              </div>

              {/* Component Preview */}
              <div className="lg:col-span-2">
                {selectedComponent && (
                  <ClaritySection title="" description="">
                    {(() => {
                      const component = components.find((c) => c.id === selectedComponent);
                      return component ? (
                        <>
                          {/* Preview Header */}
                          <div className="flex items-center justify-between mb-4">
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
                              <ClarityButton
                                variant="secondary"
                                size="sm"
                                icon={<Code className="h-4 w-4" />}
                                onClick={() => setShowCode(!showCode)}
                              >
                                {showCode ? 'Hide Code' : 'Show Code'}
                              </ClarityButton>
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
                                <div className="text-purple-400">// {component.name} Component</div>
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
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                            <ClarityAlert
                              type="info"
                              title="Who Uses This"
                              message={component.whoUses}
                              showIcon={false}
                            />
                            <ClarityAlert
                              type="info"
                              title="Based On"
                              message={component.source}
                              showIcon={false}
                            />
                          </div>

                          {/* Features List */}
                          <div className="mt-4">
                            <h5 className="text-sm font-medium text-gray-700 mb-2">
                              Key Features:
                            </h5>
                            <div className="space-y-1">
                              {component.features.map((feature, idx) => (
                                <div
                                  key={idx}
                                  className="flex items-start gap-2 text-sm text-gray-600"
                                >
                                  <CheckCircle className="h-3 w-3 text-purple-500 mt-0.5 flex-shrink-0" />
                                  {feature}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Actions */}
                          <div className="flex items-center justify-between pt-4 mt-4 border-t border-gray-200">
                            <div className="flex items-center gap-2">
                              <ClarityButton
                                variant="primary"
                                size="sm"
                                icon={<Download className="h-4 w-4" />}
                              >
                                Export Component
                              </ClarityButton>
                              <ClarityButton
                                variant="ghost"
                                size="sm"
                                icon={<Copy className="h-4 w-4" />}
                              >
                                Copy Code
                              </ClarityButton>
                            </div>
                            <div className="flex items-center gap-2">
                              <ClarityButton
                                variant="ghost"
                                size="sm"
                                icon={<Edit2 className="h-4 w-4" />}
                              >
                                Customize
                              </ClarityButton>
                              <ClarityButton
                                variant="ghost"
                                size="sm"
                                icon={<Eye className="h-4 w-4" />}
                              >
                                Preview Live
                              </ClarityButton>
                            </div>
                          </div>
                        </>
                      ) : null;
                    })()}
                  </ClaritySection>
                )}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'system' && (
          <div className="space-y-6">
            <ClarityAlert
              type="info"
              title="Design System Guidelines"
              message="Consistent colors, fonts, and spacing for all your interfaces"
              showIcon
            />

            {/* Colors */}
            <ClarityCard
              title="Color Palette"
              icon={<Palette className="w-5 h-5 text-purple-600" />}
            >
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
            </ClarityCard>

            {/* Typography */}
            <ClarityCard title="Typography" icon={<Type className="w-5 h-5 text-purple-600" />}>
              <div className="space-y-4">
                <div>
                  <div className="text-2xl font-bold text-gray-900 mb-1">Heading Text</div>
                  <div className="text-sm text-gray-500">
                    {designSystem.typography.heading} • Bold • 24px
                  </div>
                </div>
                <div>
                  <div className="text-base text-gray-700 mb-1">Body text for readable content</div>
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
            </ClarityCard>

            {/* Spacing & Layout */}
            <ClarityCard
              title="Spacing & Layout"
              icon={<Grid className="w-5 h-5 text-purple-600" />}
            >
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
            </ClarityCard>
          </div>
        )}

        {activeTab === 'export' && (
          <div className="space-y-6">
            <ClarityAlert
              type="info"
              title="Export Your Designs"
              message="Get your UI components in the format you need for development"
              showIcon
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                <ClarityCard
                  key={idx}
                  title={option.title}
                  description={option.description}
                  icon={<option.icon className="w-5 h-5 text-purple-600" />}
                  badge={option.format}
                >
                  <div className="mt-4">
                    <ClarityButton
                      variant="primary"
                      size="sm"
                      icon={<Download className="h-4 w-4" />}
                      fullWidth
                    >
                      Export
                    </ClarityButton>
                  </div>
                </ClarityCard>
              ))}
            </div>
          </div>
        )}
      </ClaritySection>

      {/* Next Steps with ClarityCard */}
      <ClarityCard
        title="Ready to Build?"
        description="Your UI components are designed and ready"
        icon={<Layout className="w-6 h-6 text-purple-600" />}
        status="pending"
        highlight
      >
        <p className="text-sm text-gray-700 mb-4">
          Your UI components are designed and ready for development. Export the code, share with
          your development team, or start building right away. Everything follows your brand and
          usability standards.
        </p>
        <div className="flex items-center gap-3">
          <ClarityButton variant="primary" icon={<Download className="w-4 h-4" />}>
            Export All Components
          </ClarityButton>
          <ClarityButton variant="secondary" icon={<MessageSquare className="w-4 h-4" />}>
            Share with Developers
          </ClarityButton>
          <ClarityButton variant="ghost" icon={<Play className="w-4 h-4" />}>
            Test Prototypes
          </ClarityButton>
        </div>
      </ClarityCard>
    </div>
  );
};

export default UIGenerationShowcaseCLARITY;

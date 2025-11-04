import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  BarChart3,
  Calendar,
  CheckCircle,
  ChevronRight,
  Code,
  Copy,
  Download,
  Edit2,
  Eye,
  FormInput,
  Grid,
  Image,
  Layers,
  Layout,
  Monitor,
  Package,
  Palette,
  Plus,
  Settings,
  Smartphone,
  Tablet,
  Toggle,
  Type,
  X,
  Zap,
} from 'lucide-react';

interface UIComponent {
  id: string;
  name: string;
  type: 'form' | 'dashboard' | 'table' | 'chart' | 'workflow' | 'viewer';
  description: string;
  requirements: string[];
  properties: {
    [key: string]: any;
  };
  preview?: string;
  code?: {
    react: string;
    vue?: string;
    angular?: string;
  };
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
    fontFamily: string;
    headingSize: string;
    bodySize: string;
  };
  spacing: {
    unit: number;
    scale: number[];
  };
  components: {
    borderRadius: string;
    shadows: boolean;
    animations: boolean;
  };
}

interface FormField {
  id: string;
  name: string;
  label: string;
  type: 'text' | 'number' | 'select' | 'checkbox' | 'date' | 'file';
  required: boolean;
  validation?: string;
  placeholder?: string;
  options?: string[];
}

const mockComponents: UIComponent[] = [
  {
    id: 'comp-1',
    name: 'Annotation Form',
    type: 'form',
    description: 'Multi-step form for medical image annotation',
    requirements: ['req-1.1', 'req-2.1', 'req-3.1'],
    properties: {
      steps: 4,
      fields: 12,
      validations: 8,
      autoSave: true,
    },
    code: {
      react: `const AnnotationForm = () => {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({});
  
  return (
    <form className="annotation-form">
      <ProgressBar current={step} total={4} />
      {step === 1 && <ImageUploadStep />}
      {step === 2 && <AnnotationStep />}
      {step === 3 && <ValidationStep />}
      {step === 4 && <ReviewStep />}
    </form>
  );
}`,
    },
  },
  {
    id: 'comp-2',
    name: 'Quality Dashboard',
    type: 'dashboard',
    description: 'Real-time quality metrics and team performance',
    requirements: ['req-1.3', 'req-3.3'],
    properties: {
      widgets: 8,
      refreshRate: '5s',
      charts: 4,
      filters: 6,
    },
    code: {
      react: `const QualityDashboard = () => {
  const [metrics, setMetrics] = useState(null);
  const [timeframe, setTimeframe] = useState('today');
  
  return (
    <Dashboard>
      <MetricCard title="Accuracy" value={94.7} trend="+2.3%" />
      <ChartWidget data={performanceData} type="line" />
      <TeamLeaderboard teams={teams} />
      <AlertsPanel alerts={qualityAlerts} />
    </Dashboard>
  );
}`,
    },
  },
  {
    id: 'comp-3',
    name: 'Review Interface',
    type: 'viewer',
    description: 'Side-by-side annotation review and approval',
    requirements: ['req-3.2', 'req-3.3'],
    properties: {
      layout: 'split',
      tools: ['zoom', 'pan', 'measure', 'compare'],
      shortcuts: 12,
    },
    code: {
      react: `const ReviewInterface = () => {
  const [annotations, setAnnotations] = useState([]);
  const [selectedTool, setSelectedTool] = useState('select');
  
  return (
    <SplitView>
      <ImageViewer 
        src={image} 
        annotations={annotations}
        tool={selectedTool}
      />
      <ReviewPanel
        onApprove={handleApprove}
        onReject={handleReject}
        comments={comments}
      />
    </SplitView>
  );
}`,
    },
  },
  {
    id: 'comp-4',
    name: 'Task Management',
    type: 'workflow',
    description: 'Workflow tracking and task assignment',
    requirements: ['req-2.1', 'req-2.3'],
    properties: {
      views: ['kanban', 'list', 'calendar'],
      automation: true,
      notifications: true,
    },
  },
];

const mockFormFields: FormField[] = [
  {
    id: 'f1',
    name: 'patientId',
    label: 'Patient ID',
    type: 'text',
    required: true,
    validation: '^[A-Z0-9]{8}$',
    placeholder: 'Enter 8-character ID',
  },
  {
    id: 'f2',
    name: 'studyDate',
    label: 'Study Date',
    type: 'date',
    required: true,
  },
  {
    id: 'f3',
    name: 'annotationType',
    label: 'Annotation Type',
    type: 'select',
    required: true,
    options: ['Bounding Box', 'Segmentation', 'Classification', 'Measurement'],
  },
  {
    id: 'f4',
    name: 'confidence',
    label: 'Confidence Score',
    type: 'number',
    required: false,
    placeholder: '0-100',
  },
];

const defaultDesignSystem: DesignSystem = {
  colors: {
    primary: '#6B46C1',
    secondary: '#EC4899',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
  },
  typography: {
    fontFamily: 'Inter',
    headingSize: '2rem',
    bodySize: '1rem',
  },
  spacing: {
    unit: 4,
    scale: [0, 0.5, 1, 2, 3, 4, 6, 8, 12, 16, 24],
  },
  components: {
    borderRadius: '0.5rem',
    shadows: true,
    animations: true,
  },
};

export const UIGenerationShowcase: React.FC = () => {
  const [selectedComponent, setSelectedComponent] = useState<UIComponent>(mockComponents[0]);
  const [viewMode, setViewMode] = useState<'preview' | 'code' | 'configure'>('preview');
  const [devicePreview, setDevicePreview] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [designSystem, setDesignSystem] = useState(defaultDesignSystem);
  const [selectedFramework, setSelectedFramework] = useState<'react' | 'vue' | 'angular'>('react');

  const getComponentIcon = (type: UIComponent['type']) => {
    switch (type) {
      case 'form':
        return <FormInput className="w-4 h-4" />;
      case 'dashboard':
        return <BarChart3 className="w-4 h-4" />;
      case 'table':
        return <Grid className="w-4 h-4" />;
      case 'chart':
        return <BarChart3 className="w-4 h-4" />;
      case 'workflow':
        return <Layout className="w-4 h-4" />;
      case 'viewer':
        return <Eye className="w-4 h-4" />;
    }
  };

  const getDeviceWidth = () => {
    switch (devicePreview) {
      case 'desktop':
        return '100%';
      case 'tablet':
        return '768px';
      case 'mobile':
        return '375px';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">UI Component Generation</h3>
            <p className="text-gray-600">
              Auto-generated interfaces from {mockComponents.length} requirement sets
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
              <Package className="w-4 h-4" />
              Export Components
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors">
              <Download className="w-4 h-4" />
              Download Project
            </button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Layout className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockComponents.length}</p>
            <p className="text-sm text-gray-600">Components</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Code className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">3</p>
            <p className="text-sm text-gray-600">Frameworks</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <CheckCircle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">100%</p>
            <p className="text-sm text-gray-600">Responsive</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Zap className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">5min</p>
            <p className="text-sm text-gray-600">Generation Time</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Component List */}
        <div className="lg:col-span-2 space-y-4">
          {/* View Mode Tabs */}
          <div className="bg-white rounded-xl shadow-md p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                {['preview', 'code', 'configure'].map((mode) => (
                  <button
                    key={mode}
                    onClick={() => setViewMode(mode as any)}
                    className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                      viewMode === mode
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    {mode === 'preview' && <Eye className="w-4 h-4 inline mr-2" />}
                    {mode === 'code' && <Code className="w-4 h-4 inline mr-2" />}
                    {mode === 'configure' && <Settings className="w-4 h-4 inline mr-2" />}
                    {mode.charAt(0).toUpperCase() + mode.slice(1)}
                  </button>
                ))}
              </div>

              {viewMode === 'preview' && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setDevicePreview('desktop')}
                    className={`p-2 rounded ${devicePreview === 'desktop' ? 'bg-purple-100 text-purple-700' : 'text-gray-600'}`}
                  >
                    <Monitor className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDevicePreview('tablet')}
                    className={`p-2 rounded ${devicePreview === 'tablet' ? 'bg-purple-100 text-purple-700' : 'text-gray-600'}`}
                  >
                    <Tablet className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setDevicePreview('mobile')}
                    className={`p-2 rounded ${devicePreview === 'mobile' ? 'bg-purple-100 text-purple-700' : 'text-gray-600'}`}
                  >
                    <Smartphone className="w-4 h-4" />
                  </button>
                </div>
              )}

              {viewMode === 'code' && (
                <div className="flex items-center gap-2">
                  {['react', 'vue', 'angular'].map((fw) => (
                    <button
                      key={fw}
                      onClick={() => setSelectedFramework(fw as any)}
                      className={`px-3 py-1 rounded text-sm font-medium transition-colors ${
                        selectedFramework === fw
                          ? 'bg-purple-100 text-purple-700'
                          : 'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {fw.charAt(0).toUpperCase() + fw.slice(1)}
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Main Content Area */}
          <div className="bg-white rounded-xl shadow-md p-6">
            {viewMode === 'preview' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-gray-900">
                    {selectedComponent.name} Preview
                  </h4>
                  <div className="flex items-center gap-2">
                    <button className="p-2 text-gray-600 hover:text-gray-900">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button className="p-2 text-gray-600 hover:text-gray-900">
                      <Copy className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="bg-gray-50 rounded-lg p-4 flex justify-center">
                  <div
                    className="bg-white rounded-lg shadow-lg p-6 transition-all"
                    style={{ width: getDeviceWidth(), maxWidth: '100%' }}
                  >
                    {selectedComponent.type === 'form' && (
                      <div className="space-y-4">
                        <h5 className="text-lg font-semibold text-gray-900">
                          Medical Image Annotation
                        </h5>
                        <div className="space-y-3">
                          {mockFormFields.map((field) => (
                            <div key={field.id}>
                              <label className="block text-sm font-medium text-gray-700 mb-1">
                                {field.label}
                                {field.required && <span className="text-purple-500 ml-1">*</span>}
                              </label>
                              {field.type === 'text' && (
                                <input
                                  type="text"
                                  placeholder={field.placeholder}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                />
                              )}
                              {field.type === 'date' && (
                                <input
                                  type="date"
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                />
                              )}
                              {field.type === 'select' && (
                                <select className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500">
                                  <option>Select...</option>
                                  {field.options?.map((opt) => (
                                    <option key={opt}>{opt}</option>
                                  ))}
                                </select>
                              )}
                              {field.type === 'number' && (
                                <input
                                  type="number"
                                  placeholder={field.placeholder}
                                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                        <div className="flex justify-end gap-3 mt-6">
                          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50">
                            Cancel
                          </button>
                          <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg">
                            Submit
                          </button>
                        </div>
                      </div>
                    )}

                    {selectedComponent.type === 'dashboard' && (
                      <div className="space-y-4">
                        <h5 className="text-lg font-semibold text-gray-900">Quality Metrics</h5>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="p-4 bg-purple-50 rounded-lg">
                            <p className="text-2xl font-bold text-gray-900">94.7%</p>
                            <p className="text-sm text-gray-600">Accuracy</p>
                          </div>
                          <div className="p-4 bg-purple-50 rounded-lg">
                            <p className="text-2xl font-bold text-gray-900">847</p>
                            <p className="text-sm text-gray-600">Daily Volume</p>
                          </div>
                        </div>
                        <div className="h-40 bg-gray-100 rounded-lg flex items-center justify-center">
                          <BarChart3 className="w-8 h-8 text-gray-400" />
                          <span className="ml-2 text-gray-500">Chart Preview</span>
                        </div>
                      </div>
                    )}

                    {selectedComponent.type === 'viewer' && (
                      <div className="space-y-4">
                        <h5 className="text-lg font-semibold text-gray-900">Review Interface</h5>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="aspect-square bg-gray-100 rounded-lg flex items-center justify-center">
                            <Image className="w-8 h-8 text-gray-400" />
                          </div>
                          <div className="space-y-2">
                            <div className="p-3 bg-gray-50 rounded">
                              <p className="text-sm font-medium">Annotations: 5</p>
                            </div>
                            <div className="p-3 bg-gray-50 rounded">
                              <p className="text-sm font-medium">Status: In Review</p>
                            </div>
                            <button className="w-full px-3 py-2 bg-purple-600 text-white rounded text-sm">
                              Approve
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {viewMode === 'code' && selectedComponent.code && (
              <div className="space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="text-lg font-semibold text-gray-900">
                    {selectedFramework.charAt(0).toUpperCase() + selectedFramework.slice(1)} Code
                  </h4>
                  <button className="flex items-center gap-2 px-3 py-1.5 bg-purple-100 text-purple-700 rounded-lg hover:bg-purple-200 transition-colors">
                    <Copy className="w-4 h-4" />
                    Copy Code
                  </button>
                </div>

                <div className="bg-gray-900 rounded-lg p-4 overflow-x-auto">
                  <pre className="text-sm text-gray-300">
                    <code>
                      {selectedComponent.code[selectedFramework] || selectedComponent.code.react}
                    </code>
                  </pre>
                </div>

                <div className="flex items-center gap-4 text-sm text-gray-600">
                  <span className="flex items-center gap-1">
                    <Package className="w-4 h-4" />
                    Dependencies: 3
                  </span>
                  <span className="flex items-center gap-1">
                    <Layers className="w-4 h-4" />
                    Components: 4
                  </span>
                  <span className="flex items-center gap-1">
                    <Zap className="w-4 h-4" />
                    Bundle: 12.3kb
                  </span>
                </div>
              </div>
            )}

            {viewMode === 'configure' && (
              <div className="space-y-6">
                <h4 className="text-lg font-semibold text-gray-900 mb-4">Configuration</h4>

                {/* Design System */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <Palette className="w-4 h-4" />
                    Colors
                  </h5>
                  <div className="grid grid-cols-5 gap-3">
                    {Object.entries(designSystem.colors).map(([name, color]) => (
                      <div key={name} className="text-center">
                        <div
                          className="w-full h-16 rounded-lg mb-2 cursor-pointer hover:scale-105 transition-transform"
                          style={{ backgroundColor: color }}
                        />
                        <p className="text-xs text-gray-600 capitalize">{name}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Typography */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <Type className="w-4 h-4" />
                    Typography
                  </h5>
                  <div className="space-y-3">
                    <div>
                      <label className="text-sm text-gray-600">Font Family</label>
                      <select className="w-full px-3 py-2 border border-gray-300 rounded-lg">
                        <option>Inter</option>
                        <option>Roboto</option>
                        <option>Open Sans</option>
                      </select>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="text-sm text-gray-600">Heading Size</label>
                        <input
                          type="text"
                          value={designSystem.typography.headingSize}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                      <div>
                        <label className="text-sm text-gray-600">Body Size</label>
                        <input
                          type="text"
                          value={designSystem.typography.bodySize}
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Component Options */}
                <div>
                  <h5 className="font-medium text-gray-900 mb-3 flex items-center gap-2">
                    <Settings className="w-4 h-4" />
                    Component Options
                  </h5>
                  <div className="space-y-2">
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={designSystem.components.shadows}
                        className="rounded text-purple-600"
                      />
                      <span className="text-sm text-gray-700">Enable shadows</span>
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={designSystem.components.animations}
                        className="rounded text-purple-600"
                      />
                      <span className="text-sm text-gray-700">Enable animations</span>
                    </label>
                  </div>
                </div>

                <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
                  Apply Changes
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Components Sidebar */}
        <div className="space-y-4">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Generated Components</h4>

            <div className="space-y-3">
              {mockComponents.map((component) => (
                <motion.div
                  key={component.id}
                  whileHover={{ scale: 1.02 }}
                  onClick={() => setSelectedComponent(component)}
                  className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                    selectedComponent?.id === component.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <div
                      className={`p-2 rounded-lg ${
                        component.type === 'form'
                          ? 'bg-purple-100 text-purple-600'
                          : component.type === 'dashboard'
                            ? 'bg-purple-100 text-purple-600'
                            : component.type === 'viewer'
                              ? 'bg-purple-100 text-purple-600'
                              : 'bg-purple-100 text-purple-600'
                      }`}
                    >
                      {getComponentIcon(component.type)}
                    </div>

                    <div className="flex-1">
                      <h5 className="font-medium text-gray-900">{component.name}</h5>
                      <p className="text-sm text-gray-600 mt-1">{component.description}</p>

                      <div className="flex items-center gap-3 mt-2 text-xs text-gray-500">
                        <span>{component.requirements.length} requirements</span>
                        <span>•</span>
                        <span>{component.type}</span>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            <button className="mt-4 w-full py-2 border-2 border-dashed border-gray-300 hover:border-gray-400 rounded-lg text-gray-600 hover:text-gray-800 transition-colors flex items-center justify-center gap-2">
              <Plus className="w-4 h-4" />
              Generate More Components
            </button>
          </div>

          {/* Quick Actions */}
          <div className="bg-gray-50 rounded-xl p-4 space-y-2">
            <button className="w-full px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <Grid className="w-4 h-4" />
              Component Library
            </button>
            <button className="w-full px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <Layers className="w-4 h-4" />
              View Dependencies
            </button>
            <button className="w-full px-4 py-2 bg-white hover:bg-gray-50 border border-gray-200 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
              <Settings className="w-4 h-4" />
              Global Settings
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

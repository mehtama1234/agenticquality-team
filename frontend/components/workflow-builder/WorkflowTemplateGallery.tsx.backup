import React, { useCallback, useEffect, useRef, useState } from 'react';
import ReactFlow, {
  Background,
  BackgroundVariant,
  Controls,
  Edge,
  MiniMap,
  Node,
  ReactFlowProvider,
} from 'reactflow';
import 'reactflow/dist/style.css';

import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Brain,
  Calculator,
  CheckCircle,
  Clock,
  Cpu,
  Database,
  Download,
  Eye,
  FileOutput,
  FileText,
  Filter,
  Globe,
  Grid,
  Image,
  Layers,
  MessageSquare,
  Network,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Shuffle,
  Star,
  TrendingUp,
  Upload,
  Users,
  Zap,
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

import { WorkflowBlockNode } from './WorkflowBlockNode';
import { loadTemplates } from '../../src/data/workflowLoader';

// Local interface for component that includes the transformed fields
interface ComponentWorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  nodes: Node[];
  edges: Edge[];
  badges: string[];
  accuracy: string;
  timeReduction: string;
  compliance?: string;
  complexity: 'simple' | 'advanced' | 'expert';
  useCases: string[];
}

// Custom node types
const nodeTypes = {
  workflowBlock: WorkflowBlockNode,
};

// WorkflowTemplate interface imported from data/types/workflow

// Category mapping function to convert JSON categories to categoryInfo keys
const mapCategoryToKey = (category: string): string => {
  const categoryMap: Record<string, string> = {
    'Medical & Healthcare': 'medical',
    'Financial Services': 'finance',
    'Customer Experience': 'customer',
    'Quality Assurance': 'quality',
    'Content Safety': 'quality',
    'Document Processing': 'advanced',
    'Monitoring': 'advanced',
    'Performance': 'advanced',
    'ai': 'advanced',
    'input': 'quality',
    'output': 'quality',
    'process': 'quality',
    'quality': 'quality'
  };
  return categoryMap[category] || 'advanced'; // default to 'advanced' for unknown categories
};

// Transform JSON template data to match component expectations
const transformTemplate = (jsonTemplate: any): ComponentWorkflowTemplate => {
  return {
    ...jsonTemplate,
    nodes: jsonTemplate.workflow?.nodes || [],
    edges: jsonTemplate.workflow?.edges || [],
    badges: jsonTemplate.tags || [],
    timeReduction: '30%', // default values for missing fields
    useCases: jsonTemplate.tags || [],
    compliance: 'SOC2' // default compliance
  };
};

const categoryInfo = {
  medical: {
    color: 'var(--confidence-high)',
    bg: 'var(--confidence-high-subtle)',
    icon: Shield,
    name: 'Medical & Healthcare',
  },
  finance: {
    color: 'var(--warning)',
    bg: 'var(--warning-subtle)',
    icon: TrendingUp,
    name: 'Financial Services',
  },
  customer: {
    color: 'var(--info)',
    bg: 'var(--info-subtle)',
    icon: Users,
    name: 'Customer Experience',
  },
  quality: {
    color: 'var(--primary)',
    bg: 'var(--primary-subtle)',
    icon: Shield,
    name: 'Quality Assurance',
  },
  advanced: {
    color: 'var(--insight)',
    bg: 'var(--insight-subtle)',
    icon: Brain,
    name: 'Advanced AI',
  },
};

const complexityInfo = {
  Simple: {
    color: 'var(--confidence-high)',
    bg: 'var(--confidence-high-subtle)',
    description: '3-6 nodes, straightforward flow',
  },
  Advanced: {
    color: 'var(--warning)',
    bg: 'var(--warning-subtle)',
    description: '5-8 nodes, multiple pathways',
  },
  Expert: {
    color: 'var(--destructive)',
    bg: 'var(--destructive-subtle)',
    description: '8+ nodes, complex logic',
  },
};

interface WorkflowTemplateGalleryProps {
  onSelectTemplate: (template: ComponentWorkflowTemplate) => void;
}

export function WorkflowTemplateGallery({ onSelectTemplate }: WorkflowTemplateGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'gallery' | 'visual'>('visual');
  const [templates, setTemplates] = useState<ComponentWorkflowTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const templatesData = await loadTemplates();
        const transformedTemplates = templatesData.map(transformTemplate);
        setTemplates(transformedTemplates);
        setError(null);
      } catch (err) {
        console.error('Error loading templates:', err);
        setError('Failed to load workflow templates');
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredTemplates = templates.filter(
    (template) => selectedCategory === 'all' || mapCategoryToKey(template.category) === selectedCategory
  );

  if (loading) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <RefreshCw className="h-8 w-8 animate-spin mx-auto mb-4 text-muted-foreground" />
          <p className="text-body-small text-muted-foreground">Loading workflow templates...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center py-8">
        <div className="text-center">
          <AlertTriangle className="h-8 w-8 mx-auto mb-4 text-destructive" />
          <p className="text-body-small text-destructive mb-4">{error}</p>
          <Button
            variant="outline"
            onClick={() => window.location.reload()}
            className="text-sm"
          >
            Try Again
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="text-center mb-8">
        <h2 className="text-heading-section text-primary mb-2">Workflow Template Gallery</h2>
        <p className="text-body-small text-muted-foreground">
          Choose from sophisticated, production-ready workflow templates with full visual previews
        </p>
      </div>

      {/* Controls */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        {/* Category Filter */}
        <div className="flex items-center gap-2">
          <span className="text-label text-muted-foreground">Category:</span>
          <div className="flex gap-1">
            <Button
              size="sm"
              variant={selectedCategory === 'all' ? 'default' : 'ghost'}
              onClick={() => setSelectedCategory('all')}
              className="h-8 text-xs"
            >
              All ({templates.length})
            </Button>
            {Object.entries(categoryInfo).map(([category, info]) => {
              const count = templates.filter((t) => t.category === category).length;
              if (count === 0) return null;

              return (
                <Button
                  key={category}
                  size="sm"
                  variant={selectedCategory === category ? 'default' : 'ghost'}
                  onClick={() => setSelectedCategory(category)}
                  className="h-8 text-xs"
                  style={
                    selectedCategory === category
                      ? {
                          background: info.bg,
                          color: info.color,
                          border: `1px solid ${info.color}`,
                        }
                      : {}
                  }
                >
                  {info.name} ({count})
                </Button>
              );
            })}
          </div>
        </div>

        {/* View Mode Toggle */}
        <div className="flex items-center gap-2">
          <span className="text-label text-muted-foreground">View:</span>
          <div className="flex border border-border rounded-lg p-1">
            <Button
              size="sm"
              variant={viewMode === 'visual' ? 'default' : 'ghost'}
              onClick={() => setViewMode('visual')}
              className="h-7 px-3 text-xs"
            >
              <Eye className="w-3 h-3 mr-1" />
              Visual
            </Button>
            <Button
              size="sm"
              variant={viewMode === 'gallery' ? 'default' : 'ghost'}
              onClick={() => setViewMode('gallery')}
              className="h-7 px-3 text-xs"
            >
              <Grid className="w-3 h-3 mr-1" />
              Cards
            </Button>
          </div>
        </div>
      </div>

      {/* Template Display */}
      {viewMode === 'visual' ? (
        <Tabs defaultValue={filteredTemplates[0]?.id} className="space-y-6">
          {/* Tab List */}
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-2 h-auto p-2 bg-background-subtle">
            {filteredTemplates.map((template) => (
              <TabsTrigger
                key={template.id}
                value={template.id}
                className="flex flex-col items-start p-3 h-auto text-left data-[state=active]:bg-card data-[state=active]:shadow-sm"
              >
                <div className="flex items-center gap-2 mb-1">
                  <div
                    className="icon-container icon-container-sm"
                    style={{
                      background: categoryInfo[mapCategoryToKey(template.category)].bg,
                      color: categoryInfo[mapCategoryToKey(template.category)].color,
                      border: `1px solid ${categoryInfo[mapCategoryToKey(template.category)].color}`,
                    }}
                  >
                    {React.createElement(categoryInfo[mapCategoryToKey(template.category)].icon, {
                      className: 'w-3 h-3',
                    })}
                  </div>
                  <span className="text-2xs font-weight-medium">{template.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    className="text-2xs px-1 py-0"
                    style={{
                      background: complexityInfo[template.complexity].bg,
                      color: complexityInfo[template.complexity].color,
                      border: `1px solid ${complexityInfo[template.complexity].color}`,
                    }}
                  >
                    {template.complexity}
                  </Badge>
                  <span className="text-2xs text-muted-foreground">
                    {template.nodes.length} blocks
                  </span>
                </div>
              </TabsTrigger>
            ))}
          </TabsList>

          {/* Tab Content */}
          {filteredTemplates.map((template) => (
            <TabsContent key={template.id} value={template.id} className="space-y-4">
              <VisualWorkflowPreview
                template={template}
                onSelect={() => onSelectTemplate(template)}
              />
            </TabsContent>
          ))}
        </Tabs>
      ) : (
        <div className="grid gap-6">
          {filteredTemplates.map((template) => (
            <TemplateCard
              key={template.id}
              template={template}
              onSelect={() => onSelectTemplate(template)}
            />
          ))}
        </div>
      )}

      {/* Custom Template Option */}
      <Card className="glass-morphism-card border-dashed border-2 hover-sophisticated">
        <CardContent className="p-6 text-center">
          <div
            className="icon-container icon-container-lg mx-auto mb-4"
            style={{
              background: 'var(--primary-subtle)',
              color: 'var(--primary)',
              border: `1px solid var(--primary)`,
            }}
          >
            <Star className="w-6 h-6" />
          </div>
          <h3 className="text-heading-subsection mb-2">Create Custom Workflow</h3>
          <p className="text-body-small text-muted-foreground mb-4">
            Start from scratch and build a workflow tailored to your specific needs
          </p>
          <Button
            variant="outline"
            className="instant-feedback"
            onClick={() =>
              onSelectTemplate({
                id: 'custom',
                name: 'Custom Workflow',
                description: 'Build your own workflow from scratch',
                category: 'medical',
                nodes: [],
                edges: [],
                badges: [],
                accuracy: '0%',
                timeReduction: '0%',
                complexity: 'Simple',
                useCases: [],
              })
            }
          >
            Start Building
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// Visual Workflow Preview Component
function VisualWorkflowPreview({
  template,
  onSelect,
}: {
  template: WorkflowTemplate;
  onSelect: () => void;
}) {
  const categoryStyle = categoryInfo[mapCategoryToKey(template.category)];
  const complexityStyle = complexityInfo[template.complexity];

  return (
    <div className="space-y-6">
      {/* Template Header */}
      <Card className="glass-morphism-enhanced">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <div
                  className="icon-container icon-container-md"
                  style={{
                    background: categoryStyle.bg,
                    color: categoryStyle.color,
                    border: `1px solid ${categoryStyle.color}`,
                  }}
                >
                  {React.createElement(categoryStyle.icon, { className: 'w-5 h-5' })}
                </div>
                <div>
                  <CardTitle className="text-heading-section">{template.name}</CardTitle>
                  <p className="text-caption text-muted-foreground mt-1">
                    {categoryStyle.name} • {template.complexity} Complexity
                  </p>
                </div>
              </div>
              <p className="text-body-small text-muted-foreground mb-4">{template.description}</p>

              {/* Key Metrics */}
              <div className="grid grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="metric-primary text-lg">{template.accuracy}</div>
                  <div className="text-2xs text-muted-foreground">Accuracy</div>
                </div>
                <div className="text-center">
                  <div className="metric-primary text-lg">{template.timeReduction}</div>
                  <div className="text-2xs text-muted-foreground">Time Saved</div>
                </div>
                <div className="text-center">
                  <div className="metric-primary text-lg">{template.nodes.length}</div>
                  <div className="text-2xs text-muted-foreground">Blocks</div>
                </div>
                <div className="text-center">
                  <div className="metric-primary text-lg">{template.edges.length}</div>
                  <div className="text-2xs text-muted-foreground">Connections</div>
                </div>
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-2 mb-4">
                <Badge
                  style={{
                    background: complexityStyle.bg,
                    color: complexityStyle.color,
                    border: `1px solid ${complexityStyle.color}`,
                  }}
                >
                  {template.complexity} • {complexityStyle.description}
                </Badge>
                {template.badges.map((badge, index) => (
                  <Badge key={index} className="status-automated">
                    {badge}
                  </Badge>
                ))}
                {template.compliance && (
                  <Badge className="status-completed">{template.compliance} Compliant</Badge>
                )}
              </div>

              {/* Use Cases */}
              <div className="mb-4">
                <h5 className="text-label mb-2">Use Cases</h5>
                <div className="flex flex-wrap gap-2">
                  {template.useCases.map((useCase, index) => (
                    <Badge key={index} variant="outline" className="text-2xs">
                      {useCase}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <Button onClick={onSelect} className="button-primary-sophisticated" size="lg">
              <Download className="w-4 h-4 mr-2" />
              Use This Template
            </Button>
          </div>
        </CardHeader>
      </Card>

      {/* Visual Workflow Canvas */}
      <Card className="glass-morphism-enhanced">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Eye className="w-5 h-5 text-primary" />
            Interactive Workflow Preview
          </CardTitle>
          <p className="text-caption text-muted-foreground">
            Full visual workflow with all connections and processing blocks
          </p>
        </CardHeader>
        <CardContent className="p-0">
          <div style={{ width: '100%', height: '500px' }}>
            <ReactFlowProvider>
              <ReactFlow
                nodes={template.nodes}
                edges={template.edges}
                nodeTypes={nodeTypes}
                fitView
                attributionPosition="top-right"
                className="bg-background-subtle"
                nodesDraggable={false}
                nodesConnectable={false}
                elementsSelectable={false}
                zoomOnScroll={true}
                panOnScroll={false}
              >
                <Background
                  variant={BackgroundVariant.Dots}
                  gap={20}
                  size={1}
                  color="var(--border-subtle)"
                />
                <Controls
                  className="glass-morphism-card"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)',
                  }}
                />
                <MiniMap
                  className="glass-morphism-card"
                  style={{
                    background: 'var(--card)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--radius-lg)',
                  }}
                  nodeColor={(node) => {
                    const category = node.data.category;
                    const colors = {
                      input: 'var(--info)',
                      ai: 'var(--primary)',
                      quality: 'var(--confidence-high)',
                      output: 'var(--success)',
                      process: 'var(--secondary)',
                    };
                    return colors[category as keyof typeof colors] || 'var(--primary)';
                  }}
                />
              </ReactFlow>
            </ReactFlowProvider>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function TemplateCard({
  template,
  onSelect,
}: {
  template: WorkflowTemplate;
  onSelect: () => void;
}) {
  const categoryStyle = categoryInfo[mapCategoryToKey(template.category)];
  const CategoryIcon = categoryStyle.icon;

  return (
    <Card className="glass-morphism-enhanced hover-sophisticated">
      <CardHeader className="pb-4">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <div className="flex items-center gap-3 mb-2">
              <div
                className="icon-container icon-container-sm"
                style={{
                  background: categoryStyle.bg,
                  color: categoryStyle.color,
                  border: `1px solid ${categoryStyle.color}`,
                }}
              >
                <CategoryIcon className="w-4 h-4" />
              </div>
              <CardTitle className="text-heading-subsection">{template.name}</CardTitle>
            </div>
            <p className="text-body-small text-muted-foreground">{template.description}</p>
          </div>

          <Button onClick={onSelect} className="button-primary-sophisticated ml-4">
            Use Template
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </div>

        {/* Badges */}
        <div className="flex flex-wrap gap-2 mt-4">
          {template.badges.map((badge, index) => (
            <Badge key={index} className="status-automated">
              {badge}
            </Badge>
          ))}
          {template.compliance && (
            <Badge className="status-completed">{template.compliance} Compliant</Badge>
          )}
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Workflow Preview */}
        <div>
          <h4 className="text-label mb-3">Workflow Flow ({template.nodes.length} blocks)</h4>
          <div className="flex items-center gap-2 overflow-x-auto pb-2">
            {template.nodes.slice(0, 5).map((node, index) => (
              <React.Fragment key={index}>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <div
                    className="icon-container icon-container-sm"
                    style={{
                      background: getNodeColor(node.data.category).bg,
                      color: getNodeColor(node.data.category).color,
                      border: `1px solid ${getNodeColor(node.data.category).color}`,
                    }}
                  >
                    <BlockIcon iconName={node.data.icon} />
                  </div>
                  <span className="text-2xs font-weight-medium">{node.data.label}</span>
                </div>
                {index < Math.min(4, template.nodes.length - 1) && (
                  <ArrowRight className="w-3 h-3 text-muted-foreground flex-shrink-0" />
                )}
              </React.Fragment>
            ))}
            {template.nodes.length > 5 && (
              <span className="text-2xs text-muted-foreground">
                +{template.nodes.length - 5} more
              </span>
            )}
          </div>
        </div>

        {/* Metrics */}
        <div className="grid grid-cols-3 gap-4">
          <div className="text-center">
            <div className="metric-primary">{template.accuracy}</div>
            <div className="text-2xs text-muted-foreground">Accuracy</div>
          </div>
          <div className="text-center">
            <div className="metric-primary">{template.timeReduction}</div>
            <div className="text-2xs text-muted-foreground">Time Saved</div>
          </div>
          <div className="text-center">
            <div className="metric-primary">{template.nodes.length}</div>
            <div className="text-2xs text-muted-foreground">Blocks</div>
          </div>
        </div>

        {/* Use Cases */}
        <div className="glass-morphism-subtle p-4 rounded-lg">
          <h5 className="text-label mb-2">Use Cases</h5>
          <div className="flex flex-wrap gap-1">
            {template.useCases.map((useCase, index) => (
              <Badge key={index} variant="outline" className="text-2xs">
                {useCase}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

// Helper functions
function getNodeColor(type: string) {
  const colors = {
    input: { color: 'var(--info)', bg: 'var(--info-subtle)' },
    ai: { color: 'var(--primary)', bg: 'var(--primary-subtle)' },
    quality: { color: 'var(--confidence-high)', bg: 'var(--confidence-high-subtle)' },
    output: { color: 'var(--success)', bg: 'var(--success-subtle)' },
    process: { color: 'var(--secondary)', bg: 'var(--background-elevated)' },
  };
  return colors[type as keyof typeof colors] || colors.process;
}

function BlockIcon({ iconName }: { iconName: string }) {
  const iconMap = {
    upload: Upload,
    download: Download,
    search: Search,
    brain: Brain,
    shield: Shield,
    database: Database,
    barChart3: BarChart3,
    checkCircle: CheckCircle,
    alertTriangle: AlertTriangle,
    target: Shield, // Using Shield as fallback for target
    layers: Layers,
    calculator: Calculator,
    refreshCw: RefreshCw,
    zap: Zap,
    globe: Globe,
    messageSquare: MessageSquare,
    filter: Filter,
    shuffle: Shuffle,
    fileOutput: FileOutput,
    settings: Settings,
  };

  const IconComponent = iconMap[iconName as keyof typeof iconMap] || Settings;
  return <IconComponent className="w-4 h-4" />;
}

import React, { useState } from 'react';

import {
  Activity,
  AlertTriangle,
  BarChart3,
  Brain,
  Calculator,
  CheckCircle,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  Download,
  Eye,
  FileOutput,
  FileText,
  Filter,
  Globe,
  Image,
  Layers,
  Network,
  RefreshCw,
  Search,
  Settings,
  Shield,
  Shuffle,
  Target,
  TrendingUp,
  Upload,
  Users,
  Zap,
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';

interface Block {
  id: string;
  label: string;
  category: 'quality' | 'ai' | 'input' | 'process' | 'output';
  description: string;
  icon: string;
  confidence?: number;
  accuracy?: number;
  featured?: boolean;
}

const blocks: Block[] = [
  // QUALITY DIMENSION MEASUREMENT BLOCKS - FEATURED SECTION
  {
    id: 'measure-accuracy',
    label: 'Measure Accuracy',
    category: 'quality',
    description: 'Compare against ground truth',
    icon: 'target',
    confidence: 95,
    accuracy: 97,
    qualityDimension: 'Accuracy',
    measurementMethod: 'Statistical comparison',
    featured: true,
  },
  {
    id: 'measure-completeness',
    label: 'Measure Completeness',
    category: 'quality',
    description: 'Check field coverage',
    icon: 'checkCircle',
    confidence: 98,
    accuracy: 99,
    qualityDimension: 'Completeness',
    measurementMethod: 'Field coverage analysis',
    featured: true,
  },
  {
    id: 'measure-consistency',
    label: 'Measure Consistency',
    category: 'quality',
    description: 'Check data consistency',
    icon: 'activity',
    confidence: 90,
    accuracy: 92,
    qualityDimension: 'Consistency',
    measurementMethod: "Cohen's Kappa coefficient",
    featured: true,
  },
  {
    id: 'measure-timeliness',
    label: 'Measure Timeliness',
    category: 'quality',
    description: 'Check processing speed',
    icon: 'clock',
    confidence: 85,
    accuracy: 90,
    qualityDimension: 'Timeliness',
    measurementMethod: 'SLA benchmark comparison',
    featured: true,
  },
  {
    id: 'measure-compliance',
    label: 'Measure Compliance',
    category: 'quality',
    description: 'Validate compliance',
    icon: 'shield',
    confidence: 100,
    accuracy: 100,
    qualityDimension: 'Compliance',
    measurementMethod: 'Regulatory checklist validation',
    featured: true,
  },

  // QUALITY VALIDATION BLOCKS - FOR CRITICAL DIMENSIONS
  {
    id: 'validate-accuracy',
    label: 'Validate Accuracy',
    category: 'quality',
    description: 'Ensure threshold met',
    icon: 'checkCircle2',
    confidence: 98,
    qualityThreshold: 95,
    featured: true,
  },
  {
    id: 'validate-completeness',
    label: 'Validate Completeness',
    category: 'quality',
    description: 'Ensure threshold met',
    icon: 'checkCircle2',
    confidence: 99,
    qualityThreshold: 98,
    featured: true,
  },
  {
    id: 'validate-compliance',
    label: 'Validate Compliance',
    category: 'quality',
    description: 'Ensure full compliance',
    icon: 'shield',
    confidence: 100,
    qualityThreshold: 100,
    featured: true,
  },

  // QUALITY CONTROL GATES
  {
    id: 'quality-gate',
    label: 'Initial Quality Assessment',
    category: 'quality',
    description: 'Evaluate quality dimensions',
    icon: 'shield',
    confidence: 95,
    featured: true,
  },
  {
    id: 'quality-review-decision',
    label: 'Quality Review Decision',
    category: 'quality',
    description: 'AI determines if human review is needed',
    icon: 'activity',
    confidence: 95,
    automationLevel: 100,
    featured: true,
  },
  {
    id: 'human-quality-review',
    label: 'Human Quality Review',
    category: 'quality',
    description: 'Expert validation of quality metrics',
    icon: 'users',
    accuracy: 99,
    automationLevel: 0,
    featured: true,
  },
  {
    id: 'final-certification',
    label: 'Final Quality Certification',
    category: 'quality',
    description: 'Issue quality certificate and record results',
    icon: 'checkCircle',
    confidence: 98,
    accuracy: 99,
    featured: true,
  },

  // AI Intelligence Blocks (6 blocks) - FEATURED SECTION
  {
    id: 'smart-extractor',
    label: 'Smart Extractor',
    category: 'ai',
    description: 'ML-powered data extraction',
    icon: 'brain',
    accuracy: 96,
    featured: true,
  },
  {
    id: 'pattern-recognizer',
    label: 'Pattern Recognizer',
    category: 'ai',
    description: 'Identify patterns in data',
    icon: 'network',
    confidence: 91,
    featured: true,
  },
  {
    id: 'anomaly-detector',
    label: 'Anomaly Detector',
    category: 'ai',
    description: 'Flag unusual cases',
    icon: 'zap',
    confidence: 88,
    featured: true,
  },
  {
    id: 'auto-improver',
    label: 'Auto-Improver',
    category: 'ai',
    description: 'Self-improving AI block',
    icon: 'trendingUp',
    accuracy: 94,
    featured: true,
  },
  {
    id: 'classification-ai',
    label: 'Classification AI',
    category: 'ai',
    description: 'Categorize documents/data',
    icon: 'layers',
    accuracy: 93,
    featured: true,
  },
  {
    id: 'prediction-engine',
    label: 'Prediction Engine',
    category: 'ai',
    description: 'Predict outcomes based on patterns',
    icon: 'cpu',
    confidence: 87,
    featured: true,
  },

  // Input Blocks (4 blocks)
  {
    id: 'pdf-reader',
    label: 'PDF Reader',
    category: 'input',
    description: 'Import PDF documents',
    icon: 'fileText',
  },
  {
    id: 'image-upload',
    label: 'Image Upload',
    category: 'input',
    description: 'Process image files',
    icon: 'image',
  },
  {
    id: 'api-connector',
    label: 'API Connector',
    category: 'input',
    description: 'Connect to external APIs',
    icon: 'globe',
  },
  {
    id: 'database-query',
    label: 'Database Query',
    category: 'input',
    description: 'Fetch data from databases',
    icon: 'database',
  },

  // Processing Blocks (5 blocks)
  {
    id: 'text-extractor',
    label: 'Text Extractor',
    category: 'process',
    description: 'Extract text from documents',
    icon: 'search',
  },
  {
    id: 'data-transformer',
    label: 'Data Transformer',
    category: 'process',
    description: 'Transform data formats',
    icon: 'shuffle',
  },
  {
    id: 'field-parser',
    label: 'Field Parser',
    category: 'process',
    description: 'Parse specific fields',
    icon: 'filter',
  },
  {
    id: 'value-calculator',
    label: 'Value Calculator',
    category: 'process',
    description: 'Perform calculations',
    icon: 'calculator',
  },
  {
    id: 'format-converter',
    label: 'Format Converter',
    category: 'process',
    description: 'Convert between formats',
    icon: 'refreshCw',
  },

  // Output Blocks (4 blocks)
  {
    id: 'database-writer',
    label: 'Database Writer',
    category: 'output',
    description: 'Save to database',
    icon: 'database',
  },
  {
    id: 'api-publisher',
    label: 'API Publisher',
    category: 'output',
    description: 'Send to external APIs',
    icon: 'upload',
  },
  {
    id: 'report-generator',
    label: 'Report Generator',
    category: 'output',
    description: 'Create reports',
    icon: 'fileOutput',
  },
  {
    id: 'dashboard-connector',
    label: 'Dashboard Connector',
    category: 'output',
    description: 'Send to quality dashboards',
    icon: 'barChart3',
  },
];

// Simplified color scheme with purple accent and grays
const categoryColors = {
  quality: {
    color: '#9333ea', // Purple accent for quality
    bg: '#faf5ff',
    name: 'Quality Assurance',
  },
  ai: {
    color: '#6b7280', // Gray for AI
    bg: '#f9fafb',
    name: 'AI Intelligence',
  },
  input: {
    color: '#4b5563', // Medium gray
    bg: '#f3f4f6',
    name: 'Input',
  },
  process: {
    color: '#374151', // Dark gray
    bg: '#f3f4f6',
    name: 'Processing',
  },
  output: {
    color: '#9333ea', // Purple accent for output
    bg: '#faf5ff',
    name: 'Output',
  },
};

interface BlockLibraryProps {
  onDragStart: (event: React.DragEvent, block: Block) => void;
}

export function BlockLibrary({ onDragStart }: BlockLibraryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  const filteredBlocks = blocks.filter((block) => {
    const matchesSearch =
      block.label.toLowerCase().includes(searchTerm.toLowerCase()) ||
      block.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || block.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  const featuredBlocks = filteredBlocks.filter((block) => block.featured);
  const otherBlocks = filteredBlocks.filter((block) => !block.featured);

  const groupedBlocks = Object.entries(
    otherBlocks.reduce(
      (acc, block) => {
        if (!acc[block.category]) acc[block.category] = [];
        acc[block.category].push(block);
        return acc;
      },
      {} as Record<string, Block[]>
    )
  );

  return (
    <Card className="h-full glass-morphism-card">
      <CardHeader className="pb-4">
        <CardTitle className="text-lg font-semibold text-gray-900">Block Library</CardTitle>
        <p className="text-sm text-gray-500">Drag blocks to the canvas to build your workflow</p>

        {/* Search */}
        <div className="space-y-3">
          <Input
            placeholder="Search blocks..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="h-9"
          />

          {/* Category Filter */}
          <div className="flex flex-wrap gap-1">
            <Button
              size="sm"
              variant={selectedCategory === 'all' ? 'default' : 'ghost'}
              onClick={() => setSelectedCategory('all')}
              className="h-7 text-2xs"
            >
              All
            </Button>
            {Object.entries(categoryColors).map(([category, style]) => (
              <Button
                key={category}
                size="sm"
                variant={selectedCategory === category ? 'default' : 'ghost'}
                onClick={() => setSelectedCategory(category)}
                className="h-7 text-2xs"
                style={
                  selectedCategory === category
                    ? {
                        background: style.bg,
                        color: style.color,
                        border: `1px solid ${style.color}`,
                      }
                    : {}
                }
              >
                {style.name.split(' ')[1]}
              </Button>
            ))}
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 pt-0">
        <ScrollArea className="h-[calc(100vh-280px)]">
          <div className="space-y-6">
            {/* Featured Blocks */}
            {featuredBlocks.length > 0 && (
              <div>
                <h4 className="text-sm font-medium text-gray-900 mb-3">Featured Blocks</h4>
                <div className="space-y-2">
                  {featuredBlocks.map((block) => (
                    <BlockItem key={block.id} block={block} onDragStart={onDragStart} />
                  ))}
                </div>
              </div>
            )}

            {/* Grouped Blocks */}
            {groupedBlocks.map(([category, categoryBlocks]) => (
              <div key={category}>
                <h4
                  className="text-sm font-medium mb-3"
                  style={{ color: categoryColors[category as keyof typeof categoryColors].color }}
                >
                  {categoryColors[category as keyof typeof categoryColors].name}
                </h4>
                <div className="space-y-2">
                  {categoryBlocks.map((block) => (
                    <BlockItem key={block.id} block={block} onDragStart={onDragStart} />
                  ))}
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}

function BlockItem({
  block,
  onDragStart,
}: {
  block: Block;
  onDragStart: (event: React.DragEvent, block: Block) => void;
}) {
  const style = categoryColors[block.category];

  return (
    <div
      draggable
      onDragStart={(e) => onDragStart(e, block)}
      className="glass-morphism-subtle hover-sophisticated cursor-grab active:cursor-grabbing p-2 rounded-lg border transition-all duration-200"
      style={{
        borderColor: '#e5e7eb',
        borderLeft: `3px solid ${style.color}`,
      }}
    >
      <div className="flex items-start gap-2">
        <div
          className="w-8 h-8 rounded-md flex items-center justify-center flex-shrink-0"
          style={{
            background: style.bg,
            color: style.color,
          }}
        >
          <BlockIcon icon={block.icon} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-sm font-medium truncate">{block.label}</span>
          </div>
          <p className="text-xs text-gray-500 line-clamp-2">{block.description}</p>

          {/* Subtle quality indicators */}
          {(block.qualityDimension || block.qualityThreshold || block.automationLevel === 0) && (
            <div className="flex items-center gap-2 mt-1">
              {block.qualityDimension && (
                <span className="text-2xs text-purple-500">{block.qualityDimension}</span>
              )}
              {block.qualityThreshold && (
                <span className="text-2xs text-gray-400">≥{block.qualityThreshold}%</span>
              )}
              {block.automationLevel === 0 && <span className="text-2xs text-gray-400">👤</span>}
            </div>
          )}

          {/* Metrics */}
          {(block.confidence || block.accuracy) && (
            <div className="flex gap-3 mt-1">
              {block.confidence && (
                <div className="text-xs">
                  <span className="text-gray-500">Conf:</span>
                  <span className="ml-1 font-medium">{block.confidence}%</span>
                </div>
              )}
              {block.accuracy && (
                <div className="text-xs">
                  <span className="text-gray-500">Acc:</span>
                  <span className="ml-1 font-medium">{block.accuracy}%</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function BlockIcon({ icon }: { icon: string }) {
  // Direct icon selection for better type safety and visibility
  const getIcon = () => {
    switch (icon) {
      case 'shield':
        return Shield;
      case 'brain':
        return Brain;
      case 'fileText':
        return FileText;
      case 'zap':
        return Zap;
      case 'database':
        return Database;
      case 'eye':
        return Eye;
      case 'checkCircle':
        return CheckCircle;
      case 'alertTriangle':
        return AlertTriangle;
      case 'target':
        return Target;
      case 'activity':
        return Activity;
      case 'upload':
        return Upload;
      case 'download':
        return Download;
      case 'barChart3':
        return BarChart3;
      case 'settings':
        return Settings;
      case 'search':
        return Search;
      case 'calculator':
        return Calculator;
      case 'refreshCw':
        return RefreshCw;
      case 'layers':
        return Layers;
      case 'network':
        return Network;
      case 'cpu':
        return Cpu;
      case 'trendingUp':
        return TrendingUp;
      case 'image':
        return Image;
      case 'globe':
        return Globe;
      case 'filter':
        return Filter;
      case 'shuffle':
        return Shuffle;
      case 'fileOutput':
        return FileOutput;
      case 'checkCircle2':
        return CheckCircle2;
      case 'clock':
        return Clock;
      case 'users':
        return Users;
      default:
        return Shield;
    }
  };

  const IconComponent = getIcon();
  return <IconComponent className="w-4 h-4" strokeWidth={1.5} />;
}

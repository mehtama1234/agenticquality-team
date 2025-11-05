import React, { useState } from 'react';

import { motion } from 'framer-motion';

import { Button } from '../../ui/buttons/Button';
import {
  ArrowRight,
  BarChart3,
  CheckCircle,
  Code,
  Eye,
  FileText,
  Grid,
  Image,
  Layout,
  Monitor,
  Palette,
  Settings,
  Smartphone,
  Tablet,
  Target,
  Type,
  Users,
  Zap,
} from 'lucide-react';

interface InterfaceTemplate {
  id: string;
  name: string;
  description: string;
  category: 'form' | 'dashboard' | 'review' | 'mobile';
  marketplaceUseCase: string;
  features: string[];
  generatedFrom: string[];
  automationLevel: number;
  userRole: string;
  complexity: 'simple' | 'medium' | 'complex';
  previewImage?: string;
}

// Real marketplace interface designs based on extracted requirements
const marketplaceInterfaceTemplates: InterfaceTemplate[] = [
  {
    id: 'product-classification-form',
    name: 'Product Classification Form',
    description: 'Interactive form for reviewing and correcting AI product categorization',
    category: 'form',
    marketplaceUseCase:
      'Category specialists review AI-assigned category nodes for marketplace categories',
    features: [
      'Hierarchical category tree navigation',
      'Confidence score display',
      'Alternative category suggestions',
      'Bulk category assignment',
      'Category restriction warnings',
    ],
    generatedFrom: [
      'Category Classification requirements',
      'Category hierarchy analysis',
      'Human review workflow patterns',
    ],
    automationLevel: 22,
    userRole: 'Product Category Specialist',
    complexity: 'complex',
  },
  {
    id: 'title-quality-dashboard',
    name: 'Title Quality Dashboard',
    description: 'Real-time dashboard for monitoring and reviewing product title quality',
    category: 'dashboard',
    marketplaceUseCase:
      'Quality analysts monitor title accuracy and policy compliance across listings',
    features: [
      'Real-time title quality metrics',
      'Keyword stuffing detection alerts',
      'Policy violation flagging',
      'Batch title optimization',
      'Search ranking impact',
    ],
    generatedFrom: [
      'Title Quality Validator requirements',
      'Amazon search policy guidelines',
      'Quality assurance workflows',
    ],
    automationLevel: 85,
    userRole: 'Title Quality Analyst',
    complexity: 'medium',
  },
  {
    id: 'brand-compliance-interface',
    name: 'Brand Compliance Interface',
    description: 'Specialized interface for trademark and brand registry validation',
    category: 'review',
    marketplaceUseCase:
      'Compliance reviewers validate brand authorization and prevent IP violations',
    features: [
      'Brand registry lookup integration',
      'Trademark validation tools',
      'IP violation risk assessment',
      'Brand authorization workflow',
      'Legal escalation triggers',
    ],
    generatedFrom: [
      'Brand Compliance requirements',
      'Brand Registry API',
      'IP policy enforcement rules',
    ],
    automationLevel: 35,
    userRole: 'Brand Compliance Reviewer',
    complexity: 'complex',
  },
  {
    id: 'image-validation-panel',
    name: 'Image Validation Panel',
    description: 'Streamlined interface for validating product image technical requirements',
    category: 'review',
    marketplaceUseCase: 'Image specialists review computer vision flagged images for compliance',
    features: [
      'Side-by-side image comparison',
      'Technical requirement checklist',
      'Background color validation',
      'Resolution and format checks',
      'Batch image processing',
    ],
    generatedFrom: [
      'Image Quality Standards',
      'Computer vision detection results',
      'Marketplace image policy requirements',
    ],
    automationLevel: 95,
    userRole: 'Image Quality Specialist',
    complexity: 'simple',
  },
  {
    id: 'attribute-extraction-form',
    name: 'Product Attribute Form',
    description: 'Dynamic form for validating and correcting extracted product attributes',
    category: 'form',
    marketplaceUseCase: 'Data validators ensure product specifications are accurate and complete',
    features: [
      'Category-specific attribute fields',
      'Auto-completion from Amazon catalog',
      'Variant relationship mapping',
      'Required vs optional field indicators',
      'Data quality scoring',
    ],
    generatedFrom: [
      'Product Attribute requirements',
      'Marketplace catalog schema',
      'Category-specific attribute rules',
    ],
    automationLevel: 70,
    userRole: 'Data Accuracy Validator',
    complexity: 'medium',
  },
  {
    id: 'mobile-review-app',
    name: 'Mobile Review App',
    description: 'Mobile-optimized interface for on-the-go quality reviews',
    category: 'mobile',
    marketplaceUseCase: 'Field reviewers and team leads monitor quality metrics remotely',
    features: [
      'Touch-optimized quality checklist',
      'Photo capture for issues',
      'Quick approval/rejection',
      'Team communication tools',
      'Real-time status updates',
    ],
    generatedFrom: [
      'Mobile workflow requirements',
      'Team coordination needs',
      'Remote quality management',
    ],
    automationLevel: 60,
    userRole: 'Team Lead & Coordinator',
    complexity: 'medium',
  },
  {
    id: 'regulatory-compliance-dashboard',
    name: 'Regulatory Compliance Dashboard',
    description: 'Comprehensive dashboard for multi-framework compliance monitoring',
    category: 'dashboard',
    marketplaceUseCase:
      'Compliance teams monitor FTC, FDA, CPSC, and other regulatory requirements',
    features: [
      'Multi-regulation compliance matrix',
      'Risk assessment visualization',
      'Automated compliance reporting',
      'Regulatory update notifications',
      'Audit trail management',
    ],
    generatedFrom: [
      'Regulatory Compliance requirements',
      'Multi-framework compliance rules',
      'Audit and reporting needs',
    ],
    automationLevel: 60,
    userRole: 'Compliance Policy Expert',
    complexity: 'complex',
  },
  {
    id: 'quality-orchestration-center',
    name: 'Quality Orchestration Center',
    description: 'Central command interface for managing the entire quality workflow',
    category: 'dashboard',
    marketplaceUseCase:
      'System administrators monitor and control the entire marketplace processing pipeline',
    features: [
      'Real-time workflow monitoring',
      'Agent performance metrics',
      'Quality gate status tracking',
      'Escalation management',
      'System health dashboard',
    ],
    generatedFrom: [
      'Workflow orchestration requirements',
      'System monitoring needs',
      'Performance management',
    ],
    automationLevel: 40,
    userRole: 'Automation Engineer',
    complexity: 'complex',
  },
];

const AmazonInterfaceDesign: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<InterfaceTemplate | null>(null);
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const categories = [
    {
      id: 'all',
      name: 'All Interfaces',
      count: marketplaceInterfaceTemplates.length,
      icon: Layout,
    },
    {
      id: 'form',
      name: 'Forms',
      count: marketplaceInterfaceTemplates.filter((t) => t.category === 'form').length,
      icon: FileText,
    },
    {
      id: 'dashboard',
      name: 'Dashboards',
      count: marketplaceInterfaceTemplates.filter((t) => t.category === 'dashboard').length,
      icon: BarChart3,
    },
    {
      id: 'review',
      name: 'Review Tools',
      count: marketplaceInterfaceTemplates.filter((t) => t.category === 'review').length,
      icon: Eye,
    },
    {
      id: 'mobile',
      name: 'Mobile',
      count: marketplaceInterfaceTemplates.filter((t) => t.category === 'mobile').length,
      icon: Smartphone,
    },
  ];

  const filteredTemplates =
    selectedCategory === 'all'
      ? marketplaceInterfaceTemplates
      : marketplaceInterfaceTemplates.filter((template) => template.category === selectedCategory);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'form':
        return 'bg-purple-50 text-purple-700';
      case 'dashboard':
        return 'bg-purple-100 text-purple-800';
      case 'review':
        return 'bg-purple-200 text-purple-900';
      case 'mobile':
        return 'bg-gray-100 text-gray-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  const getComplexityColor = (complexity: string) => {
    switch (complexity) {
      case 'simple':
        return 'bg-purple-50 text-purple-600';
      case 'medium':
        return 'bg-purple-100 text-purple-700';
      case 'complex':
        return 'bg-purple-200 text-purple-800';
      default:
        return 'bg-gray-100 text-gray-700';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'form':
        return FileText;
      case 'dashboard':
        return BarChart3;
      case 'review':
        return Eye;
      case 'mobile':
        return Smartphone;
      default:
        return Layout;
    }
  };

  const averageAutomation = Math.round(
    marketplaceInterfaceTemplates.reduce(
      (sum, template) => sum + (100 - template.automationLevel),
      0
    ) / marketplaceInterfaceTemplates.length
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Layout className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">Interface Design Studio</h3>
              <p className="text-gray-600">
                Generated interfaces based on extracted marketplace requirements
              </p>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <Button
              onClick={() => setViewMode('grid')}
              variant={viewMode === 'grid' ? 'primary' : 'outline'}
              size="icon"
              className="h-10 w-10"
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setViewMode('list')}
              variant={viewMode === 'list' ? 'primary' : 'outline'}
              size="icon"
              className="h-10 w-10"
            >
              <FileText className="w-4 h-4" />
            </Button>
          </div>
        </div>

        {/* Interface Metrics */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">
              {marketplaceInterfaceTemplates.length}
            </div>
            <div className="text-sm text-gray-600">Generated Interfaces</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-500">{averageAutomation}%</div>
            <div className="text-sm text-gray-600">Avg Automation</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">7</div>
            <div className="text-sm text-gray-600">User Roles</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-700">4</div>
            <div className="text-sm text-gray-600">Interface Types</div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center space-x-4 overflow-x-auto">
        {categories.map((category) => {
          const Icon = category.icon;
          return (
            <Button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              variant={selectedCategory === category.id ? 'outline' : 'ghost'}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors whitespace-nowrap justify-start h-auto ${
                selectedCategory === category.id
                  ? 'border-purple-500 bg-purple-50 text-purple-700'
                  : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="font-medium">{category.name}</span>
              <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">
                {category.count}
              </span>
            </Button>
          );
        })}
      </div>

      {/* Interface Templates */}
      <div
        className={
          viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6' : 'space-y-4'
        }
      >
        {filteredTemplates.map((template) => {
          const CategoryIcon = getCategoryIcon(template.category);
          const isSelected = selectedTemplate?.id === template.id;

          return (
            <div
              key={template.id}
              className={`bg-white border border-gray-200 rounded-lg overflow-hidden hover:border-purple-300 transition-colors ${viewMode === 'list' ? 'p-4' : ''}`}
            >
              {viewMode === 'grid' && (
                <div className="p-4 bg-gray-50 border-b">
                  <div className="w-full h-32 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                    <CategoryIcon className="w-12 h-12 text-gray-400" />
                  </div>
                </div>
              )}

              <div className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-1">
                      {viewMode === 'list' && <CategoryIcon className="w-4 h-4 text-gray-600" />}
                      <h4 className="font-semibold text-gray-900">{template.name}</h4>
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${getCategoryColor(template.category)}`}
                      >
                        {template.category}
                      </span>
                    </div>
                    <p className="text-gray-600 text-sm mb-2">{template.description}</p>

                    <div className="flex items-center space-x-2 mb-2">
                      <span
                        className={`px-2 py-1 text-xs font-medium rounded ${getComplexityColor(template.complexity)}`}
                      >
                        {template.complexity}
                      </span>
                      <span className="text-xs text-gray-500">
                        {100 - template.automationLevel}% automated
                      </span>
                    </div>

                    <div className="text-xs text-gray-500">For: {template.userRole}</div>
                  </div>
                  <Button
                    onClick={() => setSelectedTemplate(isSelected ? null : template)}
                    variant="outline"
                    size="sm"
                    className="ml-4"
                  >
                    {isSelected ? 'Hide' : 'View'}
                  </Button>
                </div>

                {/* Marketplace Use Case */}
                <div className="bg-purple-50 border border-purple-200 rounded p-3 mb-3">
                  <h5 className="text-sm font-medium text-purple-900 mb-1">Marketplace Use Case</h5>
                  <p className="text-sm text-purple-700">{template.marketplaceUseCase}</p>
                </div>

                {/* Key Features Preview */}
                <div className="space-y-1">
                  <h5 className="text-sm font-medium text-gray-700">Key Features:</h5>
                  <ul className="text-sm text-gray-600">
                    {template.features.slice(0, 3).map((feature, index) => (
                      <li key={index} className="flex items-start">
                        <span className="w-1 h-1 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                        {feature}
                      </li>
                    ))}
                    {template.features.length > 3 && (
                      <li className="text-gray-500 text-xs">
                        +{template.features.length - 3} more features
                      </li>
                    )}
                  </ul>
                </div>

                {/* Expanded Details */}
                {isSelected && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-gray-200"
                  >
                    <div className="space-y-4">
                      {/* All Features */}
                      <div>
                        <h5 className="font-medium text-gray-900 mb-2">Complete Feature Set</h5>
                        <ul className="space-y-1">
                          {template.features.map((feature, index) => (
                            <li key={index} className="text-sm text-purple-600 flex items-start">
                              <CheckCircle className="w-3 h-3 mt-1 mr-2 flex-shrink-0" />
                              {feature}
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Generated From */}
                      <div>
                        <h5 className="font-medium text-gray-900 mb-2">Generated From</h5>
                        <div className="flex flex-wrap gap-2">
                          {template.generatedFrom.map((source, index) => (
                            <span
                              key={index}
                              className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs"
                            >
                              {source}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Automation Level */}
                      <div className="p-3 bg-gray-50 rounded">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700">
                            UI Automation Level
                          </span>
                          <span className="text-sm text-gray-600">
                            {100 - template.automationLevel}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-purple-500 h-2 rounded-full"
                            style={{ width: `${100 - template.automationLevel}%` }}
                          />
                        </div>
                        <div className="text-xs text-gray-500 mt-1">
                          {template.automationLevel}% requires manual input/review
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Design Generation Summary */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
        <h4 className="font-semibold text-purple-900 mb-4">Interface Generation Summary</h4>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
          <div>
            <h5 className="font-medium text-purple-800 mb-2">Generation Process</h5>
            <ul className="space-y-1 text-purple-700">
              <li>• Interfaces generated from extracted requirements</li>
              <li>• Marketplace-specific workflow optimization</li>
              <li>• Role-based UI customization</li>
              <li>• Automation-first design approach</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-purple-800 mb-2">Marketplace Integration</h5>
            <ul className="space-y-1 text-purple-700">
              <li>• Category hierarchy navigation</li>
              <li>• Brand Registry system integration</li>
              <li>• Search optimization features</li>
              <li>• Regulatory compliance tools</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-purple-800 mb-2">User Experience</h5>
            <ul className="space-y-1 text-purple-700">
              <li>• Role-specific interface optimization</li>
              <li>• Mobile-responsive design</li>
              <li>• Real-time collaboration features</li>
              <li>• Automated quality validation</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmazonInterfaceDesign;

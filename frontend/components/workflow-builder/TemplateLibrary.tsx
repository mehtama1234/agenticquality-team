import React, { useState } from 'react';

import {
  Activity,
  BarChart3,
  Brain,
  Clock,
  Database,
  DollarSign,
  FileText,
  Search,
  Shield,
  Star,
  Stethoscope,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { ScrollArea } from '../ui/scroll-area';

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  complexity: 'simple' | 'advanced' | 'expert';
  blockCount: number;
  accuracy: string;
  icon: React.ComponentType<any>;
  tags: string[];
}

const workflowTemplates: WorkflowTemplate[] = [
  {
    id: 'quality-dimension',
    name: 'Quality Dimension',
    description: 'Medical annotation quality control with multi-expert validation',
    category: 'Medical & Healthcare',
    complexity: 'expert',
    blockCount: 7,
    accuracy: '96.5%',
    icon: Stethoscope,
    tags: ['medical', 'validation', 'quality'],
  },
  {
    id: 'financial-compliance',
    name: 'Financial Compliance',
    description: 'Regulatory compliance monitoring for financial documents',
    category: 'Financial Services',
    complexity: 'advanced',
    blockCount: 11,
    accuracy: '94.2%',
    icon: DollarSign,
    tags: ['finance', 'compliance', 'monitoring'],
  },
  {
    id: 'customer-intelligence',
    name: 'Customer Intelligence',
    description: 'Customer feedback analysis and sentiment tracking',
    category: 'Customer Experience',
    complexity: 'simple',
    blockCount: 5,
    accuracy: '92.8%',
    icon: Users,
    tags: ['customer', 'sentiment', 'feedback'],
  },
  {
    id: 'predictive-quality',
    name: 'Predictive Quality',
    description: 'Predictive quality monitoring with real-time alerts',
    category: 'Quality Assurance',
    complexity: 'advanced',
    blockCount: 8,
    accuracy: '95.1%',
    icon: TrendingUp,
    tags: ['predictive', 'quality', 'alerts'],
  },
  {
    id: 'content-moderation',
    name: 'Content Moderation',
    description: 'Automated content safety and moderation pipeline',
    category: 'Content Safety',
    complexity: 'advanced',
    blockCount: 6,
    accuracy: '93.7%',
    icon: Shield,
    tags: ['content', 'moderation', 'safety'],
  },
  {
    id: 'document-intelligence',
    name: 'Document Intelligence',
    description: 'Extract insights from unstructured documents',
    category: 'Document Processing',
    complexity: 'expert',
    blockCount: 9,
    accuracy: '94.9%',
    icon: FileText,
    tags: ['documents', 'extraction', 'intelligence'],
  },
  {
    id: 'anomaly-detection',
    name: 'Anomaly Detection',
    description: 'Real-time anomaly detection and alerting system',
    category: 'Monitoring',
    complexity: 'advanced',
    blockCount: 7,
    accuracy: '96.2%',
    icon: Activity,
    tags: ['anomaly', 'detection', 'monitoring'],
  },
  {
    id: 'performance-optimization',
    name: 'Performance Optimization',
    description: 'Automated performance monitoring and optimization',
    category: 'Performance',
    complexity: 'expert',
    blockCount: 10,
    accuracy: '95.8%',
    icon: Zap,
    tags: ['performance', 'optimization', 'monitoring'],
  },
];

const categories = [
  'All Categories',
  'Medical & Healthcare',
  'Financial Services',
  'Customer Experience',
  'Quality Assurance',
  'Content Safety',
  'Document Processing',
  'Monitoring',
  'Performance',
];

const complexityColors = {
  simple: 'bg-purple-100 text-purple-700 border-purple-200',
  advanced: 'bg-purple-100 text-purple-400 border-purple-200',
  expert: 'bg-purple-100 text-purple-700 border-purple-200',
};

interface TemplateLibraryProps {
  onSelectTemplate: (template: any) => void;
}

export function TemplateLibrary({ onSelectTemplate }: TemplateLibraryProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All Categories');

  const filteredTemplates = workflowTemplates.filter((template) => {
    const matchesSearch =
      template.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      template.tags.some((tag) => tag.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesCategory =
      selectedCategory === 'All Categories' || template.category === selectedCategory;

    return matchesSearch && matchesCategory;
  });

  const getTemplateWorkflowData = (templateId: string) => {
    switch (templateId) {
      case 'quality-dimension':
        return {
          nodes: [
            {
              id: 'data-intake',
              type: 'workflowBlock',
              position: { x: 100, y: 200 },
              data: {
                label: 'Medical Data Intake',
                category: 'input',
                description: 'DICOM, HL7, and medical document ingestion',
                icon: 'upload',
                confidence: 100,
                accuracy: 100,
                estimatedTime: '1-2 min',
                qualityCriteria: [
                  { name: 'DICOM Compliance', score: 98, status: 'pass' },
                  { name: 'Data Completeness', score: 97, status: 'pass' },
                  { name: 'Format Validation', score: 99, status: 'pass' },
                ],
                aiAgent: true,
                humanRole: 'Data Specialist',
              },
            },
            {
              id: 'initial-annotation',
              type: 'workflowBlock',
              position: { x: 350, y: 150 },
              data: {
                label: 'Initial Annotation',
                category: 'process',
                description: 'Primary medical annotation by specialists',
                icon: 'edit',
                confidence: 94,
                accuracy: 92,
                estimatedTime: '10-20 min',
              },
            },
            {
              id: 'ai-validation',
              type: 'workflowBlock',
              position: { x: 350, y: 250 },
              data: {
                label: 'AI Quality Check',
                category: 'ai',
                description: 'ML-powered quality validation',
                icon: 'brain',
                confidence: 96,
                accuracy: 94,
                estimatedTime: '30s-1 min',
                qualityCriteria: [
                  { name: 'Model Accuracy', score: 94, status: 'pass' },
                  { name: 'Prediction Confidence', score: 96, status: 'pass' },
                  { name: 'Bias Detection', score: 89, status: 'warning' },
                ],
                aiAgent: true,
                qualityThreshold: 95,
              },
            },
            {
              id: 'expert-review',
              type: 'workflowBlock',
              position: { x: 600, y: 200 },
              data: {
                label: 'Expert Review',
                category: 'process',
                description: 'Multi-expert validation and consensus',
                icon: 'users',
                confidence: 98,
                accuracy: 97,
                estimatedTime: '15-30 min',
              },
            },
            {
              id: 'quality-scoring',
              type: 'workflowBlock',
              position: { x: 850, y: 150 },
              data: {
                label: 'Quality Scoring',
                category: 'quality',
                description: 'Automated quality dimension scoring',
                icon: 'target',
                confidence: 97,
                accuracy: 96,
                estimatedTime: '1-2 min',
                qualityCriteria: [
                  { name: 'Validation Rules', score: 99, status: 'pass' },
                  { name: 'Threshold Compliance', score: 97, status: 'pass' },
                  { name: 'Audit Trail', score: 100, status: 'pass' },
                ],
                qualityThreshold: 97,
                humanRole: 'Quality Specialist',
              },
            },
            {
              id: 'compliance-check',
              type: 'workflowBlock',
              position: { x: 850, y: 250 },
              data: {
                label: 'Compliance Check',
                category: 'quality',
                description: 'Medical standards compliance validation',
                icon: 'shield',
                confidence: 99,
                accuracy: 98,
                estimatedTime: '2-3 min',
              },
            },
            {
              id: 'final-delivery',
              type: 'workflowBlock',
              position: { x: 1100, y: 200 },
              data: {
                label: 'Quality Report',
                category: 'output',
                description: 'Comprehensive quality assessment report',
                icon: 'fileText',
                confidence: 100,
                accuracy: 99,
                estimatedTime: '1-2 min',
              },
            },
          ],
          edges: [
            {
              id: 'edge-1',
              source: 'data-intake',
              target: 'initial-annotation',
              animated: true,
              style: { stroke: '#8b5cf6', strokeWidth: 2 },
            },
            {
              id: 'edge-2',
              source: 'data-intake',
              target: 'ai-validation',
              animated: true,
              style: { stroke: '#8b5cf6', strokeWidth: 2 },
            },
            {
              id: 'edge-3',
              source: 'initial-annotation',
              target: 'expert-review',
              animated: true,
              style: { stroke: '#8b5cf6', strokeWidth: 2 },
            },
            {
              id: 'edge-4',
              source: 'ai-validation',
              target: 'expert-review',
              animated: true,
              style: { stroke: '#8b5cf6', strokeWidth: 2 },
            },
            {
              id: 'edge-5',
              source: 'expert-review',
              target: 'quality-scoring',
              animated: true,
              style: { stroke: '#8b5cf6', strokeWidth: 2 },
            },
            {
              id: 'edge-6',
              source: 'expert-review',
              target: 'compliance-check',
              animated: true,
              style: { stroke: '#8b5cf6', strokeWidth: 2 },
            },
            {
              id: 'edge-7',
              source: 'quality-scoring',
              target: 'final-delivery',
              animated: true,
              style: { stroke: '#8b5cf6', strokeWidth: 2 },
            },
            {
              id: 'edge-8',
              source: 'compliance-check',
              target: 'final-delivery',
              animated: true,
              style: { stroke: '#8b5cf6', strokeWidth: 2 },
            },
          ],
        };

      case 'financial-compliance':
        return {
          nodes: [
            {
              id: 'document-intake',
              type: 'workflowBlock',
              position: { x: 100, y: 200 },
              data: {
                label: 'Document Intake',
                category: 'input',
                description: 'Financial document ingestion',
                icon: 'upload',
                confidence: 100,
                accuracy: 100,
                estimatedTime: '1-3 min',
              },
            },
            {
              id: 'compliance-scan',
              type: 'workflowBlock',
              position: { x: 350, y: 200 },
              data: {
                label: 'Compliance Scan',
                category: 'ai',
                description: 'Automated regulatory compliance check',
                icon: 'shield',
                confidence: 94,
                accuracy: 92,
                estimatedTime: '30s-1 min',
              },
            },
            {
              id: 'risk-assessment',
              type: 'workflowBlock',
              position: { x: 600, y: 200 },
              data: {
                label: 'Risk Assessment',
                category: 'process',
                description: 'Financial risk evaluation',
                icon: 'alertTriangle',
                confidence: 96,
                accuracy: 94,
                estimatedTime: '2-5 min',
              },
            },
            {
              id: 'compliance-report',
              type: 'workflowBlock',
              position: { x: 850, y: 200 },
              data: {
                label: 'Compliance Report',
                category: 'output',
                description: 'Regulatory compliance documentation',
                icon: 'fileText',
                confidence: 100,
                accuracy: 98,
                estimatedTime: '1-2 min',
              },
            },
          ],
          edges: [
            {
              id: 'edge-1',
              source: 'document-intake',
              target: 'compliance-scan',
              animated: true,
              style: { stroke: '#10b981', strokeWidth: 2 },
            },
            {
              id: 'edge-2',
              source: 'compliance-scan',
              target: 'risk-assessment',
              animated: true,
              style: { stroke: '#10b981', strokeWidth: 2 },
            },
            {
              id: 'edge-3',
              source: 'risk-assessment',
              target: 'compliance-report',
              animated: true,
              style: { stroke: '#10b981', strokeWidth: 2 },
            },
          ],
        };

      case 'customer-intelligence':
        return {
          nodes: [
            {
              id: 'feedback-collection',
              type: 'workflowBlock',
              position: { x: 100, y: 200 },
              data: {
                label: 'Feedback Collection',
                category: 'input',
                description: 'Customer feedback data ingestion',
                icon: 'upload',
                confidence: 100,
                accuracy: 100,
                estimatedTime: '30s-1 min',
              },
            },
            {
              id: 'sentiment-analysis',
              type: 'workflowBlock',
              position: { x: 350, y: 200 },
              data: {
                label: 'Sentiment Analysis',
                category: 'ai',
                description: 'AI-powered sentiment detection',
                icon: 'brain',
                confidence: 93,
                accuracy: 91,
                estimatedTime: '10-30s',
              },
            },
            {
              id: 'insights-report',
              type: 'workflowBlock',
              position: { x: 600, y: 200 },
              data: {
                label: 'Customer Insights',
                category: 'output',
                description: 'Actionable customer intelligence',
                icon: 'fileText',
                confidence: 100,
                accuracy: 95,
                estimatedTime: '1-2 min',
              },
            },
          ],
          edges: [
            {
              id: 'edge-1',
              source: 'feedback-collection',
              target: 'sentiment-analysis',
              animated: true,
              style: { stroke: '#3b82f6', strokeWidth: 2 },
            },
            {
              id: 'edge-2',
              source: 'sentiment-analysis',
              target: 'insights-report',
              animated: true,
              style: { stroke: '#3b82f6', strokeWidth: 2 },
            },
          ],
        };

      case 'predictive-quality':
        return {
          nodes: [
            {
              id: 'data-collection',
              type: 'workflowBlock',
              position: { x: 100, y: 200 },
              data: {
                label: 'Data Collection',
                category: 'input',
                description: 'Historical quality metrics ingestion',
                icon: 'upload',
                confidence: 100,
                accuracy: 100,
                estimatedTime: '30s-1 min',
              },
            },
            {
              id: 'feature-engineering',
              type: 'workflowBlock',
              position: { x: 300, y: 150 },
              data: {
                label: 'Feature Engineering',
                category: 'ai',
                description: 'Quality pattern feature extraction',
                icon: 'brain',
                confidence: 94,
                accuracy: 92,
                estimatedTime: '1-2 min',
              },
            },
            {
              id: 'ml-training',
              type: 'workflowBlock',
              position: { x: 300, y: 250 },
              data: {
                label: 'ML Model Training',
                category: 'ai',
                description: 'Predictive model development',
                icon: 'cpu',
                confidence: 96,
                accuracy: 94,
                estimatedTime: '2-5 min',
              },
            },
            {
              id: 'prediction-engine',
              type: 'workflowBlock',
              position: { x: 550, y: 200 },
              data: {
                label: 'Prediction Engine',
                category: 'ai',
                description: 'Real-time quality prediction',
                icon: 'trendingUp',
                confidence: 95,
                accuracy: 93,
                estimatedTime: '10-30s',
              },
            },
            {
              id: 'threshold-analysis',
              type: 'workflowBlock',
              position: { x: 800, y: 150 },
              data: {
                label: 'Threshold Analysis',
                category: 'process',
                description: 'Quality threshold evaluation',
                icon: 'target',
                confidence: 97,
                accuracy: 95,
                estimatedTime: '30s-1 min',
              },
            },
            {
              id: 'alert-system',
              type: 'workflowBlock',
              position: { x: 800, y: 250 },
              data: {
                label: 'Alert System',
                category: 'output',
                description: 'Real-time quality alerts',
                icon: 'bell',
                confidence: 98,
                accuracy: 96,
                estimatedTime: '5-10s',
              },
            },
            {
              id: 'quality-dashboard',
              type: 'workflowBlock',
              position: { x: 1050, y: 150 },
              data: {
                label: 'Quality Dashboard',
                category: 'output',
                description: 'Predictive quality visualization',
                icon: 'barChart',
                confidence: 99,
                accuracy: 97,
                estimatedTime: '1-2 min',
              },
            },
            {
              id: 'continuous-learning',
              type: 'workflowBlock',
              position: { x: 1050, y: 250 },
              data: {
                label: 'Continuous Learning',
                category: 'ai',
                description: 'Model improvement feedback loop',
                icon: 'refresh',
                confidence: 95,
                accuracy: 94,
                estimatedTime: '5-10 min',
              },
            },
          ],
          edges: [
            {
              id: 'edge-1',
              source: 'data-collection',
              target: 'feature-engineering',
              animated: true,
              style: { stroke: '#059669', strokeWidth: 2 },
            },
            {
              id: 'edge-2',
              source: 'data-collection',
              target: 'ml-training',
              animated: true,
              style: { stroke: '#059669', strokeWidth: 2 },
            },
            {
              id: 'edge-3',
              source: 'feature-engineering',
              target: 'prediction-engine',
              animated: true,
              style: { stroke: '#059669', strokeWidth: 2 },
            },
            {
              id: 'edge-4',
              source: 'ml-training',
              target: 'prediction-engine',
              animated: true,
              style: { stroke: '#059669', strokeWidth: 2 },
            },
            {
              id: 'edge-5',
              source: 'prediction-engine',
              target: 'threshold-analysis',
              animated: true,
              style: { stroke: '#059669', strokeWidth: 2 },
            },
            {
              id: 'edge-6',
              source: 'prediction-engine',
              target: 'alert-system',
              animated: true,
              style: { stroke: '#059669', strokeWidth: 2 },
            },
            {
              id: 'edge-7',
              source: 'threshold-analysis',
              target: 'quality-dashboard',
              animated: true,
              style: { stroke: '#059669', strokeWidth: 2 },
            },
            {
              id: 'edge-8',
              source: 'alert-system',
              target: 'continuous-learning',
              animated: true,
              style: { stroke: '#059669', strokeWidth: 2 },
            },
          ],
        };

      case 'content-moderation':
        return {
          nodes: [
            {
              id: 'content-ingestion',
              type: 'workflowBlock',
              position: { x: 100, y: 200 },
              data: {
                label: 'Content Ingestion',
                category: 'input',
                description: 'Multi-format content input pipeline',
                icon: 'upload',
                confidence: 100,
                accuracy: 100,
                estimatedTime: '10-30s',
              },
            },
            {
              id: 'content-analysis',
              type: 'workflowBlock',
              position: { x: 350, y: 150 },
              data: {
                label: 'Content Analysis',
                category: 'ai',
                description: 'AI-powered content classification',
                icon: 'brain',
                confidence: 94,
                accuracy: 91,
                estimatedTime: '30s-1 min',
              },
            },
            {
              id: 'safety-screening',
              type: 'workflowBlock',
              position: { x: 350, y: 250 },
              data: {
                label: 'Safety Screening',
                category: 'ai',
                description: 'Automated safety violation detection',
                icon: 'shield',
                confidence: 96,
                accuracy: 93,
                estimatedTime: '20-45s',
              },
            },
            {
              id: 'human-review',
              type: 'workflowBlock',
              position: { x: 600, y: 200 },
              data: {
                label: 'Human Review',
                category: 'process',
                description: 'Expert content moderation review',
                icon: 'user',
                confidence: 98,
                accuracy: 97,
                estimatedTime: '2-10 min',
              },
            },
            {
              id: 'decision-engine',
              type: 'workflowBlock',
              position: { x: 850, y: 150 },
              data: {
                label: 'Decision Engine',
                category: 'process',
                description: 'Content approval/rejection logic',
                icon: 'checkCircle',
                confidence: 97,
                accuracy: 95,
                estimatedTime: '5-15s',
              },
            },
            {
              id: 'audit-trail',
              type: 'workflowBlock',
              position: { x: 850, y: 250 },
              data: {
                label: 'Audit Trail',
                category: 'output',
                description: 'Moderation decision logging',
                icon: 'fileText',
                confidence: 100,
                accuracy: 100,
                estimatedTime: '1-5s',
              },
            },
          ],
          edges: [
            {
              id: 'edge-1',
              source: 'content-ingestion',
              target: 'content-analysis',
              animated: true,
              style: { stroke: '#dc2626', strokeWidth: 2 },
            },
            {
              id: 'edge-2',
              source: 'content-ingestion',
              target: 'safety-screening',
              animated: true,
              style: { stroke: '#dc2626', strokeWidth: 2 },
            },
            {
              id: 'edge-3',
              source: 'content-analysis',
              target: 'human-review',
              animated: true,
              style: { stroke: '#dc2626', strokeWidth: 2 },
            },
            {
              id: 'edge-4',
              source: 'safety-screening',
              target: 'human-review',
              animated: true,
              style: { stroke: '#dc2626', strokeWidth: 2 },
            },
            {
              id: 'edge-5',
              source: 'human-review',
              target: 'decision-engine',
              animated: true,
              style: { stroke: '#dc2626', strokeWidth: 2 },
            },
            {
              id: 'edge-6',
              source: 'human-review',
              target: 'audit-trail',
              animated: true,
              style: { stroke: '#dc2626', strokeWidth: 2 },
            },
          ],
        };

      case 'document-intelligence':
        return {
          nodes: [
            {
              id: 'document-intake',
              type: 'workflowBlock',
              position: { x: 100, y: 200 },
              data: {
                label: 'Document Intake',
                category: 'input',
                description: 'Multi-format document ingestion',
                icon: 'upload',
                confidence: 100,
                accuracy: 100,
                estimatedTime: '30s-2 min',
              },
            },
            {
              id: 'ocr-processing',
              type: 'workflowBlock',
              position: { x: 300, y: 150 },
              data: {
                label: 'OCR Processing',
                category: 'ai',
                description: 'Optical character recognition',
                icon: 'scan',
                confidence: 96,
                accuracy: 94,
                estimatedTime: '1-3 min',
              },
            },
            {
              id: 'layout-analysis',
              type: 'workflowBlock',
              position: { x: 300, y: 250 },
              data: {
                label: 'Layout Analysis',
                category: 'ai',
                description: 'Document structure detection',
                icon: 'layout',
                confidence: 94,
                accuracy: 92,
                estimatedTime: '30s-1 min',
              },
            },
            {
              id: 'entity-extraction',
              type: 'workflowBlock',
              position: { x: 550, y: 150 },
              data: {
                label: 'Entity Extraction',
                category: 'ai',
                description: 'Named entity recognition',
                icon: 'search',
                confidence: 93,
                accuracy: 90,
                estimatedTime: '1-2 min',
              },
            },
            {
              id: 'relationship-mapping',
              type: 'workflowBlock',
              position: { x: 550, y: 250 },
              data: {
                label: 'Relationship Mapping',
                category: 'ai',
                description: 'Entity relationship analysis',
                icon: 'gitBranch',
                confidence: 91,
                accuracy: 88,
                estimatedTime: '2-4 min',
              },
            },
            {
              id: 'knowledge-graph',
              type: 'workflowBlock',
              position: { x: 800, y: 150 },
              data: {
                label: 'Knowledge Graph',
                category: 'process',
                description: 'Structured knowledge representation',
                icon: 'network',
                confidence: 95,
                accuracy: 93,
                estimatedTime: '1-3 min',
              },
            },
            {
              id: 'insight-generation',
              type: 'workflowBlock',
              position: { x: 800, y: 250 },
              data: {
                label: 'Insight Generation',
                category: 'ai',
                description: 'Automated insight discovery',
                icon: 'lightbulb',
                confidence: 92,
                accuracy: 89,
                estimatedTime: '2-5 min',
              },
            },
            {
              id: 'validation-review',
              type: 'workflowBlock',
              position: { x: 1050, y: 150 },
              data: {
                label: 'Validation Review',
                category: 'process',
                description: 'Expert validation of insights',
                icon: 'userCheck',
                confidence: 97,
                accuracy: 96,
                estimatedTime: '10-20 min',
              },
            },
            {
              id: 'intelligence-report',
              type: 'workflowBlock',
              position: { x: 1050, y: 250 },
              data: {
                label: 'Intelligence Report',
                category: 'output',
                description: 'Comprehensive document intelligence',
                icon: 'fileText',
                confidence: 99,
                accuracy: 97,
                estimatedTime: '2-5 min',
              },
            },
          ],
          edges: [
            {
              id: 'edge-1',
              source: 'document-intake',
              target: 'ocr-processing',
              animated: true,
              style: { stroke: '#7c3aed', strokeWidth: 2 },
            },
            {
              id: 'edge-2',
              source: 'document-intake',
              target: 'layout-analysis',
              animated: true,
              style: { stroke: '#7c3aed', strokeWidth: 2 },
            },
            {
              id: 'edge-3',
              source: 'ocr-processing',
              target: 'entity-extraction',
              animated: true,
              style: { stroke: '#7c3aed', strokeWidth: 2 },
            },
            {
              id: 'edge-4',
              source: 'layout-analysis',
              target: 'relationship-mapping',
              animated: true,
              style: { stroke: '#7c3aed', strokeWidth: 2 },
            },
            {
              id: 'edge-5',
              source: 'entity-extraction',
              target: 'knowledge-graph',
              animated: true,
              style: { stroke: '#7c3aed', strokeWidth: 2 },
            },
            {
              id: 'edge-6',
              source: 'relationship-mapping',
              target: 'insight-generation',
              animated: true,
              style: { stroke: '#7c3aed', strokeWidth: 2 },
            },
            {
              id: 'edge-7',
              source: 'knowledge-graph',
              target: 'validation-review',
              animated: true,
              style: { stroke: '#7c3aed', strokeWidth: 2 },
            },
            {
              id: 'edge-8',
              source: 'insight-generation',
              target: 'intelligence-report',
              animated: true,
              style: { stroke: '#7c3aed', strokeWidth: 2 },
            },
          ],
        };

      case 'anomaly-detection':
        return {
          nodes: [
            {
              id: 'data-streaming',
              type: 'workflowBlock',
              position: { x: 100, y: 200 },
              data: {
                label: 'Data Streaming',
                category: 'input',
                description: 'Real-time data ingestion pipeline',
                icon: 'upload',
                confidence: 100,
                accuracy: 100,
                estimatedTime: 'continuous',
              },
            },
            {
              id: 'baseline-modeling',
              type: 'workflowBlock',
              position: { x: 350, y: 150 },
              data: {
                label: 'Baseline Modeling',
                category: 'ai',
                description: 'Normal behavior pattern learning',
                icon: 'trendingUp',
                confidence: 95,
                accuracy: 93,
                estimatedTime: '2-5 min',
              },
            },
            {
              id: 'statistical-analysis',
              type: 'workflowBlock',
              position: { x: 350, y: 250 },
              data: {
                label: 'Statistical Analysis',
                category: 'ai',
                description: 'Statistical outlier detection',
                icon: 'barChart',
                confidence: 94,
                accuracy: 92,
                estimatedTime: '30s-1 min',
              },
            },
            {
              id: 'ml-detection',
              type: 'workflowBlock',
              position: { x: 600, y: 200 },
              data: {
                label: 'ML Detection',
                category: 'ai',
                description: 'Machine learning anomaly detection',
                icon: 'brain',
                confidence: 96,
                accuracy: 94,
                estimatedTime: '10-30s',
              },
            },
            {
              id: 'severity-scoring',
              type: 'workflowBlock',
              position: { x: 850, y: 150 },
              data: {
                label: 'Severity Scoring',
                category: 'process',
                description: 'Anomaly severity assessment',
                icon: 'alertTriangle',
                confidence: 97,
                accuracy: 95,
                estimatedTime: '5-15s',
              },
            },
            {
              id: 'alert-notification',
              type: 'workflowBlock',
              position: { x: 850, y: 250 },
              data: {
                label: 'Alert Notification',
                category: 'output',
                description: 'Real-time anomaly alerts',
                icon: 'bell',
                confidence: 99,
                accuracy: 97,
                estimatedTime: '1-5s',
              },
            },
            {
              id: 'forensic-analysis',
              type: 'workflowBlock',
              position: { x: 1100, y: 200 },
              data: {
                label: 'Forensic Analysis',
                category: 'process',
                description: 'Deep dive anomaly investigation',
                icon: 'search',
                confidence: 98,
                accuracy: 96,
                estimatedTime: '5-30 min',
              },
            },
          ],
          edges: [
            {
              id: 'edge-1',
              source: 'data-streaming',
              target: 'baseline-modeling',
              animated: true,
              style: { stroke: '#ea580c', strokeWidth: 2 },
            },
            {
              id: 'edge-2',
              source: 'data-streaming',
              target: 'statistical-analysis',
              animated: true,
              style: { stroke: '#ea580c', strokeWidth: 2 },
            },
            {
              id: 'edge-3',
              source: 'baseline-modeling',
              target: 'ml-detection',
              animated: true,
              style: { stroke: '#ea580c', strokeWidth: 2 },
            },
            {
              id: 'edge-4',
              source: 'statistical-analysis',
              target: 'ml-detection',
              animated: true,
              style: { stroke: '#ea580c', strokeWidth: 2 },
            },
            {
              id: 'edge-5',
              source: 'ml-detection',
              target: 'severity-scoring',
              animated: true,
              style: { stroke: '#ea580c', strokeWidth: 2 },
            },
            {
              id: 'edge-6',
              source: 'ml-detection',
              target: 'alert-notification',
              animated: true,
              style: { stroke: '#ea580c', strokeWidth: 2 },
            },
            {
              id: 'edge-7',
              source: 'severity-scoring',
              target: 'forensic-analysis',
              animated: true,
              style: { stroke: '#ea580c', strokeWidth: 2 },
            },
          ],
        };

      case 'performance-optimization':
        return {
          nodes: [
            {
              id: 'metrics-collection',
              type: 'workflowBlock',
              position: { x: 100, y: 200 },
              data: {
                label: 'Metrics Collection',
                category: 'input',
                description: 'System performance data gathering',
                icon: 'upload',
                confidence: 100,
                accuracy: 100,
                estimatedTime: 'continuous',
              },
            },
            {
              id: 'performance-profiling',
              type: 'workflowBlock',
              position: { x: 300, y: 150 },
              data: {
                label: 'Performance Profiling',
                category: 'process',
                description: 'Detailed performance analysis',
                icon: 'activity',
                confidence: 96,
                accuracy: 94,
                estimatedTime: '2-5 min',
              },
            },
            {
              id: 'bottleneck-detection',
              type: 'workflowBlock',
              position: { x: 300, y: 250 },
              data: {
                label: 'Bottleneck Detection',
                category: 'ai',
                description: 'Automated bottleneck identification',
                icon: 'alertTriangle',
                confidence: 94,
                accuracy: 92,
                estimatedTime: '1-3 min',
              },
            },
            {
              id: 'optimization-analysis',
              type: 'workflowBlock',
              position: { x: 550, y: 150 },
              data: {
                label: 'Optimization Analysis',
                category: 'ai',
                description: 'AI-powered optimization recommendations',
                icon: 'brain',
                confidence: 93,
                accuracy: 90,
                estimatedTime: '3-7 min',
              },
            },
            {
              id: 'resource-scaling',
              type: 'workflowBlock',
              position: { x: 550, y: 250 },
              data: {
                label: 'Resource Scaling',
                category: 'process',
                description: 'Automated resource allocation',
                icon: 'server',
                confidence: 97,
                accuracy: 95,
                estimatedTime: '30s-2 min',
              },
            },
            {
              id: 'code-optimization',
              type: 'workflowBlock',
              position: { x: 800, y: 150 },
              data: {
                label: 'Code Optimization',
                category: 'process',
                description: 'Automated code improvement',
                icon: 'code',
                confidence: 91,
                accuracy: 88,
                estimatedTime: '5-15 min',
              },
            },
            {
              id: 'infrastructure-tuning',
              type: 'workflowBlock',
              position: { x: 800, y: 250 },
              data: {
                label: 'Infrastructure Tuning',
                category: 'process',
                description: 'System configuration optimization',
                icon: 'settings',
                confidence: 95,
                accuracy: 93,
                estimatedTime: '2-10 min',
              },
            },
            {
              id: 'performance-validation',
              type: 'workflowBlock',
              position: { x: 1050, y: 150 },
              data: {
                label: 'Performance Validation',
                category: 'quality',
                description: 'Optimization impact measurement',
                icon: 'checkCircle',
                confidence: 98,
                accuracy: 96,
                estimatedTime: '3-8 min',
              },
            },
            {
              id: 'continuous-monitoring',
              type: 'workflowBlock',
              position: { x: 1050, y: 250 },
              data: {
                label: 'Continuous Monitoring',
                category: 'output',
                description: 'Ongoing performance tracking',
                icon: 'monitor',
                confidence: 99,
                accuracy: 97,
                estimatedTime: 'continuous',
              },
            },
            {
              id: 'optimization-report',
              type: 'workflowBlock',
              position: { x: 1300, y: 200 },
              data: {
                label: 'Optimization Report',
                category: 'output',
                description: 'Performance improvement summary',
                icon: 'fileText',
                confidence: 100,
                accuracy: 98,
                estimatedTime: '2-5 min',
              },
            },
          ],
          edges: [
            {
              id: 'edge-1',
              source: 'metrics-collection',
              target: 'performance-profiling',
              animated: true,
              style: { stroke: '#eab308', strokeWidth: 2 },
            },
            {
              id: 'edge-2',
              source: 'metrics-collection',
              target: 'bottleneck-detection',
              animated: true,
              style: { stroke: '#eab308', strokeWidth: 2 },
            },
            {
              id: 'edge-3',
              source: 'performance-profiling',
              target: 'optimization-analysis',
              animated: true,
              style: { stroke: '#eab308', strokeWidth: 2 },
            },
            {
              id: 'edge-4',
              source: 'bottleneck-detection',
              target: 'resource-scaling',
              animated: true,
              style: { stroke: '#eab308', strokeWidth: 2 },
            },
            {
              id: 'edge-5',
              source: 'optimization-analysis',
              target: 'code-optimization',
              animated: true,
              style: { stroke: '#eab308', strokeWidth: 2 },
            },
            {
              id: 'edge-6',
              source: 'resource-scaling',
              target: 'infrastructure-tuning',
              animated: true,
              style: { stroke: '#eab308', strokeWidth: 2 },
            },
            {
              id: 'edge-7',
              source: 'code-optimization',
              target: 'performance-validation',
              animated: true,
              style: { stroke: '#eab308', strokeWidth: 2 },
            },
            {
              id: 'edge-8',
              source: 'infrastructure-tuning',
              target: 'continuous-monitoring',
              animated: true,
              style: { stroke: '#eab308', strokeWidth: 2 },
            },
            {
              id: 'edge-9',
              source: 'performance-validation',
              target: 'optimization-report',
              animated: true,
              style: { stroke: '#eab308', strokeWidth: 2 },
            },
            {
              id: 'edge-10',
              source: 'continuous-monitoring',
              target: 'optimization-report',
              animated: true,
              style: { stroke: '#eab308', strokeWidth: 2 },
            },
          ],
        };

      default:
        return {
          nodes: [
            {
              id: 'start-node',
              type: 'workflowBlock',
              position: { x: 100, y: 200 },
              data: {
                label: 'Start Process',
                category: 'input',
                description: 'Begin workflow execution',
                icon: 'play',
                confidence: 100,
                accuracy: 100,
                estimatedTime: '1 min',
              },
            },
            {
              id: 'end-node',
              type: 'workflowBlock',
              position: { x: 350, y: 200 },
              data: {
                label: 'Complete Process',
                category: 'output',
                description: 'Workflow completion',
                icon: 'checkCircle',
                confidence: 100,
                accuracy: 100,
                estimatedTime: '1 min',
              },
            },
          ],
          edges: [
            {
              id: 'edge-1',
              source: 'start-node',
              target: 'end-node',
              animated: true,
              style: { stroke: '#6b7280', strokeWidth: 2 },
            },
          ],
        };
    }
  };

  const handleTemplateSelect = (template: WorkflowTemplate) => {
    // Get the actual workflow data for this template
    const workflowData = getTemplateWorkflowData(template.id);

    // Convert to format expected by onSelectTemplate
    const templateData = {
      id: template.id,
      name: template.name,
      category: template.category,
      complexity: template.complexity,
      nodes: workflowData.nodes,
      edges: workflowData.edges,
    };

    onSelectTemplate(templateData);
  };

  return (
    <div className="h-full flex flex-col bg-white border-r border-gray-200">
      {/* Header */}
      <div className="p-4 border-b border-gray-200">
        <div className="flex items-center gap-2 mb-3">
          <FileText className="w-5 h-5 text-purple-600" />
          <h3 className="font-semibold text-gray-900">Templates</h3>
        </div>

        {/* Search */}
        <div className="relative mb-3">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search templates..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 text-sm"
          />
        </div>

        {/* Category Filter */}
        <select
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          className="w-full p-2 text-sm border border-gray-200 rounded-md focus:ring-2 focus:ring-purple-500 focus:border-transparent"
        >
          {categories.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      {/* Templates List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-2">
          {filteredTemplates.map((template) => {
            const IconComponent = template.icon;
            return (
              <Card
                key={template.id}
                className="cursor-pointer hover:bg-purple-50 hover:border-purple-200 transition-all duration-200 border border-gray-200"
                onClick={() => handleTemplateSelect(template)}
              >
                <CardHeader className="pb-2">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        <IconComponent className="w-4 h-4 text-purple-600" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <CardTitle className="text-sm font-semibold text-gray-900 truncate">
                          {template.name}
                        </CardTitle>
                      </div>
                    </div>
                    <Badge className={`text-xs ${complexityColors[template.complexity]}`}>
                      {template.complexity}
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="pt-0">
                  <p className="text-xs text-gray-600 mb-3 line-clamp-2">{template.description}</p>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Database className="w-3 h-3" />
                      {template.blockCount} blocks
                    </span>
                    <span className="flex items-center gap-1 text-purple-600 font-medium">
                      <Target className="w-3 h-3" />
                      {template.accuracy}
                    </span>
                  </div>

                  <div className="mt-2 flex flex-wrap gap-1">
                    {template.tags.slice(0, 2).map((tag) => (
                      <Badge key={tag} variant="outline" className="text-xs px-1 py-0">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </ScrollArea>

      {/* Footer */}
      <div className="p-4 border-t border-gray-200">
        <Button
          variant="outline"
          size="sm"
          className="w-full text-xs hover:bg-purple-50"
          onClick={() => {
            // Clear canvas for custom workflow
            onSelectTemplate({
              id: 'custom',
              name: 'Custom Workflow',
              nodes: [],
              edges: [],
            });
          }}
        >
          <Star className="w-3 h-3 mr-1" />
          Start from Scratch
        </Button>
      </div>
    </div>
  );
}

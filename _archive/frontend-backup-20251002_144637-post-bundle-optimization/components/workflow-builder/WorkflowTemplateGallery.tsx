import React, { useCallback, useRef, useState } from 'react';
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

// Custom node types
const nodeTypes = {
  workflowBlock: WorkflowBlockNode,
};

interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: 'medical' | 'finance' | 'customer' | 'advanced' | 'quality';
  nodes: Node[];
  edges: Edge[];
  badges: string[];
  accuracy: string;
  timeReduction: string;
  compliance?: string;
  complexity: 'Simple' | 'Advanced' | 'Expert';
  useCases: string[];
}

const templates: WorkflowTemplate[] = [
  // SOPHISTICATED LINEAR PIPELINE (Featured)
  {
    id: 'sophisticated-linear-pipeline',
    name: 'Intelligence Infrastructure Pipeline',
    description:
      'Enterprise-grade AI development workflow with sequential and parallel processing stages, time tracking, and real-time monitoring',
    category: 'advanced',
    complexity: 'Expert',
    useCases: [
      'AI Development',
      'Quality Control',
      'Enterprise Processing',
      'Production Workflows',
    ],
    nodes: [
      {
        id: 'data-ingestion',
        type: 'workflowBlock',
        position: { x: 50, y: 200 },
        data: {
          label: 'Data Ingestion',
          category: 'input',
          description: 'PDF, DICOM, HL7 documents',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
          status: 'active',
          estimatedTime: '2-5 min',
        },
      },
      {
        id: 'parse-extract',
        type: 'workflowBlock',
        position: { x: 200, y: 200 },
        data: {
          label: 'Parse & Extract',
          category: 'process',
          description: 'Document structure analysis',
          icon: 'fileText',
          confidence: 94,
          accuracy: 98,
          estimatedTime: '1-3 min',
        },
      },
      {
        id: 'feature-detection',
        type: 'workflowBlock',
        position: { x: 350, y: 150 },
        data: {
          label: 'Feature Detection',
          category: 'ai',
          description: 'Identify key patterns',
          icon: 'search',
          confidence: 92,
          accuracy: 95,
          estimatedTime: '30s',
        },
      },
      {
        id: 'ai-preprocessing',
        type: 'workflowBlock',
        position: { x: 350, y: 250 },
        data: {
          label: 'AI Pre-Processing',
          category: 'ai',
          description: 'ML preparation',
          icon: 'brain',
          confidence: 96,
          accuracy: 94,
          estimatedTime: '1-2 min',
        },
      },
      {
        id: 'human-annotation',
        type: 'workflowBlock',
        position: { x: 500, y: 200 },
        data: {
          label: 'Human Annotation',
          category: 'process',
          description: 'Expert review',
          icon: 'users',
          confidence: 98,
          accuracy: 99,
          estimatedTime: '10-30 min',
        },
      },
      {
        id: 'quality-gate',
        type: 'workflowBlock',
        position: { x: 650, y: 200 },
        data: {
          label: 'Quality Gate',
          category: 'quality',
          description: 'Compliance validation',
          icon: 'shield',
          confidence: 99,
          accuracy: 99,
          estimatedTime: '30s',
        },
      },
      {
        id: 'client-delivery',
        type: 'workflowBlock',
        position: { x: 800, y: 200 },
        data: {
          label: 'Client Delivery',
          category: 'output',
          description: 'Result transmission',
          icon: 'database',
          confidence: 100,
          accuracy: 100,
          estimatedTime: '1 min',
        },
      },
    ],
    edges: [
      {
        id: 'edge-1',
        source: 'data-ingestion',
        target: 'parse-extract',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'edge-2',
        source: 'parse-extract',
        target: 'feature-detection',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'edge-3',
        source: 'parse-extract',
        target: 'ai-preprocessing',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'edge-4',
        source: 'feature-detection',
        target: 'human-annotation',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'edge-5',
        source: 'ai-preprocessing',
        target: 'human-annotation',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'edge-6',
        source: 'human-annotation',
        target: 'quality-gate',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'edge-7',
        source: 'quality-gate',
        target: 'client-delivery',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['Sequential', 'Parallel Processing', 'Time Tracking', 'Real-time'],
    accuracy: '96.5%',
    timeReduction: '75%',
    compliance: 'Enterprise Grade',
  },

  // MEDICAL & HEALTHCARE WORKFLOWS (4 templates)
  {
    id: 'medical-clinical-pipeline',
    name: 'Clinical Records Processing Pipeline',
    description:
      'End-to-end clinical document processing with AI extraction, compliance validation, and multi-modal analysis',
    category: 'medical',
    complexity: 'Expert',
    useCases: ['Clinical Notes', 'Discharge Summaries', 'Lab Reports', 'Medical Imaging'],
    nodes: [
      {
        id: 'med-clin-1',
        type: 'workflowBlock',
        position: { x: 100, y: 200 },
        data: {
          label: 'Multi-Modal Intake',
          category: 'input',
          description: 'PDF, DICOM, HL7 documents',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
          status: 'active',
        },
      },
      {
        id: 'med-clin-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Format Classifier',
          category: 'ai',
          description: 'Classify medical document types',
          icon: 'layers',
          confidence: 98,
          accuracy: 99,
        },
      },
      {
        id: 'med-clin-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'OCR + NLP Engine',
          category: 'ai',
          description: 'Medical text extraction',
          icon: 'search',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'med-clin-4',
        type: 'workflowBlock',
        position: { x: 300, y: 300 },
        data: {
          label: 'Image Analyzer',
          category: 'ai',
          description: 'Medical imaging analysis',
          icon: 'brain',
          confidence: 94,
          accuracy: 95,
        },
      },
      {
        id: 'med-clin-5',
        type: 'workflowBlock',
        position: { x: 500, y: 50 },
        data: {
          label: 'ICD-10 Mapper',
          category: 'ai',
          description: 'Medical code classification',
          icon: 'layers',
          confidence: 92,
          accuracy: 94,
        },
      },
      {
        id: 'med-clin-6',
        type: 'workflowBlock',
        position: { x: 500, y: 150 },
        data: {
          label: 'Clinical NER',
          category: 'ai',
          description: 'Named entity recognition',
          icon: 'target',
          confidence: 95,
          accuracy: 96,
        },
      },
      {
        id: 'med-clin-7',
        type: 'workflowBlock',
        position: { x: 500, y: 250 },
        data: {
          label: 'Drug Interaction Check',
          category: 'quality',
          description: 'Medication safety validation',
          icon: 'alertTriangle',
          confidence: 99,
          accuracy: 99,
        },
      },
      {
        id: 'med-clin-8',
        type: 'workflowBlock',
        position: { x: 500, y: 350 },
        data: {
          label: 'PHI Detector',
          category: 'quality',
          description: 'Protected health information check',
          icon: 'shield',
          confidence: 98,
          accuracy: 99,
        },
      },
      {
        id: 'med-clin-9',
        type: 'workflowBlock',
        position: { x: 700, y: 100 },
        data: {
          label: 'Clinical Decision Support',
          category: 'ai',
          description: 'AI-powered clinical insights',
          icon: 'brain',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'med-clin-10',
        type: 'workflowBlock',
        position: { x: 700, y: 200 },
        data: {
          label: 'HIPAA Compliance Gate',
          category: 'quality',
          description: 'Final compliance validation',
          icon: 'shield',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'med-clin-11',
        type: 'workflowBlock',
        position: { x: 700, y: 300 },
        data: {
          label: 'Audit Trail Generator',
          category: 'process',
          description: 'Compliance audit logging',
          icon: 'fileOutput',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'med-clin-12',
        type: 'workflowBlock',
        position: { x: 900, y: 200 },
        data: {
          label: 'EHR Integration Hub',
          category: 'output',
          description: 'Electronic health record system',
          icon: 'database',
          confidence: 99,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'med-clin-e1',
        source: 'med-clin-1',
        target: 'med-clin-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e2',
        source: 'med-clin-1',
        target: 'med-clin-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e3',
        source: 'med-clin-1',
        target: 'med-clin-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e4',
        source: 'med-clin-2',
        target: 'med-clin-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e5',
        source: 'med-clin-3',
        target: 'med-clin-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e6',
        source: 'med-clin-3',
        target: 'med-clin-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e7',
        source: 'med-clin-4',
        target: 'med-clin-8',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e8',
        source: 'med-clin-5',
        target: 'med-clin-9',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e9',
        source: 'med-clin-6',
        target: 'med-clin-9',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e10',
        source: 'med-clin-7',
        target: 'med-clin-10',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e11',
        source: 'med-clin-8',
        target: 'med-clin-10',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e12',
        source: 'med-clin-9',
        target: 'med-clin-11',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e13',
        source: 'med-clin-10',
        target: 'med-clin-12',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-clin-e14',
        source: 'med-clin-11',
        target: 'med-clin-12',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['HIPAA Compliant', '97.8% accuracy', 'Multi-modal', 'Real-time processing'],
    accuracy: '97.8%',
    timeReduction: '84%',
    compliance: 'HIPAA',
  },

  {
    id: 'medical-research-pipeline',
    name: 'Medical Research Data Pipeline',
    description:
      'Clinical trial and research document processing with statistical analysis and regulatory compliance',
    category: 'medical',
    complexity: 'Expert',
    useCases: ['Clinical Trials', 'Research Papers', 'FDA Submissions', 'Drug Discovery'],
    nodes: [
      {
        id: 'med-res-1',
        type: 'workflowBlock',
        position: { x: 100, y: 150 },
        data: {
          label: 'Research Data Intake',
          category: 'input',
          description: 'Clinical trial documents',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'med-res-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Protocol Analyzer',
          category: 'ai',
          description: 'Clinical protocol understanding',
          icon: 'brain',
          confidence: 93,
          accuracy: 95,
        },
      },
      {
        id: 'med-res-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Statistical Extractor',
          category: 'ai',
          description: 'Extract statistical data',
          icon: 'barChart3',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'med-res-4',
        type: 'workflowBlock',
        position: { x: 500, y: 50 },
        data: {
          label: 'FDA Compliance Check',
          category: 'quality',
          description: 'Regulatory compliance validation',
          icon: 'shield',
          confidence: 98,
          accuracy: 99,
        },
      },
      {
        id: 'med-res-5',
        type: 'workflowBlock',
        position: { x: 500, y: 150 },
        data: {
          label: 'Adverse Event Detector',
          category: 'ai',
          description: 'Safety signal detection',
          icon: 'alertTriangle',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'med-res-6',
        type: 'workflowBlock',
        position: { x: 500, y: 250 },
        data: {
          label: 'Efficacy Analyzer',
          category: 'ai',
          description: 'Treatment efficacy analysis',
          icon: 'trendingUp',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'med-res-7',
        type: 'workflowBlock',
        position: { x: 700, y: 150 },
        data: {
          label: 'Regulatory Submission',
          category: 'output',
          description: 'FDA/EMA submission package',
          icon: 'fileOutput',
          confidence: 99,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'med-res-e1',
        source: 'med-res-1',
        target: 'med-res-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-res-e2',
        source: 'med-res-1',
        target: 'med-res-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-res-e3',
        source: 'med-res-2',
        target: 'med-res-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-res-e4',
        source: 'med-res-3',
        target: 'med-res-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-res-e5',
        source: 'med-res-3',
        target: 'med-res-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-res-e6',
        source: 'med-res-4',
        target: 'med-res-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-res-e7',
        source: 'med-res-5',
        target: 'med-res-7',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'med-res-e8',
        source: 'med-res-6',
        target: 'med-res-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['FDA Ready', '95.2% accuracy', 'Statistical validation', 'Regulatory compliant'],
    accuracy: '95.2%',
    timeReduction: '76%',
    compliance: 'FDA/EMA',
  },

  {
    id: 'medical-radiology-pipeline',
    name: 'Radiology Report Processing',
    description:
      'AI-powered radiology report analysis with DICOM integration and automated diagnosis coding',
    category: 'medical',
    complexity: 'Advanced',
    useCases: ['Radiology Reports', 'DICOM Images', 'Pathology Reports', 'Medical Imaging'],
    nodes: [
      {
        id: 'med-rad-1',
        type: 'workflowBlock',
        position: { x: 100, y: 150 },
        data: {
          label: 'DICOM + Report Intake',
          category: 'input',
          description: 'Medical imaging and reports',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'med-rad-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Image AI Analyzer',
          category: 'ai',
          description: 'Medical image analysis',
          icon: 'brain',
          confidence: 89,
          accuracy: 91,
        },
      },
      {
        id: 'med-rad-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Report NLP Engine',
          category: 'ai',
          description: 'Radiology text analysis',
          icon: 'search',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'med-rad-4',
        type: 'workflowBlock',
        position: { x: 500, y: 150 },
        data: {
          label: 'Diagnosis Correlator',
          category: 'ai',
          description: 'Image-text correlation',
          icon: 'network',
          confidence: 87,
          accuracy: 89,
        },
      },
      {
        id: 'med-rad-5',
        type: 'workflowBlock',
        position: { x: 700, y: 100 },
        data: {
          label: 'Radiologist Review',
          category: 'quality',
          description: 'Human expert validation',
          icon: 'checkCircle',
          confidence: 99,
          accuracy: 99,
        },
      },
      {
        id: 'med-rad-6',
        type: 'workflowBlock',
        position: { x: 700, y: 200 },
        data: {
          label: 'PACS Integration',
          category: 'output',
          description: 'Picture archiving system',
          icon: 'database',
          confidence: 98,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'med-rad-e1',
        source: 'med-rad-1',
        target: 'med-rad-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-rad-e2',
        source: 'med-rad-1',
        target: 'med-rad-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-rad-e3',
        source: 'med-rad-2',
        target: 'med-rad-4',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'med-rad-e4',
        source: 'med-rad-3',
        target: 'med-rad-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-rad-e5',
        source: 'med-rad-4',
        target: 'med-rad-5',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'med-rad-e6',
        source: 'med-rad-4',
        target: 'med-rad-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-rad-e7',
        source: 'med-rad-5',
        target: 'med-rad-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['DICOM Ready', '91.5% accuracy', 'AI + Human validation'],
    accuracy: '91.5%',
    timeReduction: '68%',
    compliance: 'HIPAA',
  },

  {
    id: 'medical-pharmacy-pipeline',
    name: 'Pharmacy Management System',
    description: 'Prescription processing with drug interaction checking and inventory management',
    category: 'medical',
    complexity: 'Simple',
    useCases: ['Prescriptions', 'Drug Interactions', 'Inventory', 'Insurance Claims'],
    nodes: [
      {
        id: 'med-pharm-1',
        type: 'workflowBlock',
        position: { x: 100, y: 150 },
        data: {
          label: 'Prescription Intake',
          category: 'input',
          description: 'Digital prescription processing',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'med-pharm-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Drug Database Check',
          category: 'ai',
          description: 'Medication verification',
          icon: 'search',
          confidence: 98,
          accuracy: 99,
        },
      },
      {
        id: 'med-pharm-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Interaction Analyzer',
          category: 'quality',
          description: 'Drug interaction checking',
          icon: 'alertTriangle',
          confidence: 96,
          accuracy: 98,
        },
      },
      {
        id: 'med-pharm-4',
        type: 'workflowBlock',
        position: { x: 500, y: 100 },
        data: {
          label: 'Insurance Validator',
          category: 'process',
          description: 'Coverage verification',
          icon: 'shield',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'med-pharm-5',
        type: 'workflowBlock',
        position: { x: 500, y: 200 },
        data: {
          label: 'Dispensing System',
          category: 'output',
          description: 'Automated dispensing',
          icon: 'fileOutput',
          confidence: 99,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'med-pharm-e1',
        source: 'med-pharm-1',
        target: 'med-pharm-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-pharm-e2',
        source: 'med-pharm-1',
        target: 'med-pharm-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-pharm-e3',
        source: 'med-pharm-2',
        target: 'med-pharm-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-pharm-e4',
        source: 'med-pharm-3',
        target: 'med-pharm-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'med-pharm-e5',
        source: 'med-pharm-4',
        target: 'med-pharm-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['Real-time processing', '96.8% accuracy', 'Insurance integrated'],
    accuracy: '96.8%',
    timeReduction: '72%',
  },
  // FINANCIAL SERVICES WORKFLOWS (4 templates)
  {
    id: 'finance-investment-pipeline',
    name: 'Investment Document Analysis',
    description:
      'Comprehensive financial document processing with risk assessment, regulatory compliance, and market analysis',
    category: 'finance',
    complexity: 'Expert',
    useCases: ['Investment Reports', 'Financial Statements', 'Risk Analysis', 'Regulatory Filings'],
    nodes: [
      {
        id: 'fin-inv-1',
        type: 'workflowBlock',
        position: { x: 100, y: 200 },
        data: {
          label: 'Financial Doc Intake',
          category: 'input',
          description: 'PDF, Excel, regulatory filings',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'fin-inv-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Document Classifier',
          category: 'ai',
          description: 'Financial document categorization',
          icon: 'layers',
          confidence: 97,
          accuracy: 98,
        },
      },
      {
        id: 'fin-inv-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Financial Data Extractor',
          category: 'ai',
          description: 'Key metrics and figures',
          icon: 'calculator',
          confidence: 95,
          accuracy: 97,
        },
      },
      {
        id: 'fin-inv-4',
        type: 'workflowBlock',
        position: { x: 300, y: 300 },
        data: {
          label: 'Market Data Correlator',
          category: 'ai',
          description: 'Real-time market correlation',
          icon: 'trendingUp',
          confidence: 92,
          accuracy: 94,
        },
      },
      {
        id: 'fin-inv-5',
        type: 'workflowBlock',
        position: { x: 500, y: 50 },
        data: {
          label: 'Risk Assessment Engine',
          category: 'ai',
          description: 'Portfolio risk analysis',
          icon: 'alertTriangle',
          confidence: 89,
          accuracy: 91,
        },
      },
      {
        id: 'fin-inv-6',
        type: 'workflowBlock',
        position: { x: 500, y: 150 },
        data: {
          label: 'Fraud Detection',
          category: 'quality',
          description: 'Financial fraud patterns',
          icon: 'shield',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'fin-inv-7',
        type: 'workflowBlock',
        position: { x: 500, y: 250 },
        data: {
          label: 'Regulatory Compliance',
          category: 'quality',
          description: 'SEC/FINRA compliance check',
          icon: 'checkCircle',
          confidence: 98,
          accuracy: 99,
        },
      },
      {
        id: 'fin-inv-8',
        type: 'workflowBlock',
        position: { x: 500, y: 350 },
        data: {
          label: 'ESG Scorer',
          category: 'ai',
          description: 'Environmental/Social/Governance',
          icon: 'globe',
          confidence: 87,
          accuracy: 89,
        },
      },
      {
        id: 'fin-inv-9',
        type: 'workflowBlock',
        position: { x: 700, y: 100 },
        data: {
          label: 'Investment Recommender',
          category: 'ai',
          description: 'AI investment suggestions',
          icon: 'brain',
          confidence: 85,
          accuracy: 87,
        },
      },
      {
        id: 'fin-inv-10',
        type: 'workflowBlock',
        position: { x: 700, y: 200 },
        data: {
          label: 'Portfolio Optimizer',
          category: 'ai',
          description: 'Asset allocation optimization',
          icon: 'target',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'fin-inv-11',
        type: 'workflowBlock',
        position: { x: 700, y: 300 },
        data: {
          label: 'Compliance Reporter',
          category: 'process',
          description: 'Regulatory reporting',
          icon: 'fileOutput',
          confidence: 99,
          accuracy: 99,
        },
      },
      {
        id: 'fin-inv-12',
        type: 'workflowBlock',
        position: { x: 900, y: 200 },
        data: {
          label: 'Trading Platform',
          category: 'output',
          description: 'Execution management system',
          icon: 'barChart3',
          confidence: 96,
          accuracy: 98,
        },
      },
    ],
    edges: [
      {
        id: 'fin-inv-e1',
        source: 'fin-inv-1',
        target: 'fin-inv-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e2',
        source: 'fin-inv-1',
        target: 'fin-inv-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e3',
        source: 'fin-inv-1',
        target: 'fin-inv-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e4',
        source: 'fin-inv-2',
        target: 'fin-inv-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e5',
        source: 'fin-inv-3',
        target: 'fin-inv-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e6',
        source: 'fin-inv-3',
        target: 'fin-inv-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e7',
        source: 'fin-inv-4',
        target: 'fin-inv-8',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e8',
        source: 'fin-inv-5',
        target: 'fin-inv-9',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e9',
        source: 'fin-inv-6',
        target: 'fin-inv-10',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e10',
        source: 'fin-inv-7',
        target: 'fin-inv-11',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e11',
        source: 'fin-inv-8',
        target: 'fin-inv-10',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e12',
        source: 'fin-inv-9',
        target: 'fin-inv-12',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e13',
        source: 'fin-inv-10',
        target: 'fin-inv-12',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-inv-e14',
        source: 'fin-inv-11',
        target: 'fin-inv-12',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['SEC Compliant', '93.2% accuracy', 'Real-time analysis', 'ESG Integration'],
    accuracy: '93.2%',
    timeReduction: '81%',
    compliance: 'SEC/FINRA',
  },

  {
    id: 'finance-lending-pipeline',
    name: 'Automated Lending Platform',
    description:
      'End-to-end loan processing with credit scoring, document verification, and risk assessment',
    category: 'finance',
    complexity: 'Advanced',
    useCases: ['Loan Applications', 'Credit Analysis', 'Document Verification', 'Risk Assessment'],
    nodes: [
      {
        id: 'fin-lend-1',
        type: 'workflowBlock',
        position: { x: 100, y: 200 },
        data: {
          label: 'Application Intake',
          category: 'input',
          description: 'Loan application documents',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'fin-lend-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Document Verifier',
          category: 'ai',
          description: 'Income and identity verification',
          icon: 'checkCircle',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'fin-lend-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Credit Score Engine',
          category: 'ai',
          description: 'AI-powered credit analysis',
          icon: 'calculator',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'fin-lend-4',
        type: 'workflowBlock',
        position: { x: 300, y: 300 },
        data: {
          label: 'Bank Statement Analyzer',
          category: 'ai',
          description: 'Financial history analysis',
          icon: 'search',
          confidence: 93,
          accuracy: 95,
        },
      },
      {
        id: 'fin-lend-5',
        type: 'workflowBlock',
        position: { x: 500, y: 150 },
        data: {
          label: 'Risk Assessment',
          category: 'ai',
          description: 'Default probability scoring',
          icon: 'alertTriangle',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'fin-lend-6',
        type: 'workflowBlock',
        position: { x: 500, y: 250 },
        data: {
          label: 'Fraud Detection',
          category: 'quality',
          description: 'Application fraud detection',
          icon: 'shield',
          confidence: 97,
          accuracy: 98,
        },
      },
      {
        id: 'fin-lend-7',
        type: 'workflowBlock',
        position: { x: 700, y: 100 },
        data: {
          label: 'Underwriting Decision',
          category: 'ai',
          description: 'Automated loan decision',
          icon: 'brain',
          confidence: 89,
          accuracy: 91,
        },
      },
      {
        id: 'fin-lend-8',
        type: 'workflowBlock',
        position: { x: 700, y: 200 },
        data: {
          label: 'Terms Generator',
          category: 'process',
          description: 'Loan terms and conditions',
          icon: 'fileOutput',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'fin-lend-9',
        type: 'workflowBlock',
        position: { x: 700, y: 300 },
        data: {
          label: 'Compliance Check',
          category: 'quality',
          description: 'Regulatory compliance',
          icon: 'checkCircle',
          confidence: 99,
          accuracy: 99,
        },
      },
      {
        id: 'fin-lend-10',
        type: 'workflowBlock',
        position: { x: 900, y: 200 },
        data: {
          label: 'Loan Management',
          category: 'output',
          description: 'Origination system',
          icon: 'database',
          confidence: 98,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'fin-lend-e1',
        source: 'fin-lend-1',
        target: 'fin-lend-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e2',
        source: 'fin-lend-1',
        target: 'fin-lend-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e3',
        source: 'fin-lend-1',
        target: 'fin-lend-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e4',
        source: 'fin-lend-2',
        target: 'fin-lend-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e5',
        source: 'fin-lend-3',
        target: 'fin-lend-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e6',
        source: 'fin-lend-4',
        target: 'fin-lend-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e7',
        source: 'fin-lend-5',
        target: 'fin-lend-7',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e8',
        source: 'fin-lend-5',
        target: 'fin-lend-8',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e9',
        source: 'fin-lend-6',
        target: 'fin-lend-9',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e10',
        source: 'fin-lend-7',
        target: 'fin-lend-10',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e11',
        source: 'fin-lend-8',
        target: 'fin-lend-10',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-lend-e12',
        source: 'fin-lend-9',
        target: 'fin-lend-10',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['Automated underwriting', '94.1% accuracy', 'Real-time decisions'],
    accuracy: '94.1%',
    timeReduction: '79%',
  },

  {
    id: 'finance-trading-pipeline',
    name: 'Algorithmic Trading System',
    description:
      'High-frequency trading with market analysis, risk management, and automated execution',
    category: 'finance',
    complexity: 'Expert',
    useCases: [
      'Market Analysis',
      'Trading Strategies',
      'Risk Management',
      'Portfolio Optimization',
    ],
    nodes: [
      {
        id: 'fin-trade-1',
        type: 'workflowBlock',
        position: { x: 100, y: 200 },
        data: {
          label: 'Market Data Feed',
          category: 'input',
          description: 'Real-time market data',
          icon: 'globe',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'fin-trade-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Technical Analyzer',
          category: 'ai',
          description: 'Chart pattern recognition',
          icon: 'trendingUp',
          confidence: 87,
          accuracy: 89,
        },
      },
      {
        id: 'fin-trade-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Sentiment Analyzer',
          category: 'ai',
          description: 'News and social sentiment',
          icon: 'brain',
          confidence: 85,
          accuracy: 87,
        },
      },
      {
        id: 'fin-trade-4',
        type: 'workflowBlock',
        position: { x: 300, y: 300 },
        data: {
          label: 'Volume Predictor',
          category: 'ai',
          description: 'Trading volume prediction',
          icon: 'barChart3',
          confidence: 83,
          accuracy: 85,
        },
      },
      {
        id: 'fin-trade-5',
        type: 'workflowBlock',
        position: { x: 500, y: 100 },
        data: {
          label: 'Strategy Engine',
          category: 'ai',
          description: 'Trading strategy selection',
          icon: 'cpu',
          confidence: 89,
          accuracy: 91,
        },
      },
      {
        id: 'fin-trade-6',
        type: 'workflowBlock',
        position: { x: 500, y: 200 },
        data: {
          label: 'Risk Calculator',
          category: 'quality',
          description: 'Position risk assessment',
          icon: 'alertTriangle',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'fin-trade-7',
        type: 'workflowBlock',
        position: { x: 500, y: 300 },
        data: {
          label: 'Portfolio Manager',
          category: 'ai',
          description: 'Portfolio optimization',
          icon: 'target',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'fin-trade-8',
        type: 'workflowBlock',
        position: { x: 700, y: 200 },
        data: {
          label: 'Execution Engine',
          category: 'output',
          description: 'Automated trade execution',
          icon: 'zap',
          confidence: 96,
          accuracy: 98,
        },
      },
    ],
    edges: [
      {
        id: 'fin-trade-e1',
        source: 'fin-trade-1',
        target: 'fin-trade-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-trade-e2',
        source: 'fin-trade-1',
        target: 'fin-trade-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-trade-e3',
        source: 'fin-trade-1',
        target: 'fin-trade-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-trade-e4',
        source: 'fin-trade-2',
        target: 'fin-trade-5',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'fin-trade-e5',
        source: 'fin-trade-3',
        target: 'fin-trade-5',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'fin-trade-e6',
        source: 'fin-trade-4',
        target: 'fin-trade-6',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'fin-trade-e7',
        source: 'fin-trade-5',
        target: 'fin-trade-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-trade-e8',
        source: 'fin-trade-6',
        target: 'fin-trade-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-trade-e9',
        source: 'fin-trade-7',
        target: 'fin-trade-8',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['High-frequency trading', '88.7% accuracy', 'Real-time execution'],
    accuracy: '88.7%',
    timeReduction: '95%',
  },

  {
    id: 'finance-compliance-pipeline',
    name: 'Financial Compliance Monitor',
    description: 'Regulatory compliance monitoring with transaction analysis and reporting',
    category: 'finance',
    complexity: 'Simple',
    useCases: [
      'AML Monitoring',
      'KYC Verification',
      'Transaction Monitoring',
      'Regulatory Reporting',
    ],
    nodes: [
      {
        id: 'fin-comp-1',
        type: 'workflowBlock',
        position: { x: 100, y: 150 },
        data: {
          label: 'Transaction Monitor',
          category: 'input',
          description: 'Real-time transaction feed',
          icon: 'globe',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'fin-comp-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'AML Scanner',
          category: 'ai',
          description: 'Anti-money laundering detection',
          icon: 'shield',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'fin-comp-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Sanctions Checker',
          category: 'quality',
          description: 'Sanctions list verification',
          icon: 'checkCircle',
          confidence: 99,
          accuracy: 99,
        },
      },
      {
        id: 'fin-comp-4',
        type: 'workflowBlock',
        position: { x: 500, y: 100 },
        data: {
          label: 'Risk Assessor',
          category: 'ai',
          description: 'Customer risk profiling',
          icon: 'alertTriangle',
          confidence: 93,
          accuracy: 95,
        },
      },
      {
        id: 'fin-comp-5',
        type: 'workflowBlock',
        position: { x: 500, y: 200 },
        data: {
          label: 'Regulatory Reporter',
          category: 'output',
          description: 'SAR and CTR reporting',
          icon: 'fileOutput',
          confidence: 98,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'fin-comp-e1',
        source: 'fin-comp-1',
        target: 'fin-comp-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-comp-e2',
        source: 'fin-comp-1',
        target: 'fin-comp-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-comp-e3',
        source: 'fin-comp-2',
        target: 'fin-comp-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-comp-e4',
        source: 'fin-comp-3',
        target: 'fin-comp-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-comp-e5',
        source: 'fin-comp-4',
        target: 'fin-comp-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['AML Compliant', '96.8% accuracy', 'Real-time monitoring'],
    accuracy: '96.8%',
    timeReduction: '74%',
  },

  // QUALITY DIMENSION MEASUREMENT & VALIDATION WORKFLOW
  {
    id: 'quality-dimension-flow',
    name: 'Quality Dimension Measurement & Validation',
    description:
      'Complete quality dimension workflow with measurement, validation, and certification',
    category: 'quality',
    complexity: 'Advanced',
    useCases: ['Quality Assurance', 'Compliance', 'Data Pipeline', 'Enterprise QA'],
    nodes: [
      {
        id: 'qd-1',
        type: 'workflowBlock',
        position: { x: 50, y: 200 },
        data: {
          label: 'Data Ingestion',
          category: 'input',
          description: 'Multi-format data intake',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'qd-2',
        type: 'workflowBlock',
        position: { x: 200, y: 200 },
        data: {
          label: 'Guideline Extraction',
          category: 'quality',
          description: 'Extract requirements via MoE',
          icon: 'shield',
          confidence: 95,
          accuracy: 96,
          moeExperts: [
            { name: 'Doc Parser', role: 'Structure Analysis', type: 'extraction', confidence: 94 },
            {
              name: 'Schema Validator',
              role: 'Format Validation',
              type: 'extraction',
              confidence: 96,
            },
            {
              name: 'Field Identifier',
              role: 'Field Detection',
              type: 'extraction',
              confidence: 92,
            },
            { name: 'Medical Expert', role: 'Medical Terms', type: 'domain', confidence: 98 },
            { name: 'Compliance Check', role: 'HIPAA Rules', type: 'domain', confidence: 99 },
            { name: 'Accuracy Monitor', role: 'Accuracy Check', type: 'quality', confidence: 95 },
            { name: 'Completeness Check', role: 'Field Coverage', type: 'quality', confidence: 97 },
            {
              name: 'Threshold Monitor',
              role: 'Quality Gates',
              type: 'validation',
              confidence: 94,
            },
          ],
          consensusLevel: 95,
          expertCount: 8,
        },
      },
      {
        id: 'qd-3',
        type: 'workflowBlock',
        position: { x: 350, y: 100 },
        data: {
          label: 'Measure Accuracy',
          category: 'quality',
          description: 'Statistical comparison vs ground truth',
          icon: 'target',
          confidence: 95,
          accuracy: 97,
          qualityDimension: 'Accuracy',
          measurementMethod: 'Statistical comparison',
        },
      },
      {
        id: 'qd-4',
        type: 'workflowBlock',
        position: { x: 350, y: 200 },
        data: {
          label: 'Measure Completeness',
          category: 'quality',
          description: 'Field coverage analysis',
          icon: 'checkCircle',
          confidence: 98,
          accuracy: 99,
          qualityDimension: 'Completeness',
          measurementMethod: 'Field coverage',
        },
      },
      {
        id: 'qd-5',
        type: 'workflowBlock',
        position: { x: 350, y: 300 },
        data: {
          label: 'Measure Consistency',
          category: 'quality',
          description: "Cohen's Kappa coefficient",
          icon: 'activity',
          confidence: 90,
          accuracy: 92,
          qualityDimension: 'Consistency',
          measurementMethod: "Cohen's Kappa",
        },
      },
      {
        id: 'qd-6',
        type: 'workflowBlock',
        position: { x: 500, y: 150 },
        data: {
          label: 'Quality Review Decision',
          category: 'quality',
          description: 'MoE consensus on quality',
          icon: 'activity',
          confidence: 95,
          automationLevel: 100,
          moeExperts: [
            {
              name: 'Accuracy Validator',
              role: 'Accuracy Assessment',
              type: 'validation',
              confidence: 96,
            },
            {
              name: 'Completeness Checker',
              role: 'Field Verification',
              type: 'validation',
              confidence: 98,
            },
            {
              name: 'Consistency Monitor',
              role: 'Data Consistency',
              type: 'validation',
              confidence: 94,
            },
            {
              name: 'Compliance Validator',
              role: 'Regulatory Check',
              type: 'validation',
              confidence: 99,
            },
            { name: 'Quality Assessor', role: 'Overall Quality', type: 'quality', confidence: 95 },
            { name: 'Risk Analyzer', role: 'Risk Assessment', type: 'quality', confidence: 93 },
          ],
          consensusLevel: 96,
          expertCount: 6,
        },
      },
      {
        id: 'qd-7',
        type: 'workflowBlock',
        position: { x: 650, y: 100 },
        data: {
          label: 'Human Quality Review',
          category: 'quality',
          description: 'Expert validation',
          icon: 'users',
          accuracy: 99,
          automationLevel: 0,
          humanRole: 'Quality Expert',
        },
      },
      {
        id: 'qd-8',
        type: 'workflowBlock',
        position: { x: 650, y: 200 },
        data: {
          label: 'Validate Accuracy',
          category: 'quality',
          description: 'Ensure ≥95% threshold',
          icon: 'checkCircle2',
          confidence: 98,
          qualityThreshold: 95,
        },
      },
      {
        id: 'qd-9',
        type: 'workflowBlock',
        position: { x: 650, y: 300 },
        data: {
          label: 'Validate Compliance',
          category: 'quality',
          description: 'Ensure 100% regulatory compliance',
          icon: 'shield',
          confidence: 100,
          qualityThreshold: 100,
        },
      },
      {
        id: 'qd-10',
        type: 'workflowBlock',
        position: { x: 800, y: 200 },
        data: {
          label: 'Final Quality Certification',
          category: 'quality',
          description: 'Issue quality certificate',
          icon: 'checkCircle',
          confidence: 98,
          accuracy: 99,
          automationLevel: 95,
          qualityAgent: 'Certification System',
        },
      },
      {
        id: 'qd-11',
        type: 'workflowBlock',
        position: { x: 950, y: 200 },
        data: {
          label: 'Client Delivery',
          category: 'output',
          description: 'Certified data delivery',
          icon: 'database',
          confidence: 100,
          accuracy: 100,
        },
      },
    ],
    edges: [
      { id: 'qd-e1', source: 'qd-1', target: 'qd-2', animated: true },
      { id: 'qd-e2', source: 'qd-2', target: 'qd-3', animated: true },
      { id: 'qd-e3', source: 'qd-2', target: 'qd-4', animated: true },
      { id: 'qd-e4', source: 'qd-2', target: 'qd-5', animated: true },
      { id: 'qd-e5', source: 'qd-3', target: 'qd-6', animated: true },
      { id: 'qd-e6', source: 'qd-4', target: 'qd-6', animated: true },
      { id: 'qd-e7', source: 'qd-5', target: 'qd-6', animated: true },
      { id: 'qd-e8', source: 'qd-6', target: 'qd-7', animated: true, label: 'Needs Review' },
      { id: 'qd-e9', source: 'qd-6', target: 'qd-8', animated: true },
      { id: 'qd-e10', source: 'qd-7', target: 'qd-8', animated: true },
      { id: 'qd-e11', source: 'qd-8', target: 'qd-9', animated: true },
      { id: 'qd-e12', source: 'qd-9', target: 'qd-10', animated: true },
      { id: 'qd-e13', source: 'qd-10', target: 'qd-11', animated: true },
    ],
    badges: ['Quality Dimensions', '98% accuracy', 'Compliance Ready', 'Human-in-loop'],
    accuracy: '98%',
    timeReduction: '75%',
    compliance: 'HIPAA, PCI, SOC2',
  },

  // QUALITY ASSURANCE WORKFLOWS (3 templates)
  {
    id: 'advanced-quality',
    name: 'Advanced Quality Assurance Workflow',
    description:
      'Multi-layer quality validation with real-time error detection and auto-correction',
    category: 'quality',
    complexity: 'Expert',
    useCases: ['Critical Documents', 'Regulatory Compliance', 'High-Stakes Analysis'],
    nodes: [
      {
        id: 'qa-1',
        type: 'workflowBlock',
        position: { x: 100, y: 200 },
        data: {
          label: 'Multi-format Input',
          category: 'input',
          description: 'Accept PDF, images, and text',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'qa-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Format Detector',
          category: 'process',
          description: 'Identify document format',
          icon: 'layers',
          confidence: 98,
          accuracy: 99,
        },
      },
      {
        id: 'qa-3',
        type: 'workflowBlock',
        position: { x: 300, y: 300 },
        data: {
          label: 'Content Validator',
          category: 'quality',
          description: 'Initial content validation',
          icon: 'checkCircle',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'qa-4',
        type: 'workflowBlock',
        position: { x: 500, y: 50 },
        data: {
          label: 'AI Smart Extractor',
          category: 'ai',
          description: 'Advanced ML extraction',
          icon: 'brain',
          confidence: 95,
          accuracy: 96,
        },
      },
      {
        id: 'qa-5',
        type: 'workflowBlock',
        position: { x: 500, y: 200 },
        data: {
          label: 'Dual Verification',
          category: 'quality',
          description: 'Human + AI verification',
          icon: 'shield',
          confidence: 99,
          accuracy: 99,
        },
      },
      {
        id: 'qa-6',
        type: 'workflowBlock',
        position: { x: 500, y: 350 },
        data: {
          label: 'Error Detector',
          category: 'quality',
          description: 'Real-time error detection',
          icon: 'alertTriangle',
          confidence: 93,
          accuracy: 94,
        },
      },
      {
        id: 'qa-7',
        type: 'workflowBlock',
        position: { x: 700, y: 150 },
        data: {
          label: 'Auto-Corrector',
          category: 'ai',
          description: 'Automatic error correction',
          icon: 'refreshCw',
          confidence: 89,
          accuracy: 91,
        },
      },
      {
        id: 'qa-8',
        type: 'workflowBlock',
        position: { x: 700, y: 300 },
        data: {
          label: 'Final Quality Gate',
          category: 'quality',
          description: 'Final validation checkpoint',
          icon: 'target',
          confidence: 99,
          accuracy: 99,
        },
      },
      {
        id: 'qa-9',
        type: 'workflowBlock',
        position: { x: 900, y: 200 },
        data: {
          label: 'Multi-Output Hub',
          category: 'output',
          description: 'Database, API, and reports',
          icon: 'barChart3',
          confidence: 100,
          accuracy: 100,
        },
      },
    ],
    edges: [
      {
        id: 'qa-e1',
        source: 'qa-1',
        target: 'qa-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qa-e2',
        source: 'qa-1',
        target: 'qa-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qa-e3',
        source: 'qa-2',
        target: 'qa-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qa-e4',
        source: 'qa-2',
        target: 'qa-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qa-e5',
        source: 'qa-3',
        target: 'qa-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qa-e6',
        source: 'qa-4',
        target: 'qa-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qa-e7',
        source: 'qa-5',
        target: 'qa-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qa-e8',
        source: 'qa-6',
        target: 'qa-8',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'qa-e9',
        source: 'qa-7',
        target: 'qa-8',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qa-e10',
        source: 'qa-8',
        target: 'qa-9',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['99.1% accuracy', 'Multi-layer validation', '85% automation'],
    accuracy: '99.1%',
    timeReduction: '85%',
    compliance: 'SOC2',
  },

  {
    id: 'quality-realtime-pipeline',
    name: 'Real-Time Quality Monitoring',
    description: 'Live quality monitoring with instant alerts and automated response systems',
    category: 'quality',
    complexity: 'Advanced',
    useCases: ['Live Monitoring', 'Instant Alerts', 'Automated Response', 'Quality Dashboards'],
    nodes: [
      {
        id: 'qual-rt-1',
        type: 'workflowBlock',
        position: { x: 100, y: 200 },
        data: {
          label: 'Live Data Stream',
          category: 'input',
          description: 'Real-time data ingestion',
          icon: 'globe',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'qual-rt-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Quality Sensor',
          category: 'quality',
          description: 'Real-time quality detection',
          icon: 'target',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'qual-rt-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Anomaly Detector',
          category: 'ai',
          description: 'Real-time anomaly detection',
          icon: 'alertTriangle',
          confidence: 93,
          accuracy: 95,
        },
      },
      {
        id: 'qual-rt-4',
        type: 'workflowBlock',
        position: { x: 300, y: 300 },
        data: {
          label: 'Threshold Monitor',
          category: 'quality',
          description: 'Quality threshold tracking',
          icon: 'barChart3',
          confidence: 98,
          accuracy: 99,
        },
      },
      {
        id: 'qual-rt-5',
        type: 'workflowBlock',
        position: { x: 500, y: 150 },
        data: {
          label: 'Alert Generator',
          category: 'process',
          description: 'Intelligent alert system',
          icon: 'zap',
          confidence: 95,
          accuracy: 96,
        },
      },
      {
        id: 'qual-rt-6',
        type: 'workflowBlock',
        position: { x: 500, y: 250 },
        data: {
          label: 'Auto-Response',
          category: 'ai',
          description: 'Automated quality response',
          icon: 'refreshCw',
          confidence: 89,
          accuracy: 91,
        },
      },
      {
        id: 'qual-rt-7',
        type: 'workflowBlock',
        position: { x: 700, y: 200 },
        data: {
          label: 'Quality Dashboard',
          category: 'output',
          description: 'Live quality metrics',
          icon: 'barChart3',
          confidence: 99,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'qual-rt-e1',
        source: 'qual-rt-1',
        target: 'qual-rt-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-rt-e2',
        source: 'qual-rt-1',
        target: 'qual-rt-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-rt-e3',
        source: 'qual-rt-1',
        target: 'qual-rt-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-rt-e4',
        source: 'qual-rt-2',
        target: 'qual-rt-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-rt-e5',
        source: 'qual-rt-3',
        target: 'qual-rt-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-rt-e6',
        source: 'qual-rt-4',
        target: 'qual-rt-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-rt-e7',
        source: 'qual-rt-5',
        target: 'qual-rt-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-rt-e8',
        source: 'qual-rt-6',
        target: 'qual-rt-7',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
    ],
    badges: ['Real-time monitoring', '96.3% accuracy', 'Instant alerts', 'Auto-response'],
    accuracy: '96.3%',
    timeReduction: '78%',
  },

  {
    id: 'quality-compliance-pipeline',
    name: 'Regulatory Compliance Monitor',
    description:
      'Automated compliance checking with regulatory reporting and audit trail generation',
    category: 'quality',
    complexity: 'Simple',
    useCases: ['Regulatory Compliance', 'Audit Trails', 'Policy Enforcement', 'Risk Assessment'],
    nodes: [
      {
        id: 'qual-comp-1',
        type: 'workflowBlock',
        position: { x: 100, y: 150 },
        data: {
          label: 'Document Intake',
          category: 'input',
          description: 'Compliance document processing',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'qual-comp-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Policy Checker',
          category: 'quality',
          description: 'Policy compliance validation',
          icon: 'shield',
          confidence: 97,
          accuracy: 98,
        },
      },
      {
        id: 'qual-comp-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Risk Assessor',
          category: 'ai',
          description: 'Compliance risk evaluation',
          icon: 'alertTriangle',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'qual-comp-4',
        type: 'workflowBlock',
        position: { x: 500, y: 100 },
        data: {
          label: 'Audit Trail',
          category: 'process',
          description: 'Audit trail generation',
          icon: 'fileOutput',
          confidence: 99,
          accuracy: 99,
        },
      },
      {
        id: 'qual-comp-5',
        type: 'workflowBlock',
        position: { x: 500, y: 200 },
        data: {
          label: 'Compliance Report',
          category: 'output',
          description: 'Regulatory reporting',
          icon: 'barChart3',
          confidence: 98,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'qual-comp-e1',
        source: 'qual-comp-1',
        target: 'qual-comp-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e2',
        source: 'qual-comp-1',
        target: 'qual-comp-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e3',
        source: 'qual-comp-2',
        target: 'qual-comp-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e4',
        source: 'qual-comp-3',
        target: 'qual-comp-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e5',
        source: 'qual-comp-4',
        target: 'qual-comp-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['Regulatory compliant', '97.4% accuracy', 'Audit ready'],
    accuracy: '97.4%',
    timeReduction: '73%',
  },
  {
    id: 'intelligent-finance',
    name: 'Intelligent Financial Document Processing',
    description: 'Advanced invoice and financial document processing with fraud detection',
    category: 'finance',
    complexity: 'Advanced',
    useCases: ['Invoice Processing', 'Financial Reports', 'Audit Documentation'],
    nodes: [
      {
        id: 'fin-1',
        type: 'workflowBlock',
        position: { x: 100, y: 150 },
        data: {
          label: 'Document Intake',
          category: 'input',
          description: 'Multi-format financial docs',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'fin-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Format Classifier',
          category: 'ai',
          description: 'Classify document types',
          icon: 'layers',
          confidence: 97,
          accuracy: 98,
        },
      },
      {
        id: 'fin-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Field Extractor',
          category: 'ai',
          description: 'Extract financial fields',
          icon: 'brain',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'fin-4',
        type: 'workflowBlock',
        position: { x: 500, y: 50 },
        data: {
          label: 'Fraud Detector',
          category: 'ai',
          description: 'Detect anomalies and fraud',
          icon: 'zap',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'fin-5',
        type: 'workflowBlock',
        position: { x: 500, y: 150 },
        data: {
          label: 'Value Calculator',
          category: 'process',
          description: 'Calculate totals and taxes',
          icon: 'calculator',
          confidence: 99,
          accuracy: 99,
        },
      },
      {
        id: 'fin-6',
        type: 'workflowBlock',
        position: { x: 500, y: 250 },
        data: {
          label: 'Compliance Check',
          category: 'quality',
          description: 'Financial compliance validation',
          icon: 'shield',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'fin-7',
        type: 'workflowBlock',
        position: { x: 700, y: 150 },
        data: {
          label: 'ERP Integration',
          category: 'output',
          description: 'Push to financial systems',
          icon: 'database',
          confidence: 98,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'fin-e1',
        source: 'fin-1',
        target: 'fin-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-e2',
        source: 'fin-1',
        target: 'fin-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-e3',
        source: 'fin-2',
        target: 'fin-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-e4',
        source: 'fin-3',
        target: 'fin-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-e5',
        source: 'fin-3',
        target: 'fin-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-e6',
        source: 'fin-4',
        target: 'fin-7',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'fin-e7',
        source: 'fin-5',
        target: 'fin-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'fin-e8',
        source: 'fin-6',
        target: 'fin-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['99.2% accuracy', 'Fraud detection', 'Real-time processing'],
    accuracy: '99.2%',
    timeReduction: '80%',
  },
  // CUSTOMER EXPERIENCE WORKFLOWS (4 templates)
  {
    id: 'customer-360-pipeline',
    name: 'Customer 360° Intelligence Platform',
    description:
      'Comprehensive customer analytics with multi-channel data integration, sentiment analysis, and predictive insights',
    category: 'customer',
    complexity: 'Expert',
    useCases: [
      'Customer Analytics',
      'Omnichannel Experience',
      'Churn Prevention',
      'Personalization',
    ],
    nodes: [
      {
        id: 'cust-360-1',
        type: 'workflowBlock',
        position: { x: 100, y: 250 },
        data: {
          label: 'Omnichannel Data Hub',
          category: 'input',
          description: 'CRM, social, email, chat, calls',
          icon: 'globe',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'cust-360-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Customer ID Resolver',
          category: 'ai',
          description: 'Identity resolution across channels',
          icon: 'users',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'cust-360-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Behavioral Analyzer',
          category: 'ai',
          description: 'Customer behavior patterns',
          icon: 'brain',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'cust-360-4',
        type: 'workflowBlock',
        position: { x: 300, y: 300 },
        data: {
          label: 'Sentiment Engine',
          category: 'ai',
          description: 'Multi-modal sentiment analysis',
          icon: 'messageSquare',
          confidence: 89,
          accuracy: 91,
        },
      },
      {
        id: 'cust-360-5',
        type: 'workflowBlock',
        position: { x: 300, y: 400 },
        data: {
          label: 'Transaction Analyzer',
          category: 'ai',
          description: 'Purchase behavior analysis',
          icon: 'calculator',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'cust-360-6',
        type: 'workflowBlock',
        position: { x: 500, y: 100 },
        data: {
          label: 'Churn Predictor',
          category: 'ai',
          description: 'Customer churn prediction',
          icon: 'alertTriangle',
          confidence: 85,
          accuracy: 87,
        },
      },
      {
        id: 'cust-360-7',
        type: 'workflowBlock',
        position: { x: 500, y: 200 },
        data: {
          label: 'LTV Calculator',
          category: 'ai',
          description: 'Lifetime value prediction',
          icon: 'trendingUp',
          confidence: 88,
          accuracy: 90,
        },
      },
      {
        id: 'cust-360-8',
        type: 'workflowBlock',
        position: { x: 500, y: 300 },
        data: {
          label: 'Recommendation Engine',
          category: 'ai',
          description: 'Personalized recommendations',
          icon: 'target',
          confidence: 92,
          accuracy: 94,
        },
      },
      {
        id: 'cust-360-9',
        type: 'workflowBlock',
        position: { x: 500, y: 400 },
        data: {
          label: 'Journey Mapper',
          category: 'process',
          description: 'Customer journey visualization',
          icon: 'network',
          confidence: 87,
          accuracy: 89,
        },
      },
      {
        id: 'cust-360-10',
        type: 'workflowBlock',
        position: { x: 700, y: 150 },
        data: {
          label: 'Personalization Engine',
          category: 'ai',
          description: 'Real-time personalization',
          icon: 'cpu',
          confidence: 90,
          accuracy: 92,
        },
      },
      {
        id: 'cust-360-11',
        type: 'workflowBlock',
        position: { x: 700, y: 250 },
        data: {
          label: 'Campaign Optimizer',
          category: 'ai',
          description: 'Marketing campaign optimization',
          icon: 'zap',
          confidence: 86,
          accuracy: 88,
        },
      },
      {
        id: 'cust-360-12',
        type: 'workflowBlock',
        position: { x: 700, y: 350 },
        data: {
          label: 'Quality Monitor',
          category: 'quality',
          description: 'Data quality and consistency',
          icon: 'shield',
          confidence: 95,
          accuracy: 97,
        },
      },
      {
        id: 'cust-360-13',
        type: 'workflowBlock',
        position: { x: 900, y: 250 },
        data: {
          label: 'CX Dashboard',
          category: 'output',
          description: 'Customer experience platform',
          icon: 'barChart3',
          confidence: 98,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'cust-360-e1',
        source: 'cust-360-1',
        target: 'cust-360-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e2',
        source: 'cust-360-1',
        target: 'cust-360-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e3',
        source: 'cust-360-1',
        target: 'cust-360-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e4',
        source: 'cust-360-1',
        target: 'cust-360-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e5',
        source: 'cust-360-2',
        target: 'cust-360-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e6',
        source: 'cust-360-3',
        target: 'cust-360-7',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e7',
        source: 'cust-360-4',
        target: 'cust-360-8',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e8',
        source: 'cust-360-5',
        target: 'cust-360-9',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e9',
        source: 'cust-360-6',
        target: 'cust-360-10',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e10',
        source: 'cust-360-7',
        target: 'cust-360-10',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e11',
        source: 'cust-360-8',
        target: 'cust-360-11',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e12',
        source: 'cust-360-9',
        target: 'cust-360-12',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e13',
        source: 'cust-360-10',
        target: 'cust-360-13',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e14',
        source: 'cust-360-11',
        target: 'cust-360-13',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-360-e15',
        source: 'cust-360-12',
        target: 'cust-360-13',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['360° Customer View', '91.3% accuracy', 'Real-time insights', 'Omnichannel'],
    accuracy: '91.3%',
    timeReduction: '77%',
  },

  {
    id: 'customer-support-pipeline',
    name: 'Intelligent Customer Support',
    description:
      'AI-powered customer support with automated routing, sentiment analysis, and resolution tracking',
    category: 'customer',
    complexity: 'Advanced',
    useCases: ['Support Tickets', 'Live Chat', 'Knowledge Base', 'Agent Assistance'],
    nodes: [
      {
        id: 'cust-supp-1',
        type: 'workflowBlock',
        position: { x: 100, y: 200 },
        data: {
          label: 'Multi-Channel Intake',
          category: 'input',
          description: 'Chat, email, phone, social',
          icon: 'messageSquare',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'cust-supp-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Intent Classifier',
          category: 'ai',
          description: 'Customer intent recognition',
          icon: 'brain',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'cust-supp-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Sentiment Analyzer',
          category: 'ai',
          description: 'Customer emotion detection',
          icon: 'target',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'cust-supp-4',
        type: 'workflowBlock',
        position: { x: 300, y: 300 },
        data: {
          label: 'Urgency Detector',
          category: 'ai',
          description: 'Priority level assessment',
          icon: 'alertTriangle',
          confidence: 89,
          accuracy: 91,
        },
      },
      {
        id: 'cust-supp-5',
        type: 'workflowBlock',
        position: { x: 500, y: 100 },
        data: {
          label: 'Knowledge Retriever',
          category: 'ai',
          description: 'Intelligent knowledge search',
          icon: 'search',
          confidence: 87,
          accuracy: 89,
        },
      },
      {
        id: 'cust-supp-6',
        type: 'workflowBlock',
        position: { x: 500, y: 200 },
        data: {
          label: 'Smart Router',
          category: 'process',
          description: 'Agent skill matching',
          icon: 'shuffle',
          confidence: 93,
          accuracy: 95,
        },
      },
      {
        id: 'cust-supp-7',
        type: 'workflowBlock',
        position: { x: 500, y: 300 },
        data: {
          label: 'Auto-Responder',
          category: 'ai',
          description: 'Automated response generation',
          icon: 'cpu',
          confidence: 85,
          accuracy: 87,
        },
      },
      {
        id: 'cust-supp-8',
        type: 'workflowBlock',
        position: { x: 700, y: 150 },
        data: {
          label: 'Agent Assistant',
          category: 'ai',
          description: 'Real-time agent guidance',
          icon: 'users',
          confidence: 92,
          accuracy: 94,
        },
      },
      {
        id: 'cust-supp-9',
        type: 'workflowBlock',
        position: { x: 700, y: 250 },
        data: {
          label: 'Quality Monitor',
          category: 'quality',
          description: 'Interaction quality scoring',
          icon: 'shield',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'cust-supp-10',
        type: 'workflowBlock',
        position: { x: 900, y: 200 },
        data: {
          label: 'Support Analytics',
          category: 'output',
          description: 'Performance dashboard',
          icon: 'barChart3',
          confidence: 98,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'cust-supp-e1',
        source: 'cust-supp-1',
        target: 'cust-supp-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-supp-e2',
        source: 'cust-supp-1',
        target: 'cust-supp-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-supp-e3',
        source: 'cust-supp-1',
        target: 'cust-supp-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-supp-e4',
        source: 'cust-supp-2',
        target: 'cust-supp-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-supp-e5',
        source: 'cust-supp-3',
        target: 'cust-supp-6',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-supp-e6',
        source: 'cust-supp-4',
        target: 'cust-supp-7',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-supp-e7',
        source: 'cust-supp-5',
        target: 'cust-supp-8',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-supp-e8',
        source: 'cust-supp-6',
        target: 'cust-supp-8',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-supp-e9',
        source: 'cust-supp-7',
        target: 'cust-supp-9',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-supp-e10',
        source: 'cust-supp-8',
        target: 'cust-supp-10',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-supp-e11',
        source: 'cust-supp-9',
        target: 'cust-supp-10',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['Multi-channel support', '92.4% accuracy', 'Agent assistance', 'Real-time routing'],
    accuracy: '92.4%',
    timeReduction: '71%',
  },

  {
    id: 'customer-voice-pipeline',
    name: 'Voice of Customer Analytics',
    description:
      'Comprehensive customer feedback analysis with review mining, survey processing, and trend detection',
    category: 'customer',
    complexity: 'Advanced',
    useCases: ['Product Reviews', 'Survey Analysis', 'Social Listening', 'Feedback Mining'],
    nodes: [
      {
        id: 'cust-voice-1',
        type: 'workflowBlock',
        position: { x: 100, y: 200 },
        data: {
          label: 'Feedback Aggregator',
          category: 'input',
          description: 'Reviews, surveys, social posts',
          icon: 'globe',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'cust-voice-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Text Preprocessor',
          category: 'process',
          description: 'Text cleaning and normalization',
          icon: 'filter',
          confidence: 97,
          accuracy: 98,
        },
      },
      {
        id: 'cust-voice-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Aspect Extractor',
          category: 'ai',
          description: 'Product aspect identification',
          icon: 'layers',
          confidence: 93,
          accuracy: 95,
        },
      },
      {
        id: 'cust-voice-4',
        type: 'workflowBlock',
        position: { x: 300, y: 300 },
        data: {
          label: 'Sentiment Classifier',
          category: 'ai',
          description: 'Fine-grained sentiment analysis',
          icon: 'target',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'cust-voice-5',
        type: 'workflowBlock',
        position: { x: 500, y: 100 },
        data: {
          label: 'Trend Detector',
          category: 'ai',
          description: 'Emerging trend identification',
          icon: 'trendingUp',
          confidence: 87,
          accuracy: 89,
        },
      },
      {
        id: 'cust-voice-6',
        type: 'workflowBlock',
        position: { x: 500, y: 200 },
        data: {
          label: 'Issue Prioritizer',
          category: 'ai',
          description: 'Priority issue ranking',
          icon: 'alertTriangle',
          confidence: 89,
          accuracy: 91,
        },
      },
      {
        id: 'cust-voice-7',
        type: 'workflowBlock',
        position: { x: 500, y: 300 },
        data: {
          label: 'Competitor Analyzer',
          category: 'ai',
          description: 'Competitive analysis',
          icon: 'brain',
          confidence: 85,
          accuracy: 87,
        },
      },
      {
        id: 'cust-voice-8',
        type: 'workflowBlock',
        position: { x: 700, y: 200 },
        data: {
          label: 'Insights Generator',
          category: 'ai',
          description: 'Actionable insights creation',
          icon: 'cpu',
          confidence: 88,
          accuracy: 90,
        },
      },
      {
        id: 'cust-voice-9',
        type: 'workflowBlock',
        position: { x: 900, y: 200 },
        data: {
          label: 'VOC Dashboard',
          category: 'output',
          description: 'Voice of customer portal',
          icon: 'barChart3',
          confidence: 96,
          accuracy: 98,
        },
      },
    ],
    edges: [
      {
        id: 'cust-voice-e1',
        source: 'cust-voice-1',
        target: 'cust-voice-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-voice-e2',
        source: 'cust-voice-2',
        target: 'cust-voice-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-voice-e3',
        source: 'cust-voice-2',
        target: 'cust-voice-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-voice-e4',
        source: 'cust-voice-3',
        target: 'cust-voice-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-voice-e5',
        source: 'cust-voice-4',
        target: 'cust-voice-6',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-voice-e6',
        source: 'cust-voice-4',
        target: 'cust-voice-7',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-voice-e7',
        source: 'cust-voice-5',
        target: 'cust-voice-8',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-voice-e8',
        source: 'cust-voice-6',
        target: 'cust-voice-8',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-voice-e9',
        source: 'cust-voice-7',
        target: 'cust-voice-8',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'cust-voice-e10',
        source: 'cust-voice-8',
        target: 'cust-voice-9',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['Multi-source analysis', '90.1% accuracy', 'Trend detection', 'Competitive insights'],
    accuracy: '90.1%',
    timeReduction: '83%',
  },

  {
    id: 'customer-intelligence',
    name: 'Customer Intelligence Pipeline',
    description: 'Multi-channel customer feedback analysis with sentiment tracking',
    category: 'customer',
    complexity: 'Simple',
    useCases: ['Customer Support', 'Product Feedback', 'Social Media Monitoring'],
    nodes: [
      {
        id: 'cust-1',
        type: 'workflowBlock',
        position: { x: 100, y: 200 },
        data: {
          label: 'Multi-Channel Input',
          category: 'input',
          description: 'Email, chat, social media',
          icon: 'globe',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'cust-2',
        type: 'workflowBlock',
        position: { x: 350, y: 100 },
        data: {
          label: 'Language Detector',
          category: 'ai',
          description: 'Detect customer language',
          icon: 'messageSquare',
          confidence: 96,
          accuracy: 98,
        },
      },
      {
        id: 'cust-3',
        type: 'workflowBlock',
        position: { x: 350, y: 200 },
        data: {
          label: 'Sentiment Analyzer',
          category: 'ai',
          description: 'Analyze customer sentiment',
          icon: 'brain',
          confidence: 93,
          accuracy: 95,
        },
      },
      {
        id: 'cust-4',
        type: 'workflowBlock',
        position: { x: 350, y: 300 },
        data: {
          label: 'Topic Classifier',
          category: 'ai',
          description: 'Categorize feedback topics',
          icon: 'filter',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'cust-5',
        type: 'workflowBlock',
        position: { x: 600, y: 200 },
        data: {
          label: 'Priority Router',
          category: 'process',
          description: 'Route by urgency/sentiment',
          icon: 'shuffle',
          confidence: 95,
          accuracy: 96,
        },
      },
      {
        id: 'cust-6',
        type: 'workflowBlock',
        position: { x: 850, y: 200 },
        data: {
          label: 'Dashboard & Alerts',
          category: 'output',
          description: 'Real-time insights',
          icon: 'barChart3',
          confidence: 100,
          accuracy: 100,
        },
      },
    ],
    edges: [
      {
        id: 'cust-e1',
        source: 'cust-1',
        target: 'cust-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-e2',
        source: 'cust-1',
        target: 'cust-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-e3',
        source: 'cust-1',
        target: 'cust-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-e4',
        source: 'cust-2',
        target: 'cust-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-e5',
        source: 'cust-3',
        target: 'cust-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-e6',
        source: 'cust-4',
        target: 'cust-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-e7',
        source: 'cust-5',
        target: 'cust-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['Real-time', 'Multi-channel', '96.8% accuracy'],
    accuracy: '96.8%',
    timeReduction: '65%',
  },

  {
    id: 'customer-personalization-pipeline',
    name: 'Real-Time Personalization Engine',
    description: 'Dynamic content personalization with behavioral tracking and A/B testing',
    category: 'customer',
    complexity: 'Simple',
    useCases: [
      'Website Personalization',
      'Product Recommendations',
      'Content Optimization',
      'A/B Testing',
    ],
    nodes: [
      {
        id: 'cust-pers-1',
        type: 'workflowBlock',
        position: { x: 100, y: 150 },
        data: {
          label: 'User Behavior Tracker',
          category: 'input',
          description: 'Real-time user interactions',
          icon: 'globe',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'cust-pers-2',
        type: 'workflowBlock',
        position: { x: 300, y: 100 },
        data: {
          label: 'Profile Builder',
          category: 'ai',
          description: 'Dynamic user profiling',
          icon: 'users',
          confidence: 93,
          accuracy: 95,
        },
      },
      {
        id: 'cust-pers-3',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Content Matcher',
          category: 'ai',
          description: 'Content-user matching algorithm',
          icon: 'target',
          confidence: 90,
          accuracy: 92,
        },
      },
      {
        id: 'cust-pers-4',
        type: 'workflowBlock',
        position: { x: 500, y: 100 },
        data: {
          label: 'A/B Test Manager',
          category: 'process',
          description: 'Experiment management',
          icon: 'shuffle',
          confidence: 95,
          accuracy: 97,
        },
      },
      {
        id: 'cust-pers-5',
        type: 'workflowBlock',
        position: { x: 500, y: 200 },
        data: {
          label: 'Content Delivery',
          category: 'output',
          description: 'Personalized content serving',
          icon: 'zap',
          confidence: 97,
          accuracy: 98,
        },
      },
    ],
    edges: [
      {
        id: 'cust-pers-e1',
        source: 'cust-pers-1',
        target: 'cust-pers-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-pers-e2',
        source: 'cust-pers-1',
        target: 'cust-pers-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-pers-e3',
        source: 'cust-pers-2',
        target: 'cust-pers-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-pers-e4',
        source: 'cust-pers-3',
        target: 'cust-pers-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'cust-pers-e5',
        source: 'cust-pers-4',
        target: 'cust-pers-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: ['Real-time personalization', '94.2% accuracy', 'A/B testing'],
    accuracy: '94.2%',
    timeReduction: '69%',
  },

  // QUALITY ASSURANCE WORKFLOWS (3 templates)
  {
    id: 'quality-comprehensive-pipeline',
    name: 'Comprehensive Quality Assurance Platform',
    description:
      'Enterprise-grade quality system with multi-layer validation, real-time monitoring, and automated correction',
    category: 'quality',
    complexity: 'Expert',
    useCases: ['Enterprise QA', 'Compliance Monitoring', 'Process Optimization', 'Risk Management'],
    nodes: [
      {
        id: 'qual-comp-1',
        type: 'workflowBlock',
        position: { x: 100, y: 300 },
        data: {
          label: 'Universal Data Intake',
          category: 'input',
          description: 'Multi-format data ingestion',
          icon: 'upload',
          confidence: 100,
          accuracy: 100,
        },
      },
      {
        id: 'qual-comp-2',
        type: 'workflowBlock',
        position: { x: 300, y: 200 },
        data: {
          label: 'Format Validator',
          category: 'quality',
          description: 'Data format compliance',
          icon: 'checkCircle',
          confidence: 98,
          accuracy: 99,
        },
      },
      {
        id: 'qual-comp-3',
        type: 'workflowBlock',
        position: { x: 300, y: 300 },
        data: {
          label: 'Schema Validator',
          category: 'quality',
          description: 'Schema compliance checking',
          icon: 'layers',
          confidence: 97,
          accuracy: 98,
        },
      },
      {
        id: 'qual-comp-4',
        type: 'workflowBlock',
        position: { x: 300, y: 400 },
        data: {
          label: 'Content Analyzer',
          category: 'ai',
          description: 'Content quality assessment',
          icon: 'brain',
          confidence: 94,
          accuracy: 96,
        },
      },
      {
        id: 'qual-comp-5',
        type: 'workflowBlock',
        position: { x: 500, y: 150 },
        data: {
          label: 'Bias Detector',
          category: 'ai',
          description: 'Algorithmic bias detection',
          icon: 'alertTriangle',
          confidence: 91,
          accuracy: 93,
        },
      },
      {
        id: 'qual-comp-6',
        type: 'workflowBlock',
        position: { x: 500, y: 250 },
        data: {
          label: 'Consistency Checker',
          category: 'quality',
          description: 'Cross-reference validation',
          icon: 'target',
          confidence: 95,
          accuracy: 97,
        },
      },
      {
        id: 'qual-comp-7',
        type: 'workflowBlock',
        position: { x: 500, y: 350 },
        data: {
          label: 'Performance Monitor',
          category: 'process',
          description: 'Real-time performance tracking',
          icon: 'barChart3',
          confidence: 96,
          accuracy: 97,
        },
      },
      {
        id: 'qual-comp-8',
        type: 'workflowBlock',
        position: { x: 500, y: 450 },
        data: {
          label: 'Error Classifier',
          category: 'ai',
          description: 'Error type categorization',
          icon: 'search',
          confidence: 92,
          accuracy: 94,
        },
      },
      {
        id: 'qual-comp-9',
        type: 'workflowBlock',
        position: { x: 700, y: 200 },
        data: {
          label: 'Auto-Corrector',
          category: 'ai',
          description: 'Intelligent error correction',
          icon: 'refreshCw',
          confidence: 87,
          accuracy: 89,
        },
      },
      {
        id: 'qual-comp-10',
        type: 'workflowBlock',
        position: { x: 700, y: 300 },
        data: {
          label: 'Quality Scorer',
          category: 'quality',
          description: 'Quality score calculation',
          icon: 'target',
          confidence: 98,
          accuracy: 99,
        },
      },
      {
        id: 'qual-comp-11',
        type: 'workflowBlock',
        position: { x: 700, y: 400 },
        data: {
          label: 'Compliance Reporter',
          category: 'process',
          description: 'Audit trail generation',
          icon: 'fileOutput',
          confidence: 99,
          accuracy: 99,
        },
      },
      {
        id: 'qual-comp-12',
        type: 'workflowBlock',
        position: { x: 900, y: 300 },
        data: {
          label: 'Quality Dashboard',
          category: 'output',
          description: 'Real-time quality metrics',
          icon: 'barChart3',
          confidence: 99,
          accuracy: 99,
        },
      },
    ],
    edges: [
      {
        id: 'qual-comp-e1',
        source: 'qual-comp-1',
        target: 'qual-comp-2',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e2',
        source: 'qual-comp-1',
        target: 'qual-comp-3',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e3',
        source: 'qual-comp-1',
        target: 'qual-comp-4',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e4',
        source: 'qual-comp-2',
        target: 'qual-comp-5',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e5',
        source: 'qual-comp-3',
        target: 'qual-comp-6',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e6',
        source: 'qual-comp-4',
        target: 'qual-comp-7',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e7',
        source: 'qual-comp-4',
        target: 'qual-comp-8',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e8',
        source: 'qual-comp-5',
        target: 'qual-comp-9',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e9',
        source: 'qual-comp-6',
        target: 'qual-comp-10',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e10',
        source: 'qual-comp-7',
        target: 'qual-comp-11',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e11',
        source: 'qual-comp-8',
        target: 'qual-comp-9',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e12',
        source: 'qual-comp-9',
        target: 'qual-comp-12',
        animated: true,
        style: { stroke: 'var(--confidence-medium)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e13',
        source: 'qual-comp-10',
        target: 'qual-comp-12',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
      {
        id: 'qual-comp-e14',
        source: 'qual-comp-11',
        target: 'qual-comp-12',
        animated: true,
        style: { stroke: 'var(--confidence-high)', strokeWidth: 2 },
      },
    ],
    badges: [
      'Enterprise-grade',
      '95.8% accuracy',
      'Multi-layer validation',
      'Real-time monitoring',
    ],
    accuracy: '95.8%',
    timeReduction: '87%',
    compliance: 'SOC2',
  },
];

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
  onSelectTemplate: (template: WorkflowTemplate) => void;
}

export function WorkflowTemplateGallery({ onSelectTemplate }: WorkflowTemplateGalleryProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'gallery' | 'visual'>('visual');

  const filteredTemplates = templates.filter(
    (template) => selectedCategory === 'all' || template.category === selectedCategory
  );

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
                      background: categoryInfo[template.category].bg,
                      color: categoryInfo[template.category].color,
                      border: `1px solid ${categoryInfo[template.category].color}`,
                    }}
                  >
                    {React.createElement(categoryInfo[template.category].icon, {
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
  const categoryStyle = categoryInfo[template.category];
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
  const categoryStyle = categoryInfo[template.category];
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

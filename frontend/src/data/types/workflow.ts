/**
 * Workflow System Types
 *
 * TypeScript definitions for workflow blocks, templates, and related structures.
 */

import React from 'react';

export interface WorkflowBlock {
  id: string;
  label: string;
  category: 'quality' | 'ai' | 'input' | 'process' | 'output';
  description: string;
  icon: string | React.ComponentType<any>;
  confidence?: number;
  accuracy?: number;
  featured?: boolean;
  qualityDimension?: string;
  measurementMethod?: string;
  qualityThreshold?: number;
  automationLevel?: number;
}

export interface BlockCategory {
  id: string;
  name: string;
  description: string;
  color: string;
}

export interface WorkflowBlocksData {
  blocks: WorkflowBlock[];
  categories: BlockCategory[];
  meta: {
    version: string;
    lastUpdated: string;
    description: string;
    totalBlocks: number;
    featuredBlocks: number;
  };
}

export interface QualityCriteria {
  name: string;
  score: number;
  status: 'pass' | 'fail' | 'warning';
}

export interface WorkflowNodeData {
  label: string;
  category: string;
  description: string;
  icon: string;
  confidence: number;
  accuracy: number;
  estimatedTime?: string;
  qualityCriteria?: QualityCriteria[];
  aiAgent?: boolean;
  humanRole?: string;
}

export interface WorkflowNode {
  id: string;
  type: string;
  position: { x: number; y: number };
  data: WorkflowNodeData;
}

export interface WorkflowEdge {
  id: string;
  source: string;
  target: string;
  type?: string;
}

export interface WorkflowDefinition {
  nodes: WorkflowNode[];
  edges: WorkflowEdge[];
}

export interface WorkflowTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  complexity: 'simple' | 'advanced' | 'expert';
  blockCount: number;
  accuracy: string;
  icon: string | React.ComponentType<any>;
  tags: string[];
  workflow?: WorkflowDefinition;
}

export interface ComplexityLevel {
  color: string;
  description: string;
}

export interface WorkflowTemplatesData {
  templates: WorkflowTemplate[];
  categories: string[];
  complexityLevels: {
    simple: ComplexityLevel;
    advanced: ComplexityLevel;
    expert: ComplexityLevel;
  };
  meta: {
    version: string;
    lastUpdated: string;
    description: string;
    totalTemplates: number;
    totalCategories: number;
  };
}

export type WorkflowCategory = 'quality' | 'ai' | 'input' | 'process' | 'output';
export type WorkflowComplexity = 'simple' | 'advanced' | 'expert';

// Filter and search interfaces
export interface WorkflowFilters {
  category?: string;
  complexity?: WorkflowComplexity;
  searchTerm?: string;
  featured?: boolean;
}

export interface WorkflowStats {
  totalBlocks: number;
  totalTemplates: number;
  blocksPerCategory: Record<string, number>;
  templatesPerCategory: Record<string, number>;
  templatesPerComplexity: Record<WorkflowComplexity, number>;
  avgAccuracy: number;
  featuredBlocks: number;
}
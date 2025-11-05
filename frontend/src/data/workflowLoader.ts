/**
 * Workflow Data Loader
 *
 * Provides async loading functionality for workflow blocks and templates from JSON files.
 * Converts JSON data back to proper workflow objects with React icons.
 */

import React from 'react';
import {
  Activity,
  AlertTriangle,
  BarChart3,
  Bell,
  Brain,
  Calculator,
  CheckCircle,
  CheckCircle2,
  Clock,
  Cpu,
  Database,
  DollarSign,
  Download,
  Edit,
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
  Stethoscope,
  Target,
  TrendingUp,
  Upload,
  Users,
  Zap,
} from 'lucide-react';
import {
  WorkflowBlocksData,
  WorkflowBlock,
  WorkflowTemplatesData,
  WorkflowTemplate,
  WorkflowStats
} from './types/workflow';

// Icon mapping for converting string identifiers back to React components
const ICON_MAP = {
  'Activity': Activity,
  'AlertTriangle': AlertTriangle,
  'BarChart3': BarChart3,
  'Bell': Bell,
  'Brain': Brain,
  'Calculator': Calculator,
  'CheckCircle': CheckCircle,
  'CheckCircle2': CheckCircle2,
  'Clock': Clock,
  'Cpu': Cpu,
  'Database': Database,
  'DollarSign': DollarSign,
  'Download': Download,
  'Edit': Edit,
  'Eye': Eye,
  'FileOutput': FileOutput,
  'FileText': FileText,
  'Filter': Filter,
  'Globe': Globe,
  'Image': Image,
  'Layers': Layers,
  'Network': Network,
  'RefreshCw': RefreshCw,
  'Search': Search,
  'Settings': Settings,
  'Shield': Shield,
  'Shuffle': Shuffle,
  'Stethoscope': Stethoscope,
  'Target': Target,
  'TrendingUp': TrendingUp,
  'Upload': Upload,
  'Users': Users,
  'Zap': Zap,
};

/**
 * Load workflow blocks data from JSON file
 */
export const loadWorkflowBlocks = async (): Promise<WorkflowBlocksData> => {
  try {
    const response = await fetch('/data/workflow-blocks.json');
    if (!response.ok) {
      throw new Error(`Failed to load workflow blocks: ${response.statusText}`);
    }

    const data = await response.json();

    // Convert icon strings back to React components for blocks
    const blocksWithIcons = data.blocks.map((block: any) => ({
      ...block,
      icon: React.createElement(ICON_MAP[block.icon as keyof typeof ICON_MAP] || Eye, {
        className: "w-5 h-5"
      })
    }));

    return {
      ...data,
      blocks: blocksWithIcons
    };
  } catch (error) {
    console.error('Error loading workflow blocks:', error);
    throw error;
  }
};

/**
 * Load workflow templates data from JSON file
 */
export const loadWorkflowTemplates = async (): Promise<WorkflowTemplatesData> => {
  try {
    const response = await fetch('/data/workflow-templates.json');
    if (!response.ok) {
      throw new Error(`Failed to load workflow templates: ${response.statusText}`);
    }

    const data = await response.json();

    // Convert icon strings back to React components for templates
    const templatesWithIcons = data.templates.map((template: any) => ({
      ...template,
      icon: React.createElement(ICON_MAP[template.icon as keyof typeof ICON_MAP] || FileText, {
        className: "w-6 h-6"
      })
    }));

    return {
      ...data,
      templates: templatesWithIcons
    };
  } catch (error) {
    console.error('Error loading workflow templates:', error);
    throw error;
  }
};

/**
 * Load all workflow blocks
 */
export const loadBlocks = async (): Promise<WorkflowBlock[]> => {
  try {
    const data = await loadWorkflowBlocks();
    return data.blocks;
  } catch (error) {
    console.error('Error loading blocks:', error);
    throw error;
  }
};

/**
 * Load all workflow templates
 */
export const loadTemplates = async (): Promise<WorkflowTemplate[]> => {
  try {
    const data = await loadWorkflowTemplates();
    return data.templates;
  } catch (error) {
    console.error('Error loading templates:', error);
    throw error;
  }
};

/**
 * Load a specific workflow block by ID
 */
export const loadBlockById = async (blockId: string): Promise<WorkflowBlock | null> => {
  try {
    const blocks = await loadBlocks();
    return blocks.find(block => block.id === blockId) || null;
  } catch (error) {
    console.error(`Error loading block ${blockId}:`, error);
    throw error;
  }
};

/**
 * Load a specific workflow template by ID
 */
export const loadTemplateById = async (templateId: string): Promise<WorkflowTemplate | null> => {
  try {
    const templates = await loadTemplates();
    return templates.find(template => template.id === templateId) || null;
  } catch (error) {
    console.error(`Error loading template ${templateId}:`, error);
    throw error;
  }
};

/**
 * Load blocks by category
 */
export const loadBlocksByCategory = async (category: string): Promise<WorkflowBlock[]> => {
  try {
    const blocks = await loadBlocks();
    return blocks.filter(block => block.category === category);
  } catch (error) {
    console.error(`Error loading blocks for category ${category}:`, error);
    throw error;
  }
};

/**
 * Load templates by category
 */
export const loadTemplatesByCategory = async (category: string): Promise<WorkflowTemplate[]> => {
  try {
    const templates = await loadTemplates();
    return templates.filter(template => template.category === category);
  } catch (error) {
    console.error(`Error loading templates for category ${category}:`, error);
    throw error;
  }
};

/**
 * Load templates by complexity
 */
export const loadTemplatesByComplexity = async (complexity: string): Promise<WorkflowTemplate[]> => {
  try {
    const templates = await loadTemplates();
    return templates.filter(template => template.complexity === complexity);
  } catch (error) {
    console.error(`Error loading templates with complexity ${complexity}:`, error);
    throw error;
  }
};

/**
 * Load featured blocks
 */
export const loadFeaturedBlocks = async (): Promise<WorkflowBlock[]> => {
  try {
    const blocks = await loadBlocks();
    return blocks.filter(block => block.featured);
  } catch (error) {
    console.error('Error loading featured blocks:', error);
    throw error;
  }
};

/**
 * Search blocks by term
 */
export const searchBlocks = async (searchTerm: string): Promise<WorkflowBlock[]> => {
  try {
    const blocks = await loadBlocks();
    const term = searchTerm.toLowerCase();
    return blocks.filter(block =>
      block.label.toLowerCase().includes(term) ||
      block.description.toLowerCase().includes(term) ||
      block.category.toLowerCase().includes(term)
    );
  } catch (error) {
    console.error(`Error searching blocks with term ${searchTerm}:`, error);
    throw error;
  }
};

/**
 * Search templates by term
 */
export const searchTemplates = async (searchTerm: string): Promise<WorkflowTemplate[]> => {
  try {
    const templates = await loadTemplates();
    const term = searchTerm.toLowerCase();
    return templates.filter(template =>
      template.name.toLowerCase().includes(term) ||
      template.description.toLowerCase().includes(term) ||
      template.category.toLowerCase().includes(term) ||
      template.tags.some(tag => tag.toLowerCase().includes(term))
    );
  } catch (error) {
    console.error(`Error searching templates with term ${searchTerm}:`, error);
    throw error;
  }
};

/**
 * Get workflow system statistics
 */
export const getWorkflowStats = async (): Promise<WorkflowStats> => {
  try {
    const [blocksData, templatesData] = await Promise.all([
      loadWorkflowBlocks(),
      loadWorkflowTemplates()
    ]);

    const blocks = blocksData.blocks;
    const templates = templatesData.templates;

    // Calculate blocks per category
    const blocksPerCategory: Record<string, number> = {};
    blocks.forEach(block => {
      blocksPerCategory[block.category] = (blocksPerCategory[block.category] || 0) + 1;
    });

    // Calculate templates per category
    const templatesPerCategory: Record<string, number> = {};
    templates.forEach(template => {
      templatesPerCategory[template.category] = (templatesPerCategory[template.category] || 0) + 1;
    });

    // Calculate templates per complexity
    const templatesPerComplexity: Record<string, number> = {
      simple: 0,
      advanced: 0,
      expert: 0
    };
    templates.forEach(template => {
      templatesPerComplexity[template.complexity] = (templatesPerComplexity[template.complexity] || 0) + 1;
    });

    // Calculate average accuracy from templates
    const avgAccuracy = templates.reduce((sum, template) => {
      const accuracyValue = parseFloat(template.accuracy.replace('%', ''));
      return sum + accuracyValue;
    }, 0) / templates.length;

    const stats: WorkflowStats = {
      totalBlocks: blocks.length,
      totalTemplates: templates.length,
      blocksPerCategory,
      templatesPerCategory,
      templatesPerComplexity: templatesPerComplexity as Record<'simple' | 'advanced' | 'expert', number>,
      avgAccuracy,
      featuredBlocks: blocks.filter(b => b.featured).length
    };

    return stats;
  } catch (error) {
    console.error('Error calculating workflow stats:', error);
    throw error;
  }
};
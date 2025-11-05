/**
 * Interface Templates Data Loader
 *
 * Provides async loading functionality for interface templates and traceability data from JSON files.
 * Converts JSON data back to proper interface objects with React icons.
 */

import React from 'react';
import {
  Target,
  Workflow,
  Brain,
  Users,
  Shield,
  BarChart3,
  Database,
  Lock,
} from 'lucide-react';
import {
  InterfaceTemplatesData,
  Category,
  Extraction,
  PageTemplate,
  InterfaceStats,
  InterfaceFilters,
  CategoryWithStats,
  ExtractionWithCategory,
  ExtractionType,
  RegulatoryFlag,
  CategoryPriority
} from './types/interfaceTemplates';

// Icon mapping for converting string identifiers back to React components
const ICON_MAP = {
  'Target': Target,
  'Workflow': Workflow,
  'Brain': Brain,
  'Users': Users,
  'Shield': Shield,
  'BarChart3': BarChart3,
  'Database': Database,
  'Lock': Lock,
};

/**
 * Load interface templates data from JSON file
 */
export const loadInterfaceTemplatesData = async (): Promise<InterfaceTemplatesData> => {
  try {
    const response = await fetch('/data/interface-templates.json');
    if (!response.ok) {
      throw new Error(`Failed to load interface templates data: ${response.statusText}`);
    }

    const data = await response.json();

    // Convert icon strings back to React components for categories
    const categoriesWithIcons = data.categories.map((category: any) => ({
      ...category,
      icon: React.createElement(ICON_MAP[category.icon as keyof typeof ICON_MAP] || Target, {
        className: "w-4 h-4"
      })
    }));

    return {
      ...data,
      categories: categoriesWithIcons
    };
  } catch (error) {
    console.error('Error loading interface templates data:', error);
    throw error;
  }
};

/**
 * Load all categories
 */
export const loadCategories = async (): Promise<Category[]> => {
  try {
    const data = await loadInterfaceTemplatesData();
    return data.categories;
  } catch (error) {
    console.error('Error loading categories:', error);
    throw error;
  }
};

/**
 * Load all extractions
 */
export const loadExtractions = async (): Promise<Extraction[]> => {
  try {
    const data = await loadInterfaceTemplatesData();
    return data.extractions;
  } catch (error) {
    console.error('Error loading extractions:', error);
    throw error;
  }
};

/**
 * Load all page templates
 */
export const loadPageTemplates = async (): Promise<PageTemplate[]> => {
  try {
    const data = await loadInterfaceTemplatesData();
    return data.pageTemplates;
  } catch (error) {
    console.error('Error loading page templates:', error);
    throw error;
  }
};

/**
 * Load a specific category by ID
 */
export const loadCategoryById = async (categoryId: string): Promise<Category | null> => {
  try {
    const categories = await loadCategories();
    return categories.find(category => category.id === categoryId) || null;
  } catch (error) {
    console.error(`Error loading category ${categoryId}:`, error);
    throw error;
  }
};

/**
 * Load a specific extraction by ID
 */
export const loadExtractionById = async (extractionId: string): Promise<Extraction | null> => {
  try {
    const extractions = await loadExtractions();
    return extractions.find(extraction => extraction.id === extractionId) || null;
  } catch (error) {
    console.error(`Error loading extraction ${extractionId}:`, error);
    throw error;
  }
};

/**
 * Load extractions by category
 */
export const loadExtractionsByCategory = async (categoryId: string): Promise<Extraction[]> => {
  try {
    const extractions = await loadExtractions();
    return extractions.filter(extraction => extraction.categoryId === categoryId);
  } catch (error) {
    console.error(`Error loading extractions for category ${categoryId}:`, error);
    throw error;
  }
};

/**
 * Load extractions by page
 */
export const loadExtractionsByPage = async (page: number): Promise<Extraction[]> => {
  try {
    const extractions = await loadExtractions();
    return extractions.filter(extraction => extraction.page === page);
  } catch (error) {
    console.error(`Error loading extractions for page ${page}:`, error);
    throw error;
  }
};

/**
 * Load extractions by extraction type
 */
export const loadExtractionsByType = async (extractionType: ExtractionType): Promise<Extraction[]> => {
  try {
    const extractions = await loadExtractions();
    return extractions.filter(extraction => extraction.extractionType === extractionType);
  } catch (error) {
    console.error(`Error loading extractions for type ${extractionType}:`, error);
    throw error;
  }
};

/**
 * Load extractions by regulatory flag
 */
export const loadExtractionsByRegulatoryFlag = async (flag: RegulatoryFlag): Promise<Extraction[]> => {
  try {
    const extractions = await loadExtractions();
    return extractions.filter(extraction => extraction.regulatoryFlag === flag);
  } catch (error) {
    console.error(`Error loading extractions for regulatory flag ${flag}:`, error);
    throw error;
  }
};

/**
 * Load categories by priority
 */
export const loadCategoriesByPriority = async (priority: CategoryPriority): Promise<Category[]> => {
  try {
    const categories = await loadCategories();
    return categories.filter(category => category.priority === priority);
  } catch (error) {
    console.error(`Error loading categories with priority ${priority}:`, error);
    throw error;
  }
};

/**
 * Search extractions by text content
 */
export const searchExtractions = async (searchTerm: string): Promise<Extraction[]> => {
  try {
    const extractions = await loadExtractions();
    const term = searchTerm.toLowerCase();
    return extractions.filter(extraction =>
      extraction.text.toLowerCase().includes(term) ||
      extraction.businessImpact.toLowerCase().includes(term)
    );
  } catch (error) {
    console.error(`Error searching extractions with term ${searchTerm}:`, error);
    throw error;
  }
};

/**
 * Filter extractions with multiple criteria
 */
export const filterExtractions = async (filters: InterfaceFilters): Promise<Extraction[]> => {
  try {
    let extractions = await loadExtractions();

    if (filters.categoryId) {
      extractions = extractions.filter(ext => ext.categoryId === filters.categoryId);
    }

    if (filters.page !== undefined) {
      extractions = extractions.filter(ext => ext.page === filters.page);
    }

    if (filters.extractionType) {
      extractions = extractions.filter(ext => ext.extractionType === filters.extractionType);
    }

    if (filters.regulatoryFlag) {
      extractions = extractions.filter(ext => ext.regulatoryFlag === filters.regulatoryFlag);
    }

    if (filters.confidenceMin !== undefined) {
      extractions = extractions.filter(ext => ext.confidence >= filters.confidenceMin!);
    }

    if (filters.searchTerm) {
      const term = filters.searchTerm.toLowerCase();
      extractions = extractions.filter(ext =>
        ext.text.toLowerCase().includes(term) ||
        ext.businessImpact.toLowerCase().includes(term)
      );
    }

    return extractions;
  } catch (error) {
    console.error('Error filtering extractions:', error);
    throw error;
  }
};

/**
 * Load categories with statistics
 */
export const loadCategoriesWithStats = async (): Promise<CategoryWithStats[]> => {
  try {
    const [categories, extractions] = await Promise.all([
      loadCategories(),
      loadExtractions()
    ]);

    return categories.map(category => {
      const categoryExtractions = extractions.filter(ext => ext.categoryId === category.id);
      const avgConfidence = categoryExtractions.length > 0
        ? Math.round(categoryExtractions.reduce((sum, ext) => sum + ext.confidence, 0) / categoryExtractions.length)
        : 0;

      return {
        ...category,
        extractionCount: categoryExtractions.length,
        avgConfidence,
        isActive: false
      };
    });
  } catch (error) {
    console.error('Error loading categories with stats:', error);
    throw error;
  }
};

/**
 * Load extractions with category information
 */
export const loadExtractionsWithCategories = async (): Promise<ExtractionWithCategory[]> => {
  try {
    const [extractions, categories] = await Promise.all([
      loadExtractions(),
      loadCategories()
    ]);

    return extractions.map(extraction => {
      const category = categories.find(cat => cat.id === extraction.categoryId);
      if (!category) {
        throw new Error(`Category not found for extraction ${extraction.id}`);
      }

      return {
        ...extraction,
        category
      };
    });
  } catch (error) {
    console.error('Error loading extractions with categories:', error);
    throw error;
  }
};

/**
 * Get interface templates statistics
 */
export const getInterfaceStats = async (): Promise<InterfaceStats> => {
  try {
    const data = await loadInterfaceTemplatesData();
    const { categories, extractions, pageTemplates, traceabilitySettings } = data;

    // Count extractions by type
    const extractionsByType: Record<ExtractionType, number> = {
      'direct_quote': 0,
      'inferred': 0,
      'derived': 0
    };
    extractions.forEach(ext => {
      extractionsByType[ext.extractionType] = (extractionsByType[ext.extractionType] || 0) + 1;
    });

    // Count extractions by category
    const extractionsByCategory: Record<string, number> = {};
    extractions.forEach(ext => {
      extractionsByCategory[ext.categoryId] = (extractionsByCategory[ext.categoryId] || 0) + 1;
    });

    // Count extractions by page
    const extractionsByPage: Record<number, number> = {};
    extractions.forEach(ext => {
      extractionsByPage[ext.page] = (extractionsByPage[ext.page] || 0) + 1;
    });

    // Count regulatory breakdown
    const regulatoryBreakdown: Record<RegulatoryFlag, number> = {
      'HIPAA': 0,
      'GDPR': 0,
      'SOX': 0
    };
    extractions.forEach(ext => {
      if (ext.regulatoryFlag) {
        regulatoryBreakdown[ext.regulatoryFlag] = (regulatoryBreakdown[ext.regulatoryFlag] || 0) + 1;
      }
    });

    // Calculate confidence distribution
    const { high, medium, low } = traceabilitySettings.confidenceThresholds;
    const confidenceDistribution = {
      high: extractions.filter(ext => ext.confidence >= high).length,
      medium: extractions.filter(ext => ext.confidence >= medium && ext.confidence < high).length,
      low: extractions.filter(ext => ext.confidence < medium).length
    };

    // Calculate average confidence
    const avgConfidence = Math.round(
      extractions.reduce((sum, ext) => sum + ext.confidence, 0) / extractions.length
    );

    // Calculate total cost impact
    const totalCostImpact = extractions.reduce((sum, ext) => sum + (ext.costImpact || 0), 0);

    const stats: InterfaceStats = {
      totalCategories: categories.length,
      totalExtractions: extractions.length,
      totalPages: pageTemplates.length,
      avgConfidence,
      totalCostImpact,
      extractionsByType,
      extractionsByCategory,
      extractionsByPage,
      regulatoryBreakdown,
      confidenceDistribution
    };

    return stats;
  } catch (error) {
    console.error('Error calculating interface stats:', error);
    throw error;
  }
};
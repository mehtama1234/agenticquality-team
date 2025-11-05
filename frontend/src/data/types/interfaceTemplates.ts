/**
 * Interface Templates Types
 *
 * TypeScript definitions for interface templates, traceability data, and extraction configurations.
 */

import React from 'react';

export type CategoryPriority = 'critical' | 'high' | 'medium' | 'low';
export type ExtractionType = 'direct_quote' | 'inferred' | 'derived';
export type RegulatoryFlag = 'HIPAA' | 'GDPR' | 'SOX';

export interface Category {
  id: string;
  name: string;
  color: string;
  priority: CategoryPriority;
  icon: string | React.ReactNode;
  description: string;
}

export interface Extraction {
  id: string;
  text: string;
  page: number;
  categoryId: string;
  confidence: number;
  timestamp: string;
  businessImpact: string;
  extractionType: ExtractionType;
  regulatoryFlag?: RegulatoryFlag;
  costImpact?: number;
}

export interface PageTemplate {
  id: string;
  pageNumber: number;
  title: string;
  contentType: string;
  extractionCount: number;
  avgConfidence: number;
  keyTopics: string[];
  regulatoryContext: string[];
}

export interface ExtractionTypeConfig {
  id: ExtractionType;
  name: string;
  description: string;
  color: string;
}

export interface RegulatoryFlagConfig {
  id: RegulatoryFlag;
  name: string;
  description: string;
  color: string;
}

export interface TraceabilitySettings {
  confidenceThresholds: {
    high: number;
    medium: number;
    low: number;
  };
  extractionTypes: ExtractionTypeConfig[];
  regulatoryFlags: RegulatoryFlagConfig[];
}

export interface InterfaceTemplatesData {
  categories: Category[];
  extractions: Extraction[];
  pageTemplates: PageTemplate[];
  traceabilitySettings: TraceabilitySettings;
  meta: {
    version: string;
    lastUpdated: string;
    description: string;
    totalCategories: number;
    totalExtractions: number;
    totalPages: number;
    avgConfidence: number;
    totalCostImpact: number;
  };
}

// Enhanced interfaces for processing and display
export interface CategoryWithStats extends Category {
  extractionCount: number;
  avgConfidence: number;
  isActive: boolean;
}

export interface ExtractionWithCategory extends Extraction {
  category: Category;
  isHighlighted?: boolean;
  isSelected?: boolean;
}

export interface PageContent {
  pageNumber: number;
  content: string;
  extractions: ExtractionWithCategory[];
  template?: PageTemplate;
}

// Filter and search interfaces
export interface InterfaceFilters {
  categoryId?: string;
  page?: number;
  extractionType?: ExtractionType;
  regulatoryFlag?: RegulatoryFlag;
  confidenceMin?: number;
  searchTerm?: string;
  priority?: CategoryPriority;
}

export interface InterfaceStats {
  totalCategories: number;
  totalExtractions: number;
  totalPages: number;
  avgConfidence: number;
  totalCostImpact: number;
  extractionsByType: Record<ExtractionType, number>;
  extractionsByCategory: Record<string, number>;
  extractionsByPage: Record<number, number>;
  regulatoryBreakdown: Record<RegulatoryFlag, number>;
  confidenceDistribution: {
    high: number;
    medium: number;
    low: number;
  };
}

// Component prop interfaces
export interface TraceabilityInterfaceProps {
  data?: InterfaceTemplatesData;
  onExtractionSelect?: (extraction: Extraction) => void;
  onCategoryFilter?: (categoryId: string) => void;
  onPageChange?: (page: number) => void;
  filters?: InterfaceFilters;
  showStats?: boolean;
  interactive?: boolean;
}

export interface ExtractionListProps {
  extractions: Extraction[];
  categories: Category[];
  selectedExtraction?: string;
  hoveredExtraction?: string;
  onExtractionClick?: (extractionId: string) => void;
  onExtractionHover?: (extractionId: string) => void;
  showBusinessImpact?: boolean;
  showCostImpact?: boolean;
}

export interface CategoryPanelProps {
  categories: CategoryWithStats[];
  selectedCategory?: string;
  hoveredCategory?: string;
  onCategoryClick?: (categoryId: string) => void;
  onCategoryHover?: (categoryId: string) => void;
  showStats?: boolean;
}
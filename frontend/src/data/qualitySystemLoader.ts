/**
 * Quality System Data Loader
 *
 * Provides async loading functionality for Quality system data from JSON files.
 * Converts JSON data back to proper Quality system objects with React icons.
 */

import React from 'react';
import {
  Users,
  TrendingUp,
  CheckCircle2,
  Shield,
  Target,
  Eye,
  MessageCircle
} from 'lucide-react';
import {
  QualitySystemData,
  QualityRule,
  SmartSuggestion,
  ProjectContextTemplate
} from './types/qualitySystem';

// Icon mapping for converting string identifiers back to React components
const ICON_MAP = {
  'Users': Users,
  'TrendingUp': TrendingUp,
  'CheckCircle2': CheckCircle2,
  'Shield': Shield,
  'Target': Target,
  'Eye': Eye,
  'MessageCircle': MessageCircle
};

/**
 * Load quality system data from JSON file
 */
export const loadQualitySystemData = async (): Promise<QualitySystemData> => {
  try {
    const response = await fetch('/data/quality-system.json');
    if (!response.ok) {
      throw new Error(`Failed to load quality system data: ${response.statusText}`);
    }

    const data = await response.json();

    // Convert icon strings back to React components for smart suggestions
    const smartSuggestionsWithIcons = data.smartSuggestions.map((suggestion: any) => ({
      ...suggestion,
      icon: React.createElement(ICON_MAP[suggestion.icon as keyof typeof ICON_MAP] || CheckCircle2, {
        className: "w-6 h-6 text-purple-600"
      })
    }));

    return {
      ...data,
      smartSuggestions: smartSuggestionsWithIcons
    };
  } catch (error) {
    console.error('Error loading quality system data:', error);
    throw error;
  }
};

/**
 * Load AI extracted rules
 */
export const loadAIExtractedRules = async (): Promise<QualityRule[]> => {
  try {
    const data = await loadQualitySystemData();
    return data.aiExtractedRules;
  } catch (error) {
    console.error('Error loading AI extracted rules:', error);
    throw error;
  }
};

/**
 * Load smart suggestions
 */
export const loadSmartSuggestions = async (): Promise<SmartSuggestion[]> => {
  try {
    const data = await loadQualitySystemData();
    return data.smartSuggestions;
  } catch (error) {
    console.error('Error loading smart suggestions:', error);
    throw error;
  }
};

/**
 * Load project context templates
 */
export const loadProjectContextTemplates = async (): Promise<ProjectContextTemplate[]> => {
  try {
    const data = await loadQualitySystemData();
    return data.projectContextTemplates;
  } catch (error) {
    console.error('Error loading project context templates:', error);
    throw error;
  }
};

/**
 * Load a specific AI rule by ID
 */
export const loadAIRuleById = async (ruleId: string): Promise<QualityRule | null> => {
  try {
    const rules = await loadAIExtractedRules();
    return rules.find(rule => rule.id === ruleId) || null;
  } catch (error) {
    console.error(`Error loading AI rule ${ruleId}:`, error);
    throw error;
  }
};

/**
 * Load a specific smart suggestion by ID
 */
export const loadSmartSuggestionById = async (suggestionId: string): Promise<SmartSuggestion | null> => {
  try {
    const suggestions = await loadSmartSuggestions();
    return suggestions.find(suggestion => suggestion.id === suggestionId) || null;
  } catch (error) {
    console.error(`Error loading smart suggestion ${suggestionId}:`, error);
    throw error;
  }
};

/**
 * Load AI rules by priority
 */
export const loadAIRulesByPriority = async (priority: string): Promise<QualityRule[]> => {
  try {
    const rules = await loadAIExtractedRules();
    return rules.filter(rule => rule.priority === priority);
  } catch (error) {
    console.error(`Error loading AI rules with priority ${priority}:`, error);
    throw error;
  }
};

/**
 * Load AI rules by category
 */
export const loadAIRulesByCategory = async (category: string): Promise<QualityRule[]> => {
  try {
    const rules = await loadAIExtractedRules();
    return rules.filter(rule => rule.category === category);
  } catch (error) {
    console.error(`Error loading AI rules for category ${category}:`, error);
    throw error;
  }
};

/**
 * Load smart suggestions by category
 */
export const loadSmartSuggestionsByCategory = async (category: string): Promise<SmartSuggestion[]> => {
  try {
    const suggestions = await loadSmartSuggestions();
    return suggestions.filter(suggestion => suggestion.category === category);
  } catch (error) {
    console.error(`Error loading smart suggestions for category ${category}:`, error);
    throw error;
  }
};

/**
 * Get quality system statistics
 */
export const getQualitySystemStats = async () => {
  try {
    const data = await loadQualitySystemData();

    const stats = {
      totalRules: data.aiExtractedRules.length,
      totalSuggestions: data.smartSuggestions.length,
      totalTemplates: data.projectContextTemplates.length,
      rulesByPriority: {
        critical: data.aiExtractedRules.filter(r => r.priority === 'critical').length,
        high: data.aiExtractedRules.filter(r => r.priority === 'high').length,
        medium: data.aiExtractedRules.filter(r => r.priority === 'medium').length,
        low: data.aiExtractedRules.filter(r => r.priority === 'low').length
      },
      avgAutomationLevel: data.aiExtractedRules.reduce((sum, rule) => {
        const automationPercent = parseInt(rule.automationLevel.replace('%', ''));
        return sum + automationPercent;
      }, 0) / data.aiExtractedRules.length,
      industryStandardSuggestions: data.smartSuggestions.filter(s => s.industryStandard).length,
      categories: {
        rules: [...new Set(data.aiExtractedRules.map(r => r.category))],
        suggestions: [...new Set(data.smartSuggestions.map(s => s.category))]
      }
    };

    return stats;
  } catch (error) {
    console.error('Error calculating quality system stats:', error);
    throw error;
  }
};
/**
 * Agent Data Loader
 *
 * Provides async loading functionality for AI agent data from JSON files.
 * Converts JSON data back to proper Agent objects with React icons.
 */

import React from 'react';
import {
  Eye,
  FileText,
  Mic,
  Shield,
  Network
} from 'lucide-react';
import { Agent, AgentCategory, AgentStatus } from './types/agents';

// Icon mapping for converting string identifiers back to React components
const ICON_MAP = {
  'Eye': Eye,
  'FileText': FileText,
  'Mic': Mic,
  'Shield': Shield,
  'Network': Network
};

/**
 * Load all agents from JSON file
 */
export const loadAgents = async (): Promise<Agent[]> => {
  try {
    const response = await fetch('/data/agents.json');
    if (!response.ok) {
      throw new Error(`Failed to load agents: ${response.statusText}`);
    }

    const agentsData = await response.json();

    // Convert JSON data back to Agent objects with proper React icons
    return agentsData.agents.map((agent: any) => ({
      ...agent,
      icon: React.createElement(ICON_MAP[agent.icon as keyof typeof ICON_MAP] || Eye, {
        className: "w-5 h-5"
      })
    }));
  } catch (error) {
    console.error('Error loading agents:', error);
    throw error;
  }
};

/**
 * Load a specific agent by ID
 */
export const loadAgentById = async (agentId: string): Promise<Agent | null> => {
  try {
    const agents = await loadAgents();
    return agents.find(agent => agent.id === agentId) || null;
  } catch (error) {
    console.error(`Error loading agent ${agentId}:`, error);
    throw error;
  }
};

/**
 * Load agents by category
 */
export const loadAgentsByCategory = async (category: string): Promise<Agent[]> => {
  try {
    const agents = await loadAgents();
    return agents.filter(agent => agent.category === category);
  } catch (error) {
    console.error(`Error loading agents for category ${category}:`, error);
    throw error;
  }
};

/**
 * Load agents by status
 */
export const loadAgentsByStatus = async (status: string): Promise<Agent[]> => {
  try {
    const agents = await loadAgents();
    return agents.filter(agent => agent.status === status);
  } catch (error) {
    console.error(`Error loading agents with status ${status}:`, error);
    throw error;
  }
};

/**
 * Get agent statistics
 */
export const getAgentStats = async () => {
  try {
    const agents = await loadAgents();

    const stats = {
      total: agents.length,
      active: agents.filter(a => a.status === 'active').length,
      inactive: agents.filter(a => a.status === 'inactive').length,
      training: agents.filter(a => a.status === 'training').length,
      error: agents.filter(a => a.status === 'error').length,
      avgAccuracy: agents.reduce((sum, a) => sum + a.accuracy, 0) / agents.length,
      totalThroughput: agents.reduce((sum, a) => sum + a.throughput, 0),
      categories: {
        vision: agents.filter(a => a.category === 'vision').length,
        nlp: agents.filter(a => a.category === 'nlp').length,
        speech: agents.filter(a => a.category === 'speech').length,
        safety: agents.filter(a => a.category === 'safety').length,
        workflow: agents.filter(a => a.category === 'workflow').length
      }
    };

    return stats;
  } catch (error) {
    console.error('Error calculating agent stats:', error);
    throw error;
  }
};
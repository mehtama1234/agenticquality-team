export interface Agent {
  id: string;
  name: string;
  category: 'vision' | 'nlp' | 'speech' | 'safety' | 'workflow';
  description: string;
  status: 'active' | 'inactive' | 'training' | 'error';
  accuracy: number;
  throughput: number;
  lastUsed: string;
  icon: string; // Icon identifier (e.g., "Eye", "Brain", "FileText", etc.)
  capabilities: string[];
  contract: {
    inputTypes: string[];
    outputFormat: string;
    sla: {
      maxLatency: string;
      minAccuracy: number;
      uptime: number;
    };
  };
  // Enhanced performance data (optional)
  performance?: {
    currentLoad: number; // percentage
    responseTime: number; // milliseconds
    errorRate: number; // percentage
    trend: 'up' | 'down' | 'stable';
    alertCount: number;
    processedToday: number;
  };
}

export interface AgentCategory {
  color: string;
  label: string;
}

export interface AgentStatus {
  color: string;
  label: string;
  icon: string; // Icon identifier
}

export interface ProblemBasedStat {
  category: string;
  label: string;
  color: string;
  count: number;
  description: string;
}

// Category configuration mapping
export const categoryConfig: Record<string, AgentCategory> = {
  vision: { color: 'bg-gray-100', label: 'Vision' },
  nlp: { color: 'bg-gray-100', label: 'NLP' },
  speech: { color: 'bg-gray-100', label: 'Speech' },
  safety: { color: 'bg-gray-100', label: 'Safety' },
  workflow: { color: 'bg-gray-100', label: 'Workflow' },
};

// Status configuration mapping
export const statusConfig: Record<string, AgentStatus> = {
  active: { color: 'bg-purple-600', label: 'Active', icon: 'CheckCircle2' },
  inactive: { color: 'bg-gray-500', label: 'Inactive', icon: 'Clock' },
  training: { color: 'bg-gray-400', label: 'Training', icon: 'Activity' },
  error: { color: 'bg-red-500', label: 'Error', icon: 'AlertTriangle' },
};

// Icon mapping for consistent icon usage across the application
export const iconMapping = {
  Eye: 'Eye',
  Brain: 'Brain',
  FileText: 'FileText',
  Mic: 'Mic',
  Shield: 'Shield',
  Network: 'Network',
  CheckCircle2: 'CheckCircle2',
  Clock: 'Clock',
  Activity: 'Activity',
  AlertTriangle: 'AlertTriangle',
  Target: 'Target',
  Gauge: 'Gauge',
  BarChart3: 'BarChart3',
  Monitor: 'Monitor',
  TrendingUp: 'TrendingUp',
  TrendingDown: 'TrendingDown',
  Bell: 'Bell',
} as const;

export type IconName = keyof typeof iconMapping;
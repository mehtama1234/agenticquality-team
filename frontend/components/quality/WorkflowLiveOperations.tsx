import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

import { Button } from '../ui/buttons/Button';
import { useLiveData } from '../../src/data/hooks/useLiveData';
import {
  Activity,
  Zap,
  Target,
  DollarSign,
  AlertTriangle,
  Users,
  Clock,
  TrendingUp,
  TrendingDown,
  Minus,
  CheckCircle2,
  Eye,
  Brain,
  Shield,
  Gauge,
  Bell,
  X,
  ArrowRight,
  Play,
  Pause,
  Server,
  Database,
  Cpu,
  Monitor,
  UserCheck,
  FileCheck,
  MessageSquare,
  ClipboardCheck
} from 'lucide-react';

// Types
interface LiveMetric {
  id: string;
  label: string;
  value: string;
  change: string;
  trend: 'up' | 'down' | 'stable';
  status: 'excellent' | 'good' | 'warning' | 'critical';
  icon: React.ReactNode;
}

interface LiveEvent {
  id: string;
  timestamp: string;
  type: 'team-formation' | 'work-progress' | 'quality-assessment' | 'manager-review' | 'expert-availability' | 'workflow-completion' | 'quality-alert' | 'system-health' | 'collaboration' | 'escalation';
  priority: 'high' | 'medium' | 'low';
  title: string;
  description: string;
  icon: React.ReactNode;
  category: string;
  details?: {
    projectCode?: string;
    affectedItems?: number;
    recommendation?: string;
    confidence?: number;
    impact?: string;
    expertInfo?: string;
    timeToResolve?: string;
    nextSteps?: string[];
    domain?: string;
    resourceType?: string;
    workflowCategory?: string;
    taskStatus?: string;
  };
}

interface SmartAlert {
  id: string;
  type: 'prediction' | 'recommendation' | 'warning';
  title: string;
  description: string;
  confidence: number;
  action?: string;
  dismissible: boolean;
}

interface QAPerformanceData {
  managerId: string;
  managerName: string;
  approvalRate: number;
  rejectionRate: number;
  averageReviewTime: number;
  workflowsReviewed: number;
  trend: 'improving' | 'declining' | 'stable';
  flags: string[];
}

interface ProjectActivity {
  id: string;
  projectCode: string;
  activeTeams: number;
  qualityScore: number;
  throughput: number;
  status: 'active' | 'warning' | 'critical';
  lastUpdate: string;
}

interface ExpertAvailability {
  expertId: string;
  expertName: string;
  status: 'online' | 'offline' | 'busy';
  specialization: string;
  timezone: string;
  currentWorkload: number;
  productivity: 'high' | 'medium' | 'low';
  onlineTime: string;
}

interface UnifiedFeedItem {
  id: string;
  type: 'alert' | 'project' | 'event';
  timestamp: Date;
  data: SmartAlert | ProjectActivity | LiveEvent;
  priority: number;
  height: number;
}

// Sample data - Workflow specific
const liveMetrics: LiveMetric[] = [
  {
    id: 'team-formations',
    label: 'Teams Formed',
    value: '24/hr',
    change: '+15%',
    trend: 'up',
    status: 'excellent',
    icon: <Users className="w-5 h-5" />
  },
  {
    id: 'workflow-completions',
    label: 'Completion Rate',
    value: '89%',
    change: '+7%',
    trend: 'up',
    status: 'excellent',
    icon: <CheckCircle2 className="w-5 h-5" />
  },
  {
    id: 'quality-scores',
    label: 'Quality Score',
    value: '94.8%',
    change: '+2%',
    trend: 'up',
    status: 'excellent',
    icon: <Target className="w-5 h-5" />
  },
  {
    id: 'manager-approvals',
    label: 'Manager Approval',
    value: '91%',
    change: '-1%',
    trend: 'down',
    status: 'good',
    icon: <ClipboardCheck className="w-5 h-5" />
  },
  {
    id: 'expert-availability',
    label: 'Expert Pool',
    value: '87%',
    change: '+3%',
    trend: 'up',
    status: 'good',
    icon: <UserCheck className="w-5 h-5" />
  },
  {
    id: 'revision-rate',
    label: 'Revision Rate',
    value: '8.2%',
    change: '-2%',
    trend: 'down',
    status: 'excellent',
    icon: <FileCheck className="w-5 h-5" />
  }
];

const liveEvents: LiveEvent[] = [
  {
    id: '1',
    timestamp: new Date(Date.now() - 2 * 60 * 1000).toISOString(),
    type: 'team-formation',
    priority: 'high',
    title: 'Dr. Chen assigned to review chest X-rays',
    description: 'AI found pneumonia in 47 X-rays - Dr. Chen will double-check based on her 94% accuracy record',
    icon: <Brain className="w-4 h-4" />,
    category: 'Medical Imaging',
    details: {
      projectCode: 'MED-4732',
      expertInfo: 'Dr. Chen - Chest X-ray specialist with pneumonia detection expertise',
      confidence: 94,
      impact: 'Expert radiologist reviewing AI flagged pneumonia cases',
      recommendation: 'Continue pairing Dr. Chen with AI for chest X-ray analysis'
    }
  },
  {
    id: '2',
    timestamp: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    type: 'collaboration',
    priority: 'medium',
    title: 'Invoice team processed 847 receipts',
    description: 'AI extracted data from 847 invoices - 3 finance experts confirmed 96% were correct',
    icon: <Users className="w-4 h-4" />,
    category: 'Financial Documents',
    details: {
      projectCode: 'FIN-8491',
      affectedItems: 847,
      expertInfo: 'Team of 3 accountants working with AI invoice processor',
      confidence: 96,
      impact: 'Large batch of invoices processed quickly with high accuracy',
      recommendation: 'Continue using this AI + human team for invoice processing'
    }
  },
  {
    id: '3',
    timestamp: new Date(Date.now() - 7 * 60 * 1000).toISOString(),
    type: 'quality-alert',
    priority: 'high',
    title: 'Support ticket quality dropped to 72%',
    description: 'Customer support AI responses need review - quality below target of 85%',
    icon: <Shield className="w-4 h-4" />,
    category: 'Customer Support',
    details: {
      projectCode: 'SUP-2847',
      confidence: 94,
      impact: 'AI customer responses not meeting quality standards',
      recommendation: 'Senior support agent will review and retrain the AI system'
    }
  },
  {
    id: '4',
    timestamp: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    type: 'system-health',
    priority: 'low',
    title: 'Sarah completed 156 medical scans',
    description: 'Medical technician Sarah reviewed CT scans - 99% accuracy in 12 minutes average',
    icon: <Cpu className="w-4 h-4" />,
    category: 'Medical Imaging',
    details: {
      projectCode: 'MED-5632',
      affectedItems: 156,
      confidence: 99,
      impact: 'High-performing medical reviewer maintaining quality standards',
      recommendation: 'Keep assigning complex medical scans to Sarah'
    }
  },
  {
    id: '5',
    timestamp: new Date(Date.now() - 12 * 60 * 1000).toISOString(),
    type: 'expert-availability',
    priority: 'medium',
    title: 'Dr. Martinez came online',
    description: 'Cancer specialist Dr. Martinez logged in - only working on 30% capacity, perfect for cancer cases',
    icon: <UserCheck className="w-4 h-4" />,
    category: 'Medical Imaging',
    details: {
      expertInfo: 'Cancer imaging specialist with pattern recognition expertise',
      domain: 'Medical/Oncology',
      confidence: 100,
      impact: 'More capacity available for cancer diagnosis reviews',
      recommendation: 'Send cancer-related imaging tasks to Dr. Martinez first'
    }
  },
  {
    id: '6',
    timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
    type: 'collaboration',
    priority: 'medium',
    title: 'Emergency room team finished 156 urgent cases',
    description: 'ER doctors and 4 AI assistants completed urgent medical reviews - 97% quality score',
    icon: <CheckCircle2 className="w-4 h-4" />,
    category: 'Medical Imaging',
    details: {
      projectCode: 'ER-8234',
      affectedItems: 156,
      confidence: 97,
      impact: 'Emergency medical cases processed quickly with high quality',
      recommendation: 'This doctor + AI team works well for emergency cases'
    }
  },
  {
    id: '7',
    timestamp: new Date(Date.now() - 18 * 60 * 1000).toISOString(),
    type: 'quality-alert',
    priority: 'high',
    title: 'Insurance claim AI accuracy dropping',
    description: 'AI reviewing insurance claims only 78% accurate - target is 95%',
    icon: <AlertTriangle className="w-4 h-4" />,
    category: 'Financial Documents',
    details: {
      projectCode: 'INS-9471',
      confidence: 91,
      impact: 'Insurance claim processing quality needs improvement',
      recommendation: 'Have senior claims adjuster retrain the AI system'
    }
  },
  {
    id: '8',
    timestamp: new Date(Date.now() - 22 * 60 * 1000).toISOString(),
    type: 'system-health',
    priority: 'medium',
    title: 'Medical AI learned from 2,847 new X-rays',
    description: 'X-ray AI system got better - now 12% more accurate after learning from new examples',
    icon: <Brain className="w-4 h-4" />,
    category: 'Medical Imaging',
    details: {
      confidence: 100,
      impact: 'AI system improved through learning from doctor feedback',
      recommendation: 'Start using the improved AI for medical imaging tasks'
    }
  },
  {
    id: '9',
    timestamp: new Date(Date.now() - 25 * 60 * 1000).toISOString(),
    type: 'collaboration',
    priority: 'low',
    title: 'Best team found for invoice work',
    description: 'Accountant Rodriguez and invoice AI work great together - 98.5% success rate',
    icon: <TrendingUp className="w-4 h-4" />,
    category: 'Financial Documents',
    details: {
      projectCode: 'FIN-5829',
      confidence: 95,
      impact: 'This human + AI team processes invoices 45% faster with better quality',
      recommendation: 'Keep pairing Rodriguez with this AI for complex invoice work'
    }
  },
  {
    id: '10',
    timestamp: new Date(Date.now() - 28 * 60 * 1000).toISOString(),
    type: 'escalation',
    priority: 'high',
    title: 'Two AIs disagree on customer complaint',
    description: 'Customer support AIs disagree - one says 89% angry, other says 23% angry - need human review',
    icon: <AlertTriangle className="w-4 h-4" />,
    category: 'Customer Support',
    details: {
      projectCode: 'SUP-6742',
      confidence: 89,
      impact: 'AIs have different opinions - important customer issue needs human decision',
      recommendation: 'Senior customer service manager will review this case'
    }
  },
  {
    id: '11',
    timestamp: new Date(Date.now() - 32 * 60 * 1000).toISOString(),
    type: 'team-formation',
    priority: 'low',
    title: 'Kumar paired with AI for loan documents',
    description: 'Financial analyst Kumar working with AI to process loan applications',
    icon: <Users className="w-4 h-4" />,
    category: 'Financial Documents',
    details: {
      projectCode: 'FIN-3421',
      expertInfo: 'Analyst Kumar working with loan processing AI',
      confidence: 92,
      impact: 'Standard loan document processing running smoothly',
      recommendation: 'Continue routine assignments for loan processing'
    }
  },
  {
    id: '12',
    timestamp: new Date(Date.now() - 35 * 60 * 1000).toISOString(),
    type: 'work-progress',
    priority: 'medium',
    title: 'Medical study 67% complete',
    description: 'Drug safety review is 67% done - doctors and AI on track for deadline',
    icon: <Activity className="w-4 h-4" />,
    category: 'Medical Imaging',
    details: {
      projectCode: 'MED-7891',
      affectedItems: 2847,
      confidence: 94,
      impact: 'Important medical research progressing well',
      recommendation: 'Keep current team working at same pace'
    }
  },
  {
    id: '13',
    timestamp: new Date(Date.now() - 38 * 60 * 1000).toISOString(),
    type: 'system-health',
    priority: 'medium',
    title: 'AI picked Expert Chen for important case',
    description: 'System chose Chen for difficult medical case based on her 94% success rate',
    icon: <Target className="w-4 h-4" />,
    category: 'Medical Imaging',
    details: {
      projectCode: 'MED-4821',
      confidence: 94,
      impact: 'AI smart enough to pick best doctor for hardest cases',
      recommendation: 'Continue letting AI choose experts based on track record'
    }
  },
  {
    id: '14',
    timestamp: new Date(Date.now() - 42 * 60 * 1000).toISOString(),
    type: 'collaboration',
    priority: 'high',
    title: 'Cross-Domain Workflow Orchestrated',
    description: 'Multi-domain M&A due diligence workflow initiated across legal, financial, and regulatory experts',
    icon: <Users className="w-4 h-4" />,
    category: 'Workflow Orchestration',
    details: {
      projectCode: 'MNA-MULTI-6749',
      affectedItems: 3,
      confidence: 89,
      impact: '$4.2B acquisition due diligence coordinated across expert domains',
      recommendation: 'Monitor inter-domain handoff points for quality consistency'
    }
  },
  {
    id: '15',
    timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    type: 'system-health',
    priority: 'low',
    title: 'Learning Model Performance Update',
    description: 'Quality prediction model retrained with 2,847 new examples - 8% accuracy improvement',
    icon: <Brain className="w-4 h-4" />,
    category: 'ML Model Update',
    details: {
      confidence: 100,
      impact: 'Enhanced predictive accuracy for workflow quality assessment',
      recommendation: 'Deploy updated model to production quality pipeline'
    }
  },
  {
    id: '16',
    timestamp: new Date(Date.now() - 48 * 60 * 1000).toISOString(),
    type: 'collaboration',
    priority: 'medium',
    title: 'Meta-Analysis Insight Detected',
    description: 'System identified that Team-A performs 23% better on Friday afternoons - pattern confirmed',
    icon: <TrendingUp className="w-4 h-4" />,
    category: 'Performance Intelligence',
    details: {
      confidence: 87,
      impact: 'Temporal performance patterns identified for optimization',
      recommendation: 'Consider scheduling complex tasks for optimal time windows'
    }
  },
  {
    id: '17',
    timestamp: new Date(Date.now() - 52 * 60 * 1000).toISOString(),
    type: 'system-health',
    priority: 'low',
    title: 'Knowledge Graph Updated',
    description: 'Cross-project memory consolidated: Similar pharmaceutical case from 2023 linked to current analysis',
    icon: <Database className="w-4 h-4" />,
    category: 'Knowledge Management',
    details: {
      projectCode: 'PHARMA-LINK-9234',
      confidence: 92,
      impact: 'Historical expertise applied to accelerate current workflow',
      recommendation: 'Leverage identified precedents for faster decision-making'
    }
  },
  {
    id: '18',
    timestamp: new Date(Date.now() - 55 * 60 * 1000).toISOString(),
    type: 'quality-alert',
    priority: 'high',
    title: 'Predictive Quality Alert',
    description: 'ML model forecasts 78% chance of revision needed for current aerospace component analysis',
    icon: <Shield className="w-4 h-4" />,
    category: 'Predictive Quality',
    details: {
      projectCode: 'AERO-PREDICT-5671',
      confidence: 78,
      impact: 'Early warning system detected potential quality issues',
      recommendation: 'Assign additional senior expert for quality validation'
    }
  },
  {
    id: '19',
    timestamp: new Date(Date.now() - 58 * 60 * 1000).toISOString(),
    type: 'system-health',
    priority: 'medium',
    title: 'Load Balancing Optimization',
    description: 'Workload automatically redistributed across 4 processing nodes due to peak demand surge',
    icon: <Server className="w-4 h-4" />,
    category: 'Infrastructure',
    details: {
      affectedItems: 67,
      confidence: 99,
      impact: 'System capacity optimized to handle 156% demand increase',
      recommendation: 'Continue monitoring for additional scaling needs'
    }
  }
];

const smartAlerts: SmartAlert[] = [
  {
    id: 'alert-1',
    type: 'warning',
    title: 'Manager Review Backlog Detected',
    description: '15 high-priority workflows have been awaiting manager approval for more than 2 hours. This backlog could impact SLA compliance and delay critical decisions.',
    confidence: 92,
    action: 'Escalate to Senior Manager',
    dismissible: true
  },
  {
    id: 'alert-2',
    type: 'prediction',
    title: 'Peak Performance Period Detected',
    description: 'Expert-AI collaboration efficiency is currently 23% above baseline. This is an optimal time for assigning complex, high-value workflows.',
    confidence: 87,
    action: 'Route Complex Cases',
    dismissible: true
  },
  {
    id: 'alert-3',
    type: 'warning',
    title: 'Quality Score Trend Alert',
    description: 'Medical workflow quality scores have been trending downward (-5% in the last hour). This may indicate expert fatigue or system issues.',
    confidence: 94,
    action: 'Investigate Quality Drop',
    dismissible: true
  },
  {
    id: 'alert-4',
    type: 'prediction',
    title: 'Expert Workload Optimization Opportunity',
    description: 'AI analysis suggests redistributing 12 workflows from overloaded experts to available specialists could improve completion time by 34%.',
    confidence: 89,
    action: 'Optimize Workload Distribution',
    dismissible: true
  },
  {
    id: 'alert-5',
    type: 'recommendation',
    title: 'High-Value Team Composition Identified',
    description: 'Legal Expert Rodriguez + AI-Legal-v3 consistently outperforms other combinations by 18% in complex contract analysis. Consider prioritizing this pairing.',
    confidence: 96,
    action: 'Apply Team Strategy',
    dismissible: true
  },
  {
    id: 'alert-6',
    type: 'warning',
    title: 'Critical Domain Expert Shortage',
    description: 'Only 1 cardiovascular specialist available for next 4 hours. Incoming cardiac emergency workflows may face delays.',
    confidence: 98,
    action: 'Contact On-Call Specialists',
    dismissible: true
  }
];

const qaPerformanceData: QAPerformanceData[] = [
  {
    managerId: 'mgr-001',
    managerName: 'Sarah Chen',
    approvalRate: 94.2,
    rejectionRate: 5.8,
    averageReviewTime: 12.5,
    workflowsReviewed: 147,
    trend: 'improving',
    flags: ['Fast reviewer', 'High accuracy']
  },
  {
    managerId: 'mgr-002',
    managerName: 'Michael Rodriguez',
    approvalRate: 88.7,
    rejectionRate: 11.3,
    averageReviewTime: 18.2,
    workflowsReviewed: 132,
    trend: 'stable',
    flags: ['Thorough reviewer', 'Quality focused']
  },
  {
    managerId: 'mgr-003',
    managerName: 'Dr. Emily Watson',
    approvalRate: 96.1,
    rejectionRate: 3.9,
    averageReviewTime: 8.7,
    workflowsReviewed: 203,
    trend: 'improving',
    flags: ['Expert specialist', 'Very fast']
  }
];

const projectActivities: ProjectActivity[] = [
  {
    id: 'proj-1',
    projectCode: 'MED-IMAGING-2024',
    activeTeams: 12,
    qualityScore: 96.4,
    throughput: 847,
    status: 'active',
    lastUpdate: '2 minutes ago'
  },
  {
    id: 'proj-2',
    projectCode: 'LEG-CONTRACT-REVIEW',
    activeTeams: 8,
    qualityScore: 89.2,
    throughput: 234,
    status: 'warning',
    lastUpdate: '5 minutes ago'
  },
  {
    id: 'proj-3',
    projectCode: 'FIN-RISK-ANALYSIS',
    activeTeams: 15,
    qualityScore: 72.1,
    throughput: 156,
    status: 'critical',
    lastUpdate: '1 minute ago'
  },
  {
    id: 'proj-4',
    projectCode: 'PHARM-DRUG-SAFETY',
    activeTeams: 6,
    qualityScore: 94.7,
    throughput: 423,
    status: 'active',
    lastUpdate: '3 minutes ago'
  },
  {
    id: 'proj-5',
    projectCode: 'AERO-COMPONENT-QC',
    activeTeams: 4,
    qualityScore: 98.9,
    throughput: 89,
    status: 'active',
    lastUpdate: '7 minutes ago'
  },
  {
    id: 'proj-6',
    projectCode: 'INS-FRAUD-DETECTION',
    activeTeams: 9,
    qualityScore: 91.3,
    throughput: 672,
    status: 'active',
    lastUpdate: '4 minutes ago'
  },
  {
    id: 'proj-7',
    projectCode: 'EMERGENCY-RESPONSE',
    activeTeams: 18,
    qualityScore: 87.6,
    throughput: 1247,
    status: 'warning',
    lastUpdate: '1 minute ago'
  }
];

const expertAvailabilityData: ExpertAvailability[] = [
  {
    expertId: 'exp-001',
    expertName: 'Dr. Sarah Chen',
    status: 'online',
    specialization: 'Radiology',
    timezone: 'PST',
    currentWorkload: 4,
    productivity: 'high',
    onlineTime: '6h 23m'
  },
  {
    expertId: 'exp-002',
    expertName: 'Legal Expert Martinez',
    status: 'busy',
    specialization: 'Contract Law',
    timezone: 'EST',
    currentWorkload: 7,
    productivity: 'high',
    onlineTime: '8h 15m'
  },
  {
    expertId: 'exp-003',
    expertName: 'Financial Analyst Kumar',
    status: 'online',
    specialization: 'Risk Analysis',
    timezone: 'GMT',
    currentWorkload: 2,
    productivity: 'medium',
    onlineTime: '4h 47m'
  },
  {
    expertId: 'exp-004',
    expertName: 'Dr. Emily Watson',
    status: 'offline',
    specialization: 'Oncology',
    timezone: 'PST',
    currentWorkload: 0,
    productivity: 'high',
    onlineTime: '0h 0m'
  }
];

export const WorkflowLiveOperations: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLive, setIsLive] = useState(true);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  const [selectedEvent, setSelectedEvent] = useState<LiveEvent | null>(null);
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [showQAMonitoring, setShowQAMonitoring] = useState(false);
  const [showAvailabilityTracking, setShowAvailabilityTracking] = useState(false);
  const [showBenchmarkTracking, setShowBenchmarkTracking] = useState(false);
  const [showEfficiencyModal, setShowEfficiencyModal] = useState(false);
  const [showCostModal, setShowCostModal] = useState(false);
  const [showAIProcessingModal, setShowAIProcessingModal] = useState(false);
  const [showQAPipelineModal, setShowQAPipelineModal] = useState(false);
  const [showProductivityModal, setShowProductivityModal] = useState(false);
  const [unifiedFeed, setUnifiedFeed] = useState<UnifiedFeedItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'alert' | 'project' | 'event'>('all');
  const [timeFilter, setTimeFilter] = useState<'all' | 'hour' | 'day'>('all');
  const [eventCategoryFilter, setEventCategoryFilter] = useState<'all' | string>('all');

  // Live data integration
  const { metrics, systemMetrics, events, isConnected, error } = useLiveData();

  // Transform live metrics data to component format
  const liveMetricsData = useMemo((): LiveMetric[] => {
    if (!metrics) {
      return liveMetrics;
    }
    return liveMetrics; // Use workflow-specific metrics for now
  }, [metrics]);

  // Initialize unified feed
  useEffect(() => {
    const initialFeed = [
      ...smartAlerts.map((alert, index) => ({
        id: `alert-${alert.id}`,
        type: 'alert' as const,
        timestamp: new Date(Date.now() - index * 20000),
        data: alert,
        priority: alert.type === 'warning' ? 3 : 2,
        height: 200
      })),
      ...projectActivities.map((project, index) => ({
        id: `project-${project.id}`,
        type: 'project' as const,
        timestamp: new Date(Date.now() - index * 25000),
        data: project,
        priority: project.status === 'critical' ? 3 : project.status === 'warning' ? 2 : 1,
        height: 300
      })),
      ...liveEvents.map((event, index) => ({
        id: `event-${event.id}`,
        type: 'event' as const,
        timestamp: new Date(Date.now() - index * 15000),
        data: event,
        priority: event.priority === 'high' ? 3 : event.priority === 'medium' ? 2 : 1,
        height: 140
      }))
    ].sort((a, b) => b.timestamp.getTime() - a.timestamp.getTime());
    setUnifiedFeed(initialFeed);
  }, []);

  // Real-time clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Get unique event categories for filtering
  const uniqueEventCategories = useMemo(() => {
    const categories = new Set<string>();
    unifiedFeed.forEach(item => {
      if (item.type === 'event') {
        const event = item.data as LiveEvent;
        categories.add(event.category);
      }
    });
    return Array.from(categories).sort();
  }, [unifiedFeed]);

  // Filtering logic
  const filteredFeed = useMemo(() => {
    let filtered = [...unifiedFeed];

    // Apply type filter
    if (activeFilter !== 'all') {
      filtered = filtered.filter(item => item.type === activeFilter);
    }

    // Apply event category filter (only when showing events)
    if (eventCategoryFilter !== 'all' && (activeFilter === 'all' || activeFilter === 'event')) {
      filtered = filtered.filter(item => {
        if (item.type !== 'event') return activeFilter === 'all'; // Show non-events only if 'all' filter is active
        const event = item.data as LiveEvent;
        return event.category === eventCategoryFilter;
      });
    }

    // Apply time filter
    if (timeFilter !== 'all') {
      const now = new Date();
      const cutoff = timeFilter === 'hour' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
      filtered = filtered.filter(item => now.getTime() - item.timestamp.getTime() <= cutoff);
    }

    return filtered.sort((a, b) => b.priority - a.priority || b.timestamp.getTime() - a.timestamp.getTime());
  }, [unifiedFeed, activeFilter, timeFilter, eventCategoryFilter]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-purple-600 bg-purple-50';
      case 'good': return 'text-purple-600 bg-purple-50';
      case 'warning': return 'text-purple-400 bg-purple-50';
      case 'critical': return 'text-purple-600 bg-purple-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getTrendIcon = (trend: string, className: string = 'w-4 h-4') => {
    switch (trend) {
      case 'up': return <TrendingUp className={`${className} text-purple-500`} />;
      case 'down': return <TrendingDown className={`${className} text-purple-500`} />;
      default: return <Minus className={`${className} text-gray-500`} />;
    }
  };

  const dismissAlert = (alertId: string) => {
    setDismissedAlerts(prev => [...prev, alertId]);
  };

  const renderFeedItem = (item: UnifiedFeedItem, index: number) => {
    const timeAgo = Math.floor((Date.now() - item.timestamp.getTime()) / 1000);
    const displayTime = timeAgo < 60 ? `${timeAgo}s` :
                       timeAgo < 3600 ? `${Math.floor(timeAgo / 60)}m` :
                       `${Math.floor(timeAgo / 3600)}h`;

    switch (item.type) {
      case 'alert':
        const alert = item.data as SmartAlert;
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-6 border rounded-lg mb-4 ${
              alert.type === 'warning'
                ? 'border-gray-300 bg-gray-50'
                : 'border-purple-200 bg-purple-50'
            }`}
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-start gap-3 flex-1">
                {alert.type === 'warning' ? (
                  <AlertTriangle className="w-5 h-5 text-gray-800 mt-1 flex-shrink-0" />
                ) : alert.type === 'prediction' ? (
                  <Brain className="w-5 h-5 text-purple-600 mt-1 flex-shrink-0" />
                ) : (
                  <TrendingUp className="w-5 h-5 text-purple-600 mt-1 flex-shrink-0" />
                )}
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className={`font-bold text-lg ${
                      alert.type === 'warning' ? 'text-gray-900' : 'text-purple-900'
                    }`}>
                      {alert.title}
                    </span>
                    <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                      alert.confidence >= 95
                        ? 'bg-purple-600 text-white'
                        : alert.confidence >= 90
                        ? 'bg-purple-100 text-purple-700'
                        : 'bg-gray-100 text-gray-700'
                    }`}>
                      {alert.confidence}% Confidence
                    </span>
                    <span className={`px-3 py-1 text-xs rounded-full font-bold ${
                      alert.type === 'warning' ? 'bg-black text-white' :
                      alert.type === 'prediction' ? 'bg-purple-600 text-white' :
                      'bg-gray-200 text-gray-800'
                    }`}>
                      {alert.type.toUpperCase()}
                    </span>
                    <span className="text-xs text-gray-500 ml-auto">{displayTime} ago</span>
                  </div>
                  <p className={`text-sm leading-relaxed mb-4 ${
                    alert.type === 'warning' ? 'text-gray-700' : 'text-purple-800'
                  }`}>
                    {alert.description}
                  </p>

                  {/* Enhanced Alert Details - Workflow specific */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="space-y-2">
                      <h5 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Impact Analysis</h5>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Affected Workflows:</span>
                          <span className="font-semibold">{Math.floor(Math.random() * 15) + 5}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Teams Impacted:</span>
                          <span className="font-semibold">{Math.floor(Math.random() * 8) + 2}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Severity Level:</span>
                          <span className={`font-semibold ${
                            alert.type === 'warning' ? 'text-purple-600' : 'text-purple-600'
                          }`}>
                            {alert.type === 'warning' ? 'High' : 'Medium'}
                          </span>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-2">
                      <h5 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Response Metrics</h5>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Time to Resolution:</span>
                          <span className="font-semibold">{Math.floor(Math.random() * 30) + 5}min</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Auto-Actions Taken:</span>
                          <span className="font-semibold">{Math.floor(Math.random() * 3) + 1}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Success Rate:</span>
                          <span className="font-semibold text-purple-600">{alert.confidence}%</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {alert.type === 'warning' && (
                    <div className="flex items-center gap-3 mb-4 p-3 bg-black text-white rounded-lg">
                      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      <span className="text-sm font-bold">WORKFLOW ISSUE DETECTED - Manager Attention Required</span>
                    </div>
                  )}

                  {alert.action && (
                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                      <div className="flex items-center gap-3">
                        <motion.button
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                          className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
                            alert.type === 'warning'
                              ? 'bg-black text-white hover:bg-gray-800'
                              : 'bg-purple-600 text-white hover:bg-purple-700'
                          }`}
                        >
                          {alert.action}
                        </motion.button>
                        <span className="text-xs text-gray-500">Recommended Action</span>
                      </div>
                      <div className="text-xs text-gray-500">
                        Auto-resolve in {Math.floor(Math.random() * 10) + 5}min
                      </div>
                    </div>
                  )}
                </div>
              </div>
              {alert.dismissible && (
                <Button
                  onClick={() => dismissAlert(alert.id)}
                  variant="ghost"
                  size="icon"
                  className="ml-4 flex-shrink-0 h-8 w-8"
                >
                  <X className="w-4 h-4 text-gray-600" />
                </Button>
              )}
            </div>
          </motion.div>
        );

      case 'project':
        const project = item.data as ProjectActivity;
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-6 border border-gray-200 rounded-lg mb-4 hover:border-purple-300 transition-all duration-300 hover:shadow-lg bg-gray-50"
            whileHover={{ scale: 1.01 }}
          >
            {/* Project Header */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-4">
                <motion.div
                  className={`w-4 h-4 rounded-full ${
                    project.status === 'active' ? 'bg-purple-600' :
                    project.status === 'warning' ? 'bg-purple-500' : 'bg-purple-500'
                  }`}
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                ></motion.div>
                <div>
                  <h3 className="text-xl font-bold text-gray-900">{project.projectCode}</h3>
                  <p className="text-sm text-gray-600">
                    Updated {displayTime} ago • {
                      project.status === 'active' ? 'All teams operational' :
                      project.status === 'warning' ? 'Attention required' : 'Critical issue'
                    }
                  </p>
                </div>
                <motion.span
                  className="px-3 py-1 bg-purple-100 text-purple-700 text-xs rounded-full font-bold"
                  animate={{ opacity: [0.7, 1, 0.7] }}
                  transition={{ duration: 3, repeat: Infinity }}
                >
                  LIVE
                </motion.span>
              </div>
              <div className="text-right">
                <span className={`px-3 py-1 text-xs font-bold rounded-full ${
                  project.status === 'active' ? 'bg-purple-600 text-white' :
                  project.status === 'warning' ? 'bg-gray-400 text-white' : 'bg-black text-white'
                }`}>
                  {project.status.toUpperCase()}
                </span>
              </div>
            </div>

            {/* Main Metrics Grid */}
            <div className="grid grid-cols-4 gap-6 mb-6">
              <div className="text-center bg-white p-4 rounded-lg border">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Users className="w-6 h-6 text-purple-600" />
                  <motion.span
                    className="text-3xl font-bold text-purple-600"
                    animate={{ scale: [1, 1.1, 1] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {project.activeTeams}
                  </motion.span>
                </div>
                <p className="text-sm font-bold text-gray-900">Active Teams</p>
                <p className="text-xs text-gray-600">Expert-AI pairs working</p>
              </div>

              <div className="text-center bg-white p-4 rounded-lg border">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Target className="w-6 h-6 text-gray-700" />
                  <span className="text-3xl font-bold text-gray-900">
                    {project.qualityScore.toFixed(1)}%
                  </span>
                </div>
                <p className="text-sm font-bold text-gray-900">Quality Score</p>
                <p className="text-xs text-gray-600">Average workflow quality</p>
              </div>

              <div className="text-center bg-white p-4 rounded-lg border">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Activity className="w-6 h-6 text-gray-700" />
                  <span className="text-3xl font-bold text-gray-900">
                    {project.throughput}
                  </span>
                </div>
                <p className="text-sm font-bold text-gray-900">Workflows/Day</p>
                <p className="text-xs text-gray-600">Completion rate</p>
              </div>

              <div className="text-center bg-white p-4 rounded-lg border">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Clock className="w-6 h-6 text-gray-700" />
                  <span className="text-3xl font-bold text-gray-900">
                    {Math.floor(Math.random() * 50) + 150}
                  </span>
                </div>
                <p className="text-sm font-bold text-gray-900">Tasks Completed</p>
                <p className="text-xs text-gray-600">Since last update</p>
              </div>
            </div>

            {/* Additional Insights */}
            <div className="grid grid-cols-2 gap-6 pt-4 border-t border-gray-200">
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-gray-900">Performance Insights</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Avg Workflow Time:</span>
                    <span className="font-bold">{(Math.random() * 3 + 1).toFixed(1)}hr</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Revision Rate:</span>
                    <span className="font-bold">{(Math.random() * 5 + 1).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Peak Performance:</span>
                    <span className="font-bold">{Math.floor(Math.random() * 12) + 1}:00 PM</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Team Efficiency:</span>
                    <span className="font-bold text-purple-600">{(Math.random() * 20 + 80).toFixed(1)}%</span>
                  </div>
                </div>
              </div>

              <div className="space-y-3">
                <h4 className="text-sm font-bold text-gray-900">Resource Status</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Expert Utilization:</span>
                    <span className="font-bold">{(Math.random() * 30 + 70).toFixed(0)}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">AI Processing:</span>
                    <span className="font-bold text-purple-600">Optimal</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Queue Depth:</span>
                    <span className="font-bold">{Math.floor(Math.random() * 20) + 5} items</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">System Health:</span>
                    <span className="font-bold text-purple-600">98% capacity</span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 'event':
        const event = item.data as LiveEvent;

        // Enhanced visual styling based on event category with power labels
        const getEventStyling = (category: string, event: LiveEvent) => {
          const getPowerLabel = () => {
            switch (category) {
              case 'Intelligent Routing':
                return { main: 'ROUTING', sub: 'Expert Match' };
              case 'ML Model Update':
                return { main: 'LEARNING', sub: 'Model Training' };
              case 'Performance Intelligence':
                return { main: 'INSIGHT', sub: 'Pattern Analysis' };
              case 'Workflow Orchestration':
                return { main: 'ORCHESTRATE', sub: 'Multi-Domain' };
              case 'Knowledge Management':
                return { main: 'KNOWLEDGE', sub: 'Graph Update' };
              case 'Predictive Quality':
                return { main: 'PREDICT', sub: 'Quality Forecast' };
              case 'Infrastructure':
                return { main: 'SCALE', sub: 'System Health' };
              case 'Team Operations':
                return { main: 'TEAM', sub: 'Formation' };
              case 'Work Completion':
                return { main: 'COMPLETE', sub: 'Task Done' };
              case 'Quality Control':
                return { main: 'QUALITY', sub: 'Assessment' };
              case 'Manager Decision':
                return { main: 'APPROVE', sub: 'Manager Review' };
              case 'Resource Update':
                return { main: 'RESOURCE', sub: 'Availability' };
              case 'Quality Alert':
                return { main: 'ALERT', sub: 'Quality Issue' };
              case 'System Update':
                return { main: 'UPDATE', sub: 'System Change' };
              case 'Performance':
                return { main: 'PERFORM', sub: 'High Efficiency' };
              case 'Escalation':
                return { main: 'ESCALATE', sub: 'Expert Needed' };
              case 'Completion':
                return { main: 'DONE', sub: 'Batch Complete' };
              case 'Progress Update':
                return { main: 'PROGRESS', sub: 'Status Update' };
              default:
                return { main: 'WORKFLOW', sub: 'General' };
            }
          };

          const powerLabel = getPowerLabel();

          switch (category) {
            case 'Intelligent Routing':
              return {
                borderClass: 'border-l-8 bg-gradient-to-r from-blue-50 to-purple-50',
                borderStyle: 'border-l-blue-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-blue-500 to-purple-500 text-white',
                iconClass: 'bg-gradient-to-r from-blue-500 to-purple-500 text-white p-3',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[120px]'
              };
            case 'ML Model Update':
            case 'Performance Intelligence':
              return {
                borderClass: 'border-l-8 bg-gradient-to-r from-indigo-50 to-cyan-50',
                borderStyle: 'border-l-indigo-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white animate-pulse',
                iconClass: 'bg-gradient-to-r from-indigo-500 to-cyan-500 text-white p-3',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[130px]'
              };
            case 'Workflow Orchestration':
              return {
                borderClass: 'border-l-8 bg-gradient-to-r from-emerald-50 to-teal-50',
                borderStyle: 'border-l-emerald-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white',
                iconClass: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white p-3',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[130px]'
              };
            case 'Knowledge Management':
              return {
                borderClass: 'border-l-8 bg-gradient-to-r from-amber-50 to-orange-50',
                borderStyle: 'border-l-amber-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
                iconClass: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white p-3',
                accentColor: 'text-purple-400',
                cardHeight: 'min-h-[120px]'
              };
            case 'Predictive Quality':
              return {
                borderClass: 'border-l-8 bg-gradient-to-r from-rose-50 to-pink-50',
                borderStyle: 'border-l-rose-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-rose-500 to-pink-500 text-white animate-pulse',
                iconClass: 'bg-gradient-to-r from-rose-500 to-pink-500 text-white p-3',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[130px]'
              };
            case 'Infrastructure':
              return {
                borderClass: 'border-l-8 bg-gradient-to-r from-slate-50 to-gray-50',
                borderStyle: 'border-l-slate-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-slate-500 to-gray-500 text-white',
                iconClass: 'bg-gradient-to-r from-slate-500 to-gray-500 text-white p-3',
                accentColor: 'text-slate-600',
                cardHeight: 'min-h-[120px]'
              };
            case 'Escalation':
            case 'Quality Alert':
              return {
                borderClass: 'border-l-8 bg-gradient-to-r from-red-50 to-pink-50',
                borderStyle: 'border-l-red-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-red-500 to-pink-500 text-white',
                iconClass: 'bg-gradient-to-r from-red-500 to-pink-500 text-white p-3',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[130px]'
              };
            case 'Team Operations':
              return {
                borderClass: 'border-l-6 bg-gradient-to-r from-blue-50 to-indigo-50',
                borderStyle: 'border-l-blue-400',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-blue-400 to-indigo-400 text-white',
                iconClass: 'bg-gradient-to-r from-blue-400 to-indigo-400 text-white p-2',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[110px]'
              };
            case 'Work Completion':
              return {
                borderClass: 'border-l-6 bg-gradient-to-r from-green-50 to-emerald-50',
                borderStyle: 'border-l-green-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-green-500 to-emerald-500 text-white',
                iconClass: 'bg-gradient-to-r from-green-500 to-emerald-500 text-white p-2',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[110px]'
              };
            case 'Quality Control':
              return {
                borderClass: 'border-l-6 bg-gradient-to-r from-purple-50 to-violet-50',
                borderStyle: 'border-l-purple-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-purple-500 to-violet-500 text-white',
                iconClass: 'bg-gradient-to-r from-purple-500 to-violet-500 text-white p-2',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[110px]'
              };
            case 'Manager Decision':
              return {
                borderClass: 'border-l-6 bg-gradient-to-r from-orange-50 to-amber-50',
                borderStyle: 'border-l-orange-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white',
                iconClass: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white p-2',
                accentColor: 'text-purple-400',
                cardHeight: 'min-h-[110px]'
              };
            case 'Resource Update':
              return {
                borderClass: 'border-l-6 bg-gradient-to-r from-teal-50 to-cyan-50',
                borderStyle: 'border-l-teal-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white',
                iconClass: 'bg-gradient-to-r from-teal-500 to-cyan-500 text-white p-2',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[110px]'
              };
            case 'System Update':
              return {
                borderClass: 'border-l-6 bg-gradient-to-r from-gray-50 to-slate-50',
                borderStyle: 'border-l-gray-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-gray-500 to-slate-500 text-white',
                iconClass: 'bg-gradient-to-r from-gray-500 to-slate-500 text-white p-2',
                accentColor: 'text-gray-600',
                cardHeight: 'min-h-[110px]'
              };
            case 'Performance':
              return {
                borderClass: 'border-l-6 bg-gradient-to-r from-lime-50 to-green-50',
                borderStyle: 'border-l-lime-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-lime-500 to-green-500 text-white',
                iconClass: 'bg-gradient-to-r from-lime-500 to-green-500 text-white p-2',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[110px]'
              };
            case 'Completion':
              return {
                borderClass: 'border-l-6 bg-gradient-to-r from-emerald-50 to-green-50',
                borderStyle: 'border-l-emerald-400',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-emerald-400 to-green-400 text-white',
                iconClass: 'bg-gradient-to-r from-emerald-400 to-green-400 text-white p-2',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[110px]'
              };
            case 'Progress Update':
              return {
                borderClass: 'border-l-6 bg-gradient-to-r from-sky-50 to-blue-50',
                borderStyle: 'border-l-sky-500',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-sky-500 to-blue-500 text-white',
                iconClass: 'bg-gradient-to-r from-sky-500 to-blue-500 text-white p-2',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[110px]'
              };
            default:
              return {
                borderClass: 'border-l-6 bg-gradient-to-r from-purple-50 to-indigo-50',
                borderStyle: 'border-l-purple-600',
                powerLabel,
                badgeClass: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white',
                iconClass: 'bg-gradient-to-r from-purple-600 to-indigo-600 text-white p-2',
                accentColor: 'text-purple-600',
                cardHeight: 'min-h-[100px]'
              };
          }
        };

        const styling = getEventStyling(event.category, event);

        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`p-5 ${styling.borderClass} ${styling.borderStyle} ${styling.cardHeight} text-gray-900 rounded-lg mb-4 relative overflow-hidden cursor-pointer`}
            onClick={() => {
              setSelectedEvent(event);
              setShowEventDetails(true);
            }}
            whileHover={{ scale: 1.01 }}
          >
            {/* Advanced visual patterns for different backend-MoE operations */}

            {/* Meta-Learning and ML Model Updates */}
            {(event.category === 'ML Model Update' || event.category === 'Performance Intelligence') && (
              <div className="absolute inset-0 opacity-8">
                <div className="absolute top-2 left-2 w-2 h-2 bg-purple-500 rounded-full animate-ping"></div>
                <div className="absolute top-4 right-8 w-1 h-1 bg-purple-500 rounded-full animate-pulse"></div>
                <div className="absolute bottom-3 left-8 w-1.5 h-1.5 bg-purple-400 rounded-full animate-ping"></div>
                <div className="absolute bottom-2 right-4 w-1 h-1 bg-purple-400 rounded-full animate-bounce"></div>
              </div>
            )}

            {/* Intelligent Routing Pattern */}
            {event.category === 'Intelligent Routing' && (
              <div className="absolute inset-0 opacity-10">
                <svg className="w-full h-full">
                  <path d="M 10 50 Q 50 20 90 50" stroke="currentColor" strokeWidth="1" fill="none" className="text-purple-500" strokeDasharray="3,2">
                    <animate attributeName="stroke-dashoffset" values="0;10" dur="2s" repeatCount="indefinite"/>
                  </path>
                  <path d="M 10 50 Q 50 80 90 50" stroke="currentColor" strokeWidth="1" fill="none" className="text-purple-500" strokeDasharray="3,2">
                    <animate attributeName="stroke-dashoffset" values="0;-10" dur="2s" repeatCount="indefinite"/>
                  </path>
                  <circle cx="10%" cy="50%" r="2" fill="currentColor" className="text-purple-600" />
                  <circle cx="90%" cy="50%" r="2" fill="currentColor" className="text-purple-600" />
                </svg>
              </div>
            )}

            {/* Workflow Orchestration - Multi-node patterns */}
            {event.category === 'Workflow Orchestration' && (
              <div className="absolute inset-0 opacity-8">
                <svg className="w-full h-full">
                  <circle cx="20%" cy="30%" r="2" fill="currentColor" className="text-purple-500 animate-pulse" />
                  <circle cx="80%" cy="30%" r="2" fill="currentColor" className="text-purple-500 animate-pulse" />
                  <circle cx="50%" cy="70%" r="2" fill="currentColor" className="text-purple-600 animate-ping" />
                  <line x1="20%" y1="30%" x2="50%" y2="70%" stroke="currentColor" strokeWidth="1" className="text-purple-400" strokeDasharray="2,1" />
                  <line x1="80%" y1="30%" x2="50%" y2="70%" stroke="currentColor" strokeWidth="1" className="text-purple-400" strokeDasharray="2,1" />
                </svg>
              </div>
            )}

            {/* Predictive Quality - Warning patterns */}
            {event.category === 'Predictive Quality' && (
              <div className="absolute inset-0 opacity-12">
                <div className="absolute top-1 right-1 w-3 h-3 border border-purple-500 rotate-45" style={{animation: 'spin 4s linear infinite'}}></div>
                <div className="absolute bottom-1 left-1 w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-1 h-1 bg-purple-500 rounded-full animate-ping"></div>
              </div>
            )}

            {/* Infrastructure - System health patterns */}
            {event.category === 'Infrastructure' && (
              <div className="absolute inset-0 opacity-8">
                <div className="absolute top-2 left-2 w-1 h-4 bg-slate-400 rounded-full"></div>
                <div className="absolute top-2 left-4 w-1 h-3 bg-slate-500 rounded-full"></div>
                <div className="absolute top-2 left-6 w-1 h-5 bg-slate-400 rounded-full"></div>
                <div className="absolute bottom-2 right-2 w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              </div>
            )}

            {/* Knowledge Management - Graph network */}
            {event.category === 'Knowledge Management' && (
              <div className="absolute inset-0 opacity-10">
                <svg className="w-full h-full">
                  <line x1="0" y1="50%" x2="100%" y2="50%" stroke="currentColor" strokeWidth="1" strokeDasharray="2,2" className="text-purple-400" />
                  <circle cx="20%" cy="50%" r="2" fill="currentColor" className="text-purple-400" />
                  <circle cx="80%" cy="50%" r="2" fill="currentColor" className="text-purple-400" />
                  <line x1="20%" y1="50%" x2="35%" y2="30%" stroke="currentColor" strokeWidth="1" className="text-purple-400" />
                  <line x1="80%" y1="50%" x2="65%" y2="70%" stroke="currentColor" strokeWidth="1" className="text-purple-400" />
                  <circle cx="35%" cy="30%" r="1" fill="currentColor" className="text-purple-400" />
                  <circle cx="65%" cy="70%" r="1" fill="currentColor" className="text-purple-400" />
                </svg>
              </div>
            )}

            <div className="flex items-start gap-4 relative z-10">
              <motion.div
                className={`rounded-xl ${styling.iconClass} flex items-center justify-center`}
                whileHover={{ scale: 1.1 }}
                animate={event.category === 'Predictive Quality' ? { scale: [1, 1.05, 1] } : {}}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {React.cloneElement(event.icon as React.ReactElement, { className: 'w-6 h-6' })}
              </motion.div>

              <div className="flex-1">
                {/* Power Label Header */}
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className="flex flex-col">
                      <motion.span
                        className={`text-sm font-bold ${styling.accentColor} leading-tight`}
                        whileHover={{ scale: 1.02 }}
                      >
                        {styling.powerLabel.main}
                      </motion.span>
                      <span className="text-xs text-gray-500 leading-tight">
                        {styling.powerLabel.sub}
                      </span>
                    </div>

                    {/* Agent Type Indicator */}
                    {event.category === 'Intelligent Routing' && (
                      <motion.div
                        className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-medium"
                        animate={{ opacity: [0.7, 1, 0.7] }}
                        transition={{ duration: 2, repeat: Infinity }}
                      >
                        Meta-Router
                      </motion.div>
                    )}
                    {(event.category === 'ML Model Update' || event.category === 'Performance Intelligence') && (
                      <div className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">
                        AI Agent
                      </div>
                    )}
                    {event.category === 'Workflow Orchestration' && (
                      <div className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">
                        Orchestrator
                      </div>
                    )}
                    {event.category === 'Predictive Quality' && (
                      <div className="px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full font-medium">
                        Quality Agent
                      </div>
                    )}
                    {event.category === 'Infrastructure' && (
                      <div className="px-2 py-0.5 bg-slate-100 text-slate-700 text-xs rounded-full font-medium">
                        System Health
                      </div>
                    )}
                    {event.category === 'Knowledge Management' && (
                      <div className="px-2 py-0.5 bg-purple-100 text-purple-400 text-xs rounded-full font-medium">
                        Knowledge Graph
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-xs text-gray-400">{displayTime} ago</span>
                    <span className={`px-2 py-0.5 text-xs rounded-full font-medium ${
                      event.priority === 'high' ? 'bg-purple-500 text-white' :
                      event.priority === 'medium' ? 'bg-purple-500 text-white' : 'bg-purple-500 text-white'
                    }`}>
                      {event.priority.toUpperCase()}
                    </span>
                  </div>
                </div>

                {/* Event Title & Description */}
                <h4 className="font-semibold text-sm mb-1 text-gray-900 leading-tight">{event.title}</h4>
                <p className="text-xs text-gray-600 mb-3 leading-relaxed">{event.description}</p>

                {/* Bottom Info Row */}
                <div className="flex items-center justify-between text-xs">
                  <div className="flex items-center gap-4">
                    {event.details?.projectCode && (
                      <div className="flex items-center gap-1">
                        <span className="text-gray-400">Project:</span>
                        <span className={`font-medium ${styling.accentColor}`}>{event.details.projectCode}</span>
                      </div>
                    )}

                    {event.details?.affectedItems && (
                      <div className="flex items-center gap-1">
                        <span className="text-gray-400">Items:</span>
                        <span className="font-medium text-gray-700">{event.details.affectedItems}</span>
                      </div>
                    )}

                    {/* Backend-MoE specific performance metrics */}
                    {(event.category === 'Intelligent Routing' || event.category === 'Performance Intelligence') && (
                      <div className="flex items-center gap-1">
                        <span className="text-gray-400">Success Rate:</span>
                        <span className="font-medium text-purple-600">{event.details?.confidence || 94}%</span>
                      </div>
                    )}

                    {event.category === 'Workflow Orchestration' && (
                      <div className="flex items-center gap-1">
                        <span className="text-gray-400">Experts:</span>
                        <span className="font-medium text-purple-600">{Math.floor(Math.random() * 4) + 2}</span>
                      </div>
                    )}

                    {event.category === 'ML Model Update' && (
                      <div className="flex items-center gap-1">
                        <span className="text-gray-400">Improvement:</span>
                        <span className="font-medium text-purple-600">+{Math.floor(Math.random() * 15) + 5}%</span>
                      </div>
                    )}
                  </div>

                  {/* Enhanced confidence indicator */}
                  {event.details?.confidence && (
                    <div className="flex items-center gap-2">
                      <span className={`px-2 py-1 text-xs rounded-full bg-gray-100 ${styling.accentColor} font-medium`}>
                        {event.details.confidence}% confidence
                      </span>

                      {/* Quality score visualization for advanced events */}
                      {['Intelligent Routing', 'Workflow Orchestration', 'Predictive Quality'].includes(event.category) && (
                        <div className="flex items-center gap-1">
                          <div className="w-8 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <motion.div
                              className={`h-full rounded-full ${
                                event.details.confidence >= 90 ? 'bg-purple-500' :
                                event.details.confidence >= 80 ? 'bg-purple-500' : 'bg-purple-500'
                              }`}
                              initial={{ width: 0 }}
                              animate={{ width: `${event.details.confidence}%` }}
                              transition={{ duration: 1, delay: 0.2 }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* Progress indicator for learning events */}
                {event.category === 'ML Model Update' && (
                  <div className="mt-3 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                    <motion.div
                      className="h-full bg-gradient-to-r from-indigo-500 to-cyan-500"
                      initial={{ width: 0 }}
                      animate={{ width: "85%" }}
                      transition={{ duration: 2, delay: 0.5 }}
                    />
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="bg-gray-50 -m-6 min-h-screen">
      {/* Header with Integrated Metrics */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex justify-between items-start mb-4">
          <div className="flex items-start gap-8">
            <div>
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Workflow Live Operations</h1>
              <p className="text-sm text-gray-600">Real-time human-AI workflow monitoring and management</p>
            </div>

            {/* All 8 Metrics Beside Header */}
            <div className="grid grid-cols-4 gap-3">
              {/* Quality Metrics Row */}
              {liveMetricsData.map((metric) => (
                <motion.button
                  key={metric.id}
                  onClick={() => {
                    if (metric.id === 'manager-approvals') setShowQAMonitoring(true);
                    if (metric.id === 'quality-scores') setShowBenchmarkTracking(true);
                    if (metric.id === 'workflow-completions') setShowEfficiencyModal(true);
                    if (metric.id === 'team-formations') setShowCostModal(true);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className={`p-1.5 rounded ${getStatusColor(metric.status)}`}>
                    {React.cloneElement(metric.icon as React.ReactElement, { className: 'w-4 h-4' })}
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-1">
                      <span className="text-lg font-bold text-gray-900">{metric.value}</span>
                      {getTrendIcon(metric.trend, 'w-3 h-3')}
                    </div>
                    <div className="text-xs text-gray-600 leading-none">{metric.label}</div>
                  </div>
                </motion.button>
              ))}

              {/* System Health Metrics Row */}
              {[
                { id: 'ai-processing', label: 'AI Processing', value: '99.9%', icon: <Brain className="w-4 h-4" />, status: 'excellent' },
                { id: 'workflow-pipeline', label: 'Workflow Pipeline', value: '98.2%', icon: <Eye className="w-4 h-4" />, status: 'excellent' },
                { id: 'experts-online', label: 'Experts Online', value: `${expertAvailabilityData.filter(w => w.status === 'online').length}/${expertAvailabilityData.length}`, icon: <Users className="w-4 h-4" />, status: 'good' },
                { id: 'productivity', label: 'Productivity', value: '8.2h', icon: <Activity className="w-4 h-4" />, status: 'excellent' }
              ].map((item) => (
                <motion.button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'experts-online') setShowAvailabilityTracking(true);
                    if (item.id === 'ai-processing') setShowAIProcessingModal(true);
                    if (item.id === 'workflow-pipeline') setShowQAPipelineModal(true);
                    if (item.id === 'productivity') setShowProductivityModal(true);
                  }}
                  className="flex items-center gap-2 px-3 py-2 rounded-lg hover:bg-gray-50 transition-colors group"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className={`p-1.5 rounded ${getStatusColor(item.status)}`}>
                    {item.icon}
                  </div>
                  <div className="text-left">
                    <div className="flex items-center gap-1">
                      <span className="text-lg font-bold text-gray-900">{item.value}</span>
                      <CheckCircle2 className="w-3 h-3 text-purple-600" />
                    </div>
                    <div className="text-xs text-gray-600 leading-none">{item.label}</div>
                  </div>
                </motion.button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4">
            {/* Live Data Connection Status */}
            <div className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-purple-500' : 'bg-purple-500'}`} />
              <span className="text-xs text-gray-600">
                {isConnected ? 'Live Data Connected' : 'Connection Lost'}
              </span>
              {error && (
                <span className="text-xs text-purple-600 ml-2">
                  Error: {error.message}
                </span>
              )}
            </div>
            <div className="text-sm text-gray-600">
              {currentTime.toLocaleTimeString()}
            </div>
            <motion.button
              onClick={() => setIsLive(!isLive)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                isLive
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-200 text-gray-700'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              {isLive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              {isLive ? 'Live' : 'Paused'}
            </motion.button>
          </div>
        </div>
      </div>

      {/* Quality Trend Analysis Section */}
      <div className="px-6 py-6">
        <div className="bg-white rounded-lg border border-gray-200 mb-6">
          <div className="p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 mb-2">Quality Trend Analysis</h2>
                <p className="text-sm text-gray-600">Track performance trends and identify quality patterns across all annotation work</p>
              </div>
              <div className="flex items-center gap-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-purple-500" />
                  <span className="text-sm font-medium text-purple-600">Trending Up</span>
                </div>
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-gray-500" />
                  <span className="text-xs text-gray-500">Last 24 hours</span>
                </div>
              </div>
            </div>

            {/* Category Performance Overview */}
            <div className="grid grid-cols-3 gap-6 mb-6">
              {/* Medical Imaging Trend */}
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <Brain className="w-5 h-5 text-purple-600" />
                    <h3 className="font-semibold text-purple-900">Medical Imaging</h3>
                  </div>
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-purple-700">Current Quality</span>
                    <span className="font-bold text-purple-900">94.2%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-purple-700">24h Change</span>
                    <span className="font-bold text-purple-600">+2.8%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-purple-700">Top Performer</span>
                    <span className="font-bold text-purple-900">Dr. Chen</span>
                  </div>
                  <div className="w-full bg-purple-200 rounded-full h-2 mt-3">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '94.2%' }}></div>
                  </div>
                </div>
              </div>

              {/* Financial Documents Trend */}
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-5 h-5 text-purple-600" />
                    <h3 className="font-semibold text-purple-900">Financial Documents</h3>
                  </div>
                  <TrendingUp className="w-4 h-4 text-purple-600" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-purple-700">Current Quality</span>
                    <span className="font-bold text-purple-900">96.8%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-purple-700">24h Change</span>
                    <span className="font-bold text-purple-600">+1.2%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-purple-700">Top Performer</span>
                    <span className="font-bold text-purple-900">Rodriguez</span>
                  </div>
                  <div className="w-full bg-purple-200 rounded-full h-2 mt-3">
                    <div className="bg-purple-600 h-2 rounded-full" style={{ width: '96.8%' }}></div>
                  </div>
                </div>
              </div>

              {/* Customer Support Trend */}
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center gap-2">
                    <MessageSquare className="w-5 h-5 text-purple-600" />
                    <h3 className="font-semibold text-purple-900">Customer Support</h3>
                  </div>
                  <TrendingDown className="w-4 h-4 text-gray-500" />
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-purple-700">Current Quality</span>
                    <span className="font-bold text-purple-900">72.4%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-purple-700">24h Change</span>
                    <span className="font-bold text-gray-600">-12.6%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-purple-700">Alert Status</span>
                    <span className="font-bold text-gray-800 flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      NEEDS REVIEW
                    </span>
                  </div>
                  <div className="w-full bg-purple-200 rounded-full h-2 mt-3">
                    <div className="bg-gray-500 h-2 rounded-full" style={{ width: '72.4%' }}></div>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Insights and Early Warnings */}
            <div className="grid grid-cols-2 gap-6">
              {/* Performance Insights */}
              <div className="bg-purple-50 rounded-lg p-4 border border-purple-200">
                <h3 className="font-semibold text-purple-900 mb-3 flex items-center gap-2">
                  <Eye className="w-4 h-4 text-purple-600" />
                  Performance Insights
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-purple-900">Medical AI Learning Boost</p>
                      <p className="text-purple-700">X-ray AI improved 12% after training on 2,847 new examples</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <CheckCircle2 className="w-4 h-4 text-purple-600 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-purple-900">Best Team Pairing Found</p>
                      <p className="text-purple-700">Rodriguez + Invoice AI achieving 98.5% success rate</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Target className="w-4 h-4 text-purple-600 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-purple-900">Smart AI Routing</p>
                      <p className="text-purple-700">AI picking optimal experts based on track record</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Early Warning Alerts */}
              <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-gray-600" />
                  Early Warning Alerts
                </h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-gray-600 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-gray-900">Support Quality Critical</p>
                      <p className="text-gray-700">Customer support AI responses only 72% accurate - below 85% target</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-4 h-4 text-gray-600 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-gray-900">Insurance Claims Declining</p>
                      <p className="text-gray-700">Insurance claim AI accuracy dropping to 78% - target is 95%</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Users className="w-4 h-4 text-gray-600 mt-0.5" />
                    <div className="text-sm">
                      <p className="font-medium text-gray-900">Expert Disagreement</p>
                      <p className="text-gray-700">Two AIs disagree on customer complaint - human review needed</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content - Full Width Live Operations Feed */}
      <div className="px-6 pb-8">
        <div className="bg-white rounded-lg border border-gray-200 mb-8">
          {/* Feed Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Live Workflow Operations Feed</h2>
              <p className="text-sm text-gray-600">Real-time workflow intelligence, alerts, and project updates</p>
            </div>
            <div className="flex items-center gap-6">
              {/* Compact Filter System */}
              <div className="flex items-center gap-3">
                <span className="text-xs text-gray-600 font-medium">Filter:</span>

                {/* Main Content Type Filter */}
                <div className="flex items-center gap-1">
                  {[
                    { key: 'all', label: 'All', icon: <Gauge className="w-4 h-4" /> },
                    { key: 'alert', label: 'Alerts', icon: <AlertTriangle className="w-4 h-4" /> },
                    { key: 'project', label: 'Projects', icon: <Activity className="w-4 h-4" /> },
                    { key: 'event', label: 'Events', icon: <Brain className="w-4 h-4" /> }
                  ].map((filter) => (
                    <motion.button
                      key={filter.key}
                      onClick={() => {
                        setActiveFilter(filter.key as any);
                        if (filter.key !== 'event' && filter.key !== 'all') {
                          setEventCategoryFilter('all');
                        }
                      }}
                      className={`flex items-center gap-1 px-3 py-1.5 text-xs rounded-lg font-medium transition-all ${
                        activeFilter === filter.key
                          ? 'bg-purple-600 text-white shadow-md'
                          : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {filter.icon}
                      <span>{filter.label}</span>
                    </motion.button>
                  ))}
                </div>

                {/* Event Category Dropdown - Only when events are active */}
                {(activeFilter === 'all' || activeFilter === 'event') && uniqueEventCategories.length > 0 && (
                  <div className="flex items-center gap-1">
                    <select
                      value={eventCategoryFilter}
                      onChange={(e) => setEventCategoryFilter(e.target.value)}
                      className="px-3 py-1.5 text-xs rounded-lg border border-gray-200 bg-white text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-purple-500"
                    >
                      <option value="all">All Event Types</option>
                      <optgroup label="🧠 Advanced Backend-MoE">
                        {uniqueEventCategories
                          .filter(cat => ['Intelligent Routing', 'ML Model Update', 'Performance Intelligence', 'Workflow Orchestration', 'Knowledge Management', 'Predictive Quality', 'Infrastructure'].includes(cat))
                          .map(category => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))
                        }
                      </optgroup>
                      <optgroup label="⚡ Standard Workflow">
                        {uniqueEventCategories
                          .filter(cat => !['Intelligent Routing', 'ML Model Update', 'Performance Intelligence', 'Workflow Orchestration', 'Knowledge Management', 'Predictive Quality', 'Infrastructure'].includes(cat))
                          .map(category => (
                            <option key={category} value={category}>
                              {category}
                            </option>
                          ))
                        }
                      </optgroup>
                    </select>
                  </div>
                )}

                {/* Time Filter */}
                <div className="flex items-center gap-1 border-l border-gray-200 pl-3">
                  {[
                    { key: 'all', label: 'All Time', icon: <Clock className="w-4 h-4" /> },
                    { key: 'hour', label: '1H', icon: <Target className="w-4 h-4" /> },
                    { key: 'day', label: '24H', icon: <Eye className="w-4 h-4" /> }
                  ].map((filter) => (
                    <motion.button
                      key={filter.key}
                      onClick={() => setTimeFilter(filter.key as any)}
                      className={`flex items-center gap-1 px-2 py-1.5 text-xs rounded-lg font-medium transition-all ${
                        timeFilter === filter.key
                          ? 'bg-black text-white shadow-md'
                          : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                      }`}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                    >
                      {filter.icon}
                      <span>{filter.label}</span>
                    </motion.button>
                  ))}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-purple-600 font-medium">
                  {filteredFeed.length} items
                  {eventCategoryFilter !== 'all' && (
                    <span className="ml-1 text-purple-600">
                      ({eventCategoryFilter})
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Feed */}
          <div className="flex-1">
            {filteredFeed.length > 0 ? (
              <div className="space-y-3 p-3 pb-16">
                {filteredFeed.map((item, index) => (
                  <div key={item.id}>
                    {renderFeedItem(item, index)}
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-64">
                <div className="text-center">
                  <Brain className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No activity matching current filters</p>
                  <p className="text-sm text-gray-500">Adjust filters or wait for new activity</p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Event Details Modal */}
      <AnimatePresence>
        {showEventDetails && selectedEvent && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6"
            onClick={() => setShowEventDetails(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-lg p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-3">
                  <div className={`p-3 rounded-lg ${
                    selectedEvent.priority === 'high' ? 'bg-black text-white' :
                    selectedEvent.priority === 'medium' ? 'bg-gray-200 text-gray-800' :
                    'bg-purple-100 text-purple-600'
                  }`}>
                    {selectedEvent.icon}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold text-gray-900">{selectedEvent.title}</h2>
                    <p className="text-sm text-gray-600">{selectedEvent.timestamp} • {selectedEvent.type}</p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowEventDetails(false)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </Button>
              </div>

              {/* Description */}
              <div className="mb-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-gray-800">{selectedEvent.description}</p>
              </div>

              {/* Event Details Grid */}
              {selectedEvent.details && (
                <div className="grid grid-cols-2 gap-6 mb-6">
                  {/* Left Column */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 mb-3">Workflow Information</h3>
                    {selectedEvent.details.projectCode && (
                      <div className="flex items-center gap-2">
                        <Target className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Project</p>
                          <p className="text-sm text-gray-600">{selectedEvent.details.projectCode}</p>
                        </div>
                      </div>
                    )}
                    {selectedEvent.details.affectedItems && (
                      <div className="flex items-center gap-2">
                        <Activity className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Affected Items</p>
                          <p className="text-sm text-gray-600">{selectedEvent.details.affectedItems} items</p>
                        </div>
                      </div>
                    )}
                    {selectedEvent.details.confidence && (
                      <div className="flex items-center gap-2">
                        <Gauge className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Confidence Level</p>
                          <div className="flex items-center gap-2">
                            <div className="w-20 bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-purple-600 h-2 rounded-full"
                                style={{ width: `${selectedEvent.details.confidence}%` }}
                              ></div>
                            </div>
                            <span className="text-sm text-gray-600">{selectedEvent.details.confidence}%</span>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 mb-3">Impact & Actions</h3>
                    {selectedEvent.details.impact && (
                      <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                        <p className="text-sm font-medium text-gray-900 mb-1">Impact</p>
                        <p className="text-sm text-purple-800">{selectedEvent.details.impact}</p>
                      </div>
                    )}
                    {selectedEvent.details.recommendation && (
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-sm font-medium text-gray-900 mb-1">Recommendation</p>
                        <p className="text-sm text-gray-700">{selectedEvent.details.recommendation}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
                <Button
                  onClick={() => setShowEventDetails(false)}
                  variant="secondary"
                  size="sm"
                >
                  Close
                </Button>
                <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                  <Button
                    variant="primary"
                    size="sm"
                    rightIcon={<ArrowRight className="w-4 h-4" />}
                  >
                    Take Action
                  </Button>
                </motion.div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
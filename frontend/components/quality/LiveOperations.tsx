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
  Monitor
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
  type: 'platform-usage' | 'time-management' | 'activity-monitoring' | 'daily-productivity' | 'quality-metrics' | 'benchmarking' | 'qa-performance' | 'error-categorization' | 'training' | 'feedback-signals';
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
    workerInfo?: string;
    timeToResolve?: string;
    nextSteps?: string[];
    locale?: string;
    resourceType?: string;
    errorCategory?: string;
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
  reviewerId: string;
  reviewerName: string;
  acceptanceRate: number;
  rejectionRate: number;
  averageReviewTime: number;
  tasksReviewed: number;
  trend: 'improving' | 'declining' | 'stable';
  flags: string[];
}

interface ProjectActivity {
  id: string;
  projectCode: string;
  activeUsers: number;
  qualityScore: number;
  throughput: number;
  status: 'active' | 'warning' | 'critical';
  lastUpdate: string;
}

interface WorkerAvailability {
  workerId: string;
  workerName: string;
  timezone: string;
  localTime: string;
  status: 'online' | 'offline' | 'busy' | 'break';
  nextAvailable: string;
  totalHoursToday: number;
  productivity: number;
  region: string;
}

interface BenchmarkTest {
  id: string;
  name: string;
  type: 'honeypot' | 'control' | 'baseline';
  status: 'active' | 'completed' | 'failed' | 'pending';
  accuracy: number;
  participantCount: number;
  expectedAccuracy: number;
  detectionRate: number;
  lastRun: string;
  nextScheduled: string;
  projectCode: string;
}

interface UnifiedFeedItem {
  id: string;
  type: 'alert' | 'project' | 'event';
  timestamp: Date;
  data: SmartAlert | ProjectActivity | LiveEvent;
  priority: number; // For sorting
  height: number; // For virtualization
}

// Mock data with OneForma 2.0 specific metrics
const liveMetrics: LiveMetric[] = [
  {
    id: 'throughput',
    label: 'Throughput',
    value: '145/hr',
    change: '+12%',
    trend: 'up',
    status: 'excellent',
    icon: <Zap className="w-5 h-5" />
  },
  {
    id: 'quality',
    label: 'Quality Score',
    value: '97.2%',
    change: '+2%',
    trend: 'up',
    status: 'excellent',
    icon: <Target className="w-5 h-5" />
  },
  {
    id: 'qa-acceptance',
    label: 'QA Acceptance',
    value: '89%',
    change: '-3%',
    trend: 'down',
    status: 'warning',
    icon: <Eye className="w-5 h-5" />
  },
  {
    id: 'benchmark',
    label: 'Benchmark Score',
    value: '96.8%',
    change: '+1.2%',
    trend: 'up',
    status: 'excellent',
    icon: <Shield className="w-5 h-5" />
  }
];

// OneForma 2.0 specific event categories and scenarios
const generateLiveEvent = (id: number): LiveEvent => {
  const events = [
    // Platform Usage Metrics
    {
      type: 'platform-usage' as const,
      category: 'Platform Usage',
      priority: 'low' as const,
      title: 'High activity detected',
      description: 'Peak usage: 234 annotators online, 89% active typing',
      icon: <Activity className="w-4 h-4" />,
      details: {
        affectedItems: 234,
        confidence: 94,
        impact: 'Peak productivity window',
        recommendation: 'Monitor server capacity and task allocation',
        timeToResolve: 'Ongoing monitoring',
        nextSteps: ['Scale infrastructure if needed', 'Optimize task distribution'],
        resourceType: 'Mixed (crowd + professionals)'
      }
    },

    // Time Management
    {
      type: 'time-management' as const,
      category: 'Time Management',
      priority: 'medium' as const,
      title: 'Availability update',
      description: 'EU region: 45 workers updated schedules for tomorrow',
      icon: <Clock className="w-4 h-4" />,
      details: {
        affectedItems: 45,
        confidence: 100,
        impact: 'Capacity planning update required',
        recommendation: 'Adjust task scheduling for EU timezone',
        timeToResolve: '2 hours',
        nextSteps: ['Update capacity model', 'Redistribute tasks', 'Notify project managers'],
        locale: 'EU (Multiple)',
        resourceType: 'Crowd workers'
      }
    },

    // Daily Productivity
    {
      type: 'daily-productivity' as const,
      category: 'Productivity',
      priority: 'high' as const,
      title: 'Speed outlier detected',
      description: 'Worker AN-4729: 3.2x faster than avg (12s vs 38s/task)',
      icon: <AlertTriangle className="w-4 h-4" />,
      details: {
        workerInfo: 'AN-4729 (Professional, 6mo experience)',
        affectedItems: 47,
        confidence: 87,
        impact: 'Quality risk if speed compromises accuracy',
        recommendation: 'Immediate QA review of recent submissions',
        timeToResolve: '30 minutes',
        nextSteps: ['QA spot check', 'Worker interview', 'Methodology review'],
        projectCode: 'Alpha-7X',
        resourceType: 'Professional'
      }
    },

    // Quality Metrics
    {
      type: 'quality-metrics' as const,
      category: 'Quality',
      priority: 'medium' as const,
      title: 'Quality threshold breach',
      description: 'Project Beta-3M: Accuracy dropped to 89% (below 95% target)',
      icon: <Target className="w-4 h-4" />,
      details: {
        projectCode: 'Beta-3M',
        affectedItems: 156,
        confidence: 96,
        impact: 'Below quality SLA, potential client escalation',
        recommendation: 'Immediate root cause analysis and corrective action',
        timeToResolve: '4 hours',
        nextSteps: ['Analyze error patterns', 'Additional training', 'Process review'],
        locale: 'EN-US',
        taskStatus: 'Under review'
      }
    },

    // Benchmarking
    {
      type: 'benchmarking' as const,
      category: 'Benchmarking',
      priority: 'low' as const,
      title: 'Honeypot validation passed',
      description: 'Weekly benchmark: 96.8% accuracy on control dataset',
      icon: <Shield className="w-4 h-4" />,
      details: {
        affectedItems: 24,
        confidence: 97,
        impact: 'Quality validation successful',
        recommendation: 'Continue current quality standards',
        timeToResolve: 'Completed',
        nextSteps: ['Document results', 'Schedule next test', 'Update baselines'],
        projectCode: 'Multiple'
      }
    },

    // QA Performance
    {
      type: 'qa-performance' as const,
      category: 'QA Performance',
      priority: 'high' as const,
      title: 'QA rejection spike',
      description: 'QA-12: 34% rejection rate (vs 8% avg), taking 2.1x longer',
      icon: <Eye className="w-4 h-4" />,
      details: {
        workerInfo: 'QA-12 (Senior reviewer, 2yr experience)',
        affectedItems: 89,
        confidence: 92,
        impact: 'Bottleneck causing delivery delays',
        recommendation: 'QA calibration session and performance review',
        timeToResolve: '1 hour',
        nextSteps: ['QA manager meeting', 'Calibration review', 'Workload rebalancing'],
        taskStatus: 'Escalated'
      }
    },

    // Error Categorization
    {
      type: 'error-categorization' as const,
      category: 'Error Analysis',
      priority: 'medium' as const,
      title: 'Error pattern identified',
      description: 'Linguistic errors: 67% increase in Alpha-7X (EN-GB)',
      icon: <Brain className="w-4 h-4" />,
      details: {
        projectCode: 'Alpha-7X',
        affectedItems: 43,
        confidence: 89,
        impact: 'Systematic quality issue affecting deliverables',
        recommendation: 'Targeted training on EN-GB linguistic requirements',
        timeToResolve: '6 hours',
        nextSteps: ['Error analysis', 'Training session', 'Guideline clarification'],
        locale: 'EN-GB',
        errorCategory: 'Linguistic'
      }
    },

    // Training
    {
      type: 'training' as const,
      category: 'Training',
      priority: 'low' as const,
      title: 'Training completion',
      description: 'Batch-47: 23 workers completed updated guidelines (avg score: 94%)',
      icon: <CheckCircle2 className="w-4 h-4" />,
      details: {
        affectedItems: 23,
        confidence: 94,
        impact: 'Improved workforce capability',
        recommendation: 'Deploy workers to updated workflow',
        timeToResolve: 'Completed',
        nextSteps: ['Update worker qualifications', 'Assign to projects', 'Monitor performance'],
        projectCode: 'Training-Module-7'
      }
    },

    // Feedback Signals
    {
      type: 'feedback-signals' as const,
      category: 'Feedback',
      priority: 'high' as const,
      title: 'Negative feedback surge',
      description: 'Project Gamma-9R: 15 thumbs down in 30min (guideline confusion)',
      icon: <TrendingDown className="w-4 h-4" />,
      details: {
        projectCode: 'Gamma-9R',
        affectedItems: 15,
        confidence: 91,
        impact: 'Worker frustration, potential quality degradation',
        recommendation: 'Immediate guideline clarification and communication',
        timeToResolve: '45 minutes',
        nextSteps: ['Investigate feedback', 'Clarify guidelines', 'Communicate to team'],
        locale: 'Multi-language'
      }
    }
  ];

  const event = events[id % events.length];

  // Generate realistic timestamps (not just seconds)
  const timeFormats = [
    () => `${Math.floor(Math.random() * 30) + 1}s ago`,
    () => `${Math.floor(Math.random() * 59) + 1}m ago`,
    () => `${Math.floor(Math.random() * 12) + 1}h ago`,
    () => 'Just now'
  ];

  const randomTimeFormat = timeFormats[Math.floor(Math.random() * timeFormats.length)];

  return {
    id: id.toString(),
    timestamp: randomTimeFormat(),
    ...event
  };
};

let eventCounter = 0;
const liveEvents: LiveEvent[] = Array.from({ length: 10 }, () => generateLiveEvent(eventCounter++));

// Generate more alerts for Facebook feed-style scrolling
const generateSmartAlert = (id: number): SmartAlert => {
  const alertTemplates = [
    {
      type: 'prediction' as const,
      title: 'Delivery Risk Alert',
      description: 'Project Beta-3M may be 2 hours late based on current pace (89% on schedule)',
      confidence: 87,
      action: 'Add 1 QA reviewer'
    },
    {
      type: 'recommendation' as const,
      title: 'Optimization Opportunity',
      description: 'Peak productivity detected. Consider increasing task allocation by 15%',
      confidence: 94,
      action: 'Increase allocation'
    },
    {
      type: 'warning' as const,
      title: 'Speed Outlier Alert',
      description: 'Worker AN-4729 performing 3.2x faster than average - quality review recommended',
      confidence: 92,
      action: 'Schedule QA review'
    },
    {
      type: 'warning' as const,
      title: 'Quality Outlier Detected',
      description: 'QA-12 rejection rate at 34% (4.25x above normal) - immediate calibration needed',
      confidence: 96,
      action: 'Start calibration session'
    },
    {
      type: 'prediction' as const,
      title: 'Throughput Anomaly',
      description: 'Alpha-7X project showing unusual pattern: 47% speed increase with stable quality',
      confidence: 89,
      action: 'Investigate cause'
    },
    {
      type: 'warning' as const,
      title: 'Resource Shortage Alert',
      description: 'Only 3 QA reviewers available for 8 pending projects - bottleneck detected',
      confidence: 95,
      action: 'Reassign reviewers'
    },
    {
      type: 'recommendation' as const,
      title: 'Cost Savings Opportunity',
      description: 'EU timezone workers showing 23% higher efficiency - consider workload redistribution',
      confidence: 88,
      action: 'Optimize scheduling'
    },
    {
      type: 'prediction' as const,
      title: 'Quality Trend Alert',
      description: 'Gamma-9R quality declining steadily over 4 hours (now at 91%) - intervention needed',
      confidence: 93,
      action: 'Quality review'
    },
    {
      type: 'warning' as const,
      title: 'System Load Warning',
      description: 'API response times increased by 340% in last 10 minutes - performance impact likely',
      confidence: 97,
      action: 'Scale infrastructure'
    },
    {
      type: 'recommendation' as const,
      title: 'Training Opportunity',
      description: 'Workers showing consistent errors in linguistic tasks - targeted training recommended',
      confidence: 91,
      action: 'Schedule training'
    }
  ];

  const template = alertTemplates[id % alertTemplates.length];
  return {
    id: id.toString(),
    ...template,
    dismissible: true
  };
};

let alertCounter = 0;
const smartAlerts: SmartAlert[] = Array.from({ length: 15 }, () => generateSmartAlert(alertCounter++));

// Generate more project activities for Facebook feed-style scrolling
const generateProjectActivity = (id: number): ProjectActivity => {
  const projectCodes = ['Alpha-7X', 'Beta-3M', 'Gamma-9R', 'Delta-4K', 'Echo-2L', 'Foxtrot-8P', 'Golf-1N', 'Hotel-6M', 'India-9Q', 'Juliet-3R'];
  const statuses: ('active' | 'warning' | 'critical')[] = ['active', 'active', 'active', 'warning', 'active', 'warning', 'critical'];

  const projectCode = projectCodes[id % projectCodes.length];
  const status = statuses[id % statuses.length];
  const activeUsers = Math.floor(Math.random() * 20) + 5;
  const qualityScore = status === 'critical' ?
    Math.floor(Math.random() * 15) + 75 :
    status === 'warning' ?
    Math.floor(Math.random() * 10) + 85 :
    Math.floor(Math.random() * 8) + 92;

  const timeUnits = ['s', 'm', 'h'];
  const timeUnit = timeUnits[Math.floor(Math.random() * timeUnits.length)];
  const timeValue = timeUnit === 's' ? Math.floor(Math.random() * 59) + 1 :
                   timeUnit === 'm' ? Math.floor(Math.random() * 30) + 1 :
                   Math.floor(Math.random() * 4) + 1;

  return {
    id: id.toString(),
    projectCode,
    activeUsers,
    qualityScore,
    throughput: Math.floor(Math.random() * 25) + 10,
    status,
    lastUpdate: `${timeValue}${timeUnit} ago`
  };
};

let projectCounter = 0;
const projectActivities: ProjectActivity[] = Array.from({ length: 12 }, () => generateProjectActivity(projectCounter++));

// QA Performance Mock Data
const qaPerformanceData: QAPerformanceData[] = [
  {
    reviewerId: 'QA-12',
    reviewerName: 'Sarah Chen',
    acceptanceRate: 66,
    rejectionRate: 34,
    averageReviewTime: 3.2,
    tasksReviewed: 89,
    trend: 'declining',
    flags: ['High rejection rate', 'Slow review time']
  },
  {
    reviewerId: 'QA-08',
    reviewerName: 'Marcus Rodriguez',
    acceptanceRate: 92,
    rejectionRate: 8,
    averageReviewTime: 1.5,
    tasksReviewed: 156,
    trend: 'stable',
    flags: []
  },
  {
    reviewerId: 'QA-15',
    reviewerName: 'Emily Johnson',
    acceptanceRate: 87,
    rejectionRate: 13,
    averageReviewTime: 2.1,
    tasksReviewed: 203,
    trend: 'improving',
    flags: ['Recently improved']
  },
  {
    reviewerId: 'QA-23',
    reviewerName: 'David Kim',
    acceptanceRate: 78,
    rejectionRate: 22,
    averageReviewTime: 2.8,
    tasksReviewed: 134,
    trend: 'declining',
    flags: ['Needs calibration']
  }
];

// Worker Availability Mock Data
const workerAvailabilityData: WorkerAvailability[] = [
  {
    workerId: 'WK-2847',
    workerName: 'Sarah Chen',
    timezone: 'PST (UTC-8)',
    localTime: '09:23 AM',
    status: 'online',
    nextAvailable: 'Available now',
    totalHoursToday: 3.5,
    productivity: 142,
    region: 'US West'
  },
  {
    workerId: 'WK-3921',
    workerName: 'Marcus Rodriguez',
    timezone: 'EST (UTC-5)',
    localTime: '12:23 PM',
    status: 'busy',
    nextAvailable: 'In 15 min',
    totalHoursToday: 5.2,
    productivity: 98,
    region: 'US East'
  },
  {
    workerId: 'WK-1456',
    workerName: 'Emily Johnson',
    timezone: 'CET (UTC+1)',
    localTime: '06:23 PM',
    status: 'online',
    nextAvailable: 'Available now',
    totalHoursToday: 7.8,
    productivity: 116,
    region: 'Europe'
  },
  {
    workerId: 'WK-7832',
    workerName: 'David Kim',
    timezone: 'JST (UTC+9)',
    localTime: '02:23 AM',
    status: 'offline',
    nextAvailable: 'In 6 hours',
    totalHoursToday: 0,
    productivity: 0,
    region: 'Asia Pacific'
  },
  {
    workerId: 'WK-5619',
    workerName: 'Ana Sofia',
    timezone: 'BRT (UTC-3)',
    localTime: '02:23 PM',
    status: 'break',
    nextAvailable: 'In 30 min',
    totalHoursToday: 4.1,
    productivity: 89,
    region: 'Latin America'
  },
  {
    workerId: 'WK-9274',
    workerName: 'Raj Patel',
    timezone: 'IST (UTC+5:30)',
    localTime: '10:53 PM',
    status: 'online',
    nextAvailable: 'Available now',
    totalHoursToday: 6.3,
    productivity: 127,
    region: 'India'
  }
];

// Benchmark/Honeypot Performance Mock Data
const benchmarkTestsData: BenchmarkTest[] = [
  {
    id: 'HB-001',
    name: 'Weekly Quality Honeypot',
    type: 'honeypot',
    status: 'completed',
    accuracy: 96.8,
    participantCount: 24,
    expectedAccuracy: 95.0,
    detectionRate: 91.7,
    lastRun: '2 hours ago',
    nextScheduled: 'In 5 days',
    projectCode: 'Multiple'
  },
  {
    id: 'CT-002',
    name: 'Alpha-7X Control Dataset',
    type: 'control',
    status: 'active',
    accuracy: 94.2,
    participantCount: 12,
    expectedAccuracy: 92.0,
    detectionRate: 100.0,
    lastRun: '30 minutes ago',
    nextScheduled: 'Ongoing',
    projectCode: 'Alpha-7X'
  },
  {
    id: 'BL-003',
    name: 'Beta-3M Baseline Test',
    type: 'baseline',
    status: 'pending',
    accuracy: 0,
    participantCount: 0,
    expectedAccuracy: 89.0,
    detectionRate: 0,
    lastRun: 'Never',
    nextScheduled: 'In 2 hours',
    projectCode: 'Beta-3M'
  },
  {
    id: 'HB-004',
    name: 'Language Quality Honeypot',
    type: 'honeypot',
    status: 'failed',
    accuracy: 78.3,
    participantCount: 18,
    expectedAccuracy: 85.0,
    detectionRate: 44.4,
    lastRun: '1 day ago',
    nextScheduled: 'Manual review needed',
    projectCode: 'Gamma-9R'
  },
  {
    id: 'CT-005',
    name: 'Cross-Project Control',
    type: 'control',
    status: 'completed',
    accuracy: 97.1,
    participantCount: 31,
    expectedAccuracy: 95.0,
    detectionRate: 96.8,
    lastRun: '4 hours ago',
    nextScheduled: 'In 1 day',
    projectCode: 'Multiple'
  }
];

export const LiveOperations: React.FC = () => {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isLive, setIsLive] = useState(true);
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);
  const [liveEventsList, setLiveEventsList] = useState(liveEvents);
  const [hoveredEvent, setHoveredEvent] = useState<string | null>(null);
  const [selectedEvent, setSelectedEvent] = useState<LiveEvent | null>(null);
  const [showEventDetails, setShowEventDetails] = useState(false);
  const [showQAMonitoring, setShowQAMonitoring] = useState(false);
  const [showAvailabilityTracking, setShowAvailabilityTracking] = useState(false);
  const [showBenchmarkTracking, setShowBenchmarkTracking] = useState(false);

  // Additional metric modals
  const [showEfficiencyModal, setShowEfficiencyModal] = useState(false);
  const [showCostModal, setShowCostModal] = useState(false);
  const [showAIProcessingModal, setShowAIProcessingModal] = useState(false);
  const [showQAPipelineModal, setShowQAPipelineModal] = useState(false);
  const [showProductivityModal, setShowProductivityModal] = useState(false);
  const [smartAlertsList, setSmartAlertsList] = useState(smartAlerts);
  const [projectActivitiesList, setProjectActivitiesList] = useState(projectActivities);

  // Live data integration
  const { metrics, systemMetrics, events, isConnected, error } = useLiveData();

  // Transform live metrics data to component format
  const liveMetricsData = useMemo((): LiveMetric[] => {
    if (!metrics) {
      // Fallback to static data if no live metrics available
      return liveMetrics;
    }

    return [
      {
        id: 'throughput',
        label: 'Throughput',
        value: `${metrics.throughput}/hr`,
        change: metrics.throughput > 480 ? '+12%' : '-3%',
        trend: metrics.throughput > 480 ? 'up' : 'down',
        status: metrics.throughput > 500 ? 'excellent' : metrics.throughput > 400 ? 'good' : 'warning',
        icon: <Zap className="w-5 h-5" />
      },
      {
        id: 'quality',
        label: 'Quality Score',
        value: `${metrics.accuracy.toFixed(1)}%`,
        change: metrics.accuracy > 95 ? '+2%' : '-1%',
        trend: metrics.accuracy > 95 ? 'up' : 'down',
        status: metrics.accuracy > 98 ? 'excellent' : metrics.accuracy > 94 ? 'good' : 'warning',
        icon: <Target className="w-5 h-5" />
      },
      {
        id: 'qa-acceptance',
        label: 'QA Acceptance',
        value: `${metrics.successRate.toFixed(0)}%`,
        change: metrics.successRate > 98 ? '+3%' : '-2%',
        trend: metrics.successRate > 98 ? 'up' : 'down',
        status: metrics.successRate > 99 ? 'excellent' : metrics.successRate > 95 ? 'good' : 'warning',
        icon: <Eye className="w-5 h-5" />
      },
      {
        id: 'confidence',
        label: 'Confidence Score',
        value: `${metrics.confidence.toFixed(1)}%`,
        change: metrics.confidence > 95 ? '+1.2%' : '-0.5%',
        trend: metrics.confidence > 95 ? 'up' : 'down',
        status: metrics.confidence > 96 ? 'excellent' : metrics.confidence > 90 ? 'good' : 'warning',
        icon: <Shield className="w-5 h-5" />
      }
    ];
  }, [metrics]);
  const [unifiedFeed, setUnifiedFeed] = useState<UnifiedFeedItem[]>([]);
  const [filteredFeed, setFilteredFeed] = useState<UnifiedFeedItem[]>([]);
  const [activeFilter, setActiveFilter] = useState<'all' | 'alert' | 'project' | 'event'>('all');
  const [timeFilter, setTimeFilter] = useState<'all' | 'hour' | 'day'>('all');

  // Initialize unified feed
  useEffect(() => {
    const initialFeed: UnifiedFeedItem[] = [
      ...smartAlerts.map((alert, index) => ({
        id: `alert-${alert.id}`,
        type: 'alert' as const,
        timestamp: new Date(Date.now() - index * 30000), // Stagger timestamps
        data: alert,
        priority: alert.type === 'warning' ? 3 : alert.type === 'prediction' ? 2 : 1,
        height: 120
      })),
      ...projectActivities.map((project, index) => ({
        id: `project-${project.id}`,
        type: 'project' as const,
        timestamp: new Date(Date.now() - index * 45000), // Stagger timestamps
        data: project,
        priority: project.status === 'critical' ? 3 : project.status === 'warning' ? 2 : 1,
        height: 100
      })),
      ...liveEvents.map((event, index) => ({
        id: `event-${event.id}`,
        type: 'event' as const,
        timestamp: new Date(Date.now() - index * 15000), // Stagger timestamps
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

  // Filtering logic
  useEffect(() => {
    let filtered = [...unifiedFeed];

    // Apply type filter
    if (activeFilter !== 'all') {
      filtered = filtered.filter(item => item.type === activeFilter);
    }

    // Apply time filter
    if (timeFilter !== 'all') {
      const now = new Date();
      const cutoff = timeFilter === 'hour' ? 60 * 60 * 1000 : 24 * 60 * 60 * 1000;
      filtered = filtered.filter(item => now.getTime() - item.timestamp.getTime() < cutoff);
    }

    // Sort by priority and timestamp
    filtered.sort((a, b) => {
      if (a.priority !== b.priority) return b.priority - a.priority;
      return b.timestamp.getTime() - a.timestamp.getTime();
    });

    setFilteredFeed(filtered);
  }, [unifiedFeed, activeFilter, timeFilter]);

  // Live data integration - replace interval-based generation with data from useLiveData hook
  useEffect(() => {
    if (!isLive || !events || events.length === 0) return;

    // Process new events from the live data source
    const latestEvent = events[0]; // Most recent event

    // Transform live data event to component format
    const transformedEvent: LiveEvent = {
      id: latestEvent.id,
      timestamp: new Date(latestEvent.timestamp).toLocaleString(),
      type: latestEvent.type as any, // Map from live data types to component types
      priority: latestEvent.priority,
      title: latestEvent.title,
      description: latestEvent.description,
      icon: <Activity className="w-4 h-4" />, // Default icon, can be mapped based on type
      category: latestEvent.type.charAt(0).toUpperCase() + latestEvent.type.slice(1).replace('-', ' '),
      details: latestEvent.metadata
    };

    // Add to unified feed
    const feedItem: UnifiedFeedItem = {
      id: `event-${latestEvent.id}`,
      type: 'event',
      timestamp: new Date(latestEvent.timestamp),
      data: transformedEvent,
      priority: latestEvent.priority === 'high' ? 3 : latestEvent.priority === 'medium' ? 2 : 1,
      height: 140
    };

    setUnifiedFeed(prev => [feedItem, ...prev.slice(0, 199)]);
    setLiveEventsList(prev => [transformedEvent, ...prev.slice(0, 49)]);
  }, [events, isLive]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'excellent': return 'text-purple-600 bg-purple-100';
      case 'good': return 'text-gray-700 bg-gray-100';
      case 'warning': return 'text-gray-800 bg-gray-200';
      case 'critical': return 'text-black bg-gray-300';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getTrendIcon = (trend: string, size: string = 'w-4 h-4') => {
    switch (trend) {
      case 'up': return <TrendingUp className={`${size} text-purple-600`} />;
      case 'down': return <TrendingDown className={`${size} text-gray-600`} />;
      default: return <Minus className={`${size} text-gray-500`} />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high': return 'bg-black text-white';
      case 'medium': return 'bg-gray-200 text-gray-800';
      case 'low': return 'bg-purple-100 text-purple-700';
      default: return 'bg-gray-100 text-gray-600';
    }
  };

  const getProjectStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-purple-500';
      case 'warning': return 'bg-gray-400';
      case 'critical': return 'bg-black';
      default: return 'bg-gray-300';
    }
  };

  const getQATrendColor = (trend: string) => {
    switch (trend) {
      case 'improving': return 'text-purple-600 bg-purple-100';
      case 'declining': return 'text-black bg-gray-200';
      case 'stable': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getWorkerStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-purple-500';
      case 'busy': return 'bg-gray-400';
      case 'break': return 'bg-gray-300';
      case 'offline': return 'bg-black';
      default: return 'bg-gray-200';
    }
  };

  const getWorkerStatusText = (status: string) => {
    switch (status) {
      case 'online': return 'Online';
      case 'busy': return 'Busy';
      case 'break': return 'On Break';
      case 'offline': return 'Offline';
      default: return 'Unknown';
    }
  };

  const getBenchmarkStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-purple-500';
      case 'completed': return 'bg-gray-500';
      case 'failed': return 'bg-black';
      case 'pending': return 'bg-gray-300';
      default: return 'bg-gray-200';
    }
  };

  const getBenchmarkTypeColor = (type: string) => {
    switch (type) {
      case 'honeypot': return 'text-purple-600 bg-purple-100';
      case 'control': return 'text-gray-600 bg-gray-100';
      case 'baseline': return 'text-gray-800 bg-gray-200';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const dismissAlert = (alertId: string) => {
    setDismissedAlerts([...dismissedAlerts, alertId]);
  };


  const visibleAlerts = smartAlertsList.filter(alert => !dismissedAlerts.includes(alert.id));


  // Render function for unified feed items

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

                  {/* Enhanced Alert Details */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="space-y-2">
                      <h5 className="text-xs font-bold text-gray-900 uppercase tracking-wide">Impact Analysis</h5>
                      <div className="space-y-1">
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Affected Projects:</span>
                          <span className="font-semibold">{Math.floor(Math.random() * 5) + 1}</span>
                        </div>
                        <div className="flex justify-between text-sm">
                          <span className="text-gray-600">Users Impacted:</span>
                          <span className="font-semibold">{Math.floor(Math.random() * 200) + 50}</span>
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
                      <span className="text-sm font-bold">OUTLIER DETECTED - Immediate Attention Required</span>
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
                      project.status === 'active' ? 'All systems operational' :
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
                    animate={{ scale: [1, 1.05, 1] }}
                    transition={{ duration: 4, repeat: Infinity }}
                  >
                    {project.activeUsers}
                  </motion.span>
                </div>
                <p className="text-sm font-bold text-gray-900">Active Users</p>
                <p className="text-xs text-gray-600">+{Math.floor(Math.random() * 3) + 1} in last hour</p>
              </div>

              <div className="text-center bg-white p-4 rounded-lg border">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Target className="w-6 h-6 text-gray-700" />
                  <span className={`text-3xl font-bold ${
                    project.qualityScore >= 95 ? 'text-purple-600' :
                    project.qualityScore >= 90 ? 'text-gray-700' : 'text-black'
                  }`}>
                    {project.qualityScore}%
                  </span>
                </div>
                <p className="text-sm font-bold text-gray-900">Quality Score</p>
                <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                  <div
                    className={`h-2 rounded-full ${
                      project.qualityScore >= 95 ? 'bg-purple-600' :
                      project.qualityScore >= 90 ? 'bg-gray-400' : 'bg-black'
                    }`}
                    style={{ width: `${project.qualityScore}%` }}
                  ></div>
                </div>
              </div>

              <div className="text-center bg-white p-4 rounded-lg border">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Zap className="w-6 h-6 text-gray-700" />
                  <motion.span
                    className="text-3xl font-bold text-gray-900"
                    animate={{ opacity: [0.8, 1, 0.8] }}
                    transition={{ duration: 2, repeat: Infinity }}
                  >
                    {project.throughput}
                  </motion.span>
                  <span className="text-lg text-gray-600">/hr</span>
                </div>
                <p className="text-sm font-bold text-gray-900">Throughput</p>
                <p className="text-xs text-gray-600">{Math.floor(project.throughput * 8)}+ today</p>
              </div>

              <div className="text-center bg-white p-4 rounded-lg border">
                <div className="flex items-center justify-center gap-2 mb-3">
                  <Activity className="w-6 h-6 text-gray-700" />
                  <span className="text-2xl font-bold text-gray-900">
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
                    <span className="text-gray-600">Avg Task Time:</span>
                    <span className="font-bold">{(Math.random() * 3 + 1).toFixed(1)}min</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Error Rate:</span>
                    <span className="font-bold">{(Math.random() * 5 + 1).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Peak Hour:</span>
                    <span className="font-bold">{Math.floor(Math.random() * 12) + 1}:00 PM</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Efficiency:</span>
                    <span className="font-bold text-purple-600">{Math.floor(Math.random() * 20) + 80}%</span>
                  </div>
                </div>
              </div>
              <div className="space-y-3">
                <h4 className="text-sm font-bold text-gray-900">Real-time Activity</h4>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Active Sessions:</span>
                    <span className="font-bold">{Math.floor(Math.random() * 10) + 5}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Queue Length:</span>
                    <span className="font-bold">{Math.floor(Math.random() * 25) + 10}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">Wait Time:</span>
                    <span className="font-bold">{Math.floor(Math.random() * 5) + 1}min</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600">SLA Status:</span>
                    <span className="font-bold text-purple-600">
                      {project.qualityScore >= 95 ? 'Exceeding' : project.qualityScore >= 90 ? 'Meeting' : 'Below'}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        );

      case 'event':
        const event = item.data as LiveEvent;
        return (
          <motion.div
            key={item.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="p-4 border-l-4 border-l-purple-600 bg-purple-50 text-gray-900 rounded-lg mb-3"
            onClick={() => {
              setSelectedEvent(event);
              setShowEventDetails(true);
            }}
          >
            <div className="flex items-start gap-3 cursor-pointer">
              <div className={`p-2 rounded-lg ${
                event.priority === 'high' ? 'bg-purple-600 text-white' : 'bg-purple-600 text-white'
              }`}>
                {React.cloneElement(event.icon as React.ReactElement, { className: 'w-4 h-4' })}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-xs text-purple-400 font-bold">INTELLIGENCE</span>
                  <span className="text-xs text-gray-400">{displayTime} ago</span>
                  <span className={`px-2 py-0.5 text-xs rounded-full ${
                    event.priority === 'high' ? 'bg-purple-600 text-white' : 'bg-gray-200 text-gray-800'
                  }`}>
                    {event.priority.toUpperCase()}
                  </span>
                </div>
                <h4 className="font-semibold text-sm mb-1 text-gray-900">{event.title}</h4>
                <p className="text-xs text-gray-600 mb-2">{event.description}</p>
                {event.details?.projectCode && (
                  <div className="text-xs">
                    <span className="text-gray-400">Project:</span>
                    <span className="text-purple-600 ml-1">{event.details.projectCode}</span>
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
              <h1 className="text-2xl font-bold text-gray-900 mb-1">Live Operations Command Center</h1>
              <p className="text-sm text-gray-600">Real-time monitoring and intelligence</p>
            </div>

            {/* All 8 Metrics Beside Header */}
            <div className="grid grid-cols-4 gap-3">
              {/* Quality Metrics Row */}
              {liveMetricsData.map((metric) => (
                <motion.button
                  key={metric.id}
                  onClick={() => {
                    if (metric.id === 'qa-acceptance') setShowQAMonitoring(true);
                    if (metric.id === 'benchmark') setShowBenchmarkTracking(true);
                    if (metric.id === 'efficiency') setShowEfficiencyModal(true);
                    if (metric.id === 'cost') setShowCostModal(true);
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
                { id: 'qa-pipeline', label: 'QA Pipeline', value: '98.2%', icon: <Eye className="w-4 h-4" />, status: 'excellent' },
                { id: 'workers-online', label: 'Workers Online', value: `${workerAvailabilityData.filter(w => w.status === 'online').length}/${workerAvailabilityData.length}`, icon: <Users className="w-4 h-4" />, status: 'good' },
                { id: 'productivity', label: 'Productivity', value: '8.2h', icon: <Activity className="w-4 h-4" />, status: 'excellent' }
              ].map((item) => (
                <motion.button
                  key={item.id}
                  onClick={() => {
                    if (item.id === 'workers-online') setShowAvailabilityTracking(true);
                    if (item.id === 'ai-processing') setShowAIProcessingModal(true);
                    if (item.id === 'qa-pipeline') setShowQAPipelineModal(true);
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

      {/* Main Content - Full Width Live Operations Feed */}
      <div className="px-6 pb-8">
        <div className="bg-white rounded-lg border border-gray-200 mb-8">
          {/* Feed Header */}
          <div className="flex items-center justify-between p-4 border-b border-gray-200">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Live Operations Feed</h2>
              <p className="text-sm text-gray-600">Real-time intelligence, alerts, and project updates</p>
            </div>
            <div className="flex items-center gap-4">
              {/* Filters */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600 font-medium">Filter:</span>
                {[
                  {
                    key: 'all',
                    label: 'All',
                    icon: <Gauge className="w-4 h-4" />,
                    count: filteredFeed.length
                  },
                  {
                    key: 'alert',
                    label: 'Alerts',
                    icon: <AlertTriangle className="w-4 h-4" />,
                    count: filteredFeed.filter(f => f.type === 'alert').length
                  },
                  {
                    key: 'project',
                    label: 'Projects',
                    icon: <Activity className="w-4 h-4" />,
                    count: filteredFeed.filter(f => f.type === 'project').length
                  },
                  {
                    key: 'event',
                    label: 'Intelligence',
                    icon: <Brain className="w-4 h-4" />,
                    count: filteredFeed.filter(f => f.type === 'event').length
                  }
                ].map((filter) => (
                  <motion.button
                    key={filter.key}
                    onClick={() => setActiveFilter(filter.key as any)}
                    className={`flex items-center gap-2 px-4 py-2 text-xs rounded-lg font-medium transition-all ${
                      activeFilter === filter.key
                        ? 'bg-purple-600 text-white shadow-md'
                        : 'bg-white text-gray-600 hover:bg-gray-50 border border-gray-200'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    {filter.icon}
                    <span>{filter.label}</span>
                    <span className={`px-2 py-0.5 text-xs rounded-full ${
                      activeFilter === filter.key
                        ? 'bg-white/20 text-white'
                        : 'bg-gray-100 text-gray-500'
                    }`}>
                      {filter.count}
                    </span>
                  </motion.button>
                ))}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-600 font-medium">Time:</span>
                {[
                  { key: 'all', label: 'All Time', icon: <Clock className="w-4 h-4" /> },
                  { key: 'hour', label: 'Last Hour', icon: <Target className="w-4 h-4" /> },
                  { key: 'day', label: 'Today', icon: <Eye className="w-4 h-4" /> }
                ].map((filter) => (
                  <motion.button
                    key={filter.key}
                    onClick={() => setTimeFilter(filter.key as any)}
                    className={`flex items-center gap-2 px-3 py-2 text-xs rounded-lg font-medium transition-all ${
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
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                <span className="text-xs text-purple-600 font-medium">{filteredFeed.length} items</span>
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

      {/* Event Details Modal - Workflow Architecture Style */}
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
                    <h3 className="font-semibold text-gray-900 mb-3">Event Information</h3>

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

                    {selectedEvent.details.timeToResolve && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Time to Resolve</p>
                          <p className="text-sm text-gray-600">{selectedEvent.details.timeToResolve}</p>
                        </div>
                      </div>
                    )}

                    {selectedEvent.details.workerInfo && (
                      <div className="flex items-center gap-2">
                        <Users className="w-4 h-4 text-gray-500" />
                        <div>
                          <p className="text-sm font-medium text-gray-900">Worker Information</p>
                          <p className="text-sm text-gray-600">{selectedEvent.details.workerInfo}</p>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Right Column */}
                  <div className="space-y-4">
                    <h3 className="font-semibold text-gray-900 mb-3">Impact & Recommendations</h3>

                    {selectedEvent.details.impact && (
                      <div className="p-3 bg-purple-50 border border-purple-200 rounded-lg">
                        <p className="text-sm font-medium text-purple-900 mb-1">Business Impact</p>
                        <p className="text-sm text-purple-800">{selectedEvent.details.impact}</p>
                      </div>
                    )}

                    {selectedEvent.details.recommendation && (
                      <div className="p-3 bg-gray-50 border border-gray-200 rounded-lg">
                        <p className="text-sm font-medium text-gray-900 mb-1">Recommendation</p>
                        <p className="text-sm text-gray-700">{selectedEvent.details.recommendation}</p>
                      </div>
                    )}

                    {selectedEvent.details.nextSteps && (
                      <div>
                        <p className="text-sm font-medium text-gray-900 mb-2">Next Steps</p>
                        <ul className="space-y-1">
                          {selectedEvent.details.nextSteps.map((step, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm text-gray-700">
                              <div className="w-1.5 h-1.5 bg-purple-600 rounded-full mt-2 flex-shrink-0"></div>
                              {step}
                            </li>
                          ))}
                        </ul>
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

      {/* QA Monitoring Dashboard Modal */}
      <AnimatePresence>
        {showQAMonitoring && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6"
            onClick={() => setShowQAMonitoring(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-lg p-8 max-w-6xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-purple-100">
                    <Eye className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">QA Performance Monitoring</h2>
                    <p className="text-sm text-gray-600">Real-time reviewer acceptance/rejection analytics</p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowQAMonitoring(false)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </Button>
              </div>

              {/* Overall QA Metrics */}
              <div className="grid grid-cols-4 gap-6 mb-8">
                {[
                  {
                    label: 'Overall Acceptance Rate',
                    value: '89%',
                    change: '-3%',
                    trend: 'down',
                    icon: <CheckCircle2 className="w-5 h-5" />
                  },
                  {
                    label: 'Avg Review Time',
                    value: '2.4m',
                    change: '+12%',
                    trend: 'up',
                    icon: <Clock className="w-5 h-5" />
                  },
                  {
                    label: 'Tasks Under Review',
                    value: '582',
                    change: '+5%',
                    trend: 'up',
                    icon: <Activity className="w-5 h-5" />
                  },
                  {
                    label: 'Flagged Reviews',
                    value: '3',
                    change: '-2',
                    trend: 'down',
                    icon: <AlertTriangle className="w-5 h-5" />
                  }
                ].map((metric, index) => (
                  <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        {metric.icon}
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                        <div className="flex items-center gap-1">
                          {getTrendIcon(metric.trend)}
                          <span className={`text-sm font-medium ${
                            metric.trend === 'up' ? 'text-purple-600' : 'text-gray-600'
                          }`}>
                            {metric.change}
                          </span>
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{metric.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* QA Reviewer Performance Table */}
              <div className="bg-gray-50 rounded-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">QA Reviewer Performance</h3>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-purple-600">Live monitoring</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Reviewer</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Acceptance Rate</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Rejection Rate</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Avg Review Time</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Tasks Reviewed</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Trend</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {qaPerformanceData.map((reviewer, index) => (
                        <motion.tr
                          key={reviewer.reviewerId}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="border-b border-gray-100 hover:bg-white transition-colors"
                        >
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-purple-600">
                                  {reviewer.reviewerName.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{reviewer.reviewerName}</p>
                                <p className="text-sm text-gray-600">{reviewer.reviewerId}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-purple-600 h-2 rounded-full"
                                  style={{ width: `${reviewer.acceptanceRate}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-gray-900">{reviewer.acceptanceRate}%</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    reviewer.rejectionRate > 20 ? 'bg-black' : 'bg-gray-400'
                                  }`}
                                  style={{ width: `${reviewer.rejectionRate}%` }}
                                ></div>
                              </div>
                              <span className="text-sm font-medium text-gray-900">{reviewer.rejectionRate}%</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm text-gray-900">{reviewer.averageReviewTime}m</span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm text-gray-900">{reviewer.tasksReviewed}</span>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getQATrendColor(reviewer.trend)}`}>
                              {reviewer.trend}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="space-y-1">
                              {reviewer.flags.length > 0 ? (
                                reviewer.flags.map((flag, flagIndex) => (
                                  <span
                                    key={flagIndex}
                                    className="block px-2 py-1 text-xs font-medium text-black bg-gray-200 rounded"
                                  >
                                    {flag}
                                  </span>
                                ))
                              ) : (
                                <span className="px-2 py-1 text-xs font-medium text-purple-600 bg-purple-100 rounded">
                                  Normal
                                </span>
                              )}
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                  <div className="text-sm text-gray-600">
                    Last updated: {currentTime.toLocaleTimeString()}
                  </div>
                  <div className="flex items-center gap-3">
                    <Button variant="secondary" size="sm">
                      Export Report
                    </Button>
                    <Button variant="primary" size="sm">
                      Schedule Review
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Availability Tracking Dashboard Modal */}
      <AnimatePresence>
        {showAvailabilityTracking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6"
            onClick={() => setShowAvailabilityTracking(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-lg p-8 max-w-7xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-purple-100">
                    <Clock className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Global Workforce Availability</h2>
                    <p className="text-sm text-gray-600">Real-time timezone and availability tracking</p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowAvailabilityTracking(false)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </Button>
              </div>

              {/* Global Status Overview */}
              <div className="grid grid-cols-4 gap-6 mb-8">
                {[
                  {
                    label: 'Total Workers',
                    value: workerAvailabilityData.length.toString(),
                    sublabel: 'Global workforce',
                    icon: <Users className="w-5 h-5" />
                  },
                  {
                    label: 'Currently Online',
                    value: workerAvailabilityData.filter(w => w.status === 'online').length.toString(),
                    sublabel: `${Math.round((workerAvailabilityData.filter(w => w.status === 'online').length / workerAvailabilityData.length) * 100)}% available`,
                    icon: <Activity className="w-5 h-5" />
                  },
                  {
                    label: 'Avg Productivity',
                    value: `${Math.round(workerAvailabilityData.reduce((acc, w) => acc + w.productivity, 0) / workerAvailabilityData.length)}%`,
                    sublabel: 'Above baseline',
                    icon: <TrendingUp className="w-5 h-5" />
                  },
                  {
                    label: 'Active Timezones',
                    value: new Set(workerAvailabilityData.map(w => w.region)).size.toString(),
                    sublabel: 'Regions covered',
                    icon: <Clock className="w-5 h-5" />
                  }
                ].map((metric, index) => (
                  <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        {metric.icon}
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                        <p className="text-xs text-gray-600">{metric.sublabel}</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{metric.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Worker Availability Table */}
              <div className="bg-gray-50 rounded-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Worker Availability by Timezone</h3>
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                    <span className="text-sm text-purple-600">Live tracking</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Worker</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Region</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Timezone</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Local Time</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Next Available</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Hours Today</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Productivity</th>
                      </tr>
                    </thead>
                    <tbody>
                      {workerAvailabilityData.map((worker, index) => (
                        <motion.tr
                          key={worker.workerId}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="border-b border-gray-100 hover:bg-white transition-colors"
                        >
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 bg-purple-100 rounded-full flex items-center justify-center">
                                <span className="text-sm font-medium text-purple-600">
                                  {worker.workerName.split(' ').map(n => n[0]).join('')}
                                </span>
                              </div>
                              <div>
                                <p className="font-medium text-gray-900">{worker.workerName}</p>
                                <p className="text-sm text-gray-600">{worker.workerId}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm text-gray-900">{worker.region}</span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm text-gray-900">{worker.timezone}</span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <motion.div
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: worker.status === 'online' ? '#9333ea' : worker.status === 'busy' ? '#9ca3af' : '#000' }}
                                animate={{ scale: worker.status === 'online' ? [1, 1.2, 1] : 1 }}
                                transition={{ duration: 2, repeat: Infinity }}
                              />
                              <span className="text-sm font-medium text-gray-900">{worker.localTime}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full ${getWorkerStatusColor(worker.status)}`}></div>
                              <span className="text-sm font-medium text-gray-900">{getWorkerStatusText(worker.status)}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm text-gray-600">{worker.nextAvailable}</span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-12 bg-gray-200 rounded-full h-2">
                                <div
                                  className="bg-purple-600 h-2 rounded-full"
                                  style={{ width: `${Math.min((worker.totalHoursToday / 8) * 100, 100)}%` }}
                                ></div>
                              </div>
                              <span className="text-sm text-gray-900">{worker.totalHoursToday}h</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <span className={`text-sm font-medium ${
                                worker.productivity >= 120 ? 'text-purple-600' :
                                worker.productivity >= 80 ? 'text-gray-900' : 'text-gray-600'
                              }`}>
                                {worker.productivity}%
                              </span>
                              {worker.productivity >= 120 && <TrendingUp className="w-3 h-3 text-purple-600" />}
                            </div>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Regional Summary */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h4 className="text-md font-semibold text-gray-900 mb-4">Regional Coverage</h4>
                  <div className="grid grid-cols-3 gap-4">
                    {[...new Set(workerAvailabilityData.map(w => w.region))].map((region) => {
                      const regionWorkers = workerAvailabilityData.filter(w => w.region === region);
                      const onlineCount = regionWorkers.filter(w => w.status === 'online').length;
                      return (
                        <div key={region} className="p-3 bg-white rounded-lg border border-gray-200">
                          <div className="flex items-center justify-between mb-2">
                            <h5 className="font-medium text-gray-900">{region}</h5>
                            <span className="text-sm text-gray-600">{onlineCount}/{regionWorkers.length}</span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-600 h-2 rounded-full"
                              style={{ width: `${(onlineCount / regionWorkers.length) * 100}%` }}
                            ></div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                  <div className="text-sm text-gray-600">
                    Last updated: {currentTime.toLocaleTimeString()}
                  </div>
                  <div className="flex items-center gap-3">
                    <Button variant="secondary" size="sm">
                      Export Report
                    </Button>
                    <Button variant="primary" size="sm">
                      Manage Schedules
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Benchmark/Honeypot Performance Tracking Modal */}
      <AnimatePresence>
        {showBenchmarkTracking && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-6"
            onClick={() => setShowBenchmarkTracking(false)}
          >
            <motion.div
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              transition={{ type: "spring", duration: 0.5 }}
              className="bg-white rounded-lg p-8 max-w-7xl w-full max-h-[90vh] overflow-y-auto"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-8">
                <div className="flex items-center gap-3">
                  <div className="p-3 rounded-lg bg-purple-100">
                    <Shield className="w-6 h-6 text-purple-600" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-gray-900">Benchmark & Honeypot Performance</h2>
                    <p className="text-sm text-gray-600">Quality validation and detection tracking</p>
                  </div>
                </div>
                <Button
                  onClick={() => setShowBenchmarkTracking(false)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                >
                  <X className="w-6 h-6 text-gray-500" />
                </Button>
              </div>

              {/* Overall Benchmark Metrics */}
              <div className="grid grid-cols-4 gap-6 mb-8">
                {[
                  {
                    label: 'Total Tests Running',
                    value: benchmarkTestsData.filter(t => t.status === 'active' || t.status === 'pending').length.toString(),
                    sublabel: 'Active monitoring',
                    icon: <Activity className="w-5 h-5" />
                  },
                  {
                    label: 'Avg Detection Rate',
                    value: `${Math.round(benchmarkTestsData.reduce((acc, t) => acc + t.detectionRate, 0) / benchmarkTestsData.length)}%`,
                    sublabel: 'Quality validation',
                    icon: <Eye className="w-5 h-5" />
                  },
                  {
                    label: 'Honeypot Success',
                    value: `${benchmarkTestsData.filter(t => t.type === 'honeypot' && t.accuracy >= t.expectedAccuracy).length}/${benchmarkTestsData.filter(t => t.type === 'honeypot').length}`,
                    sublabel: 'Tests passed',
                    icon: <Shield className="w-5 h-5" />
                  },
                  {
                    label: 'Risk Score',
                    value: benchmarkTestsData.some(t => t.status === 'failed') ? 'MEDIUM' : 'LOW',
                    sublabel: 'System integrity',
                    icon: <AlertTriangle className="w-5 h-5" />
                  }
                ].map((metric, index) => (
                  <motion.div
                    key={metric.label}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-4 border border-gray-200 rounded-lg"
                  >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-purple-100 rounded-lg">
                        {metric.icon}
                      </div>
                      <div>
                        <p className="text-2xl font-bold text-gray-900">{metric.value}</p>
                        <p className="text-xs text-gray-600">{metric.sublabel}</p>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600">{metric.label}</p>
                  </motion.div>
                ))}
              </div>

              {/* Benchmark Tests Table */}
              <div className="bg-gray-50 rounded-lg p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-gray-900">Benchmark Tests Overview</h3>
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                      <span className="text-sm text-purple-600">Live monitoring</span>
                    </div>
                    <Button variant="primary" size="sm">
                      Schedule New Test
                    </Button>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b border-gray-200">
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Test Name</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Type</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Status</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Accuracy</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Detection Rate</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Participants</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Last Run</th>
                        <th className="text-left py-3 px-4 font-semibold text-gray-900">Next Scheduled</th>
                      </tr>
                    </thead>
                    <tbody>
                      {benchmarkTestsData.map((test, index) => (
                        <motion.tr
                          key={test.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: index * 0.1 }}
                          className="border-b border-gray-100 hover:bg-white transition-colors"
                        >
                          <td className="py-4 px-4">
                            <div>
                              <p className="font-medium text-gray-900">{test.name}</p>
                              <p className="text-sm text-gray-600">{test.id} • {test.projectCode}</p>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getBenchmarkTypeColor(test.type)}`}>
                              {test.type.toUpperCase()}
                            </span>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <div className={`w-3 h-3 rounded-full ${getBenchmarkStatusColor(test.status)}`}></div>
                              <span className="text-sm font-medium text-gray-900 capitalize">{test.status}</span>
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div
                                  className={`h-2 rounded-full ${
                                    test.accuracy >= test.expectedAccuracy ? 'bg-purple-600' : 'bg-black'
                                  }`}
                                  style={{ width: `${test.accuracy}%` }}
                                ></div>
                              </div>
                              <span className={`text-sm font-medium ${
                                test.accuracy >= test.expectedAccuracy ? 'text-purple-600' : 'text-black'
                              }`}>
                                {test.accuracy > 0 ? `${test.accuracy}%` : 'N/A'}
                              </span>
                            </div>
                            <p className="text-xs text-gray-600">Target: {test.expectedAccuracy}%</p>
                          </td>
                          <td className="py-4 px-4">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-gray-900">
                                {test.detectionRate > 0 ? `${test.detectionRate}%` : 'N/A'}
                              </span>
                              {test.detectionRate >= 90 && <CheckCircle2 className="w-3 h-3 text-purple-600" />}
                            </div>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm text-gray-900">{test.participantCount}</span>
                          </td>
                          <td className="py-4 px-4">
                            <span className="text-sm text-gray-600">{test.lastRun}</span>
                          </td>
                          <td className="py-4 px-4">
                            <span className={`text-sm ${
                              test.status === 'failed' ? 'text-black font-medium' : 'text-gray-600'
                            }`}>
                              {test.nextScheduled}
                            </span>
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Test Type Summary */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <h4 className="text-md font-semibold text-gray-900 mb-4">Test Type Performance</h4>
                  <div className="grid grid-cols-3 gap-4">
                    {['honeypot', 'control', 'baseline'].map((type) => {
                      const typeTests = benchmarkTestsData.filter(t => t.type === type);
                      const avgAccuracy = typeTests.length > 0
                        ? Math.round(typeTests.reduce((acc, t) => acc + t.accuracy, 0) / typeTests.length)
                        : 0;
                      const passedTests = typeTests.filter(t => t.accuracy >= t.expectedAccuracy).length;

                      return (
                        <div key={type} className="p-4 bg-white rounded-lg border border-gray-200">
                          <div className="flex items-center justify-between mb-3">
                            <h5 className="font-medium text-gray-900 capitalize">{type} Tests</h5>
                            <span className={`px-2 py-1 text-xs font-medium rounded-full ${getBenchmarkTypeColor(type)}`}>
                              {typeTests.length}
                            </span>
                          </div>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Avg Accuracy:</span>
                              <span className="font-medium text-gray-900">{avgAccuracy}%</span>
                            </div>
                            <div className="flex justify-between text-sm">
                              <span className="text-gray-600">Pass Rate:</span>
                              <span className="font-medium text-gray-900">
                                {typeTests.length > 0 ? `${Math.round((passedTests / typeTests.length) * 100)}%` : 'N/A'}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-purple-600 h-2 rounded-full"
                                style={{ width: `${typeTests.length > 0 ? (passedTests / typeTests.length) * 100 : 0}%` }}
                              ></div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                  <div className="text-sm text-gray-600">
                    Last updated: {currentTime.toLocaleTimeString()}
                  </div>
                  <div className="flex items-center gap-3">
                    <Button variant="secondary" size="sm">
                      Export Results
                    </Button>
                    <Button variant="primary" size="sm">
                      Configure Tests
                    </Button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Efficiency Modal */}
      <AnimatePresence>
        {showEfficiencyModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowEfficiencyModal(false)}
          >
            <motion.div
              className="bg-white rounded-lg p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Operational Efficiency</h2>
                  <p className="text-gray-600">Deep dive into platform efficiency metrics</p>
                </div>
                <Button
                  onClick={() => setShowEfficiencyModal(false)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                >
                  <X className="w-6 h-6" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Target className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Overall Efficiency</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">94.8%</p>
                  <p className="text-sm text-gray-600">+2.3% vs last week</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Clock className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Task Completion</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">2.3min</p>
                  <p className="text-sm text-gray-600">Avg per task</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Activity className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Throughput</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">1,847</p>
                  <p className="text-sm text-gray-600">Tasks/hour</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Performance Breakdown</h3>
                  <div className="space-y-3">
                    {[
                      { label: 'Image Annotation', efficiency: 96, change: '+1.2%' },
                      { label: 'Text Processing', efficiency: 94, change: '+0.8%' },
                      { label: 'Data Verification', efficiency: 92, change: '+3.1%' },
                      { label: 'Quality Review', efficiency: 97, change: '+0.5%' }
                    ].map((item) => (
                      <div key={item.label} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-900">{item.label}</span>
                        <div className="flex items-center gap-4">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-600 h-2 rounded-full"
                              style={{ width: `${item.efficiency}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-900 w-12">{item.efficiency}%</span>
                          <span className="text-sm text-purple-600 w-12">{item.change}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  Last updated: {currentTime.toLocaleTimeString()}
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="secondary" size="sm">
                    Export Report
                  </Button>
                  <Button variant="primary" size="sm">
                    Optimize Settings
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cost Modal */}
      <AnimatePresence>
        {showCostModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowCostModal(false)}
          >
            <motion.div
              className="bg-white rounded-lg p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Cost Analysis</h2>
                  <p className="text-gray-600">Real-time operational cost breakdown</p>
                </div>
                <Button
                  onClick={() => setShowCostModal(false)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                >
                  <X className="w-6 h-6" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <DollarSign className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Per Task Cost</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">$0.023</p>
                  <p className="text-sm text-gray-600">-12% vs target</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <TrendingDown className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Daily Spend</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">$2,347</p>
                  <p className="text-sm text-gray-600">Today's total</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Target className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Savings</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">$8,123</p>
                  <p className="text-sm text-gray-600">This month</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Cost Breakdown by Category</h3>
                  <div className="space-y-3">
                    {[
                      { category: 'Worker Compensation', amount: '$1,890', percentage: 68, color: 'bg-purple-600' },
                      { category: 'AI Processing', amount: '$312', percentage: 11, color: 'bg-purple-600' },
                      { category: 'Infrastructure', amount: '$145', percentage: 5, color: 'bg-purple-600' },
                      { category: 'Quality Assurance', amount: '$445', percentage: 16, color: 'bg-purple-600' }
                    ].map((item) => (
                      <div key={item.category} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-900">{item.category}</span>
                        <div className="flex items-center gap-4">
                          <div className="w-32 bg-gray-200 rounded-full h-2">
                            <div
                              className={`${item.color} h-2 rounded-full`}
                              style={{ width: `${item.percentage}%` }}
                            />
                          </div>
                          <span className="text-sm font-medium text-gray-900 w-12">{item.percentage}%</span>
                          <span className="text-sm font-bold text-gray-900 w-16">{item.amount}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  Last updated: {currentTime.toLocaleTimeString()}
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="secondary" size="sm">
                    Download Report
                  </Button>
                  <Button variant="primary" size="sm">
                    Optimize Costs
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AI Processing Modal */}
      <AnimatePresence>
        {showAIProcessingModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowAIProcessingModal(false)}
          >
            <motion.div
              className="bg-white rounded-lg p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">AI Processing Health</h2>
                  <p className="text-gray-600">Machine learning pipeline performance</p>
                </div>
                <Button
                  onClick={() => setShowAIProcessingModal(false)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                >
                  <X className="w-6 h-6" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Cpu className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Uptime</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">99.9%</p>
                  <p className="text-sm text-gray-600">Last 30 days</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Brain className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Processing Speed</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">247ms</p>
                  <p className="text-sm text-gray-600">Avg response time</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Server className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Queue Length</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">23</p>
                  <p className="text-sm text-gray-600">Tasks pending</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">AI Model Performance</h3>
                  <div className="space-y-3">
                    {[
                      { model: 'Image Classification', accuracy: 98.7, latency: '180ms', status: 'Healthy' },
                      { model: 'Text Analysis', accuracy: 96.2, latency: '95ms', status: 'Healthy' },
                      { model: 'Quality Scoring', accuracy: 99.1, latency: '210ms', status: 'Optimal' },
                      { model: 'Content Moderation', accuracy: 97.8, latency: '165ms', status: 'Healthy' }
                    ].map((item) => (
                      <div key={item.model} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-900">{item.model}</span>
                        <div className="flex items-center gap-4">
                          <span className="text-sm text-gray-600">Accuracy: {item.accuracy}%</span>
                          <span className="text-sm text-gray-600">Latency: {item.latency}</span>
                          <span className={`text-sm px-2 py-1 rounded-full ${item.status === 'Optimal' ? 'bg-purple-100 text-purple-800' : 'bg-purple-100 text-purple-800'}`}>
                            {item.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  Last updated: {currentTime.toLocaleTimeString()}
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="secondary" size="sm">
                    Model Diagnostics
                  </Button>
                  <Button variant="primary" size="sm">
                    Retrain Models
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* QA Pipeline Modal */}
      <AnimatePresence>
        {showQAPipelineModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowQAPipelineModal(false)}
          >
            <motion.div
              className="bg-white rounded-lg p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">QA Pipeline Status</h2>
                  <p className="text-gray-600">Quality assurance workflow monitoring</p>
                </div>
                <Button
                  onClick={() => setShowQAPipelineModal(false)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                >
                  <X className="w-6 h-6" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Eye className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Pipeline Health</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">98.2%</p>
                  <p className="text-sm text-gray-600">Operational status</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <CheckCircle2 className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Reviews/Hour</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">1,234</p>
                  <p className="text-sm text-gray-600">Current throughput</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Clock className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Avg Review Time</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">2.7min</p>
                  <p className="text-sm text-gray-600">Per item</p>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">QA Stage Performance</h3>
                  <div className="space-y-3">
                    {[
                      { stage: 'Initial Review', throughput: 1456, avgTime: '1.2min', backlog: 45 },
                      { stage: 'Quality Check', throughput: 1234, avgTime: '2.1min', backlog: 23 },
                      { stage: 'Final Approval', throughput: 1187, avgTime: '0.8min', backlog: 12 },
                      { stage: 'Feedback Loop', throughput: 89, avgTime: '3.4min', backlog: 5 }
                    ].map((item) => (
                      <div key={item.stage} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-900">{item.stage}</span>
                        <div className="flex items-center gap-6 text-sm">
                          <div className="text-center">
                            <div className="text-gray-600">Throughput</div>
                            <div className="font-semibold text-gray-900">{item.throughput}/hr</div>
                          </div>
                          <div className="text-center">
                            <div className="text-gray-600">Avg Time</div>
                            <div className="font-semibold text-gray-900">{item.avgTime}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-gray-600">Backlog</div>
                            <div className="font-semibold text-gray-900">{item.backlog}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  Last updated: {currentTime.toLocaleTimeString()}
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="secondary" size="sm">
                    Pipeline Analytics
                  </Button>
                  <Button variant="primary" size="sm">
                    Optimize Flow
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Productivity Modal */}
      <AnimatePresence>
        {showProductivityModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setShowProductivityModal(false)}
          >
            <motion.div
              className="bg-white rounded-lg p-8 max-w-4xl w-full max-h-[90vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">Productivity Overview</h2>
                  <p className="text-gray-600">Key performance metrics for platform operations</p>
                </div>
                <Button
                  onClick={() => setShowProductivityModal(false)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                >
                  <X className="w-6 h-6" />
                </Button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Activity className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Avg Daily Time</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">8.2h</p>
                  <p className="text-sm text-purple-600">↑ 12% vs last week</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <CheckCircle2 className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Completion Rate</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">98.2%</p>
                  <p className="text-sm text-gray-600">Above target</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Target className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Tasks Today</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">1,247</p>
                  <p className="text-sm text-gray-600">52 tasks/hour</p>
                </div>
                <div className="bg-purple-50 rounded-lg p-4">
                  <div className="flex items-center gap-3 mb-3">
                    <Users className="w-6 h-6 text-purple-600" />
                    <h3 className="font-semibold text-gray-900">Active Workers</h3>
                  </div>
                  <p className="text-3xl font-bold text-purple-600">2,847</p>
                  <p className="text-sm text-gray-600">68% capacity</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Time Efficiency</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Avg Time per Task</span>
                      <span className="font-semibold text-purple-700">24.3min</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Peak Hours (9AM-5PM)</span>
                      <span className="font-semibold text-gray-900">22.1min</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Off-Peak Hours</span>
                      <span className="font-semibold text-gray-900">26.8min</span>
                    </div>
                    <div className="mt-4 p-3 bg-purple-50 rounded">
                      <div className="text-xs text-purple-700 font-medium">3% under target (25min)</div>
                    </div>
                  </div>
                </div>

                <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Quality Trends</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">First-Pass Success</span>
                      <span className="font-semibold text-purple-600">94.8%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Review Required</span>
                      <span className="font-semibold text-gray-900">5.2%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-600">Revision Rate</span>
                      <span className="font-semibold text-gray-900">2.1%</span>
                    </div>
                    <div className="mt-4 p-3 bg-purple-50 rounded">
                      <div className="text-xs text-purple-700 font-medium">Above 90% quality target</div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Team Performance Breakdown</h3>
                  <div className="space-y-3">
                    {[
                      { team: 'Annotation Team A', efficiency: '102%', tasks: '287/day', quality: '96.2%' },
                      { team: 'Annotation Team B', efficiency: '98%', tasks: '264/day', quality: '94.8%' },
                      { team: 'Review Team Alpha', efficiency: '105%', tasks: '156/day', quality: '98.1%' },
                      { team: 'QA Specialists', efficiency: '99%', tasks: '89/day', quality: '99.3%' }
                    ].map((item) => (
                      <div key={item.team} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                        <span className="font-medium text-gray-900 text-sm">{item.team}</span>
                        <div className="flex items-center gap-6 text-sm">
                          <div className="text-center">
                            <div className="text-gray-600">Efficiency</div>
                            <div className="font-semibold text-purple-700">{item.efficiency}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-gray-600">Tasks/Day</div>
                            <div className="font-semibold text-gray-900">{item.tasks}</div>
                          </div>
                          <div className="text-center">
                            <div className="text-gray-600">Quality Score</div>
                            <div className="font-semibold text-purple-600">{item.quality}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between mt-6 pt-6 border-t border-gray-200">
                <div className="text-sm text-gray-600">
                  Last updated: {currentTime.toLocaleTimeString()}
                </div>
                <div className="flex items-center gap-3">
                  <Button variant="secondary" size="sm">
                    Detailed Reports
                  </Button>
                  <Button variant="primary" size="sm">
                    Productivity Insights
                  </Button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
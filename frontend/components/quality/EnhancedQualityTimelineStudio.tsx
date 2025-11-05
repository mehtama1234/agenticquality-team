// @ts-nocheck
import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import * as d3 from 'd3';
import { Calendar, Shield, Users, AlertTriangle, Activity, AlertCircle, CheckCircle2, Play, Pause, SkipForward, SkipBack, ZoomIn, ZoomOut, Clock, ChevronLeft, ChevronRight, Target, BarChart3, Radio, X, Waves, Droplets, TrendingUp, Circle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

import { Button } from '../ui/buttons/Button';
import { useLiveData } from '../../src/data/hooks/useLiveData';

// Enhanced Event types for MoE Framework Timeline
interface TimelineEvent {
  id: string;
  timestamp: Date;
  type: 'quality' | 'issue' | 'resolution' | 'ai-insight' | 'annotation' | 'review' | 'moe-who' | 'moe-how' | 'moe-did-it-work' | 'agent-lifecycle' | 'penalty-evolution' | 'cross-dashboard';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  duration: number; // minutes
  project?: string;
  // MoE Framework specific fields
  moeComponent?: 'Expert Router' | 'Quality Assessment' | 'Quality Aggregator';
  domainRisk?: 'Life-Critical' | 'Safety-Critical' | 'Process Efficiency' | 'Knowledge Work';
  automationLevel?: string; // e.g., "25-45%", "55-85%"
  qualityAgent?: string;
  dashboardSource?: string; // Which of the 30+ dashboards generated this event
  penaltyContext?: {
    baseScore: number;
    contextMultiplier: number;
    finalScore: number;
    reasoning: string;
  };
  details?: {
    metric?: string;
    value?: string;
    change?: string;
    impact?: string;
    action?: string;
    responsible?: string;
  };
  metrics?: {
    before?: number;
    after?: number;
    impact?: string;
  };
}

// Utility function for subcategory-based color mapping (Analysis mode only for now)
const getEventColor = (eventType: string, subcategory: string = 'default') => {
  const colorVariations = {
    'quality': {
      'system': 'bg-purple-500',
      'performance': 'bg-purple-600',
      'detection': 'bg-purple-400',
      'alert': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'issue': {
      'critical': 'bg-purple-600',
      'performance': 'bg-purple-500',
      'accuracy': 'bg-purple-400',
      'workflow': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'resolution': {
      'automated': 'bg-purple-500',
      'manual': 'bg-purple-600',
      'system': 'bg-purple-400',
      'workflow': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'ai-insight': {
      'pattern': 'bg-purple-500',
      'prediction': 'bg-purple-600',
      'anomaly': 'bg-purple-400',
      'optimization': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'annotation': {
      'batch': 'bg-purple-500',
      'milestone': 'bg-purple-600',
      'speed': 'bg-purple-400',
      'complex': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'review': {
      'client': 'bg-purple-500',
      'peer': 'bg-purple-600',
      'audit': 'bg-purple-400',
      'expert': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'moe-who': {
      'expert-router': 'bg-purple-500',
      'agent-selection': 'bg-purple-600',
      'domain-routing': 'bg-purple-400',
      'task-assignment': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'moe-how': {
      'quality-aggregation': 'bg-purple-500',
      'consensus-building': 'bg-purple-600',
      'output-synthesis': 'bg-purple-400',
      'validation': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'moe-did-it-work': {
      'learning-validation': 'bg-purple-500',
      'feedback-processing': 'bg-purple-600',
      'improvement-tracking': 'bg-purple-400',
      'performance-analysis': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'agent-lifecycle': {
      'deployment': 'bg-purple-500',
      'performance-change': 'bg-purple-600',
      'retirement': 'bg-purple-400',
      'collaboration': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'penalty-evolution': {
      'context-change': 'bg-purple-500',
      'rule-update': 'bg-purple-600',
      'severity-escalation': 'bg-purple-400',
      'pattern-recognition': 'bg-purple-700',
      'default': 'bg-purple-500'
    },
    'cross-dashboard': {
      'vqi-monitoring': 'bg-purple-500',
      'ruby-rlhf': 'bg-purple-600',
      'emerald-workflow': 'bg-purple-400',
      'isaac-analytics': 'bg-purple-700',
      'default': 'bg-purple-500'
    }
  };

  return colorVariations[eventType]?.[subcategory] || colorVariations[eventType]?.['default'] || 'bg-gray-500';
};

interface TimelineLayer {
  id: string;
  name: string;
  visible: boolean;
  color: string;
  bgColor: string;
  data: number[]; // 100 data points for smooth animation
  signals?: Signal[]; // Moving signals
}

interface Signal {
  id: string;
  position: number; // 0-100 percentage
  value: number; // current value (0-100)
  targetValue: number; // target value to move towards
  speed: number; // change speed
  intensity: number; // signal strength
  trend: 'up' | 'down' | 'stable';
}

interface DayData {
  date: Date;
  quality: number;
  issues: number;
  resolved: number;
  events: TimelineEvent[];
}

// Generate smooth data for layers
const generateSmoothData = (baseline: number, variance: number): number[] => {
  const data: number[] = [];
  let current = baseline;
  for (let i = 0; i < 100; i++) {
    current += (Math.random() - 0.5) * variance;
    current = Math.max(0, Math.min(100, current));
    data.push(current);
  }
  return data;
};

// Generate initial signals for a layer
const generateSignals = (count: number): Signal[] => {
  return Array.from({ length: count }, (_, i) => {
    const value = Math.random() * 100;
    return {
      id: `signal-${i}`,
      position: (i / count) * 100,
      value: value,
      targetValue: value,
      speed: 0.5 + Math.random() * 1.5,
      intensity: 0.3 + Math.random() * 0.7,
      trend: Math.random() > 0.5 ? 'up' : 'down'
    };
  });
};

// Generate realistic events for a day with rich density
const generateDayEvents = (date: Date): TimelineEvent[] => {
  const events: TimelineEvent[] = [];

  const richEventTypes = [
    {
      type: 'quality',
      titles: [
        'Dr. Chen assigned to review chest X-rays',
        'Sarah completed 156 medical scans',
        'AI picked Expert Chen for important case',
        'Medical AI learned from 2,847 new X-rays',
        'Dr. Martinez came online',
        'Medical study 67% complete'
      ],
      descriptions: [
        'AI found pneumonia in 47 X-rays - Dr. Chen will double-check based on her 94% accuracy record',
        'Medical technician Sarah reviewed CT scans - 99% accuracy in 12 minutes average',
        'System chose Chen for difficult medical case based on her 94% success rate',
        'X-ray AI system got better - now 12% more accurate after learning from new examples',
        'Cancer specialist Dr. Martinez logged in - only working on 30% capacity, perfect for cancer cases',
        'Drug safety review is 67% done - doctors and AI on track for deadline'
      ]
    },
    {
      type: 'issue',
      titles: [
        'Support ticket quality dropped to 72%',
        'Insurance claim AI accuracy dropping',
        'Two AIs disagree on customer complaint',
        'Support AI needs review',
        'Customer service quality alert',
        'Support response accuracy low'
      ],
      descriptions: [
        'Customer support AI responses need review - quality below target of 85%',
        'AI reviewing insurance claims only 78% accurate - target is 95%',
        'Customer support AIs disagree - one says 89% angry, other says 23% angry - need human review',
        'AI customer responses not meeting quality standards',
        'Customer support system flagged for manager review',
        'Support ticket AI performance needs improvement'
      ]
    },
    {
      type: 'resolution',
      titles: [
        'Invoice team processed 847 receipts',
        'Emergency room team finished 156 urgent cases',
        'Best team found for invoice work',
        'Kumar paired with AI for loan documents',
        'Financial processing complete',
        'Document team success'
      ],
      descriptions: [
        'AI extracted data from 847 invoices - 3 finance experts confirmed 96% were correct',
        'ER doctors and 4 AI assistants completed urgent medical reviews - 97% quality score',
        'Accountant Rodriguez and invoice AI work great together - 98.5% success rate',
        'Financial analyst Kumar working with AI to process loan applications',
        'Large batch of financial documents processed successfully',
        'Human + AI document processing team exceeded targets'
      ]
    },
    {
      type: 'ai-insight',
      titles: [
        'AI smart enough to pick best doctor',
        'System learned from doctor feedback',
        'AI performance improved',
        'Medical AI got better',
        'Smart routing decision made',
        'AI learning milestone'
      ],
      descriptions: [
        'AI smart enough to pick best doctor for hardest cases',
        'AI system improved through learning from doctor feedback',
        'X-ray AI system performance increased by 12% after training',
        'Medical imaging AI reached new accuracy milestone',
        'AI routing system chose optimal expert based on track record',
        'Machine learning system achieved breakthrough in medical imaging'
      ]
    },
    {
      type: 'annotation',
      titles: [
        'Large batch processing complete',
        'Medical imaging milestone reached',
        'Financial documents processed',
        'Annotation team success',
        'Quality targets exceeded',
        'Processing speed improved'
      ],
      descriptions: [
        'Team of doctors and AI completed large batch of medical scans',
        'Medical imaging team processed thousands of X-rays ahead of schedule',
        'Financial document annotation team exceeded daily targets',
        'Data annotation workflow running smoothly with high quality',
        'Human + AI teams surpassed quality and speed goals',
        'Annotation processing time improved while maintaining accuracy'
      ]
    },
    {
      type: 'review',
      titles: [
        'Senior manager will review case',
        'Expert review scheduled',
        'Quality check complete',
        'Manager approval needed',
        'Expert consultation',
        'Senior review required'
      ],
      descriptions: [
        'Senior customer service manager will review this case',
        'Have senior claims adjuster retrain the AI system',
        'Senior radiologist reviewing complex medical cases',
        'Manager approval required for high-stakes decisions',
        'Expert consultation needed for difficult annotation cases',
        'Senior team member assigned to review quality issues'
      ]
    },
    // MoE Framework Events
    {
      type: 'moe-who',
      titles: [
        'Expert Router: Task assignment to Video Quality Agent',
        'Quality Coordinator Agent deployed to Life-Critical domain',
        'Real-Time Monitoring Agent selected for medical content',
        'Pattern Analysis Agent routing to Safety-Critical workflow',
        'RLHF Quality Agent assigned high-stakes feedback task',
        'Multi-Modal Agent chosen for complex content validation'
      ],
      descriptions: [
        'Expert Router analyzed task complexity: High stakes + Novel content → Video Quality Agent (97.2% accuracy)',
        'Life-Critical medical content (25-45% automation) routed to Quality Coordinator Agent for human oversight',
        'Real-Time Monitoring Agent selected based on speed requirement and Life-Critical domain expertise',
        'Safety-Critical pattern detected → Pattern Analysis Agent deployed with 55-85% automation threshold',
        'High-stakes human feedback validation assigned to RLHF Quality Agent (96.1% detection rate)',
        'Complex multi-modal content routed to specialized Multi-Modal Agent for cross-format validation'
      ]
    },
    {
      type: 'moe-how',
      titles: [
        'Quality Aggregator: Consensus reached across 3 agents',
        'Quality Assessment synthesis from Expert Router outputs',
        'Multi-agent validation: 94.7% confidence achieved',
        'Cross-domain quality aggregation complete',
        'Quality Aggregator resolved agent disagreement',
        'Consensus building: Life-Critical + Safety-Critical domains'
      ],
      descriptions: [
        'Quality Aggregator synthesized outputs from Video Quality, RLHF Quality, and Real-Time Monitoring agents',
        'Quality Assessment component combined Expert Router decisions with agent performance metrics',
        'Three-agent validation achieved 94.7% confidence: Video (88.9%) + RLHF (96.1%) + Compliance (95.8%)',
        'Quality Aggregator merged cross-domain insights from VQI Monitoring and Emerald Workflow systems',
        'Agent disagreement resolved: Pattern Analysis (91.8%) vs Real-Time Monitoring (97.2%) → weighted consensus',
        'Life-Critical medical content + Safety-Critical feedback → Quality Aggregator applied domain-specific thresholds'
      ]
    },
    {
      type: 'moe-did-it-work',
      titles: [
        'Learning validation: 97.2% improvement in error detection',
        'Feedback loop: Updated penalty rules based on context',
        'Performance analysis: Real-Time Monitoring Agent optimization',
        'System learning: Pattern Analysis Agent identified new trend',
        'Validation complete: Quality improvement across all domains',
        'Learning milestone: Cross-dashboard insight integration'
      ],
      descriptions: [
        'Real-Time Monitoring Agent improved from 95.1% to 97.2% accuracy after learning from 2,847 medical cases',
        'Contextual penalty system updated: Same grammar error now 5pts (standard) vs 15pts (Life-Critical)',
        'Performance analysis revealed Pattern Analysis Agent 12% improvement in Safety-Critical domain',
        'Pattern Analysis Agent discovered new quality trend across VQI Monitoring and RUBY RLHF dashboards',
        'Quality validation confirmed: All 8 agents performing above thresholds, $127K cost savings achieved',
        'Cross-dashboard learning: Emerald workflow insights improved Isaac analytics accuracy by 8.3%'
      ]
    },
    {
      type: 'agent-lifecycle',
      titles: [
        'Compliance Agent performance threshold exceeded',
        'New Workflow Quality Agent deployed to Process Efficiency',
        'Agent collaboration: Video Quality + Multi-Modal handoff',
        'Quality Coordinator Agent cost savings milestone',
        'Pattern Analysis Agent retirement from legacy workflow',
        'Agent performance update: RLHF Quality 96.1% → 97.8%'
      ],
      descriptions: [
        'Compliance Agent achieved 95.8% accuracy, exceeding Life-Critical domain threshold of 94%',
        'New Workflow Quality Agent deployed to handle 60-85% automation in Process Efficiency domain',
        'Seamless handoff: Video Quality Agent (97.2%) → Multi-Modal Agent for complex content validation',
        'Quality Coordinator Agent reached $12.5K cost savings milestone through cross-domain optimization',
        'Legacy Pattern Analysis Agent retired from outdated workflow, replaced by enhanced version',
        'RLHF Quality Agent performance improved 97.8% after processing 1,256 high-quality feedback examples'
      ]
    },
    {
      type: 'penalty-evolution',
      titles: [
        'Context-aware penalty: Grammar error severity escalation',
        'Penalty rule update: Life-Critical domain multiplier 3.0x',
        'Same mistake, different penalties: Medical vs Standard content',
        'Pattern recognition: Factual errors in Safety-Critical workflows',
        'Penalty matrix optimization across domain risk levels',
        'Context severity change: Process Efficiency threshold update'
      ],
      descriptions: [
        'Grammar error penalty escalated: Standard content (5pts) → Life-Critical medical content (15pts, 3.0x multiplier)',
        'Updated penalty rules: Life-Critical domain now applies 3.0x multiplier for all error types',
        'Same grammar mistake: Customer email (5pts) vs Medical documentation (15pts) based on context severity',
        'Pattern recognition identified factual errors in Safety-Critical workflows requiring 2.0x penalty multiplier',
        'Penalty matrix optimized: Life-Critical (25-45%) vs Safety-Critical (55-85%) vs Process Efficiency (60-85%)',
        'Process Efficiency domain threshold updated: Format errors now 1.5x multiplier instead of 1.0x'
      ]
    },
    {
      type: 'cross-dashboard',
      titles: [
        'VQI Monitoring alert triggered Real-Time response',
        'RUBY RLHF quality issue escalated to Pattern Analysis',
        'Emerald Workflow completion integrated with Isaac Analytics',
        'Multi-Language Quality insights applied to Video Processing',
        'Compliance Dashboard validation confirmed Emerald workflows',
        'Cross-domain insight: Enhanced Quality patterns in VQI data'
      ],
      descriptions: [
        'VQI Monitoring Dashboard detected video quality drop → Real-Time Monitoring Agent deployed for immediate response',
        'RUBY RLHF Dashboard flagged inconsistent feedback quality → Pattern Analysis Agent identified systematic issue',
        'Emerald Workflow Dashboard completion triggered Isaac Analytics update, improving prediction accuracy by 8.3%',
        'Multi-Language Quality Dashboard insights enhanced Video Processing Intelligence Center language detection',
        'Compliance Quality Dashboard validated all Emerald Workflow processes meet regulatory requirements',
        'Enhanced Quality Dashboard pattern analysis improved VQI Monitoring accuracy from 88.9% to 91.2%'
      ]
    }
  ];

  // Generate abundant events for maximum richness (100-150 events per day)
  // This ensures every day has rich content regardless of which window is viewed
  const numEvents = Math.floor(Math.random() * 50) + 100;

  // Create activity clusters for realistic distribution
  const activityPeaks = [
    { start: 8, end: 10, intensity: 1.5 },   // Morning startup
    { start: 10, end: 12, intensity: 1.2 },  // Mid-morning peak
    { start: 13, end: 15, intensity: 1.3 },  // Afternoon peak
    { start: 16, end: 18, intensity: 1.1 },  // Late afternoon
    { start: 20, end: 22, intensity: 0.8 },  // Evening wrap-up
  ];

  for (let i = 0; i < numEvents; i++) {
    const eventTypeGroup = richEventTypes[Math.floor(Math.random() * richEventTypes.length)];

    // Weight event timing based on activity peaks
    let hour, minute;
    if (Math.random() < 0.7) { // 70% of events during peak hours
      const peak = activityPeaks[Math.floor(Math.random() * activityPeaks.length)];
      hour = Math.floor(Math.random() * (peak.end - peak.start)) + peak.start;
    } else { // 30% distributed throughout the day
      hour = Math.floor(Math.random() * 24);
    }
    minute = Math.floor(Math.random() * 60);

    // Ensure plenty of events in our default 8:00-8:20 window for maximum richness
    if (i < 20) { // First 20 events guaranteed in morning window for ultra-rich density
      hour = 8;
      minute = Math.floor(Math.random() * 20); // Within first 20 minutes
    }

    const eventDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute, 0, 0);

    // More realistic severity distribution
    let severity: 'low' | 'medium' | 'high' | 'critical';
    const severityRand = Math.random();
    if (severityRand < 0.05) severity = 'critical';
    else if (severityRand < 0.20) severity = 'high';
    else if (severityRand < 0.50) severity = 'medium';
    else severity = 'low';

    const titleIndex = Math.floor(Math.random() * eventTypeGroup.titles.length);

    // Generate detailed information like EnhancedCommandControl
    const responsiblePeople = [
      'Dr. Sarah Chen, QM Lead',
      'Dr. Martinez, Senior Radiologist',
      'Annotation Supervisor',
      'QA Team Lead',
      'Dr. Kim, Lead Physician',
      'AI Operations Team',
      'System Administrator'
    ];

    const metrics = [
      'Inter-rater Agreement', 'Quality Score', 'Processing Speed', 'Accuracy Rate',
      'Case Complexity', 'Personal Accuracy', 'System Performance', 'Batch Quality'
    ];

    const actions = [
      'Schedule calibration session',
      'Assign to senior radiologist',
      'Mandatory break scheduled',
      'Escalate to expert panel',
      'Apply workflow optimization',
      'Restart service component',
      'Review annotation guidelines'
    ];

    // Generate realistic values based on event type and severity
    let value, change;
    if (eventTypeGroup.type === 'quality') {
      value = severity === 'critical' ? `${Math.floor(Math.random() * 20) + 70}%` : `${Math.floor(Math.random() * 15) + 85}%`;
      change = severity === 'critical' ? `-${Math.floor(Math.random() * 15) + 5}%` : `+${Math.floor(Math.random() * 8) + 1}%`;
    } else if (eventTypeGroup.type === 'issue') {
      value = `${Math.floor(Math.random() * 30) + 60}%`;
      change = `-${Math.floor(Math.random() * 12) + 3}%`;
    } else {
      value = `${Math.floor(Math.random() * 20) + 80}%`;
      change = `+${Math.floor(Math.random() * 10) + 2}%`;
    }

    // MoE Framework data assignment
    const moeComponents = ['Expert Router', 'Quality Assessment', 'Quality Aggregator'];
    const domainRisks = ['Life-Critical', 'Safety-Critical', 'Process Efficiency', 'Knowledge Work'];
    const automationLevels = ['25-45%', '55-85%', '60-85%', '25-60%'];
    const qualityAgents = [
      'Quality Coordinator Agent', 'Pattern Analysis Agent', 'Video Quality Agent',
      'RLHF Quality Agent', 'Workflow Quality Agent', 'Real-Time Monitoring Agent',
      'Compliance Agent', 'Multi-Modal Agent'
    ];
    const dashboardSources = [
      'VQI Monitoring Dashboard', 'RUBY RLHF Quality Dashboard', 'Emerald Workflow Quality',
      'Isaac Quality Analytics', 'Enhanced Quality Dashboard', 'Real-Time Quality Monitoring',
      'Compliance Quality Dashboard', 'Multi-Modal Quality Dashboard'
    ];

    // Generate MoE specific data for the new event types
    let moeComponent, domainRisk, automationLevel, qualityAgent, dashboardSource, penaltyContext;

    if (['moe-who', 'moe-how', 'moe-did-it-work', 'agent-lifecycle', 'penalty-evolution', 'cross-dashboard'].includes(eventTypeGroup.type)) {
      moeComponent = moeComponents[Math.floor(Math.random() * moeComponents.length)] as any;
      domainRisk = domainRisks[Math.floor(Math.random() * domainRisks.length)] as any;
      automationLevel = automationLevels[Math.floor(Math.random() * automationLevels.length)];
      qualityAgent = qualityAgents[Math.floor(Math.random() * qualityAgents.length)];
      dashboardSource = dashboardSources[Math.floor(Math.random() * dashboardSources.length)];

      // Generate penalty context for penalty-evolution events
      if (eventTypeGroup.type === 'penalty-evolution') {
        const baseScore = Math.floor(Math.random() * 15) + 5; // 5-20
        const contextMultiplier = domainRisk === 'Life-Critical' ? 3.0 :
                                 domainRisk === 'Safety-Critical' ? 2.0 :
                                 domainRisk === 'Process Efficiency' ? 1.5 : 1.0;
        penaltyContext = {
          baseScore,
          contextMultiplier,
          finalScore: Math.floor(baseScore * contextMultiplier),
          reasoning: `${domainRisk} domain requires ${contextMultiplier}x penalty multiplier`
        };
      }
    }

    // Ensure ALL events have complete rich details for maximum information density
    events.push({
      id: `event-${date.getTime()}-${i}`,
      timestamp: eventDate,
      type: eventTypeGroup.type as any,
      severity,
      title: eventTypeGroup.titles[titleIndex],
      description: eventTypeGroup.descriptions[titleIndex] || `Event details for ${eventTypeGroup.type}`,
      duration: Math.floor(Math.random() * 45) + 5, // 5-50 minute duration
      project: 'Amazon Medical Imaging',
      // MoE Framework specific fields
      moeComponent,
      domainRisk,
      automationLevel,
      qualityAgent,
      dashboardSource,
      penaltyContext,
      details: {
        // Always provide complete details for every event
        metric: metrics[Math.floor(Math.random() * metrics.length)],
        value: value,
        change: change,
        impact: severity === 'critical' ? 'High - Affects delivery timeline' :
                severity === 'high' ? 'Medium - Monitor closely' :
                severity === 'medium' ? 'Low - Routine monitoring' : 'Minimal - Normal operations',
        action: actions[Math.floor(Math.random() * actions.length)],
        responsible: responsiblePeople[Math.floor(Math.random() * responsiblePeople.length)]
      },
      metrics: {
        before: Math.floor(Math.random() * 100),
        after: Math.floor(Math.random() * 100),
        impact: severity === 'critical' ? 'High' : severity === 'high' ? 'Medium' : 'Low'
      }
    });
  }

  // console.log(`Generated ${events.length} events for ${date.toDateString()}`);
  // console.log(`Events in 8:00-8:20 window:`, events.filter(e => e.timestamp.getHours() === 8 && e.timestamp.getMinutes() < 20).length);

  // Sort events by timestamp
  return events.sort((a, b) => a.timestamp.getTime() - b.timestamp.getTime());
};

export const EnhancedQualityTimelineStudio: React.FC = () => {
  const [containerWidth, setContainerWidth] = useState(1200);
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [hoveredDay, setHoveredDay] = useState<DayData | null>(null);
  const [dayEvents, setDayEvents] = useState<TimelineEvent[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0); // 0-100% of the 20-minute window
  const [windowStartMinute, setWindowStartMinute] = useState(480); // Start at 8:00 AM (480 minutes from midnight)
  const [windowSize] = useState(20); // 20-minute window size
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [hoveredEvent, setHoveredEvent] = useState<TimelineEvent | null>(null);

  const [selectedEvent, setSelectedEvent] = useState<TimelineEvent | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [zoomLevel, setZoomLevel] = useState(1); // 1 = 24h, 2 = 12h, 4 = 6h, 8 = 3h
  const timelineRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<number>();

  // Live streaming events for horizontal movement
  const [liveEvents, setLiveEvents] = useState<TimelineEvent[]>([]);
  const [liveEventSpeed, setLiveEventSpeed] = useState(1); // pixels per second
  const [liveEventsEnabled, setLiveEventsEnabled] = useState(true);
  const [timelineOffset, setTimelineOffset] = useState(0); // Global offset for all events to create scrolling effect

  // Mode toggle: 'analysis' | 'live-ops'
  const [viewMode, setViewMode] = useState<'analysis' | 'live-ops'>('analysis');
  const [liveOpsSelectedEvent, setLiveOpsSelectedEvent] = useState<TimelineEvent | null>(null);

  // Business metrics dashboard style state
  const [dashboardStyle, setDashboardStyle] = useState<'productivity' | 'quality' | 'workers' | 'qa-performance'>('productivity');
  const liveEventRef = useRef<number>();

  // Live data integration
  const { metrics, systemMetrics, events, isConnected, error } = useLiveData();

  // Transform live data into layer format
  const createLayerFromLiveData = useMemo(() => {
    if (!metrics || !systemMetrics) return [];

    return [
      {
        id: 'quality',
        name: 'Quality Metrics',
        visible: true,
        color: '#9333ea',
        bgColor: 'rgba(147, 51, 234, 0.05)',
        data: Array.from({ length: 100 }, (_, i) => {
          const progress = i / 100;
          return metrics.successRate * (0.85 + progress * 0.15);
        }),
        signals: []
      },
      {
        id: 'alerts',
        name: 'Alert System',
        visible: true,
        color: '#ef4444',
        bgColor: 'rgba(239, 68, 68, 0.05)',
        data: Array.from({ length: 100 }, (_, i) => {
          const progress = i / 100;
          return metrics.errorRate * (2 + progress * 1.5);
        }),
        signals: []
      },
      {
        id: 'team',
        name: 'Team Performance',
        visible: true,
        color: '#3b82f6',
        bgColor: 'rgba(59, 130, 246, 0.05)',
        data: Array.from({ length: 100 }, (_, i) => {
          const progress = i / 100;
          const throughputNormalized = (metrics.throughput / 600) * 100;
          return throughputNormalized * (0.7 + progress * 0.3);
        }),
        signals: []
      },
      {
        id: 'system',
        name: 'System Health',
        visible: true,
        color: '#22c55e',
        bgColor: 'rgba(34, 197, 94, 0.05)',
        data: Array.from({ length: 100 }, (_, i) => {
          const progress = i / 100;
          const avgHealth = (100 - systemMetrics.cpuUsage + (100 - systemMetrics.memoryUsage)) / 2;
          return avgHealth * (0.85 + progress * 0.15);
        }),
        signals: []
      },
      {
        id: 'activities',
        name: 'Workflow Activity',
        visible: true,
        color: '#eab308',
        bgColor: 'rgba(234, 179, 8, 0.05)',
        data: Array.from({ length: 100 }, (_, i) => {
          const progress = i / 100;
          const activityLevel = Math.max(0, 100 - (systemMetrics.networkLatency / 2));
          return activityLevel * (0.6 + progress * 0.4);
        }),
        signals: []
      }
    ];
  }, [metrics, systemMetrics]);

  // Rich layer visualization data
  const [layers, setLayers] = useState<TimelineLayer[]>([]);

  // Update layers when live data changes
  useEffect(() => {
    if (createLayerFromLiveData.length > 0) {
      setLayers(createLayerFromLiveData);
    }
  }, [createLayerFromLiveData]);

  // Generate all days data
  const [allDaysData, setAllDaysData] = useState<Map<string, DayData>>(new Map());

  useEffect(() => {
    // Generate data for the entire year
    const data = new Map<string, DayData>();
    const endDate = new Date();
    const startDate = new Date();
    startDate.setFullYear(startDate.getFullYear() - 1);

    for (let d = new Date(startDate); d <= endDate; d.setDate(d.getDate() + 1)) {
      const dateKey = d.toISOString().split('T')[0];
      const quality = 85 + Math.random() * 15 - (Math.random() > 0.9 ? 20 : 0);
      data.set(dateKey, {
        date: new Date(d),
        quality,
        issues: Math.floor(Math.random() * 20),
        resolved: Math.floor(Math.random() * 15),
        events: generateDayEvents(new Date(d))
      });
    }
    setAllDaysData(data);
  }, []);

  useEffect(() => {
    const updateWidth = () => {
      setContainerWidth(window.innerWidth - 250);
    };
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Load events when date changes
  useEffect(() => {
    const dateKey = selectedDate.toISOString().split('T')[0];
    const dayData = allDaysData.get(dateKey);
    if (dayData) {
      setDayEvents(dayData.events);
    } else {
      // Generate events for current date if not in map
      const events = generateDayEvents(selectedDate);
      setDayEvents(events);
    }
  }, [selectedDate, allDaysData]);

  // Live streaming events integration with data abstraction
  useEffect(() => {
    if (!liveEventsEnabled || !events) return;

    // Transform live events from data source to timeline events
    const transformedEvents = events.map(event => ({
      id: event.id,
      timestamp: event.timestamp,
      type: event.type as 'quality' | 'issue' | 'resolution' | 'ai-insight' | 'annotation' | 'review',
      severity: event.severity,
      title: event.title,
      description: event.description,
      duration: event.duration || 15,
      project: event.project || 'Live Quality Monitor',
      position: 100, // Start at right edge (100% position)
      speed: 0.5, // Consistent speed for all events
      details: {
        metric: event.details?.metric || 'Live Quality Score',
        value: event.details?.value || `${Math.round(metrics?.successRate || 95)}%`,
        change: event.details?.change || `+${Math.round((metrics?.confidence || 95) - 90)}%`,
        impact: event.details?.impact || 'Real-time monitoring',
        action: event.details?.action || 'Live tracking',
        responsible: event.details?.responsible || 'QM System'
      },
      metrics: event.metrics || {
        before: Math.round((metrics?.successRate || 95) - 5),
        after: Math.round(metrics?.successRate || 95),
        impact: 'Live'
      }
    }));

    // Update live events from live data
    setLiveEvents(transformedEvents);

    // Animation for scrolling effect
    const scrollInterval = setInterval(() => {
      const scrollSpeed = 0.2;

      // Move the entire timeline left (this affects ALL events)
      setTimelineOffset(prev => prev + scrollSpeed);

      // Move existing live events and remove off-screen ones
      setLiveEvents(prev => {
        return prev
          .map(event => ({
            ...event,
            position: event.position - (event.speed * 0.5)
          }))
          .filter(event => event.position > -15);
      });
    }, 500);

    return () => clearInterval(scrollInterval);
  }, [liveEventsEnabled, events, metrics]);

  // Animation loop for playback
  useEffect(() => {
    if (isPlaying) {
      const animate = () => {
        setCurrentTime(prev => {
          const next = prev + 0.1; // Move 0.1% per frame
          if (next >= 100) {
            setIsPlaying(false);
            return 0;
          }
          return next;
        });
        animationRef.current = requestAnimationFrame(animate);
      };
      animationRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (animationRef.current) {
        cancelAnimationFrame(animationRef.current);
      }
    };
  }, [isPlaying]);

  const drawHeatmap = () => {
    const container = d3.select('#heatmap-container');
    container.selectAll('*').remove();

    const svg = container
      .append('svg')
      .attr('width', containerWidth)
      .attr('height', 100);

    const margin = { top: 25, right: 10, bottom: 15, left: 10 }; // Reduced side margins, increased top for month labels
    const chartWidth = containerWidth - margin.left - margin.right;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    const dataArray = Array.from(allDaysData.values());

    // Use fixed 12×4 scheme: 12 months × 4 weeks = 48 total cells
    const totalMonths = 12;
    const weeksPerMonth = 4;
    const totalCells = totalMonths * weeksPerMonth; // 48 cells exactly

    // Calculate cell size based on fixed 48-cell grid
    const cellSize = chartWidth / totalCells;
    const cellHeight = 8;

    // console.log(`Heatmap: chartWidth=${chartWidth}, totalCells=${totalCells}, cellSize=${cellSize}`);

    const colorScale = d3.scaleSequential()
      .domain([60, 100])
      .interpolator(d3.interpolateRgb('#e9d5ff', '#7e22ce'));

    // Draw cells
    g.selectAll('.day')
      .data(dataArray)
      .enter().append('rect')
      .attr('class', 'day')
      .attr('width', cellSize * 0.95) // Use 95% of cell width for slight spacing
      .attr('height', cellHeight)
      .attr('x', d => {
        // Map date to 12×4 grid position
        const month = d.date.getMonth(); // 0-11
        const dayOfMonth = d.date.getDate(); // 1-31
        const weekInMonth = Math.floor((dayOfMonth - 1) / 7); // 0-3 (4 weeks per month)
        const gridPosition = month * weeksPerMonth + Math.min(weekInMonth, weeksPerMonth - 1);
        return gridPosition * cellSize;
      })
      .attr('y', d => d.date.getDay() * (cellHeight + 1))
      .attr('fill', d => colorScale(d.quality))
      .attr('rx', 0.5)
      .style('cursor', 'pointer')
      .style('stroke', d => {
        const dateKey = d.date.toISOString().split('T')[0];
        const selectedKey = selectedDate.toISOString().split('T')[0];
        return dateKey === selectedKey ? '#7e22ce' : 'none';
      })
      .style('stroke-width', 2)
      .on('mouseover', (event, d) => setHoveredDay(d))
      .on('mouseout', () => setHoveredDay(null))
      .on('click', (event, d) => {
        setSelectedDate(d.date);
        setCurrentTime(0);
        setIsPlaying(false);

        // Set a rich default window (8:00-8:20 AM) when clicking heatmap
        // This ensures every heatmap click shows a rich, Command & Control-style view
        setWindowStartMinute(480); // 8:00 AM - guaranteed rich activity period

        // console.log(`Clicked on ${d.date.toDateString()}, setting rich default window (8:00-8:20 AM)`);
      });

    // Month labels - show all 12 months using 12×4 grid positioning
    const monthsData = Array.from({ length: 12 }, (_, i) => new Date(2024, i, 1));
    g.selectAll('.month')
      .data(monthsData)
      .enter().append('text')
      .attr('x', (d, i) => {
        // Each month gets 4 weeks, position at start of each month block
        return i * weeksPerMonth * cellSize;
      })
      .attr('y', -2)
      .text(d => d3.timeFormat('%b')(d))
      .style('font-size', '10px') // Increased from 8px to 10px
      .style('fill', '#6b7280') // Slightly darker for better readability
      .style('font-weight', '500'); // Medium weight for better visibility
  };

  useEffect(() => {
    if (allDaysData.size > 0) {
      drawHeatmap();
    }
  }, [containerWidth, allDaysData, selectedDate]);

  // Get current time within 20-minute window
  const getCurrentTime = () => {
    const currentMinute = windowStartMinute + (currentTime / 100) * windowSize;
    const hours = Math.floor(currentMinute / 60);
    const minutes = Math.floor(currentMinute % 60);
    return { hours, minutes, totalMinutes: currentMinute };
  };

  // Format time for display
  const formatTime = (totalMinutes: number) => {
    const h = Math.floor(totalMinutes / 60);
    const m = Math.floor(totalMinutes % 60);
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`;
  };

  // Handle timeline click for scrubbing
  const handleTimelineClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    setCurrentTime(Math.max(0, Math.min(100, percentage)));
  };

  // Navigate day
  const navigateDay = (direction: number) => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + direction);
    setSelectedDate(newDate);
    setCurrentTime(0);
  };

  // Get combined events (historical + live) in current 20-minute window
  // Static window events for Historical (no timeline offset)
  const getStaticWindowEvents = () => {
    // First get historical events that fall within this window
    const staticHistoricalEvents = dayEvents.filter(event => {
      const eventMinutes = event.timestamp.getHours() * 60 + event.timestamp.getMinutes();
      return eventMinutes >= windowStartMinute && eventMinutes <= (windowStartMinute + windowSize);
    });

    // Calculate positions for historical events
    const historicalWithPosition = staticHistoricalEvents.map(event => {
      const eventMinutes = event.timestamp.getHours() * 60 + event.timestamp.getMinutes();
      const viewportPosition = ((eventMinutes - windowStartMinute) / windowSize) * 100;
      return {
        ...event,
        position: viewportPosition,
        isLive: false
      };
    });

    // Generate additional events to ensure rich density (minimum 15-20 events per 20-minute window)
    const targetEventCount = 18;
    if (historicalWithPosition.length < targetEventCount) {
      const additionalEventsNeeded = targetEventCount - historicalWithPosition.length;
      const additionalEvents = generateWindowEvents(windowStartMinute, windowSize, additionalEventsNeeded, selectedDate);
      const additionalWithPosition = additionalEvents.map(event => {
        const eventMinutes = event.timestamp.getHours() * 60 + event.timestamp.getMinutes();
        const viewportPosition = ((eventMinutes - windowStartMinute) / windowSize) * 100;
        return {
          ...event,
          position: viewportPosition,
          isLive: false
        };
      });
      historicalWithPosition.push(...additionalWithPosition);
    }

    const finalEvents = historicalWithPosition.sort((a, b) => a.position - b.position);
    // console.log(`Historical: Generated ${finalEvents.length} events for window ${windowStartMinute}-${windowStartMinute + windowSize}`);
    return finalEvents;
  };

  // Dynamic window events for Live (with timeline offset for movement)
  const getWindowEvents = () => {
    // Use full timeline width (0-100%) and expand beyond visible area for streaming effect
    const expandedWindowStart = windowStartMinute - 60; // Look further back for continuous stream
    const expandedWindowEnd = windowStartMinute + windowSize + 120; // Look further ahead for right-edge entry
    const expandedWindowSizeMinutes = expandedWindowEnd - expandedWindowStart;

    // Get more historical events to create a continuous stream effect
    const expandedHistoricalEvents = dayEvents.filter(event => {
      const eventMinutes = event.timestamp.getHours() * 60 + event.timestamp.getMinutes();
      return eventMinutes >= expandedWindowStart && eventMinutes <= expandedWindowEnd;
    });

    // Add position property to historical events and apply timeline offset for scrolling
    const historicalWithPosition = expandedHistoricalEvents.map(event => {
      const eventMinutes = event.timestamp.getHours() * 60 + event.timestamp.getMinutes();
      // Calculate position relative to the expanded window for full timeline coverage
      const relativePosition = ((eventMinutes - expandedWindowStart) / expandedWindowSizeMinutes) * 200; // 200% to allow off-screen positioning
      // Apply timeline offset to make events scroll from right to left
      const adjustedPosition = relativePosition - (timelineOffset * 1.0); // Full speed scrolling
      return {
        ...event,
        position: adjustedPosition,
        isLive: false
      };
    });

    // Get live events and add isLive flag - they start from the right edge (100%+)
    const liveEventsWithFlag = liveEvents.map(event => ({
      ...event,
      isLive: true,
      position: event.position || 110 // Ensure live events start from right edge
    }));

    // Combine all events
    const allEvents = [...historicalWithPosition, ...liveEventsWithFlag];

    // Generate additional events across the full timeline for richness
    if (expandedHistoricalEvents.length < 15) {
      const additionalEventsNeeded = 15 - expandedHistoricalEvents.length;
      const additionalEvents = generateWindowEvents(expandedWindowStart, expandedWindowSizeMinutes, additionalEventsNeeded, selectedDate);
      const additionalWithPosition = additionalEvents.map(event => {
        const eventMinutes = event.timestamp.getHours() * 60 + event.timestamp.getMinutes();
        const relativePosition = ((eventMinutes - expandedWindowStart) / expandedWindowSizeMinutes) * 200;
        // Apply timeline offset for right-to-left movement
        const adjustedPosition = relativePosition - (timelineOffset * 1.0);
        return {
          ...event,
          position: adjustedPosition,
          isLive: false
        };
      });
      allEvents.push(...additionalWithPosition);
    }

    return allEvents.sort((a, b) => {
      // Sort by position for proper z-index layering
      if (a.isLive && !b.isLive) return 1; // Live events on top
      if (!a.isLive && b.isLive) return -1;
      return a.position - b.position;
    });
  };

  // Get event position on timeline (percentage)
  const getEventPosition = (timestamp: Date) => {
    const eventMinutes = timestamp.getHours() * 60 + timestamp.getMinutes();
    return ((eventMinutes - windowStartMinute) / windowSize) * 100;
  };

  // Generate additional events for any 20-minute window to ensure richness
  const generateWindowEvents = (startMinute: number, windowSize: number, count: number, date: Date): TimelineEvent[] => {
    const events: TimelineEvent[] = [];
    const eventTypes = ['quality', 'issue', 'resolution', 'ai-insight', 'annotation', 'review'];

    // Create a deterministic seed based on window start and date
    const seed = startMinute + date.getDate() * 1000 + date.getMonth() * 100000;

    // Simple seeded random number generator for deterministic results
    let randomSeed = seed;
    const seededRandom = () => {
      randomSeed = (randomSeed * 9301 + 49297) % 233280;
      return randomSeed / 233280;
    };

    for (let i = 0; i < count; i++) {
      const minuteInWindow = Math.floor(seededRandom() * windowSize);
      const totalMinute = startMinute + minuteInWindow;
      const hour = Math.floor(totalMinute / 60);
      const minute = totalMinute % 60;

      const eventDate = new Date(date.getFullYear(), date.getMonth(), date.getDate(), hour, minute, 0, 0);
      const eventType = eventTypes[Math.floor(seededRandom() * eventTypes.length)];

      const severityRand = seededRandom();
      const severity = severityRand < 0.05 ? 'critical' : severityRand < 0.20 ? 'high' : severityRand < 0.50 ? 'medium' : 'low';

      const metrics = ['Inter-rater Agreement', 'Quality Score', 'Processing Speed', 'Accuracy Rate'];
      const actions = ['Schedule calibration', 'Assign to expert', 'Apply optimization', 'Review guidelines'];
      const responsible = ['QM Lead', 'Senior Radiologist', 'AI Operations', 'System Admin'];

      events.push({
        id: `static-event-${startMinute}-${minuteInWindow}-${eventType}-${i}`,
        timestamp: eventDate,
        type: eventType as any,
        severity: severity as any,
        title: `${eventType.charAt(0).toUpperCase() + eventType.slice(1)} Event ${i + 1}`,
        description: `Generated event for ${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')} window`,
        duration: Math.floor(seededRandom() * 30) + 5,
        project: 'Amazon Medical Imaging',
        details: {
          metric: metrics[Math.floor(seededRandom() * metrics.length)],
          value: `${Math.floor(seededRandom() * 40) + 60}%`,
          change: seededRandom() > 0.5 ? `+${Math.floor(seededRandom() * 8) + 1}%` : `-${Math.floor(seededRandom() * 5) + 1}%`,
          impact: severity === 'critical' ? 'High - Immediate attention' : severity === 'high' ? 'Medium - Monitor closely' : 'Low - Routine',
          action: actions[Math.floor(seededRandom() * actions.length)],
          responsible: responsible[Math.floor(seededRandom() * responsible.length)]
        },
        metrics: {
          before: Math.floor(seededRandom() * 100),
          after: Math.floor(seededRandom() * 100),
          impact: severity === 'critical' ? 'High' : severity === 'high' ? 'Medium' : 'Low'
        }
      });
    }

    return events;
  };

  // Generate event density bars for scrubber timeline
  const getEventDensityBars = (eventType: string) => {
    const bars: { position: number; width: number; intensity: number }[] = [];
    const segmentSize = 60; // 1-hour segments

    for (let hour = 0; hour < 24; hour++) {
      const startMinute = hour * 60;
      const endMinute = (hour + 1) * 60;

      const eventsInSegment = dayEvents.filter(event => {
        const eventMinutes = event.timestamp.getHours() * 60 + event.timestamp.getMinutes();
        return event.type === eventType && eventMinutes >= startMinute && eventMinutes < endMinute;
      });

      if (eventsInSegment.length > 0) {
        // Calculate intensity based on event count and severity
        let intensity = eventsInSegment.length / 10; // Base intensity
        eventsInSegment.forEach(event => {
          if (event.severity === 'critical') intensity += 0.5;
          if (event.severity === 'high') intensity += 0.3;
          if (event.severity === 'medium') intensity += 0.2;
        });
        intensity = Math.min(1, intensity); // Cap at 1.0

        bars.push({
          position: (hour / 24) * 100,
          width: (1 / 24) * 100,
          intensity
        });
      }
    }

    return bars;
  };

  // Handle scrubber timeline interactions
  const handleScrubberClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const percentage = (x / rect.width) * 100;
    const clickedMinute = (percentage / 100) * (24 * 60);

    // Center the 20-minute window on the clicked position
    const newStartMinute = Math.max(0, Math.min((24 * 60) - windowSize, clickedMinute - windowSize / 2));
    setWindowStartMinute(newStartMinute);
    setCurrentTime(0); // Reset playhead to start of new window

    const newHour = Math.floor(newStartMinute / 60);
    const newMinuteInHour = Math.floor(newStartMinute % 60);
    // console.log(`Navigated to ${newHour.toString().padStart(2, '0')}:${newMinuteInHour.toString().padStart(2, '0')} - ensuring rich event density`);
  };

  const handleScrubberHover = (e: React.MouseEvent<HTMLDivElement>) => {
    // Could add hover preview functionality here
  };

  // Handle zoom level changes
  const handleZoom = (direction: number) => {
    setZoomLevel(prev => {
      const newZoom = direction > 0 ? Math.min(8, prev * 2) : Math.max(1, prev / 2);
      return newZoom;
    });
  };

  // Handle event click for detailed view
  const handleEventClick = (event: TimelineEvent) => {
    setSelectedEvent(event);
  };


  return (
    <div className="h-screen bg-white flex flex-col overflow-hidden">
      {/* Heatmap Header - Full Width */}
      <div className="h-[110px] bg-white border-b border-gray-200 px-4 py-2 flex-shrink-0">
        <div className="flex items-center gap-3 h-full">
          <div id="heatmap-container" className="flex-1 h-full"></div>
          <div className="text-xs text-gray-500 flex-shrink-0">
            {selectedDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
          </div>
        </div>
      </div>

      {/* Mode Toggle */}
      <div className="h-[60px] bg-white border-b border-gray-200 px-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <h2 className="text-lg font-semibold text-gray-900">Quality Timeline Studio</h2>

          {/* Live Data Connection Status */}
          <div className="flex items-center gap-2 text-sm">
            <div className={`w-2 h-2 rounded-full ${isConnected ? 'bg-purple-500' : 'bg-purple-500'}`} />
            <span className={`${isConnected ? 'text-purple-700' : 'text-purple-700'}`}>
              {isConnected ? 'Live Data Connected' : 'Live Data Disconnected'}
            </span>
            {error && (
              <span className="text-purple-600 text-xs">({error.message})</span>
            )}
          </div>
          <div className="flex items-center bg-gray-100 rounded-lg p-1">
            <Button
              onClick={() => setViewMode('analysis')}
              variant="ghost"
              size="sm"
              leftIcon={<BarChart3 className="w-4 h-4" />}
              className={`${
                viewMode === 'analysis'
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Historical
            </Button>
            <Button
              onClick={() => setViewMode('live-ops')}
              variant="ghost"
              size="sm"
              leftIcon={<Radio className="w-4 h-4" />}
              className={`${
                viewMode === 'live-ops'
                  ? 'bg-white text-purple-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              Live
            </Button>
          </div>
        </div>
        <div className="flex items-center gap-2 text-sm text-gray-500">
          <div className={`w-2 h-2 rounded-full ${
            viewMode === 'live-ops' ? 'bg-purple-500' :
            'bg-gray-400'
          }`}></div>
          {viewMode === 'analysis' ? 'Historical Analysis' :
           viewMode === 'live-ops' ? 'Live Operations' :
           'Creative Visualization'}
        </div>
      </div>

      {/* Status Cards */}
      <div className="h-[50px] bg-gradient-to-r from-purple-50 to-purple-100 border-b border-purple-200 px-4 flex items-center flex-shrink-0">
        <div className="flex justify-between items-center w-full">
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-purple-600" />
            <div>
              <span className="text-[10px] text-gray-600">Quality</span>
              <span className="text-base font-bold text-purple-900 ml-1">
                {allDaysData.get(selectedDate.toISOString().split('T')[0])?.quality.toFixed(1) || 0}%
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-3.5 h-3.5 text-purple-400" />
            <div>
              <span className="text-[10px] text-gray-600">Issues</span>
              <span className="text-base font-bold text-gray-900 ml-1">
                {allDaysData.get(selectedDate.toISOString().split('T')[0])?.issues || 0}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-3.5 h-3.5 text-purple-600" />
            <div>
              <span className="text-[10px] text-gray-600">Resolved</span>
              <span className="text-base font-bold text-gray-900 ml-1">
                {allDaysData.get(selectedDate.toISOString().split('T')[0])?.resolved || 0}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-purple-600" />
            <div>
              <span className="text-[10px] text-gray-600">Events</span>
              <span className="text-base font-bold text-gray-900 ml-1">{dayEvents.length}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-500 rounded-full "></div>
            <div>
              <span className="text-[10px] text-gray-600">Window</span>
              <span className="text-base font-bold text-purple-700 ml-1">{getWindowEvents().length}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-purple-600 rounded-full "></div>
            <div>
              <span className="text-[10px] text-gray-600">Live Events</span>
              <span className="text-base font-bold text-purple-700 ml-1">{liveEvents.length}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Editor */}
      <div className="flex-1 bg-gray-50 overflow-hidden">
        {viewMode === 'analysis' ? (
          // ANALYSIS MODE: Historical review and pattern analysis
          <AnalysisMode />
        ) : viewMode === 'live-ops' ? (
          // LIVE OPS MODE: Real-time monitoring and live events
          <LiveOpsMode />
        ) : (
          // RIVER FLOW MODE: Creative quality visualization
          <RiverFlowMode />
        )}
      </div>
    </div>
  );

  // Historical Component - Static Historical Analysis
  function AnalysisMode() {
    return (
      <div className="h-full bg-gray-50 flex flex-col">
        {/* Controls Bar */}
        <div className="h-[50px] bg-white border-b border-gray-200 px-4 flex items-center justify-between flex-shrink-0">
          {/* Date Navigation */}
          <div className="flex items-center gap-2">
            <Button
              onClick={() => navigateDay(-1)}
              variant="ghost"
              size="icon"
              className="h-8 w-8"
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            <div className="px-3 py-1 bg-purple-50 rounded text-sm font-medium">
              {selectedDate.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
            </div>
            <Button
              onClick={() => navigateDay(1)}
              variant="ghost"
              size="icon"
              className="h-8 w-8"
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          {/* Playback Controls */}
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setCurrentTime(0)}
              variant="ghost"
              size="icon"
              className="h-8 w-8"
            >
              <SkipBack className="w-4 h-4" />
            </Button>
            <Button
              onClick={() => setIsPlaying(!isPlaying)}
              variant="primary"
              size="icon"
              className="h-10 w-10"
            >
              {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </Button>
            <Button
              onClick={() => setCurrentTime(100)}
              variant="ghost"
              size="icon"
              className="h-8 w-8"
            >
              <SkipForward className="w-4 h-4" />
            </Button>
            <div className="ml-4 text-sm font-mono">
              {formatTime(getCurrentTime().totalMinutes)}
            </div>
          </div>

          {/* Event Type Legend - From Integrated Command */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">Event Types:</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span className="text-xs text-gray-600">Issues</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span className="text-xs text-gray-600">Resolutions</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span className="text-xs text-gray-600">Quality</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span className="text-xs text-gray-600">Annotations</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 rounded-full bg-purple-500"></div>
                <span className="text-xs text-gray-600">Reviews</span>
              </div>
            </div>
          </div>

          {/* Live Events & Rich View Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 px-2 py-1 bg-purple-50 rounded border border-purple-200">
              <div className="w-1.5 h-1.5 bg-purple-500 rounded-full "></div>
              <span className="text-xs font-medium text-purple-700">Rich View</span>
            </div>
            <Button
              onClick={() => setLiveEventsEnabled(!liveEventsEnabled)}
              variant="ghost"
              size="sm"
              className={`border transition-colors ${
                liveEventsEnabled
                  ? 'bg-purple-50 border-purple-200 text-purple-700'
                  : 'bg-gray-50 border-gray-200 text-gray-600'
              }`}
            >
              <div className={`w-1.5 h-1.5 rounded-full mr-1 ${
                liveEventsEnabled ? 'bg-purple-500 ' : 'bg-gray-400'
              }`}></div>
              <span className="text-xs font-medium">Live Events</span>
            </Button>
            <div className="flex items-center gap-2">
              <Button onClick={() => handleZoom(-1)} variant="ghost" size="icon" className="h-8 w-8">
                <ZoomOut className="w-4 h-4" />
              </Button>
              <div className="text-xs px-2">
                {zoomLevel === 1 ? '24h' : zoomLevel === 2 ? '12h' : zoomLevel === 4 ? '6h' : '3h'}
              </div>
              <Button onClick={() => handleZoom(1)} variant="ghost" size="icon" className="h-8 w-8">
                <ZoomIn className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>

        {/* Main Content with Sidebar */}
        <div className="flex flex-1">
          {/* Left Sidebar for Event Details */}
          {selectedEvent && (
            <div className="w-80 bg-white border-r border-gray-200 flex-shrink-0 overflow-y-auto">
              <div className="p-4">
                {/* Sidebar Header */}
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-semibold text-gray-900">Event Details</h3>
                  <Button
                    onClick={() => setSelectedEvent(null)}
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8"
                  >
                    <X className="w-4 h-4 text-gray-600" />
                  </Button>
                </div>

                {/* Event Header */}
                <div className="flex items-start space-x-3 mb-4">
                  <div className={`p-2 rounded-lg ${(() => {
                    const colorMap = {
                      'quality': 'bg-purple-500',
                      'issue': 'bg-purple-500',
                      'resolution': 'bg-purple-500',
                      'ai-insight': 'bg-purple-600',
                      'annotation': 'bg-purple-500',
                      'review': 'bg-purple-500'
                    };
                    return colorMap[selectedEvent.type] || 'bg-gray-500';
                  })()} text-white`}>
                    {selectedEvent.type === 'quality' && <Shield className="w-5 h-5" />}
                    {selectedEvent.type === 'issue' && <AlertTriangle className="w-5 h-5" />}
                    {selectedEvent.type === 'resolution' && <CheckCircle2 className="w-5 h-5" />}
                    {selectedEvent.type === 'ai-insight' && <Activity className="w-5 h-5" />}
                    {selectedEvent.type === 'annotation' && <Clock className="w-5 h-5" />}
                    {selectedEvent.type === 'review' && <Users className="w-5 h-5" />}
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{selectedEvent.title}</h4>
                    <p className="text-sm text-gray-600 mt-1">{selectedEvent.description}</p>
                    <div className="flex items-center gap-2 mt-2">
                      <span className="text-xs px-2 py-1 bg-gray-100 rounded-full">
                        {selectedEvent.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded-full ${
                        selectedEvent.severity === 'critical' ? 'bg-purple-100 text-purple-700' :
                        selectedEvent.severity === 'high' ? 'bg-purple-100 text-purple-400' :
                        selectedEvent.severity === 'medium' ? 'bg-purple-100 text-purple-400' :
                        'bg-purple-100 text-purple-700'
                      }`}>
                        {selectedEvent.severity}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Event Details */}
                {selectedEvent.details && (
                  <div className="space-y-3">
                    <h5 className="font-medium text-gray-900">Details</h5>
                    <div className="grid grid-cols-1 gap-3">
                      {selectedEvent.details.metric && (
                        <div>
                          <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Metric</dt>
                          <dd className="text-sm text-gray-900">{selectedEvent.details.metric}</dd>
                        </div>
                      )}
                      {selectedEvent.details.value && (
                        <div>
                          <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Value</dt>
                          <dd className="text-sm text-gray-900">{selectedEvent.details.value}</dd>
                        </div>
                      )}
                      {selectedEvent.details.change && (
                        <div>
                          <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Change</dt>
                          <dd className="text-sm text-gray-900">{selectedEvent.details.change}</dd>
                        </div>
                      )}
                      {selectedEvent.details.responsible && (
                        <div>
                          <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Responsible</dt>
                          <dd className="text-sm text-gray-900">{selectedEvent.details.responsible}</dd>
                        </div>
                      )}
                      {selectedEvent.details.action && (
                        <div>
                          <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Action</dt>
                          <dd className="text-sm text-gray-900">{selectedEvent.details.action}</dd>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Metrics */}
                {selectedEvent.metrics && (
                  <div className="mt-6 space-y-3">
                    <h5 className="font-medium text-gray-900">Metrics</h5>
                    <div className="grid grid-cols-2 gap-3">
                      {selectedEvent.metrics.before !== undefined && (
                        <div>
                          <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Before</dt>
                          <dd className="text-lg font-semibold text-gray-900">{selectedEvent.metrics.before}%</dd>
                        </div>
                      )}
                      {selectedEvent.metrics.after !== undefined && (
                        <div>
                          <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">After</dt>
                          <dd className="text-lg font-semibold text-gray-900">{selectedEvent.metrics.after}%</dd>
                        </div>
                      )}
                    </div>
                    {selectedEvent.metrics.impact && (
                      <div className="mt-2">
                        <dt className="text-xs font-medium text-gray-500 uppercase tracking-wide">Impact</dt>
                        <dd className="text-sm text-gray-900">{selectedEvent.metrics.impact}</dd>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Main Timeline View (20-minute window) */}
          <div className="flex-1 bg-white overflow-hidden" style={{ height: 'calc(100vh - 320px)' }}>
          {/* Enhanced Command Control Style Timeline */}
          <div className="h-full p-4">
            <div className="relative h-full min-h-[300px] bg-white rounded-lg border border-gray-200 p-6 overflow-hidden">
              {/* Time Grid for 20-minute window */}
              <div className="absolute inset-0 p-4">
                <div className="h-full relative">
                  {/* Vertical grid lines for 20-minute window */}
                  {[0, 25, 50, 75, 100].map(pos => {
                    const minuteOffset = (pos / 100) * windowSize;
                    const totalMinutes = windowStartMinute + minuteOffset;
                    const hours = Math.floor(totalMinutes / 60);
                    const minutes = Math.floor(totalMinutes % 60);

                    return (
                      <div
                        key={pos}
                        className="absolute top-0 bottom-0 border-l border-gray-100"
                        style={{ left: `${pos}%` }}
                      >
                        <span className="absolute -top-6 left-0 transform -translate-x-1/2 text-xs text-gray-500">
                          {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}
                        </span>
                      </div>
                    );
                  })}

                  {/* Layer Labels - Minimal Left Side */}
                  <div className="absolute left-1 top-8 w-12 grid grid-rows-5 gap-1 pointer-events-none z-10">
                    {layers.filter(l => l.visible).map((layer, layerIndex) => (
                      <div
                        key={layer.id}
                        className="flex items-center justify-center h-full"
                      >
                        <div
                          className="w-3 h-3 rounded-full border-2 border-white shadow-sm"
                          style={{ backgroundColor: layer.color }}
                          title={layer.name}
                        />
                      </div>
                    ))}
                  </div>

                  {/* Layer Graphs - Full Width Timeline Area */}
                  <div className="absolute inset-0 pt-8 pl-4 grid grid-rows-5 gap-1">
                    {layers.filter(l => l.visible).map((layer, layerIndex) => (
                      <div
                        key={layer.id}
                        className="relative rounded-lg border border-gray-100"
                        style={{ backgroundColor: layer.bgColor }}
                      >
                        {/* Hair-thin animated data line */}
                        <svg className="absolute inset-0" preserveAspectRatio="none" viewBox="0 0 100 50">
                          <polyline
                            fill="none"
                            stroke={layer.color}
                            strokeWidth="0.25"
                            opacity="0.8"
                            vectorEffect="non-scaling-stroke"
                            points={layer.data.map((value, i) =>
                              `${i},${45 - value * 0.35}`
                            ).join(' ')}
                          />
                        </svg>

                        {/* Financial-style moving signals */}
                        {layer.signals?.map(signal => {
                          const signalY = 45 - (signal.value * 0.35); // Convert value to Y position
                          const trendColor = signal.trend === 'up' ? '#10b981' : signal.trend === 'down' ? '#ef4444' : layer.color;
                          const pulseSize = 3 + signal.intensity * 4;

                          return (
                            <motion.div
                              key={signal.id}
                              className="absolute"
                              style={{
                                left: `${signal.position}%`,
                                top: `${signalY}%`,
                                transform: 'translate(-50%, -50%)'
                              }}
                            >
                              {/* Signal dot */}
                              <div
                                className="rounded-full"
                                style={{
                                  width: `${pulseSize}px`,
                                  height: `${pulseSize}px`,
                                  backgroundColor: trendColor,
                                  opacity: signal.intensity,
                                  boxShadow: `0 0 ${pulseSize * 2}px ${trendColor}`,
                                  animation: 'none'
                                }}
                              />

                              {/* Trend indicator */}
                              {signal.trend !== 'stable' && (
                                <div
                                  className="absolute -top-1 -right-1"
                                  style={{
                                    width: '0',
                                    height: '0',
                                    borderLeft: '2px solid transparent',
                                    borderRight: '2px solid transparent',
                                    borderBottom: signal.trend === 'up' ? `3px solid ${trendColor}` : 'none',
                                    borderTop: signal.trend === 'down' ? `3px solid ${trendColor}` : 'none'
                                  }}
                                />
                              )}
                            </motion.div>
                          );
                        })}
                      </div>
                    ))}
                  </div>

                  {/* Events distributed across 20-minute window */}
                  {(() => {
                    const events = useMemo(() => {
                      const staticEvents = getStaticWindowEvents();
                      // console.log(`Memoized: Generated ${staticEvents.length} events for Historical window ${windowStartMinute}-${windowStartMinute + windowSize}`);
                      return staticEvents;
                    }, [windowStartMinute, windowSize, selectedDate, dayEvents]);

                    // console.log(`Rendering ${events.length} events in Historical`);
                    return events.map(event => {
                      const relativePosition = event.position;
                      // console.log(`Event ${event.id} at position ${relativePosition}%`);
                      if (relativePosition < -20 || relativePosition > 120) {
                        // console.log(`Filtering out event ${event.id} - position ${relativePosition}% is outside visible range`);
                        return null;
                      }

                    const layerMap = {
                      'quality': 0,
                      'issue': 1,
                      'resolution': 2,
                      'ai-insight': 3,
                      'annotation': 4,
                      'review': 4
                    };

                    const colorMap = {
                      'quality': 'bg-purple-500',     // Purple brand - quality events
                      'issue': 'bg-purple-500',          // Red - problems/issues (universal)
                      'resolution': 'bg-purple-500',   // Green - success/resolved (universal)
                      'ai-insight': 'bg-purple-600',  // Purple brand - AI insights
                      'annotation': 'bg-purple-500',    // Blue - information/process (universal)
                      'review': 'bg-purple-500'       // Yellow - attention/review needed (universal)
                    };

                    return (
                      <div
                        key={event.id}
                        className={`absolute cursor-pointer group ${
                          selectedEvent?.id === event.id ? 'z-20' : 'z-10'
                        }`}
                        style={{
                          left: `${relativePosition}%`,
                          top: `${layerMap[event.type] * 60 + 60}px`,
                          transform: 'translateX(-50%)'
                        }}
                        onMouseEnter={() => setHoveredEvent(event)}
                        onMouseLeave={() => setHoveredEvent(null)}
                        onClick={() => handleEventClick(event)}
                      >
                        {/* Event marker - Clean Analysis mode style */}
                        <div
                          className={`relative w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${colorMap[event.type]} text-white ${
                            event.isLive ? 'ring-1 ring-purple-300/30' : ''
                          }`}
                        >
                          {/* Very subtle live event indicator - only for critical/high severity */}
                          {event.isLive && (event.severity === 'critical' || event.severity === 'high') && (
                            <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-purple-400 rounded-full opacity-70"></div>
                          )}
                          {/* Event icon based on type - with relative z-index */}
                          {event.type === 'quality' && <Shield className="w-4 h-4 relative z-10" />}
                          {event.type === 'issue' && <AlertTriangle className="w-4 h-4 relative z-10" />}
                          {event.type === 'resolution' && <CheckCircle2 className="w-4 h-4 relative z-10" />}
                          {event.type === 'ai-insight' && <Activity className="w-4 h-4 relative z-10" />}
                          {event.type === 'annotation' && <Clock className="w-4 h-4 relative z-10" />}
                          {event.type === 'review' && <Users className="w-4 h-4 relative z-10" />}
                        </div>

                        {/* Live event trailing effect */}
                        {event.isLive && (
                          <div
                            className={`absolute top-1/2 left-full w-20 h-0.5 ${colorMap[event.type]} opacity-30 transform -translate-y-1/2`}
                            style={{
                              background: `linear-gradient(to right, currentColor, transparent)`
                            }}
                          />
                        )}

                        {/* Event label - subtle approach based on density and importance */}
                        <div className="absolute top-12 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                          {/* Show labels for all events in Analysis mode */}
                          {true ? (
                            <div className={`text-xs font-normal px-2 py-1 rounded ${
                              event.isLive
                                ? 'bg-purple-50/60 text-purple-500'
                                : 'bg-gray-50/80 text-gray-500'
                            }`}>
                              {/* Simple, clean event name */}
                              <div className="text-center whitespace-nowrap">
                                {event.title}
                              </div>
                            </div>
                          ) : (
                            /* Minimal underline indicator for low/medium severity events */
                            <div className={`w-6 h-0.5 rounded-full ${
                              event.isLive ? 'bg-purple-400' : 'bg-gray-300'
                            } opacity-40`} />
                          )}
                        </div>

                        {/* Event line */}
                        <div className={`absolute top-10 left-1/2 transform -translate-x-1/2 w-0.5 h-20 ${colorMap[event.type]} opacity-30`} />

                        {/* Tooltip removed - using side panel instead */}
                      </div>
                      );
                    });
                  })()}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Video Editor Style Scrubber Timeline */}
        <div className="h-24 bg-gray-900 border-t border-gray-700 flex-shrink-0">
          {/* Scrubber container */}
          <div className="h-full relative">
            {/* Hour markers */}
            <div className="absolute top-0 left-0 right-0 h-4 bg-gray-800">
              {Array.from({ length: 25 }).map((_, hour) => (
                <div
                  key={hour}
                  className="absolute top-0 h-full border-l border-gray-600"
                  style={{ left: `${(hour / 24) * 100}%` }}
                >
                  <span className="absolute top-0 left-1 text-[8px] text-gray-400">
                    {hour.toString().padStart(2, '0')}
                  </span>
                </div>
              ))}
            </div>

            {/* Multi-track event density visualization */}
            <div className="absolute top-4 left-0 right-0 bottom-0">
              {/* Quality track */}
              <div className="h-3 relative border-b border-gray-700" style={{ backgroundColor: 'rgba(147, 51, 234, 0.1)' }}>
                {getEventDensityBars('quality').map((bar, i) => (
                  <div
                    key={i}
                    className="absolute top-0 bg-purple-500"
                    style={{
                      left: `${bar.position}%`,
                      width: `${bar.width}%`,
                      height: `${bar.intensity * 100}%`
                    }}
                  />
                ))}
              </div>

              {/* Issues track */}
              <div className="h-3 relative border-b border-gray-700" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
                {getEventDensityBars('issue').map((bar, i) => (
                  <div
                    key={i}
                    className="absolute top-0 bg-purple-500"
                    style={{
                      left: `${bar.position}%`,
                      width: `${bar.width}%`,
                      height: `${bar.intensity * 100}%`
                    }}
                  />
                ))}
              </div>

              {/* Other tracks */}
              {['resolution', 'ai-insight', 'annotation'].map((eventType, trackIndex) => {
                const colors = ['bg-purple-500', 'bg-purple-600', 'bg-purple-500'];
                const bgColors = ['rgba(34, 197, 94, 0.05)', 'rgba(168, 85, 247, 0.08)', 'rgba(59, 130, 246, 0.05)'];

                return (
                  <div
                    key={eventType}
                    className="h-3 relative border-b border-gray-700"
                    style={{ backgroundColor: bgColors[trackIndex] }}
                  >
                    {getEventDensityBars(eventType).map((bar, i) => (
                      <div
                        key={i}
                        className={`absolute top-0 ${colors[trackIndex]}`}
                        style={{
                          left: `${bar.position}%`,
                          width: `${bar.width}%`,
                          height: `${bar.intensity * 100}%`
                        }}
                      />
                    ))}
                  </div>
                );
              })}
            </div>

            {/* 20-minute window indicator */}
            <div
              className="absolute top-0 bottom-0 border-2 border-purple-400 bg-purple-400/20 pointer-events-none"
              style={{
                left: `${(windowStartMinute / (24 * 60)) * 100}%`,
                width: `${(windowSize / (24 * 60)) * 100}%`
              }}
            >
              <div className="absolute -top-1 left-0 right-0 h-1 bg-purple-400" />
              <div className="absolute -bottom-1 left-0 right-0 h-1 bg-purple-400" />
            </div>

            {/* Scrubber interaction overlay */}
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={handleScrubberClick}
              onMouseMove={handleScrubberHover}
            />
          </div>
        </div>

        {/* Heatmap Tooltip */}
      <AnimatePresence>
        {hoveredDay && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed bg-gray-900 text-white p-2 rounded shadow-xl pointer-events-none"
            style={{
              left: '50%',
              top: '120px',
              transform: 'translate(-50%, 0)',
              zIndex: 9998
            }}
          >
            <div className="text-[10px] font-medium">
              {hoveredDay.date.toLocaleDateString()}
            </div>
            <div className="text-sm font-bold">{hoveredDay.quality.toFixed(1)}%</div>
            <div className="text-[10px] mt-1">
              {hoveredDay.events.length} events • {hoveredDay.issues} issues • {hoveredDay.resolved} resolved
            </div>
          </motion.div>
        )}
      </AnimatePresence>
        </div>

        {/* Video Editor Style Scrubber Timeline - Added to Historical */}
        <div className="h-24 bg-gray-900 border-t border-gray-700 flex-shrink-0">
          {/* Scrubber container */}
          <div className="h-full relative">
            {/* Hour markers */}
            <div className="absolute top-0 left-0 right-0 h-4 bg-gray-800">
              {Array.from({ length: 25 }).map((_, hour) => (
                <div
                  key={hour}
                  className="absolute top-0 h-full border-l border-gray-600"
                  style={{ left: `${(hour / 24) * 100}%` }}
                >
                  <span className="absolute top-0 left-1 text-[8px] text-gray-400">
                    {hour.toString().padStart(2, '0')}
                  </span>
                </div>
              ))}
            </div>

            {/* Multi-track event density visualization */}
            <div className="absolute top-4 left-0 right-0 bottom-0">
              {/* Quality track */}
              <div className="h-3 relative border-b border-gray-700" style={{ backgroundColor: 'rgba(147, 51, 234, 0.1)' }}>
                {getEventDensityBars('quality').map((bar, i) => (
                  <div
                    key={i}
                    className="absolute top-0 bg-purple-500"
                    style={{
                      left: `${bar.position}%`,
                      width: `${bar.width}%`,
                      height: `${bar.intensity * 100}%`
                    }}
                  />
                ))}
              </div>

              {/* Issues track */}
              <div className="h-3 relative border-b border-gray-700" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)' }}>
                {getEventDensityBars('issue').map((bar, i) => (
                  <div
                    key={i}
                    className="absolute top-0 bg-purple-500"
                    style={{
                      left: `${bar.position}%`,
                      width: `${bar.width}%`,
                      height: `${bar.intensity * 100}%`
                    }}
                  />
                ))}
              </div>

              {/* Other tracks */}
              {['resolution', 'ai-insight', 'annotation'].map((eventType, trackIndex) => {
                const colors = ['bg-purple-500', 'bg-purple-600', 'bg-purple-500'];
                const bgColors = ['rgba(34, 197, 94, 0.05)', 'rgba(168, 85, 247, 0.08)', 'rgba(59, 130, 246, 0.05)'];

                return (
                  <div
                    key={eventType}
                    className="h-3 relative border-b border-gray-700"
                    style={{ backgroundColor: bgColors[trackIndex] }}
                  >
                    {getEventDensityBars(eventType).map((bar, i) => (
                      <div
                        key={i}
                        className={`absolute top-0 ${colors[trackIndex]}`}
                        style={{
                          left: `${bar.position}%`,
                          width: `${bar.width}%`,
                          height: `${bar.intensity * 100}%`
                        }}
                      />
                    ))}
                  </div>
                );
              })}
            </div>

            {/* 20-minute window indicator */}
            <div
              className="absolute top-0 bottom-0 border-2 border-purple-400 bg-purple-400/20 pointer-events-none"
              style={{
                left: `${(windowStartMinute / (24 * 60)) * 100}%`,
                width: `${(windowSize / (24 * 60)) * 100}%`
              }}
            >
              <div className="absolute -top-1 left-0 right-0 h-1 bg-purple-400" />
              <div className="absolute -bottom-1 left-0 right-0 h-1 bg-purple-400" />
            </div>

            {/* Scrubber interaction overlay */}
            <div
              className="absolute inset-0 cursor-pointer"
              onClick={handleScrubberClick}
              onMouseMove={handleScrubberHover}
            />
          </div>
        </div>
      </div>
    );
  }

  // Live Component - With Rich Timeline Streaming
  function LiveOpsMode() {
    return (
      <div className="h-full bg-gray-50">
        {/* Live Operations Header */}
        <div className="h-[50px] bg-gradient-to-r from-green-50 to-green-100 border-b border-purple-200 px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-3 h-3 bg-purple-500 rounded-full "></div>
              <span className="text-sm font-medium text-purple-700">Live Operations</span>
            </div>
            <div className="text-xs text-gray-500">
              Real-time event streaming • {new Date().toLocaleTimeString()}
            </div>
          </div>

          {/* Live Events & Rich View Controls */}
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1 px-2 py-1 bg-purple-50 rounded border border-purple-200">
              <div className="w-1.5 h-1.5 bg-purple-500 rounded-full "></div>
              <span className="text-xs font-medium text-purple-700">Rich View</span>
            </div>
            <Button
              onClick={() => setLiveEventsEnabled(!liveEventsEnabled)}
              variant="ghost"
              size="sm"
              className={`border transition-colors ${
                liveEventsEnabled
                  ? 'bg-purple-50 border-purple-200 text-purple-700'
                  : 'bg-gray-50 border-gray-200 text-gray-600'
              }`}
            >
              <div className={`w-1.5 h-1.5 rounded-full mr-1 ${
                liveEventsEnabled ? 'bg-purple-500 ' : 'bg-gray-400'
              }`}></div>
              <span className="text-xs font-medium">Live Stream</span>
            </Button>
          </div>
        </div>

        {/* Main Timeline Window - Same Structure as Historical */}
        <div className="flex-1 bg-white overflow-hidden" style={{ height: 'calc(100vh - 320px)' }}>
          {/* Enhanced Command Control Style Timeline */}
          <div className="h-full p-4">
            <div className="relative h-full min-h-[300px] bg-white rounded-lg border border-gray-200 p-6 overflow-hidden">
              {/* Time grid with swimlanes */}
              <div className="absolute inset-0">
                {/* Vertical grid lines for 20-minute window */}
                {[0, 25, 50, 75, 100].map(pos => {
                  const minuteOffset = (pos / 100) * windowSize;
                  const totalMinutes = windowStartMinute + minuteOffset;
                  const hours = Math.floor(totalMinutes / 60);
                  const minutes = Math.floor(totalMinutes % 60);

                  return (
                    <div
                      key={pos}
                      className="absolute top-0 bottom-0 border-l border-gray-100"
                      style={{ left: `${pos}%` }}
                    >
                      <span className="absolute -top-6 left-0 transform -translate-x-1/2 text-xs text-gray-500">
                        {hours.toString().padStart(2, '0')}:{minutes.toString().padStart(2, '0')}
                      </span>
                    </div>
                  );
                })}

                {/* Current time indicator */}
                <div
                  className="absolute top-0 bottom-0 border-l-2 border-purple-600 bg-purple-100"
                  style={{
                    left: `${currentTime}%`,
                    width: '1px'
                  }}
                >
                  <div className="absolute -top-1 left-0 transform -translate-x-1/2 w-2 h-2 bg-purple-600 rounded-full"></div>
                </div>
              </div>

              {/* Event swimlanes with right-to-left movement */}
              <div className="absolute inset-0 pt-6">
                <div className="h-full flex flex-col relative">
                  {/* Quality track - Primary */}
                  <div className="flex-1 border-b border-gray-200 relative" style={{ backgroundColor: 'rgba(168, 85, 247, 0.03)' }}>
                    <div className="absolute left-2 top-2 text-xs font-medium text-purple-700">Quality</div>
                    {getWindowEvents().filter(event => event.type === 'quality').map((event) => {
                      // Position is already calculated in getWindowEvents() with timeline offset applied
                      const adjustedPosition = event.position;

                      if (adjustedPosition < -20 || adjustedPosition > 120) return null;

                      return (
                        <div
                          key={event.id}
                          className="absolute cursor-pointer group hover:scale-105 transition-transform duration-200"
                          style={{
                            left: `${adjustedPosition}%`,
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            zIndex: event.isLive ? 1000 : 100
                          }}
                          title={`${event.title} - ${event.description} (${event.time})`}
                          onMouseEnter={() => {
                            // console.log('Quality hover:', event.title);
                            setHoveredEvent(event);
                          }}
                          onMouseLeave={() => {
                            // console.log('Quality leave');
                            setHoveredEvent(null);
                          }}
                          onClick={() => {
                            // console.log('Quality click:', event.title);
                            setLiveOpsSelectedEvent(event);
                          }}
                        >
                          {/* Hover effect background */}
                          <div className="absolute -inset-1 rounded-full bg-purple-100 opacity-0 group-hover:opacity-30 group-hover:scale-110 transition-all duration-200"></div>
                          <div
                            className={`relative w-10 h-10 rounded-full flex items-center justify-center shadow-lg bg-purple-500 text-white transition-all duration-200 ${
                              event.isLive ? 'ring-2 ring-purple-300 ring-offset-2' : ''
                            }`}
                          >
                            {event.isLive && (
                              <div className="absolute -top-0.5 -right-0.5 w-2 h-2 bg-purple-400 rounded-full"></div>
                            )}
                            <Shield className="w-4 h-4 relative z-10" />
                          </div>

                          {/* Event label */}
                          {(event.severity === 'critical' || event.severity === 'high' || !liveEventsEnabled) && (
                            <span className={`absolute top-12 left-1/2 transform -translate-x-1/2 text-xs font-medium px-1.5 py-0.5 rounded shadow-sm border ${
                              event.isLive
                                ? 'bg-purple-50/80 backdrop-blur-sm border-purple-200/50 text-purple-700'
                                : 'bg-white/90 backdrop-blur-sm border-gray-200/50 text-gray-700'
                            }`}>
                              {(() => {
                                const words = event.title.split(' ');
                                if (words.length === 1) {
                                  return words[0].substring(0, 3).toUpperCase();
                                } else {
                                  return words.map(w => w.charAt(0)).join('').substring(0, 3).toUpperCase();
                                }
                              })()}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {/* Issue track */}
                  <div className="flex-1 border-b border-gray-200 relative" style={{ backgroundColor: 'rgba(239, 68, 68, 0.03)' }}>
                    <div className="absolute left-2 top-2 text-xs font-medium text-purple-700">Issues</div>
                    {getWindowEvents().filter(event => event.type === 'issue').map((event) => {
                      const adjustedPosition = event.position;
                      if (adjustedPosition < -20 || adjustedPosition > 120) return null;

                      return (
                        <div
                          key={event.id}
                          className="absolute cursor-pointer group hover:scale-105 transition-transform duration-200"
                          style={{
                            left: `${adjustedPosition}%`,
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            zIndex: event.isLive ? 1000 : 100
                          }}
                          onMouseEnter={() => {
                            // console.log('Issue hover:', event.title);
                            // console.log('Setting hoveredEvent:', event);
                            setHoveredEvent(event);
                          }}
                          onMouseLeave={() => {
                            // console.log('Issue leave');
                            setHoveredEvent(null);
                          }}
                          onClick={() => {
                            // console.log('Issue click:', event.title);
                            setLiveOpsSelectedEvent(event);
                          }}
                        >
                          {/* Hover effect background */}
                          <div className="absolute -inset-1 rounded-full bg-purple-100 opacity-0 group-hover:opacity-30 group-hover:scale-110 transition-all duration-200"></div>
                          <div
                            className={`relative w-8 h-8 rounded-full flex items-center justify-center shadow bg-purple-500 text-white transition-all duration-200 ${
                              event.isLive ? 'ring-2 ring-purple-300 ring-offset-1' : ''
                            }`}
                          >
                            {event.isLive && <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-purple-400 rounded-full"></div>}
                            <AlertTriangle className="w-3 h-3 relative z-10" />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Resolution track */}
                  <div className="flex-1 border-b border-gray-200 relative" style={{ backgroundColor: 'rgba(34, 197, 94, 0.03)' }}>
                    <div className="absolute left-2 top-2 text-xs font-medium text-purple-700">Resolutions</div>
                    {getWindowEvents().filter(event => event.type === 'resolution').map((event) => {
                      const adjustedPosition = event.position;
                      if (adjustedPosition < -20 || adjustedPosition > 120) return null;

                      return (
                        <div
                          key={event.id}
                          className="absolute cursor-pointer group hover:scale-105 transition-transform duration-200"
                          style={{
                            left: `${adjustedPosition}%`,
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            zIndex: event.isLive ? 1000 : 100
                          }}
                          onMouseEnter={() => {
                            // console.log('Resolution hover:', event.title);
                            setHoveredEvent(event);
                          }}
                          onMouseLeave={() => {
                            // console.log('Resolution leave');
                            setHoveredEvent(null);
                          }}
                          onClick={() => {
                            // console.log('Resolution click:', event.title);
                            setLiveOpsSelectedEvent(event);
                          }}
                        >
                          {/* Hover effect background */}
                          <div className="absolute -inset-1 rounded-full bg-purple-100 opacity-0 group-hover:opacity-30 group-hover:scale-110 transition-all duration-200"></div>
                          <div
                            className={`relative w-8 h-8 rounded-full flex items-center justify-center shadow bg-purple-500 text-white transition-all duration-200 ${
                              event.isLive ? 'ring-2 ring-purple-300 ring-offset-1' : ''
                            }`}
                          >
                            {event.isLive && <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-purple-400 rounded-full"></div>}
                            <CheckCircle2 className="w-3 h-3 relative z-10" />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* AI Insight track */}
                  <div className="flex-1 border-b border-gray-200 relative" style={{ backgroundColor: 'rgba(168, 85, 247, 0.05)' }}>
                    <div className="absolute left-2 top-2 text-xs font-medium text-purple-600">AI Insights</div>
                    {getWindowEvents().filter(event => event.type === 'ai-insight').map((event) => {
                      const adjustedPosition = event.position;
                      if (adjustedPosition < -20 || adjustedPosition > 120) return null;

                      return (
                        <div
                          key={event.id}
                          className="absolute cursor-pointer group hover:scale-105 transition-transform duration-200"
                          style={{
                            left: `${adjustedPosition}%`,
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            zIndex: event.isLive ? 1000 : 100
                          }}
                          onMouseEnter={() => {
                            // console.log('AI Insight hover:', event.title);
                            setHoveredEvent(event);
                          }}
                          onMouseLeave={() => {
                            // console.log('AI Insight leave');
                            setHoveredEvent(null);
                          }}
                          onClick={() => {
                            // console.log('AI Insight click:', event.title);
                            setLiveOpsSelectedEvent(event);
                          }}
                        >
                          {/* Hover effect background */}
                          <div className="absolute -inset-1 rounded-full bg-purple-100 opacity-0 group-hover:opacity-30 group-hover:scale-110 transition-all duration-200"></div>
                          <div
                            className={`relative w-8 h-8 rounded-full flex items-center justify-center shadow bg-purple-600 text-white transition-all duration-200 ${
                              event.isLive ? 'ring-2 ring-purple-300 ring-offset-1' : ''
                            }`}
                          >
                            {event.isLive && <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-purple-400 rounded-full"></div>}
                            <Activity className="w-3 h-3 relative z-10" />
                          </div>
                        </div>
                      );
                    })}
                  </div>

                  {/* Annotation & Review track */}
                  <div className="flex-1 relative" style={{ backgroundColor: 'rgba(59, 130, 246, 0.03)' }}>
                    <div className="absolute left-2 top-2 text-xs font-medium text-purple-600">Annotation & Review</div>
                    {getWindowEvents().filter(event => event.type === 'annotation' || event.type === 'review').map((event) => {
                      const adjustedPosition = event.position;
                      if (adjustedPosition < -20 || adjustedPosition > 120) return null;

                      return (
                        <div
                          key={event.id}
                          className="absolute cursor-pointer group hover:scale-105 transition-transform duration-200"
                          style={{
                            left: `${adjustedPosition}%`,
                            top: '50%',
                            transform: 'translate(-50%, -50%)',
                            zIndex: event.isLive ? 1000 : 100
                          }}
                          onMouseEnter={() => {
                            // console.log('Annotation hover:', event.title);
                            // console.log('Setting hoveredEvent:', event);
                            setHoveredEvent(event);
                          }}
                          onMouseLeave={() => {
                            // console.log('Annotation leave');
                            // console.log('Clearing hoveredEvent');
                            setHoveredEvent(null);
                          }}
                          onClick={() => {
                            // console.log('Annotation click:', event.title);
                            setLiveOpsSelectedEvent(event);
                          }}
                        >
                          {/* Hover effect background */}
                          <div className="absolute -inset-1 rounded-full bg-purple-100 opacity-0 group-hover:opacity-30 group-hover:scale-110 transition-all duration-200"></div>
                          <div
                            className={`relative w-8 h-8 rounded-full flex items-center justify-center shadow transition-all duration-200 ${
                              event.type === 'annotation' ? 'bg-purple-500' : 'bg-purple-500'
                            } text-white ${
                              event.isLive ? 'ring-2 ring-purple-300 ring-offset-1' : ''
                            }`}
                          >
                            {event.isLive && <div className="absolute -top-0.5 -right-0.5 w-1.5 h-1.5 bg-purple-400 rounded-full"></div>}
                            {event.type === 'annotation' ? <Clock className="w-3 h-3 relative z-10" /> : <Users className="w-3 h-3 relative z-10" />}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Live streaming indicator */}
                {liveEventsEnabled && (
                  <div className="absolute top-2 right-4 flex items-center gap-1 px-2 py-1 bg-white/70 backdrop-blur-sm rounded border border-gray-200/50">
                    <div className="w-1.5 h-1.5 bg-purple-400 rounded-full opacity-80"></div>
                    <span className="text-xs text-gray-600">Live: {liveEvents.length} events</span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

      </div>
    );
  }

  // OneForma 2.0 Business Metrics Dashboard
  function RiverFlowMode() {

    return (
      <div className="h-full bg-gray-50">
        {/* Business Dashboard Header */}
        <div className="h-[50px] bg-white border-b border-gray-200 px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-purple-600" />
              <span className="text-sm font-medium text-purple-700">
                Quality Timeline Studio
              </span>
            </div>
            <div className="text-xs text-gray-500">
              Current view: {dashboardStyle} • Production insights
            </div>
          </div>

          {/* Dashboard Style Selector */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-600">Metrics:</span>
            <div className="flex items-center bg-gray-100 rounded-lg p-1">
              <Button
                onClick={() => setDashboardStyle('productivity')}
                variant={dashboardStyle === 'productivity' ? 'primary' : 'outline'}
                size="sm"
                leftIcon={<Activity className="w-3 h-3" />}
                className="text-xs"
              >
                Productivity
              </Button>
              <Button
                onClick={() => setDashboardStyle('quality')}
                variant={dashboardStyle === 'quality' ? 'primary' : 'outline'}
                size="sm"
                leftIcon={<Shield className="w-3 h-3" />}
                className="text-xs"
              >
                Quality
              </Button>
              <Button
                onClick={() => setDashboardStyle('workers')}
                variant={dashboardStyle === 'workers' ? 'primary' : 'outline'}
                size="sm"
                leftIcon={<Users className="w-3 h-3" />}
                className="text-xs"
              >
                Workers
              </Button>
              <Button
                onClick={() => setDashboardStyle('qa-performance')}
                variant={dashboardStyle === 'qa-performance' ? 'primary' : 'outline'}
                size="sm"
                leftIcon={<Target className="w-3 h-3" />}
                className="text-xs"
              >
                QA Performance
              </Button>
            </div>
          </div>
        </div>

        {/* Main Business Metrics Dashboard */}
        <div className="h-full p-6">
          <div className="h-full bg-white rounded-lg border border-gray-200 shadow-sm overflow-auto">

            {/* Dashboard Content Based on Selected Metrics */}
            <div className="p-6">

              {/* Simple Productivity Dashboard */}
              {dashboardStyle === 'productivity' && (
                <div className="space-y-6">
                  {/* Header */}
                  <div className="bg-purple-50 p-6 rounded-lg border border-purple-200">
                    <h2 className="text-2xl font-bold text-purple-900 mb-2">Productivity Overview</h2>
                    <p className="text-purple-700">Key performance metrics for platform operations</p>
                  </div>

                  {/* Key Metrics Cards */}
                  <div className="grid grid-cols-4 gap-4">
                    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                      <div className="text-2xl font-bold text-purple-700">8.2h</div>
                      <div className="text-sm text-gray-600">Avg Daily Active Time</div>
                      <div className="text-xs text-purple-600 mt-1">↑ 12% vs last week</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                      <div className="text-2xl font-bold text-black">98.2%</div>
                      <div className="text-sm text-gray-600">Task Completion Rate</div>
                      <div className="text-xs text-gray-600 mt-1">Above target</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                      <div className="text-2xl font-bold text-gray-900">1,247</div>
                      <div className="text-sm text-gray-600">Tasks Completed Today</div>
                      <div className="text-xs text-gray-600 mt-1">52 tasks/hour</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg border border-gray-200 shadow-sm">
                      <div className="text-2xl font-bold text-purple-700">2,847</div>
                      <div className="text-sm text-gray-600">Active Workers</div>
                      <div className="text-xs text-gray-600 mt-1">68% capacity</div>
                    </div>
                  </div>

                  {/* Performance Details */}
                  <div className="grid grid-cols-2 gap-6">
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
                      <h3 className="text-lg font-semibold text-gray-900 mb-4">Task Breakdown</h3>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Completed</span>
                          <span className="font-semibold text-purple-700">1,224 (98%)</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">In Review</span>
                          <span className="font-semibold text-gray-900">20 (1.6%)</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-sm text-gray-600">Issues</span>
                          <span className="font-semibold text-black">3 (0.2%)</span>
                        </div>
                        <div className="mt-4 p-3 bg-gray-50 rounded">
                          <div className="text-xs text-gray-700 font-medium">First-pass success: 94.7%</div>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Worker Resources */}
                  <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Worker Resources</h3>
                    <div className="grid grid-cols-3 gap-6">
                      <div className="text-center">
                        <div className="text-xl font-bold text-purple-700">2,847</div>
                        <div className="text-sm text-gray-600">Active Now</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-gray-900">1,342</div>
                        <div className="text-sm text-gray-600">Available</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xl font-bold text-black">68%</div>
                        <div className="text-sm text-gray-600">Capacity Used</div>
                      </div>
                    </div>
                  </div>

                  {/* Activity Timeline */}
                  <div className="bg-white p-6 rounded-lg border border-gray-200 shadow-sm">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">24-Hour Activity</h3>
                    <div className="h-20 bg-gray-50 rounded p-4">
                      <div className="grid grid-cols-24 gap-1 h-full">
                        {Array.from({length: 24}).map((_, hour) => {
                          const height = 40 + Math.sin(hour * 0.5) * 30 + Math.random() * 20;
                          const isActive = hour >= 8 && hour <= 18;
                          return (
                            <div key={hour} className="flex flex-col justify-end items-center">
                              <div
                                className={`rounded-t w-full ${isActive ? 'bg-purple-600' : 'bg-gray-400'}`}
                                style={{height: `${height}%`}}
                                title={`${hour}:00 - ${Math.round(height)}% activity`}
                              />
                              <div className="text-xs text-gray-500 mt-1">{hour}</div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-4 mt-4 text-center text-sm">
                      <div>
                        <div className="font-semibold text-purple-700">14:00</div>
                        <div className="text-gray-600">Peak Hour</div>
                      </div>
                      <div>
                        <div className="font-semibold text-black">18</div>
                        <div className="text-gray-600">Countries</div>
                      </div>
                      <div>
                        <div className="font-semibold text-gray-900">87%</div>
                        <div className="text-gray-600">Coverage</div>
                      </div>
                      <div>
                        <div className="font-semibold text-purple-700">99.7%</div>
                        <div className="text-gray-600">Uptime</div>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Quality Dashboard */}
              {dashboardStyle === 'quality' && (
                <div className="space-y-6">
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Quality Metrics & Error Analysis</h2>
                    <p className="text-sm text-gray-600">QA rejection rates, error categories, and quality benchmarks</p>
                  </div>

                  {/* Quality Score Cards */}
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <div className="text-2xl font-bold text-purple-700">94.2%</div>
                      <div className="text-sm text-purple-600">Overall Quality Score</div>
                      <div className="text-xs text-gray-500 mt-1">↑ 2.1% vs target</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="text-2xl font-bold text-black">5.8%</div>
                      <div className="text-sm text-gray-600">Rejection Rate</div>
                      <div className="text-xs text-gray-500 mt-1">↓ 1.2% vs last week</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="text-2xl font-bold text-black">2.1min</div>
                      <div className="text-sm text-gray-600">Avg QA Time</div>
                      <div className="text-xs text-gray-500 mt-1">→ Within target</div>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <div className="text-2xl font-bold text-purple-700">89%</div>
                      <div className="text-sm text-purple-600">Honeypot Pass Rate</div>
                      <div className="text-xs text-gray-500 mt-1">↑ 3% vs last month</div>
                    </div>
                  </div>

                  {/* Error Categories */}
                  <div className="bg-white p-4 rounded-lg border border-gray-200">
                    <h3 className="font-medium text-gray-900 mb-4">Error Categories Breakdown</h3>
                    <div className="grid grid-cols-3 gap-4">
                      {[
                        { category: 'Linguistic Errors', count: 45, percentage: 38, color: 'bg-purple-600' },
                        { category: 'Diversity Issues', count: 32, percentage: 27, color: 'bg-purple-500' },
                        { category: 'Guideline Violations', count: 28, percentage: 24, color: 'bg-purple-400' },
                        { category: 'Format Issues', count: 15, percentage: 13, color: 'bg-black' },
                        { category: 'Content Quality', count: 12, percentage: 10, color: 'bg-gray-600' },
                        { category: 'Other', count: 8, percentage: 7, color: 'bg-gray-400' }
                      ].map((error, index) => (
                        <div key={index} className="p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <div className={`w-3 h-3 ${error.color} rounded-full`}></div>
                            <span className="text-sm font-medium">{error.percentage}%</span>
                          </div>
                          <div className="text-sm text-gray-900 font-medium">{error.category}</div>
                          <div className="text-xs text-gray-500">{error.count} occurrences</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Workers Dashboard */}
              {dashboardStyle === 'workers' && (
                <div className="space-y-6">
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">Worker Performance & Metadata</h2>
                    <p className="text-sm text-gray-600">Production worker statistics, resource types, and performance tracking</p>
                  </div>

                  {/* Worker Stats Table */}
                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Worker ID</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Resource Type</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Locale</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tasks Completed</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Accepted</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Rejected</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Quality Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {[
                          { id: 'W001', type: 'Crowd', locale: 'en-US', completed: 245, accepted: 234, rejected: 11, score: 95.5 },
                          { id: 'W002', type: 'Professional', locale: 'es-ES', completed: 189, accepted: 185, rejected: 4, score: 97.9 },
                          { id: 'W003', type: 'Crowd', locale: 'fr-FR', completed: 156, accepted: 142, rejected: 14, score: 91.0 },
                          { id: 'W004', type: 'Agency', locale: 'de-DE', completed: 203, accepted: 198, rejected: 5, score: 97.5 },
                          { id: 'W005', type: 'Crowd', locale: 'en-US', completed: 178, accepted: 165, rejected: 13, score: 92.7 }
                        ].map((worker, index) => (
                          <tr key={index}>
                            <td className="px-4 py-3 text-sm text-gray-900">{worker.id}</td>
                            <td className="px-4 py-3 text-sm">
                              <span className={`px-2 py-1 text-xs rounded-full ${
                                worker.type === 'Professional' ? 'bg-purple-100 text-purple-800' :
                                worker.type === 'Agency' ? 'bg-gray-100 text-gray-800' :
                                'bg-white text-black border border-gray-300'
                              }`}>
                                {worker.type}
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">{worker.locale}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{worker.completed}</td>
                            <td className="px-4 py-3 text-sm text-purple-600">{worker.accepted}</td>
                            <td className="px-4 py-3 text-sm text-gray-600">{worker.rejected}</td>
                            <td className="px-4 py-3 text-sm">
                              <span className={`font-medium ${
                                worker.score >= 95 ? 'text-purple-600' :
                                worker.score >= 90 ? 'text-gray-600' :
                                'text-black'
                              }`}>
                                {worker.score}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* QA Performance Dashboard */}
              {dashboardStyle === 'qa-performance' && (
                <div className="space-y-6">
                  <div className="mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-2">QA Performance & Cross-Checks</h2>
                    <p className="text-sm text-gray-600">QA rejection patterns, time tracking, and manager oversight metrics</p>
                  </div>

                  {/* QA Performance Cards */}
                  <div className="grid grid-cols-4 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="text-2xl font-bold text-black">12.4min</div>
                      <div className="text-sm text-gray-600">Avg QA Review Time</div>
                      <div className="text-xs text-gray-500 mt-1">↓ 5% efficiency gain</div>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <div className="text-2xl font-bold text-purple-700">94.2%</div>
                      <div className="text-sm text-purple-600">QA Consistency Rate</div>
                      <div className="text-xs text-gray-500 mt-1">Cross-QA agreement</div>
                    </div>
                    <div className="bg-white p-4 rounded-lg border border-gray-200">
                      <div className="text-2xl font-bold text-black">6.1%</div>
                      <div className="text-sm text-gray-600">Manager Override Rate</div>
                      <div className="text-xs text-gray-500 mt-1">QA decisions reversed</div>
                    </div>
                    <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
                      <div className="text-2xl font-bold text-purple-700">23</div>
                      <div className="text-sm text-purple-600">Rework Cycles</div>
                      <div className="text-xs text-gray-500 mt-1">Today's resubmissions</div>
                    </div>
                  </div>

                  {/* QA Performance Table */}
                  <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                    <div className="px-4 py-3 bg-gray-50 border-b border-gray-200">
                      <h3 className="font-medium text-gray-900">QA Team Performance</h3>
                    </div>
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">QA ID</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Reviews Today</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Acceptance Rate</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Avg Review Time</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Error Categories Found</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Consistency Score</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {[
                          { id: 'QA001', reviews: 67, acceptance: 91.2, avgTime: 11.3, categories: 8, consistency: 96.1 },
                          { id: 'QA002', reviews: 54, acceptance: 88.9, avgTime: 14.7, categories: 12, consistency: 94.2 },
                          { id: 'QA003', reviews: 71, acceptance: 93.5, avgTime: 9.8, categories: 6, consistency: 97.8 },
                          { id: 'QA004', reviews: 48, acceptance: 85.4, avgTime: 16.2, categories: 15, consistency: 91.7 }
                        ].map((qa, index) => (
                          <tr key={index}>
                            <td className="px-4 py-3 text-sm text-gray-900">{qa.id}</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{qa.reviews}</td>
                            <td className="px-4 py-3 text-sm">
                              <span className={`font-medium ${
                                qa.acceptance >= 90 ? 'text-purple-600' :
                                qa.acceptance >= 85 ? 'text-gray-600' :
                                'text-black'
                              }`}>
                                {qa.acceptance}%
                              </span>
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-900">{qa.avgTime}min</td>
                            <td className="px-4 py-3 text-sm text-gray-900">{qa.categories}</td>
                            <td className="px-4 py-3 text-sm">
                              <span className={`font-medium ${
                                qa.consistency >= 95 ? 'text-purple-600' :
                                qa.consistency >= 90 ? 'text-gray-600' :
                                'text-black'
                              }`}>
                                {qa.consistency}%
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }
};

export default EnhancedQualityTimelineStudio;

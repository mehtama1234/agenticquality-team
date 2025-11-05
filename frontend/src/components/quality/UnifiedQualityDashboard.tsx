/**
 * Unified Quality Intelligence Dashboard
 *
 * Consolidates all quality intelligence into a single, comprehensive view
 * with real-time monitoring, quality rules, agent performance, and incident tracking.
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  TrendingUp,
  Bot,
  Shield,
  Clock,
  Activity,
  Zap,
  Target,
  Users,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ChevronRight,
  Eye,
  BarChart3,
  Settings,
  PlayCircle,
  PauseCircle
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

// Types for quality data
interface QualityAlert {
  id: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  timestamp: Date;
  source: string;
  resolved: boolean;
}

interface QualityAgent {
  id: string;
  name: string;
  status: 'active' | 'idle' | 'error';
  errorDetectionRate: number;
  costSavings: number;
  tasksProcessed: number;
  domain: string;
  moeComponent: string;
  riskLevel: string;
}

interface TimelineEvent {
  id: string;
  timestamp: Date;
  severity: 'critical' | 'high' | 'medium' | 'low';
  type: string;
  agent: string;
  domain: string;
  description: string;
  resolved: boolean;
}

interface DayHeatmapData {
  date: string;
  criticalEvents: number;
  qualityScore: number;
  agentsActive: number;
  issuesResolved: number;
}

interface QualityIncident {
  id: string;
  title: string;
  category: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  timestamp: Date;
  responseTime: number;
  status: 'open' | 'investigating' | 'resolved';
  penaltyScore: number;
}

interface PenaltyRule {
  id: string;
  errorType: string;
  baseScore: number;
  contextMultipliers: Record<string, number>;
  description: string;
}

export const UnifiedQualityDashboard: React.FC = () => {
  const [isLiveMode, setIsLiveMode] = useState(true);
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [selectedDomain, setSelectedDomain] = useState('all');
  const [alerts, setAlerts] = useState<QualityAlert[]>([]);
  const [agents, setAgents] = useState<QualityAgent[]>([]);
  const [incidents, setIncidents] = useState<QualityIncident[]>([]);
  const [timelineEvents, setTimelineEvents] = useState<TimelineEvent[]>([]);
  const [heatmapData, setHeatmapData] = useState<DayHeatmapData[]>([]);
  const [penaltyRules] = useState<PenaltyRule[]>([
    {
      id: 'grammar-error',
      errorType: 'Grammar Error',
      baseScore: 5,
      contextMultipliers: { 'life-critical': 3.0, 'safety-critical': 2.0, 'standard': 1.0 },
      description: 'Same grammar mistake gets different penalties based on context'
    },
    {
      id: 'factual-error',
      errorType: 'Factual Error',
      baseScore: 15,
      contextMultipliers: { 'life-critical': 5.0, 'safety-critical': 3.0, 'standard': 1.0 },
      description: 'Factual mistakes heavily penalized in critical contexts'
    },
    {
      id: 'format-error',
      errorType: 'Format Error',
      baseScore: 3,
      contextMultipliers: { 'life-critical': 2.0, 'safety-critical': 1.5, 'standard': 1.0 },
      description: 'Format issues less critical but still context-dependent'
    }
  ]);

  // Mock data initialization
  useEffect(() => {
    setAlerts([
      {
        id: '1',
        severity: 'critical',
        message: 'High error rate detected in medical content validation',
        timestamp: new Date(Date.now() - 5 * 60000),
        source: 'Medical QA Agent',
        resolved: false
      },
      {
        id: '2',
        severity: 'high',
        message: 'Penalty threshold exceeded for grammar errors',
        timestamp: new Date(Date.now() - 15 * 60000),
        source: 'Grammar Agent',
        resolved: false
      },
      {
        id: '3',
        severity: 'medium',
        message: 'New quality pattern detected in training data',
        timestamp: new Date(Date.now() - 30 * 60000),
        source: 'Pattern Analysis',
        resolved: true
      }
    ]);

    // Quality agents from all 30+ dashboards analyzed
    setAgents([
      {
        id: 'quality-coordinator',
        name: 'Quality Coordinator Agent',
        status: 'active',
        errorDetectionRate: 94.2,
        costSavings: 12500,
        tasksProcessed: 1847,
        domain: 'Cross-Domain',
        moeComponent: 'Expert Router',
        riskLevel: 'Knowledge Work'
      },
      {
        id: 'pattern-analysis',
        name: 'Pattern Analysis Agent',
        status: 'active',
        errorDetectionRate: 91.8,
        costSavings: 15200,
        tasksProcessed: 2341,
        domain: 'Enhanced Quality',
        moeComponent: 'Quality Assessment',
        riskLevel: 'Safety-Critical'
      },
      {
        id: 'video-quality',
        name: 'Video Quality Agent',
        status: 'active',
        errorDetectionRate: 88.9,
        costSavings: 8900,
        tasksProcessed: 934,
        domain: 'VQI Monitoring',
        moeComponent: 'Quality Assessment',
        riskLevel: 'Life-Critical'
      },
      {
        id: 'rlhf-quality',
        name: 'RLHF Quality Agent',
        status: 'active',
        errorDetectionRate: 96.1,
        costSavings: 18600,
        tasksProcessed: 1256,
        domain: 'RUBY RLHF',
        moeComponent: 'Quality Assessment',
        riskLevel: 'Safety-Critical'
      },
      {
        id: 'workflow-quality',
        name: 'Workflow Quality Agent',
        status: 'active',
        errorDetectionRate: 93.4,
        costSavings: 11300,
        tasksProcessed: 3421,
        domain: 'Emerald Workflow',
        moeComponent: 'Expert Router',
        riskLevel: 'Process Efficiency'
      },
      {
        id: 'realtime-monitoring',
        name: 'Real-Time Monitoring Agent',
        status: 'active',
        errorDetectionRate: 97.2,
        costSavings: 22100,
        tasksProcessed: 5678,
        domain: 'Real-Time Quality',
        moeComponent: 'Expert Router',
        riskLevel: 'Life-Critical'
      },
      {
        id: 'compliance-agent',
        name: 'Compliance Agent',
        status: 'idle',
        errorDetectionRate: 95.8,
        costSavings: 16700,
        tasksProcessed: 2156,
        domain: 'Compliance Quality',
        moeComponent: 'Quality Assessment',
        riskLevel: 'Life-Critical'
      },
      {
        id: 'multi-modal',
        name: 'Multi-Modal Agent',
        status: 'active',
        errorDetectionRate: 89.3,
        costSavings: 14500,
        tasksProcessed: 1987,
        domain: 'Multi-Modal Quality',
        moeComponent: 'Quality Aggregator',
        riskLevel: 'Safety-Critical'
      }
    ]);

    setIncidents([
      {
        id: 'inc-001',
        title: 'Critical factual error in safety documentation',
        category: 'Factual Error',
        severity: 'critical',
        timestamp: new Date(Date.now() - 45 * 60000),
        responseTime: 12,
        status: 'investigating',
        penaltyScore: 75
      },
      {
        id: 'inc-002',
        title: 'Grammar inconsistency in user manual',
        category: 'Grammar Error',
        severity: 'medium',
        timestamp: new Date(Date.now() - 2 * 60 * 60000),
        responseTime: 8,
        status: 'resolved',
        penaltyScore: 15
      },
      {
        id: 'inc-003',
        title: 'Format validation failure in API docs',
        category: 'Format Error',
        severity: 'low',
        timestamp: new Date(Date.now() - 4 * 60 * 60000),
        responseTime: 5,
        status: 'resolved',
        penaltyScore: 6
      }
    ]);

    // Timeline events for the last 7 days
    const now = new Date();
    setTimelineEvents([
      {
        id: 'evt-001',
        timestamp: new Date(now.getTime() - 2 * 60 * 60 * 1000),
        severity: 'critical',
        type: 'Quality Threshold Breach',
        agent: 'Real-Time Monitoring Agent',
        domain: 'Life-Critical',
        description: 'Medical content quality dropped below 95% threshold',
        resolved: false
      },
      {
        id: 'evt-002',
        timestamp: new Date(now.getTime() - 4 * 60 * 60 * 1000),
        severity: 'high',
        type: 'Pattern Anomaly',
        agent: 'Pattern Analysis Agent',
        domain: 'Enhanced Quality',
        description: 'Unusual error pattern detected in training data',
        resolved: true
      },
      {
        id: 'evt-003',
        timestamp: new Date(now.getTime() - 8 * 60 * 60 * 1000),
        severity: 'medium',
        type: 'Workflow Optimization',
        agent: 'Workflow Quality Agent',
        domain: 'Process Efficiency',
        description: 'Automated workflow improvement implemented',
        resolved: true
      },
      {
        id: 'evt-004',
        timestamp: new Date(now.getTime() - 12 * 60 * 60 * 1000),
        severity: 'low',
        type: 'Compliance Check',
        agent: 'Compliance Agent',
        domain: 'Regulatory',
        description: 'Weekly compliance validation completed',
        resolved: true
      },
      {
        id: 'evt-005',
        timestamp: new Date(now.getTime() - 24 * 60 * 60 * 1000),
        severity: 'high',
        type: 'RLHF Quality Issue',
        agent: 'RLHF Quality Agent',
        domain: 'Human Feedback',
        description: 'Inconsistent human feedback quality detected',
        resolved: true
      }
    ]);

    // Heatmap data for the last 7 days
    setHeatmapData([
      { date: 'Mon', criticalEvents: 2, qualityScore: 94.2, agentsActive: 8, issuesResolved: 12 },
      { date: 'Tue', criticalEvents: 1, qualityScore: 95.8, agentsActive: 8, issuesResolved: 15 },
      { date: 'Wed', criticalEvents: 0, qualityScore: 96.4, agentsActive: 7, issuesResolved: 8 },
      { date: 'Thu', criticalEvents: 3, qualityScore: 93.1, agentsActive: 8, issuesResolved: 18 },
      { date: 'Fri', criticalEvents: 1, qualityScore: 95.2, agentsActive: 8, issuesResolved: 11 },
      { date: 'Sat', criticalEvents: 0, qualityScore: 97.1, agentsActive: 6, issuesResolved: 5 },
      { date: 'Today', criticalEvents: 1, qualityScore: 94.7, agentsActive: 8, issuesResolved: 9 }
    ]);
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getAgentStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-100';
      case 'idle': return 'text-yellow-600 bg-yellow-100';
      case 'error': return 'text-red-600 bg-red-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-white p-6">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-gray-900 mb-2">
              Quality Intelligence Dashboard
            </h1>
            <p className="text-gray-600">
              Real-time quality monitoring, rules engine, and agent performance
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button
              variant={isLiveMode ? 'default' : 'outline'}
              size="sm"
              onClick={() => setIsLiveMode(!isLiveMode)}
              className="bg-purple-600 hover:bg-purple-700 text-white border-purple-600"
            >
              {isLiveMode ? <PauseCircle className="w-4 h-4 mr-2" /> : <PlayCircle className="w-4 h-4 mr-2" />}
              {isLiveMode ? 'Live' : 'Paused'}
            </Button>
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-500">Last 24h</span>
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-2 gap-6 mb-8">

        {/* Critical Alerts & Issues */}
        <Card className="bg-white border border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
              <AlertTriangle className="w-5 h-5 mr-2 text-purple-600" />
              Critical Alerts & Issues
              <span className="ml-auto text-sm font-normal text-gray-500">
                {alerts.filter(a => !a.resolved).length} active
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {alerts.slice(0, 4).map((alert, index) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className={`p-3 rounded-lg border ${getSeverityColor(alert.severity)}`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium mb-1">{alert.message}</p>
                      <div className="flex items-center text-xs text-gray-500">
                        <Clock className="w-3 h-3 mr-1" />
                        {Math.round((Date.now() - alert.timestamp.getTime()) / 60000)}m ago
                        <span className="mx-2">•</span>
                        <span>{alert.source}</span>
                      </div>
                    </div>
                    {alert.resolved ? (
                      <CheckCircle2 className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    ) : (
                      <div className="w-2 h-2 rounded-full bg-current flex-shrink-0 mt-2"></div>
                    )}
                  </div>
                </motion.div>
              ))}
              <Button variant="outline" size="sm" className="w-full mt-3">
                <Eye className="w-4 h-4 mr-2" />
                View All Alerts
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Quality Timeline Studio with Heatmap */}
        <Card className="bg-white border border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
              <Activity className="w-5 h-5 mr-2 text-purple-600" />
              Quality Timeline Studio
              <span className="ml-auto text-sm font-normal text-green-600">
                ↑ 12% this week
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* 7-Day Quality Heatmap */}
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-gray-700">Weekly Quality Heatmap</h4>
                <div className="grid grid-cols-7 gap-1">
                  {heatmapData.map((day, index) => (
                    <div key={day.date} className="text-center">
                      <div className="text-xs text-gray-500 mb-1">{day.date}</div>
                      <div className={`p-2 rounded-lg border text-xs ${
                        day.criticalEvents === 0 ? 'bg-green-100 border-green-200' :
                        day.criticalEvents <= 1 ? 'bg-yellow-100 border-yellow-200' :
                        day.criticalEvents <= 2 ? 'bg-orange-100 border-orange-200' :
                        'bg-red-100 border-red-200'
                      }`}>
                        <div className="font-bold">{day.qualityScore}%</div>
                        <div className="text-xs opacity-75">{day.criticalEvents} critical</div>
                        <div className="text-xs opacity-75">{day.agentsActive} agents</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Real-Time Quality Events Timeline */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium text-gray-700">Live Quality Events</h4>
                  <select
                    value={selectedDomain}
                    onChange={(e) => setSelectedDomain(e.target.value)}
                    className="text-xs px-2 py-1 border border-gray-200 rounded"
                  >
                    <option value="all">All Domains</option>
                    <option value="life-critical">Life-Critical</option>
                    <option value="safety-critical">Safety-Critical</option>
                    <option value="process-efficiency">Process Efficiency</option>
                  </select>
                </div>
                <div className="max-h-40 overflow-y-auto space-y-2">
                  {timelineEvents.slice(0, 4).map((event, index) => (
                    <motion.div
                      key={event.id}
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.1 }}
                      className="flex items-center p-2 bg-gray-50 rounded-lg border border-gray-100"
                    >
                      <div className={`w-2 h-2 rounded-full mr-3 ${
                        event.severity === 'critical' ? 'bg-red-500' :
                        event.severity === 'high' ? 'bg-orange-500' :
                        event.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                      }`}></div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <p className="text-sm font-medium text-gray-900">{event.type}</p>
                          <span className="text-xs text-gray-500">
                            {Math.round((Date.now() - event.timestamp.getTime()) / 60000)}m ago
                          </span>
                        </div>
                        <p className="text-xs text-gray-600">{event.description}</p>
                        <div className="flex items-center mt-1 text-xs text-gray-500">
                          <span className="mr-2">{event.agent}</span>
                          <span className={`px-1 py-0.5 rounded text-xs ${
                            event.resolved ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                          }`}>
                            {event.resolved ? 'Resolved' : 'Active'}
                          </span>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>

              {/* Quick MoE Framework Status */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100">
                <div className="text-center p-2 bg-purple-50 rounded border border-purple-100">
                  <div className="text-sm font-bold text-purple-600">WHO</div>
                  <div className="text-xs text-gray-600">8 Active Agents</div>
                </div>
                <div className="text-center p-2 bg-blue-50 rounded border border-blue-100">
                  <div className="text-sm font-bold text-blue-600">HOW</div>
                  <div className="text-xs text-gray-600">3 MoE Components</div>
                </div>
                <div className="text-center p-2 bg-green-50 rounded border border-green-100">
                  <div className="text-sm font-bold text-green-600">DID IT WORK</div>
                  <div className="text-xs text-gray-600">94.7% Success</div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quality Agents Performance - All Dashboard Agents */}
        <Card className="bg-white border border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
              <Bot className="w-5 h-5 mr-2 text-purple-600" />
              Quality Agents Network
              <span className="ml-auto text-sm font-normal text-gray-500">
                {agents.filter(a => a.status === 'active').length}/{agents.length} active
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {/* MoE Component Breakdown */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="text-center p-2 bg-blue-50 rounded-lg border border-blue-100">
                  <div className="text-sm font-bold text-blue-600">
                    {agents.filter(a => a.moeComponent === 'Expert Router').length}
                  </div>
                  <div className="text-xs text-gray-600">Expert Router</div>
                </div>
                <div className="text-center p-2 bg-green-50 rounded-lg border border-green-100">
                  <div className="text-sm font-bold text-green-600">
                    {agents.filter(a => a.moeComponent === 'Quality Assessment').length}
                  </div>
                  <div className="text-xs text-gray-600">Quality Assessment</div>
                </div>
                <div className="text-center p-2 bg-purple-50 rounded-lg border border-purple-100">
                  <div className="text-sm font-bold text-purple-600">
                    {agents.filter(a => a.moeComponent === 'Quality Aggregator').length}
                  </div>
                  <div className="text-xs text-gray-600">Quality Aggregator</div>
                </div>
              </div>

              {/* Top Performing Agents */}
              <div className="max-h-64 overflow-y-auto space-y-3">
                {agents.slice(0, 4).map((agent, index) => (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="p-3 bg-gray-50 rounded-lg border border-gray-100"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-2 ${getAgentStatusColor(agent.status)}`}></div>
                        <div>
                          <h4 className="text-sm font-medium text-gray-900">{agent.name}</h4>
                          <div className="flex items-center text-xs text-gray-500">
                            <span className={`px-1 py-0.5 rounded mr-2 ${
                              agent.riskLevel === 'Life-Critical' ? 'bg-red-100 text-red-700' :
                              agent.riskLevel === 'Safety-Critical' ? 'bg-orange-100 text-orange-700' :
                              agent.riskLevel === 'Process Efficiency' ? 'bg-blue-100 text-blue-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>
                              {agent.riskLevel}
                            </span>
                            <span className="text-purple-600">{agent.moeComponent}</span>
                          </div>
                        </div>
                      </div>
                      <span className={`px-2 py-1 text-xs rounded-full ${getAgentStatusColor(agent.status)}`}>
                        {agent.status}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div>
                        <div className="text-sm font-bold text-purple-600">{agent.errorDetectionRate}%</div>
                        <div className="text-xs text-gray-600">Detection</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-green-600">${(agent.costSavings/1000).toFixed(0)}K</div>
                        <div className="text-xs text-gray-600">Savings</div>
                      </div>
                      <div>
                        <div className="text-sm font-bold text-blue-600">{(agent.tasksProcessed/1000).toFixed(1)}K</div>
                        <div className="text-xs text-gray-600">Tasks</div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              <div className="flex gap-2">
                <Button variant="outline" size="sm" className="flex-1">
                  <Eye className="w-4 h-4 mr-2" />
                  View All {agents.length} Agents
                </Button>
                <Button variant="outline" size="sm" className="flex-1">
                  <Settings className="w-4 h-4 mr-2" />
                  Agent Configuration
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quality Rules & Penalties */}
        <Card className="bg-white border border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
              <Shield className="w-5 h-5 mr-2 text-purple-600" />
              Quality Rules & Penalties
              <span className="ml-auto text-sm font-normal text-gray-500">
                Context-aware scoring
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="p-3 bg-purple-50 border border-purple-100 rounded-lg">
                <h4 className="text-sm font-semibold text-purple-900 mb-2">
                  Same Mistake, Different Penalties
                </h4>
                <p className="text-xs text-purple-700">
                  Error penalties adjust based on context severity and domain criticality
                </p>
              </div>

              {penaltyRules.map((rule, index) => (
                <motion.div
                  key={rule.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-3 bg-gray-50 rounded-lg border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-2">
                    <h4 className="text-sm font-medium text-gray-900">{rule.errorType}</h4>
                    <span className="text-sm font-bold text-purple-600">Base: {rule.baseScore}pts</span>
                  </div>
                  <p className="text-xs text-gray-600 mb-2">{rule.description}</p>
                  <div className="flex gap-2">
                    {Object.entries(rule.contextMultipliers).map(([context, multiplier]) => (
                      <span key={context} className={`px-2 py-1 text-xs rounded-full ${
                        context === 'life-critical' ? 'bg-red-100 text-red-700' :
                        context === 'safety-critical' ? 'bg-orange-100 text-orange-700' :
                        'bg-gray-100 text-gray-700'
                      }`}>
                        {context}: {multiplier}x
                      </span>
                    ))}
                  </div>
                </motion.div>
              ))}

              <Button variant="outline" size="sm" className="w-full">
                <Target className="w-4 h-4 mr-2" />
                Configure Rules
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Incidents & Response Timeline */}
      <Card className="bg-white border border-gray-200 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
            <Clock className="w-5 h-5 mr-2 text-purple-600" />
            Recent Incidents & Response Timeline
            <span className="ml-auto text-sm font-normal text-gray-500">
              Last 24 hours
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {incidents.map((incident, index) => (
              <motion.div
                key={incident.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center p-4 bg-gray-50 rounded-lg border border-gray-100"
              >
                <div className={`w-4 h-4 rounded-full mr-4 flex-shrink-0 ${
                  incident.severity === 'critical' ? 'bg-red-500' :
                  incident.severity === 'high' ? 'bg-orange-500' :
                  incident.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`}></div>

                <div className="flex-1">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="text-sm font-medium text-gray-900">{incident.title}</h4>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <span>Response: {incident.responseTime}min</span>
                      <span>Penalty: -{incident.penaltyScore}pts</span>
                      <span className={`px-2 py-1 rounded-full ${
                        incident.status === 'resolved' ? 'bg-green-100 text-green-700' :
                        incident.status === 'investigating' ? 'bg-yellow-100 text-yellow-700' :
                        'bg-red-100 text-red-700'
                      }`}>
                        {incident.status}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center text-xs text-gray-500">
                    <span className="mr-4">{incident.category}</span>
                    <span className="mr-4">•</span>
                    <Clock className="w-3 h-3 mr-1" />
                    {Math.round((Date.now() - incident.timestamp.getTime()) / 60000)}min ago
                  </div>
                </div>

                <ChevronRight className="w-4 h-4 text-gray-400 ml-4" />
              </motion.div>
            ))}
          </div>

          <div className="mt-6 flex justify-center">
            <Button variant="outline" size="sm">
              <BarChart3 className="w-4 h-4 mr-2" />
              View Full Incident Report
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UnifiedQualityDashboard;
/**
 * Quality Agents Page - Security Video Edition
 *
 * Consolidates the best features from multiple quality agent dashboards
 * Adapted specifically for security video analysis and monitoring
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Bot,
  Shield,
  Activity,
  Target,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  TrendingDown,
  Eye,
  Users,
  Clock,
  DollarSign,
  BarChart3,
  Brain,
  Gauge,
  Scale,
  Search,
  Filter,
  ChevronDown,
  ChevronRight,
  Cpu,
  Settings,
  RefreshCw,
  Video,
  Lock,
  UserCheck,
  Award,
  Zap,
  Play,
  Pause
} from 'lucide-react';

interface SecurityQualityAgent {
  id: string;
  name: string;
  type: string;
  status: 'active' | 'idle' | 'processing' | 'offline';
  tasksCompleted: number;
  accuracyRate: number;
  avgProcessingTime: string;
  specialization: string[];
  currentTask?: {
    videoTitle: string;
    progress: number;
    timeRemaining: string;
  };
  performanceMetrics: {
    checksPerformed: number;
    threatsDetected: number;
    falsePositiveRate: number;
    confidenceScore: number;
  };
}

interface QualityCheck {
  id: string;
  agentName: string;
  whatChecking: string;
  securityType: string;
  videoTitle: string;
  status: 'good' | 'warning' | 'critical';
  simpleResult: string;
  timestamp: string;
  category: string;
  findings: {
    whatWeDid: string;
    threatsFound: string[];
    threatsmissed: string[];
    securityPattern: string;
    riskLevel: string;
    recommendedActions: string[];
  };
  metrics: {
    currentScore: number;
    targetScore: number;
    trend: 'up' | 'down' | 'stable';
  };
}

interface SecurityCategory {
  id: string;
  name: string;
  description: string;
  icon: any;
  color: string;
  checks: number;
  goodChecks: number;
  warningChecks: number;
  criticalChecks: number;
}

const QualityAgentsPage: React.FC = () => {
  const [selectedTimeframe, setSelectedTimeframe] = useState('24hours');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [expandedSections, setExpandedSections] = useState<string[]>(['overview', 'agents']);

  // Security-focused quality agents
  const securityAgents: SecurityQualityAgent[] = [
    {
      id: 'security-001',
      name: 'ThreatDetector-AI-v3',
      type: 'Security Threat Specialist',
      status: 'processing',
      tasksCompleted: 347,
      accuracyRate: 96.8,
      avgProcessingTime: '2.1 sec',
      specialization: ['Person Detection', 'Vehicle Tracking', 'Suspicious Activity'],
      currentTask: {
        videoTitle: 'Perimeter Camera - East Gate',
        progress: 73,
        timeRemaining: '1.3 min'
      },
      performanceMetrics: {
        checksPerformed: 2847,
        threatsDetected: 23,
        falsePositiveRate: 2.1,
        confidenceScore: 94.8
      }
    },
    {
      id: 'security-002',
      name: 'AccessControl-AI-v2',
      type: 'Access Control Specialist',
      status: 'active',
      tasksCompleted: 289,
      accuracyRate: 98.2,
      avgProcessingTime: '1.8 sec',
      specialization: ['Badge Recognition', 'Facial Verification', 'Tailgating Detection'],
      performanceMetrics: {
        checksPerformed: 1934,
        threatsDetected: 15,
        falsePositiveRate: 1.2,
        confidenceScore: 97.4
      }
    },
    {
      id: 'security-003',
      name: 'ViolenceDetector-AI-v4',
      type: 'Violence Detection Specialist',
      status: 'processing',
      tasksCompleted: 156,
      accuracyRate: 94.7,
      avgProcessingTime: '3.4 sec',
      specialization: ['Fight Detection', 'Weapon Recognition', 'Aggressive Behavior'],
      currentTask: {
        videoTitle: 'Main Lobby - Camera Array',
        progress: 45,
        timeRemaining: '2.8 min'
      },
      performanceMetrics: {
        checksPerformed: 1256,
        threatsDetected: 8,
        falsePositiveRate: 3.8,
        confidenceScore: 91.2
      }
    },
    {
      id: 'security-004',
      name: 'GeneralSecurity-AI-v1',
      type: 'General Security Monitor',
      status: 'idle',
      tasksCompleted: 198,
      accuracyRate: 89.4,
      avgProcessingTime: '2.9 sec',
      specialization: ['Motion Detection', 'Object Recognition', 'Anomaly Detection'],
      performanceMetrics: {
        checksPerformed: 1089,
        threatsDetected: 12,
        falsePositiveRate: 5.2,
        confidenceScore: 87.6
      }
    }
  ];

  // Security-focused quality categories
  const securityCategories: SecurityCategory[] = [
    {
      id: 'threat-detection',
      name: 'Threat Detection Accuracy',
      description: 'Accurately identifying security threats and suspicious activities',
      icon: Shield,
      color: 'red',
      checks: 89,
      goodChecks: 82,
      warningChecks: 6,
      criticalChecks: 1
    },
    {
      id: 'person-tracking',
      name: 'Person Tracking',
      description: 'Reliably tracking individuals throughout surveillance areas',
      icon: Eye,
      color: 'blue',
      checks: 67,
      goodChecks: 64,
      warningChecks: 3,
      criticalChecks: 0
    },
    {
      id: 'access-control',
      name: 'Access Control Verification',
      description: 'Validating authorized access and detecting security breaches',
      icon: Lock,
      color: 'purple',
      checks: 45,
      goodChecks: 43,
      warningChecks: 2,
      criticalChecks: 0
    },
    {
      id: 'compliance',
      name: 'Security Compliance',
      description: 'Meeting security policies and regulatory requirements',
      icon: Scale,
      color: 'green',
      checks: 34,
      goodChecks: 32,
      warningChecks: 2,
      criticalChecks: 0
    },
    {
      id: 'response-time',
      name: 'Response Time',
      description: 'Processing security alerts within required timeframes',
      icon: Gauge,
      color: 'orange',
      checks: 56,
      goodChecks: 51,
      warningChecks: 4,
      criticalChecks: 1
    },
    {
      id: 'system-reliability',
      name: 'System Reliability',
      description: 'Maintaining uptime and consistent security monitoring',
      icon: Activity,
      color: 'indigo',
      checks: 28,
      goodChecks: 27,
      warningChecks: 1,
      criticalChecks: 0
    }
  ];

  // Recent security quality checks
  const recentChecks: QualityCheck[] = [
    {
      id: 'check-001',
      agentName: 'ThreatDetector-AI-v3',
      whatChecking: 'Detecting unauthorized person climbing perimeter fence',
      securityType: 'Perimeter Security',
      videoTitle: 'East Gate Perimeter - Camera 7',
      status: 'critical',
      simpleResult: 'Detected fence climbing at 14:23 - immediate security response triggered',
      timestamp: '2024-01-15T14:23:00Z',
      category: 'threat-detection',
      findings: {
        whatWeDid: 'Monitored perimeter fence area using motion detection and person recognition algorithms',
        threatsFound: [
          'Person climbing fence at section E-7',
          'Unusual movement pattern detected',
          'No visible security badge or authorization',
          'Entry attempt outside authorized hours'
        ],
        threatssMissed: [],
        securityPattern: 'Perimeter breach attempt during shift change - common vulnerability window',
        riskLevel: 'HIGH - Unauthorized facility access',
        recommendedActions: [
          'Dispatch security to East Gate immediately',
          'Review shift change protocols',
          'Enhance lighting at perimeter section E-7',
          'Consider additional motion sensors'
        ]
      },
      metrics: {
        currentScore: 98,
        targetScore: 95,
        trend: 'up'
      }
    },
    {
      id: 'check-002',
      agentName: 'AccessControl-AI-v2',
      whatChecking: 'Verifying employee badge access at main entrance',
      securityType: 'Access Control',
      videoTitle: 'Main Entrance - Badge Reader Station',
      status: 'good',
      simpleResult: 'Successfully verified 347 badge accesses with 99.7% accuracy',
      timestamp: '2024-01-15T14:20:00Z',
      category: 'access-control',
      findings: {
        whatWeDid: 'Verified employee badges against access database and cross-checked with facial recognition',
        threatsFound: [
          '347 valid badge accesses confirmed',
          'All faces matched badge photos',
          'No tailgating incidents detected',
          'Access times within authorized windows'
        ],
        threatssMissed: [
          '1 badge scan too fast for facial verification'
        ],
        securityPattern: 'Normal access patterns during business hours - no anomalies detected',
        riskLevel: 'LOW - Routine access operations',
        recommendedActions: [
          'Continue current verification process',
          'Review the one missed facial verification',
          'Consider slowing badge scan speed for better accuracy'
        ]
      },
      metrics: {
        currentScore: 99.7,
        targetScore: 99.0,
        trend: 'stable'
      }
    },
    {
      id: 'check-003',
      agentName: 'ViolenceDetector-AI-v4',
      whatChecking: 'Monitoring for aggressive behavior in parking garage',
      securityType: 'Violence Prevention',
      videoTitle: 'Underground Parking - Level B2',
      status: 'warning',
      simpleResult: 'Detected raised voices and aggressive posturing - security notified',
      timestamp: '2024-01-15T14:15:00Z',
      category: 'threat-detection',
      findings: {
        whatWeDid: 'Analyzed audio levels and body language patterns for signs of potential violence',
        threatsFound: [
          'Elevated voice volume detected',
          'Aggressive body posturing identified',
          'Two individuals in confrontational stance',
          'Proximity suggesting potential altercation'
        ],
        threatssMissed: [],
        securityPattern: 'Parking disputes escalate 23% of the time to physical confrontation',
        riskLevel: 'MEDIUM - Potential violence situation',
        recommendedActions: [
          'Security personnel deployed to defuse situation',
          'Monitor for 15 minutes post-incident',
          'Review parking assignment procedures',
          'Consider additional signage for parking rules'
        ]
      },
      metrics: {
        currentScore: 94,
        targetScore: 95,
        trend: 'down'
      }
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'text-green-600 bg-green-50';
      case 'processing': return 'text-blue-600 bg-blue-50';
      case 'idle': return 'text-gray-600 bg-gray-50';
      case 'offline': return 'text-red-600 bg-red-50';
      default: return 'text-gray-600 bg-gray-50';
    }
  };

  const getCheckStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getCategoryColor = (color: string) => {
    const colors = {
      red: 'text-red-600 bg-red-50',
      blue: 'text-blue-600 bg-blue-50',
      purple: 'text-purple-600 bg-purple-50',
      green: 'text-green-600 bg-green-50',
      orange: 'text-orange-600 bg-orange-50',
      indigo: 'text-indigo-600 bg-indigo-50'
    };
    return colors[color as keyof typeof colors] || 'text-gray-600 bg-gray-50';
  };

  const formatTimeAgo = (timestamp: string) => {
    const now = new Date();
    const time = new Date(timestamp);
    const diffMs = now.getTime() - time.getTime();
    const diffMins = Math.floor(diffMs / (1000 * 60));

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    return `${Math.floor(diffMins / 60)}h ago`;
  };

  const toggleSection = (section: string) => {
    setExpandedSections(prev =>
      prev.includes(section)
        ? prev.filter(s => s !== section)
        : [...prev, section]
    );
  };

  const activeAgents = securityAgents.filter(agent => agent.status === 'active' || agent.status === 'processing').length;
  const avgAccuracy = securityAgents.reduce((sum, agent) => sum + agent.accuracyRate, 0) / securityAgents.length;
  const totalChecks = securityCategories.reduce((sum, cat) => sum + cat.checks, 0);
  const totalThreats = securityAgents.reduce((sum, agent) => sum + agent.performanceMetrics.threatsDetected, 0);

  return (
    <div className="p-6 space-y-6 bg-gray-50 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-red-500 to-purple-600 rounded-xl">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Security Quality Agents</h1>
            <div className="flex items-center gap-4 text-gray-600">
              <span>AI-Powered Security Monitoring</span>
              <span>•</span>
              <span>Real-time Threat Detection</span>
              <span>•</span>
              <span>Automated Quality Assurance</span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={selectedTimeframe}
            onChange={(e) => setSelectedTimeframe(e.target.value)}
            className="px-3 py-2 border border-gray-300 rounded-lg text-sm"
          >
            <option value="1hour">Last Hour</option>
            <option value="24hours">Last 24 Hours</option>
            <option value="7days">Last 7 Days</option>
          </select>

          <button className="flex items-center gap-2 px-3 py-2 border border-gray-300 rounded-lg text-sm hover:bg-gray-50">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>
      </div>

      {/* Key Metrics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Agents</p>
              <p className="text-3xl font-bold text-blue-600">{activeAgents}</p>
              <p className="text-xs text-gray-500 mt-1">
                <Activity className="w-3 h-3 inline mr-1" />
                Monitoring security feeds
              </p>
            </div>
            <div className="p-3 bg-blue-100 rounded-full">
              <Bot className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Detection Accuracy</p>
              <p className="text-3xl font-bold text-green-600">{avgAccuracy.toFixed(1)}%</p>
              <p className="text-xs text-gray-500 mt-1">
                <TrendingUp className="w-3 h-3 inline mr-1" />
                +2.3% from yesterday
              </p>
            </div>
            <div className="p-3 bg-green-100 rounded-full">
              <Target className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Threats Detected</p>
              <p className="text-3xl font-bold text-red-600">{totalThreats}</p>
              <p className="text-xs text-gray-500 mt-1">
                <Shield className="w-3 h-3 inline mr-1" />
                Last 24 hours
              </p>
            </div>
            <div className="p-3 bg-red-100 rounded-full">
              <AlertTriangle className="w-6 h-6 text-red-600" />
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="bg-white rounded-xl border border-gray-200 shadow-sm p-6"
        >
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Quality Checks</p>
              <p className="text-3xl font-bold text-purple-600">{totalChecks}</p>
              <p className="text-xs text-gray-500 mt-1">
                <CheckCircle className="w-3 h-3 inline mr-1" />
                Completed today
              </p>
            </div>
            <div className="p-3 bg-purple-100 rounded-full">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </motion.div>
      </div>

      {/* Security Quality Categories */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div
          className="p-6 border-b border-gray-200 cursor-pointer"
          onClick={() => toggleSection('categories')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Search className="w-6 h-6 text-purple-600" />
              <span className="text-lg font-semibold text-gray-900">Security Quality Categories</span>
            </div>
            {expandedSections.includes('categories') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
          </div>
        </div>

        <AnimatePresence>
          {expandedSections.includes('categories') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-6"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {securityCategories.map((category) => (
                  <motion.div
                    key={category.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    <div className={`p-2 rounded-lg w-fit mb-3 ${getCategoryColor(category.color)}`}>
                      <category.icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-gray-900 mb-2">{category.name}</h3>
                    <p className="text-sm text-gray-600 mb-3">{category.description}</p>

                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-600">Total checks:</span>
                        <span className="font-medium">{category.checks}</span>
                      </div>
                      <div className="flex gap-1">
                        <div
                          className="bg-green-500 rounded-full h-2"
                          style={{ width: `${(category.goodChecks / category.checks) * 100}%` }}
                        ></div>
                        <div
                          className="bg-orange-500 rounded-full h-2"
                          style={{ width: `${(category.warningChecks / category.checks) * 100}%` }}
                        ></div>
                        <div
                          className="bg-red-500 rounded-full h-2"
                          style={{ width: `${(category.criticalChecks / category.checks) * 100}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>✅ {category.goodChecks}</span>
                        <span>⚠️ {category.warningChecks}</span>
                        <span>🚨 {category.criticalChecks}</span>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Security Agents Grid */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div
          className="p-6 border-b border-gray-200 cursor-pointer"
          onClick={() => toggleSection('agents')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bot className="w-6 h-6 text-purple-600" />
              <span className="text-lg font-semibold text-gray-900">Security Quality Agents</span>
            </div>
            {expandedSections.includes('agents') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
          </div>
        </div>

        <AnimatePresence>
          {expandedSections.includes('agents') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-6"
            >
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {securityAgents.map((agent) => (
                  <motion.div
                    key={agent.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-purple-100 rounded-lg">
                          <Shield className="w-5 h-5 text-purple-600" />
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900">{agent.name}</h4>
                          <p className="text-sm text-gray-600">{agent.type}</p>
                        </div>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(agent.status)}`}>
                        {agent.status}
                      </span>
                    </div>

                    {/* Current Task */}
                    {agent.currentTask && (
                      <div className="p-3 bg-purple-50 rounded-lg mb-4">
                        <div className="flex items-center gap-2 mb-2">
                          <Video className="w-4 h-4 text-purple-600" />
                          <span className="text-sm font-medium text-purple-900">Currently Processing</span>
                        </div>
                        <p className="text-sm text-purple-800 mb-2">{agent.currentTask.videoTitle}</p>
                        <div className="flex items-center justify-between text-xs text-purple-700 mb-1">
                          <span>Progress</span>
                          <span>{agent.currentTask.progress}%</span>
                        </div>
                        <div className="w-full bg-purple-200 rounded-full h-1.5">
                          <div
                            className="bg-purple-600 h-1.5 rounded-full transition-all duration-300"
                            style={{ width: `${agent.currentTask.progress}%` }}
                          ></div>
                        </div>
                        <p className="text-xs text-purple-600 mt-1">
                          <Clock className="w-3 h-3 inline mr-1" />
                          {agent.currentTask.timeRemaining} remaining
                        </p>
                      </div>
                    )}

                    {/* Performance Metrics */}
                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-lg font-bold text-gray-900">{agent.tasksCompleted}</p>
                        <p className="text-xs text-gray-600">Tasks Completed</p>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-lg font-bold text-gray-900">{agent.accuracyRate}%</p>
                        <p className="text-xs text-gray-600">Accuracy Rate</p>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-lg font-bold text-gray-900">{agent.performanceMetrics.threatsDetected}</p>
                        <p className="text-xs text-gray-600">Threats Detected</p>
                      </div>
                      <div className="text-center p-3 bg-gray-50 rounded-lg">
                        <p className="text-lg font-bold text-gray-900">{agent.performanceMetrics.falsePositiveRate}%</p>
                        <p className="text-xs text-gray-600">False Positive Rate</p>
                      </div>
                    </div>

                    {/* Specializations */}
                    <div>
                      <p className="text-sm font-medium text-gray-900 mb-2">Specializations</p>
                      <div className="flex flex-wrap gap-2">
                        {agent.specialization.map((spec, index) => (
                          <span key={index} className="px-2 py-1 bg-purple-50 text-purple-700 rounded text-xs">
                            {spec}
                          </span>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Recent Security Quality Checks */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div
          className="p-6 border-b border-gray-200 cursor-pointer"
          onClick={() => toggleSection('recent-checks')}
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Activity className="w-6 h-6 text-purple-600" />
              <span className="text-lg font-semibold text-gray-900">Recent Security Quality Checks</span>
            </div>
            {expandedSections.includes('recent-checks') ?
              <ChevronDown className="w-5 h-5" /> :
              <ChevronRight className="w-5 h-5" />
            }
          </div>
        </div>

        <AnimatePresence>
          {expandedSections.includes('recent-checks') && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="p-6"
            >
              <div className="space-y-6">
                {recentChecks.map((check) => (
                  <motion.div
                    key={check.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    className="p-6 border border-gray-200 rounded-lg"
                  >
                    {/* Header */}
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-2">
                          <span className="font-medium text-gray-900">{check.agentName}</span>
                          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getCheckStatusColor(check.status)}`}>
                            {check.status === 'good' ? '✅ Secure' :
                             check.status === 'warning' ? '⚠️ Monitor' :
                             '🚨 Critical Alert'}
                          </span>
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 mb-1">
                          {check.whatChecking}
                        </h3>
                        <p className="text-gray-600 mb-2">{check.simpleResult}</p>
                        <div className="flex items-center gap-4 text-sm text-gray-500">
                          <span>{check.securityType}</span>
                          <span>•</span>
                          <span>{check.videoTitle}</span>
                          <span>•</span>
                          <span>{formatTimeAgo(check.timestamp)}</span>
                        </div>
                      </div>

                      {/* Risk Score */}
                      <div className="text-center ml-4">
                        <div className="text-2xl font-bold text-gray-900">
                          {check.metrics.currentScore}
                          <span className="text-lg text-gray-500">/{check.metrics.targetScore}</span>
                        </div>
                        <div className="text-xs text-gray-500">
                          {check.metrics.trend === 'up' ? '📈 Improving' :
                           check.metrics.trend === 'down' ? '📉 Declining' :
                           '➡️ Stable'}
                        </div>
                      </div>
                    </div>

                    {/* What We Did */}
                    <div className="mb-4 p-3 bg-blue-50 rounded-lg">
                      <h4 className="font-medium text-blue-900 mb-2">Security Assessment</h4>
                      <p className="text-sm text-blue-800">{check.findings.whatWeDid}</p>
                    </div>

                    {/* Security Findings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      {/* Threats Found */}
                      {check.findings.threatsFound.length > 0 && (
                        <div className="p-3 bg-red-50 rounded-lg">
                          <div className="flex items-center gap-2 mb-2">
                            <AlertTriangle className="w-4 h-4 text-red-600" />
                            <span className="text-sm font-medium text-red-800">Security Concerns Detected</span>
                          </div>
                          <ul className="text-sm text-red-700 space-y-1">
                            {check.findings.threatsFound.map((threat, index) => (
                              <li key={index} className="flex items-start gap-1">
                                <span className="text-red-500 mt-0.5">•</span>
                                <span>{threat}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {/* Pattern Analysis */}
                      <div className="p-3 bg-purple-50 rounded-lg">
                        <div className="flex items-center gap-2 mb-2">
                          <Brain className="w-4 h-4 text-purple-600" />
                          <span className="text-sm font-medium text-purple-800">Security Pattern Analysis</span>
                        </div>
                        <p className="text-sm text-purple-700">{check.findings.securityPattern}</p>
                      </div>
                    </div>

                    {/* Risk Assessment & Actions */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="p-3 bg-gray-50 rounded-lg">
                        <h4 className="font-medium text-gray-900 mb-2">Risk Assessment</h4>
                        <p className="text-sm text-gray-700">{check.findings.riskLevel}</p>
                      </div>
                      <div className="p-3 bg-green-50 rounded-lg">
                        <h4 className="font-medium text-green-900 mb-2">Recommended Security Actions</h4>
                        <ul className="text-sm text-green-800 space-y-1">
                          {check.findings.recommendedActions.map((action, index) => (
                            <li key={index} className="flex items-start gap-1">
                              <span className="text-green-600 mt-0.5">•</span>
                              <span>{action}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

    </div>
  );
};

export default QualityAgentsPage;
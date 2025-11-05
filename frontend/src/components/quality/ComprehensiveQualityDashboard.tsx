/**
 * Comprehensive Quality Intelligence Dashboard
 *
 * Unified dashboard combining:
 * - Quality Intelligence oversight (4-tile layout)
 * - Live Operations monitoring (borrowed from existing components)
 * - Quality Rules & Penalty management
 * - Real-time incident tracking and response
 */

import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  Activity,
  BarChart3,
  Settings,
  ChevronDown,
  ChevronUp,
  Target,
  TrendingUp,
  Bot,
  Shield,
  AlertTriangle,
  CheckCircle2
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';
import { UnifiedQualityDashboard } from './UnifiedQualityDashboard';
import { QualityLiveOperations } from './QualityLiveOperations';

type DashboardView = 'unified' | 'operations' | 'analytics' | 'settings';

export const ComprehensiveQualityDashboard: React.FC = () => {
  const [currentView, setCurrentView] = useState<DashboardView>('unified');
  const [isExpanded, setIsExpanded] = useState(true);

  const viewConfig = {
    unified: {
      title: 'Quality Intelligence Overview',
      description: 'Unified view of all quality metrics, alerts, agents, and rules',
      icon: <Sparkles className="w-5 h-5" />,
      component: <UnifiedQualityDashboard />
    },
    operations: {
      title: 'Live Operations & Workflows',
      description: 'Real-time quality operations, workflow execution, and error patterns',
      icon: <Activity className="w-5 h-5" />,
      component: <QualityLiveOperations />
    },
    analytics: {
      title: 'Quality Analytics & Insights',
      description: 'Deep analytics, trends, and predictive quality insights',
      icon: <BarChart3 className="w-5 h-5" />,
      component: (
        <div className="space-y-6">
          {/* Analytics Header */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Quality Analytics & Insights</h2>
                <p className="text-gray-600">Data-driven insights across all quality domains and agent performance</p>
              </div>
              <div className="flex items-center space-x-2">
                <select className="px-3 py-2 border border-gray-200 rounded-lg text-sm">
                  <option>Last 7 days</option>
                  <option>Last 30 days</option>
                  <option>Last 90 days</option>
                </select>
                <Button variant="outline" size="sm">Export Report</Button>
              </div>
            </div>

            {/* Key Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
              <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                <div className="text-2xl font-bold text-purple-600">97.2%</div>
                <div className="text-sm text-gray-600">Avg Quality Score</div>
                <div className="text-xs text-green-600 mt-1">↑ 2.3% vs last period</div>
              </div>
              <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                <div className="text-2xl font-bold text-blue-600">847</div>
                <div className="text-sm text-gray-600">Issues Resolved</div>
                <div className="text-xs text-green-600 mt-1">↑ 12% vs last period</div>
              </div>
              <div className="bg-green-50 p-4 rounded-lg border border-green-100">
                <div className="text-2xl font-bold text-green-600">$127K</div>
                <div className="text-sm text-gray-600">Cost Savings</div>
                <div className="text-xs text-green-600 mt-1">↑ 8.5% vs last period</div>
              </div>
              <div className="bg-orange-50 p-4 rounded-lg border border-orange-100">
                <div className="text-2xl font-bold text-orange-600">2.1s</div>
                <div className="text-sm text-gray-600">Avg Response Time</div>
                <div className="text-xs text-red-600 mt-1">↑ 0.3s vs last period</div>
              </div>
            </div>
          </div>

          {/* Analytics Tiles */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Domain Risk Analysis */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Target className="w-5 h-5 mr-2 text-purple-600" />
                  Domain Risk Analysis
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Life-Critical (25-45%)</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div className="bg-red-600 h-2 rounded-full" style={{width: '35%'}}></div>
                      </div>
                      <span className="text-sm text-gray-600">35%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Safety-Critical (55-85%)</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div className="bg-orange-600 h-2 rounded-full" style={{width: '70%'}}></div>
                      </div>
                      <span className="text-sm text-gray-600">70%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Process Efficiency (60-85%)</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{width: '75%'}}></div>
                      </div>
                      <span className="text-sm text-gray-600">75%</span>
                    </div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium">Knowledge Work (25-60%)</span>
                    <div className="flex items-center space-x-2">
                      <div className="w-24 bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{width: '45%'}}></div>
                      </div>
                      <span className="text-sm text-gray-600">45%</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* MoE Performance Breakdown */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Activity className="w-5 h-5 mr-2 text-purple-600" />
                  MoE Component Performance
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-semibold text-blue-900">Expert Router</h4>
                      <span className="text-sm font-bold text-blue-600">96.8%</span>
                    </div>
                    <p className="text-xs text-blue-700">Optimal agent selection and task routing</p>
                    <div className="text-xs text-blue-600 mt-1">3,247 decisions this week</div>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-semibold text-green-900">Quality Assessment</h4>
                      <span className="text-sm font-bold text-green-600">94.3%</span>
                    </div>
                    <p className="text-xs text-green-700">Quality validation and scoring accuracy</p>
                    <div className="text-xs text-green-600 mt-1">1,892 assessments this week</div>
                  </div>
                  <div className="p-3 bg-purple-50 rounded-lg border border-purple-100">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="text-sm font-semibold text-purple-900">Quality Aggregator</h4>
                      <span className="text-sm font-bold text-purple-600">98.1%</span>
                    </div>
                    <p className="text-xs text-purple-700">Multi-agent consensus and output synthesis</p>
                    <div className="text-xs text-purple-600 mt-1">1,456 aggregations this week</div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Predictive Insights */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <TrendingUp className="w-5 h-5 mr-2 text-purple-600" />
                  Predictive Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                    <div className="flex items-center mb-2">
                      <AlertTriangle className="w-4 h-4 text-yellow-600 mr-2" />
                      <span className="text-sm font-medium text-yellow-900">Quality Alert Prediction</span>
                    </div>
                    <p className="text-xs text-yellow-700">15% chance of critical issues in Medical domain next 48h</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                    <div className="flex items-center mb-2">
                      <BarChart3 className="w-4 h-4 text-blue-600 mr-2" />
                      <span className="text-sm font-medium text-blue-900">Performance Forecast</span>
                    </div>
                    <p className="text-xs text-blue-700">Expected 5.2% improvement in overall quality score</p>
                  </div>
                  <div className="p-3 bg-green-50 rounded-lg border border-green-100">
                    <div className="flex items-center mb-2">
                      <CheckCircle2 className="w-4 h-4 text-green-600 mr-2" />
                      <span className="text-sm font-medium text-green-900">Optimization Opportunity</span>
                    </div>
                    <p className="text-xs text-green-700">Agent reallocation could save additional $23K/month</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Cross-Dashboard Insights */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Sparkles className="w-5 h-5 mr-2 text-purple-600" />
                  Cross-Dashboard Insights
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-sm">
                    <div className="font-medium text-gray-900 mb-1">VQI → RUBY RLHF Connection</div>
                    <div className="text-xs text-gray-600">Video quality improvements correlate with better RLHF feedback (r=0.83)</div>
                  </div>
                  <div className="text-sm">
                    <div className="font-medium text-gray-900 mb-1">Emerald → Isaac Integration</div>
                    <div className="text-xs text-gray-600">Workflow optimizations from Emerald improved Isaac analytics by 12.3%</div>
                  </div>
                  <div className="text-sm">
                    <div className="font-medium text-gray-900 mb-1">Multi-Modal Learning</div>
                    <div className="text-xs text-gray-600">Cross-domain learning reduced error rates across 6 dashboards</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )
    },
    settings: {
      title: 'Quality Configuration',
      description: 'Configure quality rules, penalty matrices, and agent settings',
      icon: <Settings className="w-5 h-5" />,
      component: (
        <div className="space-y-6">
          {/* Configuration Header */}
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <div className="flex items-center justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-gray-900 mb-2">Quality Configuration</h2>
                <p className="text-gray-600">Configure penalty matrices, agent settings, and quality rules across all domains</p>
              </div>
              <div className="flex items-center space-x-2">
                <Button variant="outline" size="sm">Import Config</Button>
                <Button variant="outline" size="sm">Export Config</Button>
                <Button variant="default" size="sm" className="bg-purple-600 hover:bg-purple-700">Save Changes</Button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Penalty Matrix Configuration */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Shield className="w-5 h-5 mr-2 text-purple-600" />
                  Penalty Matrix Configuration
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="bg-purple-50 p-4 rounded-lg border border-purple-100">
                    <h4 className="text-sm font-semibold text-purple-900 mb-3">Contextual Penalty Multipliers</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Life-Critical Domain</span>
                        <div className="flex items-center space-x-2">
                          <input type="number" value="3.0" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                          <span className="text-xs text-gray-500">x multiplier</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Safety-Critical Domain</span>
                        <div className="flex items-center space-x-2">
                          <input type="number" value="2.0" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                          <span className="text-xs text-gray-500">x multiplier</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Process Efficiency</span>
                        <div className="flex items-center space-x-2">
                          <input type="number" value="1.5" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                          <span className="text-xs text-gray-500">x multiplier</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Knowledge Work</span>
                        <div className="flex items-center space-x-2">
                          <input type="number" value="1.0" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                          <span className="text-xs text-gray-500">x multiplier</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Base Error Scores</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">Grammar Error</span>
                        <input type="number" value="5" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                      </div>
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">Factual Error</span>
                        <input type="number" value="15" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                      </div>
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">Format Error</span>
                        <input type="number" value="3" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                      </div>
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">Logic Error</span>
                        <input type="number" value="20" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Agent Configuration */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Bot className="w-5 h-5 mr-2 text-purple-600" />
                  Quality Agent Settings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Agent Performance Thresholds</h4>
                    <div className="space-y-3">
                      <div className="p-3 bg-red-50 rounded-lg border border-red-100">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-red-900">Life-Critical Agents</span>
                          <span className="text-xs text-red-600">Minimum 94% accuracy</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input type="range" min="90" max="99" value="94" className="flex-1" />
                          <input type="number" value="94" className="w-16 px-2 py-1 text-sm border border-red-200 rounded" />
                        </div>
                      </div>
                      <div className="p-3 bg-orange-50 rounded-lg border border-orange-100">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-orange-900">Safety-Critical Agents</span>
                          <span className="text-xs text-orange-600">Minimum 85% accuracy</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input type="range" min="80" max="95" value="85" className="flex-1" />
                          <input type="number" value="85" className="w-16 px-2 py-1 text-sm border border-orange-200 rounded" />
                        </div>
                      </div>
                      <div className="p-3 bg-blue-50 rounded-lg border border-blue-100">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-blue-900">Process Efficiency</span>
                          <span className="text-xs text-blue-600">Minimum 80% accuracy</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input type="range" min="70" max="90" value="80" className="flex-1" />
                          <input type="number" value="80" className="w-16 px-2 py-1 text-sm border border-blue-200 rounded" />
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Automation Levels</h4>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">Life-Critical</span>
                        <select className="px-2 py-1 text-sm border border-gray-200 rounded">
                          <option>25-45%</option>
                          <option>30-50%</option>
                          <option>20-40%</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">Safety-Critical</span>
                        <select className="px-2 py-1 text-sm border border-gray-200 rounded">
                          <option>55-85%</option>
                          <option>50-80%</option>
                          <option>60-90%</option>
                        </select>
                      </div>
                      <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                        <span className="text-sm">Process Efficiency</span>
                        <select className="px-2 py-1 text-sm border border-gray-200 rounded">
                          <option>60-85%</option>
                          <option>65-90%</option>
                          <option>55-80%</option>
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* MoE Framework Configuration */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <Target className="w-5 h-5 mr-2 text-purple-600" />
                  MoE Framework Rules
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">WHO Decision Framework</h4>
                    <div className="space-y-2">
                      <div className="p-2 bg-blue-50 rounded border border-blue-100">
                        <div className="text-xs font-medium text-blue-900 mb-1">Task Routing Questions</div>
                        <div className="text-xs text-blue-700">
                          ✓ Stakes: High/Medium/Low impact assessment<br/>
                          ✓ Novelty: New/Similar/Routine task classification<br/>
                          ✓ Speed: Urgent/Standard/Flexible timeline<br/>
                          ✓ Trust: Confidence level in agent capabilities
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">HOW Aggregation Rules</h4>
                    <div className="space-y-2">
                      <div className="p-2 bg-green-50 rounded border border-green-100">
                        <div className="text-xs font-medium text-green-900 mb-1">Output Synthesis</div>
                        <div className="text-xs text-green-700">
                          ✓ Consensus threshold: 75% agent agreement<br/>
                          ✓ Weighted scoring: Performance-based<br/>
                          ✓ Conflict resolution: Senior agent override<br/>
                          ✓ Quality validation: Multi-layer checking
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">DID IT WORK Validation</h4>
                    <div className="space-y-2">
                      <div className="p-2 bg-orange-50 rounded border border-orange-100">
                        <div className="text-xs font-medium text-orange-900 mb-1">Learning & Feedback</div>
                        <div className="text-xs text-orange-700">
                          ✓ Performance tracking: Real-time metrics<br/>
                          ✓ Feedback integration: Human QM input<br/>
                          ✓ Learning rate: Adaptive improvement<br/>
                          ✓ System optimization: Continuous enhancement
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Alert & Notification Configuration */}
            <Card className="bg-white border border-gray-200">
              <CardHeader>
                <CardTitle className="text-lg font-semibold flex items-center">
                  <AlertTriangle className="w-5 h-5 mr-2 text-purple-600" />
                  Alerts & Notifications
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Alert Thresholds</h4>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Critical Quality Drop</span>
                        <div className="flex items-center space-x-2">
                          <input type="number" value="5" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                          <span className="text-xs text-gray-500">% below threshold</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Agent Performance Issue</span>
                        <div className="flex items-center space-x-2">
                          <input type="number" value="10" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                          <span className="text-xs text-gray-500">% accuracy drop</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Response Time Exceed</span>
                        <div className="flex items-center space-x-2">
                          <input type="number" value="30" className="w-16 px-2 py-1 text-sm border border-gray-200 rounded" />
                          <span className="text-xs text-gray-500">seconds</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 className="text-sm font-semibold text-gray-900 mb-3">Notification Channels</h4>
                    <div className="space-y-2">
                      <label className="flex items-center space-x-3">
                        <input type="checkbox" checked className="rounded border-gray-300" />
                        <span className="text-sm">Email notifications</span>
                      </label>
                      <label className="flex items-center space-x-3">
                        <input type="checkbox" checked className="rounded border-gray-300" />
                        <span className="text-sm">Dashboard alerts</span>
                      </label>
                      <label className="flex items-center space-x-3">
                        <input type="checkbox" className="rounded border-gray-300" />
                        <span className="text-sm">Slack integration</span>
                      </label>
                      <label className="flex items-center space-x-3">
                        <input type="checkbox" className="rounded border-gray-300" />
                        <span className="text-sm">SMS notifications</span>
                      </label>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )
    }
  };

  const currentConfig = viewConfig[currentView];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Navigation Header */}
      <div className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-8">
              <div>
                <h1 className="text-2xl font-bold text-gray-900">Quality Intelligence Center</h1>
                <p className="text-sm text-gray-600">Comprehensive quality monitoring and management</p>
              </div>
            </div>

            <div className="flex items-center space-x-2">
              {Object.entries(viewConfig).map(([key, config]) => (
                <Button
                  key={key}
                  variant={currentView === key ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCurrentView(key as DashboardView)}
                  className={currentView === key ? 'bg-purple-600 hover:bg-purple-700 text-white' : ''}
                >
                  {config.icon}
                  <span className="ml-2 hidden sm:inline">{config.title.split(' ')[0]}</span>
                </Button>
              ))}
            </div>
          </div>

          {/* Sub-navigation with current view info */}
          <div className="mt-4 pt-4 border-t border-gray-100">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              key={currentView}
              className="flex items-center justify-between"
            >
              <div className="flex items-center">
                <div className="text-purple-600 mr-3">
                  {currentConfig.icon}
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-gray-900">{currentConfig.title}</h2>
                  <p className="text-sm text-gray-600">{currentConfig.description}</p>
                </div>
              </div>

              <Button
                variant="ghost"
                size="sm"
                onClick={() => setIsExpanded(!isExpanded)}
                className="text-gray-500 hover:text-gray-700"
              >
                {isExpanded ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </Button>
            </motion.div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-6 py-6">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: isExpanded ? 1 : 0.3, y: 0 }}
          transition={{ duration: 0.3 }}
          className={isExpanded ? '' : 'pointer-events-none'}
        >
          {currentConfig.component}
        </motion.div>

        {/* Quick Stats Footer */}
        {isExpanded && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="mt-8 grid grid-cols-2 md:grid-cols-4 gap-4"
          >
            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-purple-600">94.2%</div>
                <div className="text-sm text-gray-600">Overall Quality Score</div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-green-600">1,847</div>
                <div className="text-sm text-gray-600">Tasks Processed Today</div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-orange-600">23</div>
                <div className="text-sm text-gray-600">Active Issues</div>
              </CardContent>
            </Card>

            <Card className="bg-white border border-gray-200 shadow-sm">
              <CardContent className="p-4 text-center">
                <div className="text-2xl font-bold text-blue-600">$27K</div>
                <div className="text-sm text-gray-600">Cost Savings This Week</div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default ComprehensiveQualityDashboard;
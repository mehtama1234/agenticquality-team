import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  TrendingUp,
  Network,
  Search,
  Filter,
  ZoomIn,
  ZoomOut,
  RefreshCw,
  Brain,
  Target,
  Clock,
  BarChart3,
  Settings,
  Download,
  Bell,
  Activity,
  Zap,
  Eye,
  Layers,
  GitBranch,
  Shield,
  Lightbulb
} from 'lucide-react';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  ScatterPlot,
  Scatter,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  PieChart,
  Pie,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';

interface PatternNode {
  id: string;
  label: string;
  type: 'error' | 'cause' | 'system' | 'user';
  severity: 'low' | 'medium' | 'high' | 'critical';
  frequency: number;
  x: number;
  y: number;
  connections: string[];
  timestamp: string;
  metadata: {
    errorCode?: string;
    component?: string;
    userImpact?: number;
    resolution?: string;
  };
}

interface PatternConnection {
  source: string;
  target: string;
  strength: number;
  type: 'correlation' | 'causation' | 'sequence' | 'dependency';
}

interface AnomalyAlert {
  id: string;
  title: string;
  description: string;
  severity: 'info' | 'warning' | 'error' | 'critical';
  timestamp: string;
  pattern: string;
  confidence: number;
  impact: number;
}

const ConsolidatedErrorPatternIntelligenceCenter: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('pattern-map');
  const [selectedPattern, setSelectedPattern] = useState<PatternNode | null>(null);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [filters, setFilters] = useState({
    severity: 'all',
    timeRange: '24h',
    patternType: 'all',
    showPredictions: true
  });
  const [searchQuery, setSearchQuery] = useState<string>('');
  const canvasRef = useRef<HTMLDivElement>(null);

  // Mock data for pattern nodes
  const patternNodes: PatternNode[] = [
    {
      id: 'error-1',
      label: 'API Timeout',
      type: 'error',
      severity: 'high',
      frequency: 45,
      x: 200,
      y: 150,
      connections: ['cause-1', 'system-1'],
      timestamp: '2024-01-15T10:30:00Z',
      metadata: {
        errorCode: 'E001',
        component: 'API Gateway',
        userImpact: 85,
        resolution: 'Increase timeout threshold'
      }
    },
    {
      id: 'cause-1',
      label: 'DB Query Slow',
      type: 'cause',
      severity: 'medium',
      frequency: 32,
      x: 350,
      y: 100,
      connections: ['system-1', 'error-2'],
      timestamp: '2024-01-15T10:25:00Z',
      metadata: {
        component: 'Database',
        userImpact: 60
      }
    },
    {
      id: 'system-1',
      label: 'Memory Pressure',
      type: 'system',
      severity: 'critical',
      frequency: 67,
      x: 500,
      y: 200,
      connections: ['error-3'],
      timestamp: '2024-01-15T10:20:00Z',
      metadata: {
        component: 'Server Infrastructure',
        userImpact: 95
      }
    },
    {
      id: 'error-2',
      label: 'Cache Miss',
      type: 'error',
      severity: 'low',
      frequency: 23,
      x: 150,
      y: 300,
      connections: ['user-1'],
      timestamp: '2024-01-15T10:15:00Z',
      metadata: {
        errorCode: 'E002',
        component: 'Cache Layer',
        userImpact: 30
      }
    },
    {
      id: 'user-1',
      label: 'Invalid Input',
      type: 'user',
      severity: 'medium',
      frequency: 41,
      x: 400,
      y: 350,
      connections: ['error-1'],
      timestamp: '2024-01-15T10:10:00Z',
      metadata: {
        component: 'Form Validation',
        userImpact: 50
      }
    },
    {
      id: 'error-3',
      label: 'Service Unavailable',
      type: 'error',
      severity: 'critical',
      frequency: 78,
      x: 650,
      y: 120,
      connections: [],
      timestamp: '2024-01-15T10:05:00Z',
      metadata: {
        errorCode: 'E003',
        component: 'Microservice',
        userImpact: 100
      }
    }
  ];

  // Mock anomaly alerts
  const anomalyAlerts: AnomalyAlert[] = [
    {
      id: 'anomaly-1',
      title: 'Unusual Error Spike Detected',
      description: 'API timeout errors increased by 340% in the last hour',
      severity: 'critical',
      timestamp: '2024-01-15T11:30:00Z',
      pattern: 'error-1',
      confidence: 95,
      impact: 8.5
    },
    {
      id: 'anomaly-2',
      title: 'New Error Pattern Emerging',
      description: 'Previously unseen correlation between cache misses and memory pressure',
      severity: 'warning',
      timestamp: '2024-01-15T11:25:00Z',
      pattern: 'pattern-correlation-1',
      confidence: 87,
      impact: 6.2
    },
    {
      id: 'anomaly-3',
      title: 'Prediction Model Alert',
      description: 'High probability of service disruption in next 2 hours based on current patterns',
      severity: 'error',
      timestamp: '2024-01-15T11:20:00Z',
      pattern: 'prediction-1',
      confidence: 92,
      impact: 9.1
    }
  ];

  // Mock prediction data
  const predictionData = [
    { time: '11:00', current: 45, predicted: 48, confidence: 95 },
    { time: '12:00', current: null, predicted: 52, confidence: 92 },
    { time: '13:00', current: null, predicted: 67, confidence: 88 },
    { time: '14:00', current: null, predicted: 78, confidence: 85 },
    { time: '15:00', current: null, predicted: 85, confidence: 82 },
    { time: '16:00', current: null, predicted: 92, confidence: 79 }
  ];

  // Mock correlation data
  const correlationData = [
    { pattern: 'API Timeouts', memory: 0.85, database: 0.92, network: 0.67, cache: 0.45 },
    { pattern: 'Cache Misses', memory: 0.34, database: 0.78, network: 0.23, cache: 0.95 },
    { pattern: 'Service Errors', memory: 0.91, database: 0.56, network: 0.89, cache: 0.12 },
    { pattern: 'User Errors', memory: 0.12, database: 0.34, network: 0.15, cache: 0.67 }
  ];

  const getNodeColor = (node: PatternNode) => {
    const severityColors = {
      low: '#10B981',
      medium: '#F59E0B',
      high: '#EF4444',
      critical: '#DC2626'
    };
    return severityColors[node.severity];
  };

  const getNodeSize = (frequency: number) => {
    return Math.max(20, Math.min(60, frequency));
  };

  const renderPatternMap = () => (
    <div className="h-full flex">
      {/* Pattern Canvas */}
      <div className="flex-1 bg-gray-50 relative overflow-hidden">
        {/* Zoom Controls */}
        <div className="absolute top-4 right-4 z-10 flex flex-col gap-2">
          <button
            onClick={() => setZoomLevel(prev => Math.min(3, prev + 0.2))}
            className="p-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <ZoomIn className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel(prev => Math.max(0.5, prev - 0.2))}
            className="p-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow"
          >
            <ZoomOut className="w-4 h-4" />
          </button>
          <button
            onClick={() => setZoomLevel(1)}
            className="p-2 bg-white rounded-lg shadow-sm hover:shadow-md transition-shadow text-xs"
          >
            1:1
          </button>
        </div>

        {/* Pattern Network Visualization */}
        <div
          ref={canvasRef}
          className="w-full h-full relative"
          style={{ transform: `scale(${zoomLevel})`, transformOrigin: 'center center' }}
        >
          {/* Connection Lines */}
          <svg className="absolute inset-0 w-full h-full pointer-events-none">
            {patternNodes.map(node =>
              node.connections.map(targetId => {
                const target = patternNodes.find(n => n.id === targetId);
                if (!target) return null;

                return (
                  <line
                    key={`${node.id}-${targetId}`}
                    x1={node.x}
                    y1={node.y}
                    x2={target.x}
                    y2={target.y}
                    stroke="#E5E7EB"
                    strokeWidth="2"
                    opacity="0.6"
                  />
                );
              })
            )}
          </svg>

          {/* Pattern Nodes */}
          {patternNodes.map(node => (
            <motion.div
              key={node.id}
              className="absolute cursor-pointer"
              style={{
                left: node.x - getNodeSize(node.frequency) / 2,
                top: node.y - getNodeSize(node.frequency) / 2,
                width: getNodeSize(node.frequency),
                height: getNodeSize(node.frequency)
              }}
              whileHover={{ scale: 1.1 }}
              onClick={() => setSelectedPattern(node)}
            >
              <div
                className="w-full h-full rounded-full flex items-center justify-center text-white shadow-lg"
                style={{ backgroundColor: getNodeColor(node) }}
              >
                {node.type === 'error' && <AlertTriangle className="w-4 h-4" />}
                {node.type === 'cause' && <Search className="w-4 h-4" />}
                {node.type === 'system' && <Settings className="w-4 h-4" />}
                {node.type === 'user' && <Eye className="w-4 h-4" />}
              </div>

              {/* Node Label */}
              <div className="absolute top-full left-1/2 transform -translate-x-1/2 mt-2 text-xs font-medium text-gray-700 whitespace-nowrap bg-white px-2 py-1 rounded shadow-sm">
                {node.label}
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Pattern Details Panel */}
      <AnimatePresence>
        {selectedPattern && (
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: 320, opacity: 1 }}
            exit={{ width: 0, opacity: 0 }}
            className="bg-white border-l border-gray-200 p-6 overflow-y-auto"
          >
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-gray-900">{selectedPattern.label}</h3>
                <button
                  onClick={() => setSelectedPattern(null)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  ×
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Type</label>
                  <p className="capitalize text-gray-900">{selectedPattern.type}</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Severity</label>
                  <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${
                    selectedPattern.severity === 'critical' ? 'bg-purple-100 text-purple-800' :
                    selectedPattern.severity === 'high' ? 'bg-purple-100 text-purple-400' :
                    selectedPattern.severity === 'medium' ? 'bg-purple-100 text-purple-400' :
                    'bg-purple-100 text-purple-800'
                  }`}>
                    {selectedPattern.severity}
                  </span>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Frequency</label>
                  <p className="text-gray-900">{selectedPattern.frequency} occurrences</p>
                </div>

                <div>
                  <label className="text-sm font-medium text-gray-500">Last Seen</label>
                  <p className="text-gray-900">{new Date(selectedPattern.timestamp).toLocaleString()}</p>
                </div>

                {selectedPattern.metadata.errorCode && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Error Code</label>
                    <p className="text-gray-900 font-mono">{selectedPattern.metadata.errorCode}</p>
                  </div>
                )}

                {selectedPattern.metadata.component && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Component</label>
                    <p className="text-gray-900">{selectedPattern.metadata.component}</p>
                  </div>
                )}

                {selectedPattern.metadata.userImpact && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">User Impact</label>
                    <div className="flex items-center space-x-2">
                      <div className="flex-1 bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-600 h-2 rounded-full"
                          style={{ width: `${selectedPattern.metadata.userImpact}%` }}
                        />
                      </div>
                      <span className="text-sm text-gray-600">{selectedPattern.metadata.userImpact}%</span>
                    </div>
                  </div>
                )}

                {selectedPattern.metadata.resolution && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Suggested Resolution</label>
                    <p className="text-gray-900 text-sm">{selectedPattern.metadata.resolution}</p>
                  </div>
                )}
              </div>

              <div className="pt-4 border-t border-gray-200">
                <button className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 transition-colors">
                  Investigate Further
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderAnomalyDetection = () => (
    <div className="space-y-6">
      {/* Anomaly Alerts */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
            <Bell className="w-5 h-5 text-purple-400" />
            Active Anomaly Alerts
          </h3>
          <button className="text-purple-600 hover:text-purple-800 flex items-center gap-1">
            <RefreshCw className="w-4 h-4" />
            Refresh
          </button>
        </div>

        <div className="space-y-3">
          {anomalyAlerts.map(alert => (
            <motion.div
              key={alert.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-4 rounded-lg border-l-4 ${
                alert.severity === 'critical' ? 'bg-purple-50 border-purple-500' :
                alert.severity === 'error' ? 'bg-purple-50 border-purple-500' :
                alert.severity === 'warning' ? 'bg-purple-50 border-purple-500' :
                'bg-purple-50 border-purple-500'
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">{alert.title}</h4>
                  <p className="text-sm text-gray-600 mt-1">{alert.description}</p>
                  <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                    <span>{new Date(alert.timestamp).toLocaleString()}</span>
                    <span>Confidence: {alert.confidence}%</span>
                    <span>Impact: {alert.impact}/10</span>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button className="text-purple-600 hover:text-purple-800">
                    <Eye className="w-4 h-4" />
                  </button>
                  <button className="text-gray-400 hover:text-gray-600">
                    ×
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Prediction Timeline */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <TrendingUp className="w-5 h-5 text-purple-500" />
          Error Prediction Timeline
        </h3>

        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={predictionData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Area
                type="monotone"
                dataKey="current"
                stroke="#8B5CF6"
                fill="#8B5CF6"
                fillOpacity={0.6}
                name="Current Errors"
              />
              <Area
                type="monotone"
                dataKey="predicted"
                stroke="#F59E0B"
                fill="#F59E0B"
                fillOpacity={0.3}
                strokeDasharray="5 5"
                name="Predicted Errors"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderCorrelationAnalysis = () => (
    <div className="space-y-6">
      {/* Correlation Matrix */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Network className="w-5 h-5 text-purple-500" />
          Pattern Correlation Matrix
        </h3>

        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={correlationData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="pattern" />
              <PolarRadiusAxis domain={[0, 1]} />
              <Radar
                name="Memory"
                dataKey="memory"
                stroke="#8B5CF6"
                fill="#8B5CF6"
                fillOpacity={0.3}
              />
              <Radar
                name="Database"
                dataKey="database"
                stroke="#F59E0B"
                fill="#F59E0B"
                fillOpacity={0.3}
              />
              <Radar
                name="Network"
                dataKey="network"
                stroke="#EF4444"
                fill="#EF4444"
                fillOpacity={0.3}
              />
              <Radar
                name="Cache"
                dataKey="cache"
                stroke="#10B981"
                fill="#10B981"
                fillOpacity={0.3}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Pattern Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Brain className="w-5 h-5 text-purple-500" />
            AI Insights
          </h4>
          <div className="space-y-3">
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-800">
                <strong>Strong correlation detected:</strong> API timeouts and database slow queries have 92% correlation coefficient.
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-800">
                <strong>Pattern emergence:</strong> New error pattern forming around cache misses during peak hours.
              </p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-sm text-purple-800">
                <strong>Optimization opportunity:</strong> Reducing memory pressure could prevent 78% of service errors.
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Target className="w-5 h-5 text-purple-500" />
            Recommended Actions
          </h4>
          <div className="space-y-3">
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">Immediate: Scale database resources</p>
                <p className="text-xs text-gray-600">High impact, low effort</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">Short-term: Implement cache warming</p>
                <p className="text-xs text-gray-600">Medium impact, medium effort</p>
              </div>
            </div>
            <div className="flex items-start space-x-3">
              <div className="w-2 h-2 bg-purple-500 rounded-full mt-2"></div>
              <div>
                <p className="text-sm font-medium text-gray-900">Long-term: Refactor API architecture</p>
                <p className="text-xs text-gray-600">High impact, high effort</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderRootCauseAnalysis = () => (
    <div className="space-y-6">
      {/* Root Cause Tree */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <GitBranch className="w-5 h-5 text-purple-500" />
          Root Cause Analysis Tree
        </h3>

        <div className="bg-gray-50 rounded-lg p-4 h-64 flex items-center justify-center">
          <div className="text-center text-gray-500">
            <Layers className="w-8 h-8 mx-auto mb-2" />
            <p>Interactive root cause tree visualization</p>
            <p className="text-sm">Click on error patterns from the Pattern Map to explore</p>
          </div>
        </div>
      </div>

      {/* Impact Analysis */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-gray-900">System Impact</h4>
            <Shield className="w-5 h-5 text-purple-500" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Service Availability</span>
              <span className="text-sm font-medium text-purple-600">-12%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Response Time</span>
              <span className="text-sm font-medium text-purple-400">+340ms</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Error Rate</span>
              <span className="text-sm font-medium text-purple-600">+5.7%</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-gray-900">User Impact</h4>
            <Eye className="w-5 h-5 text-purple-500" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Affected Users</span>
              <span className="text-sm font-medium text-gray-900">2,847</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Session Abandonment</span>
              <span className="text-sm font-medium text-purple-600">+23%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Support Tickets</span>
              <span className="text-sm font-medium text-purple-400">+156</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="font-semibold text-gray-900">Business Impact</h4>
            <Activity className="w-5 h-5 text-purple-500" />
          </div>
          <div className="space-y-3">
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Revenue Impact</span>
              <span className="text-sm font-medium text-purple-600">-$12,400</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">SLA Violations</span>
              <span className="text-sm font-medium text-purple-400">3</span>
            </div>
            <div className="flex justify-between">
              <span className="text-sm text-gray-600">Recovery Cost</span>
              <span className="text-sm font-medium text-gray-900">$3,200</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'pattern-map', label: 'Pattern Map', icon: Network },
    { id: 'anomaly-detection', label: 'Anomaly Detection', icon: Bell },
    { id: 'correlation-analysis', label: 'Correlation Analysis', icon: BarChart3 },
    { id: 'root-cause-analysis', label: 'Root Cause Analysis', icon: Search }
  ];

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <Network className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Error Pattern Intelligence Center
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full font-medium">
                  CONSOLIDATED
                </span>
                <span>Advanced pattern detection and predictive analytics</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search patterns..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Filters */}
            <select
              value={filters.severity}
              onChange={(e) => setFilters(prev => ({ ...prev, severity: e.target.value }))}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>

            <select
              value={filters.timeRange}
              onChange={(e) => setFilters(prev => ({ ...prev, timeRange: e.target.value }))}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500"
            >
              <option value="1h">Last Hour</option>
              <option value="24h">Last 24 Hours</option>
              <option value="7d">Last 7 Days</option>
              <option value="30d">Last 30 Days</option>
            </select>

            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
            className="h-full p-6"
          >
            {activeTab === 'pattern-map' && renderPatternMap()}
            {activeTab === 'anomaly-detection' && renderAnomalyDetection()}
            {activeTab === 'correlation-analysis' && renderCorrelationAnalysis()}
            {activeTab === 'root-cause-analysis' && renderRootCauseAnalysis()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ConsolidatedErrorPatternIntelligenceCenter;
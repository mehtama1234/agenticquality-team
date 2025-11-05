import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Monitor,
  Camera,
  Activity,
  AlertTriangle,
  CheckCircle,
  Users,
  Shield,
  MapPin,
  Clock,
  Wifi,
  WifiOff,
  Bell,
  RefreshCw,
  Play,
  Volume2,
  Maximize
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/button';
import { Badge } from '../ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';

// Import the shared operational intelligence data loader
const OperationalIntelligenceDataLoader = {
  async getLiveMonitoringData() {
    // Use the JSON data we created
    return (await import('../../../../shared/frontend/lib/data/operational-intelligence/json/liveMonitoring.data.json')).default;
  },
  async getAlertManagementData() {
    return (await import('../../../../shared/frontend/lib/data/operational-intelligence/json/alertManagement.data.json')).default;
  },
  async getIncidentResponseData() {
    return (await import('../../../../shared/frontend/lib/data/operational-intelligence/json/incidentResponse.data.json')).default;
  },
  async getRiskComplianceData() {
    return (await import('../../../../shared/frontend/lib/data/operational-intelligence/json/riskCompliance.data.json')).default;
  },
  async getThreatDetectionData() {
    return (await import('../../../../shared/frontend/lib/data/operational-intelligence/json/threatDetection.data.json')).default;
  }
};

export const OperationalIntelligenceShowcase: React.FC = () => {
  const [activeTab, setActiveTab] = useState('live-monitoring');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);
  const [domain, setDomain] = useState('medical');

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [liveMonitoring, alertManagement, incidentResponse, riskCompliance, threatDetection] = await Promise.all([
          OperationalIntelligenceDataLoader.getLiveMonitoringData(),
          OperationalIntelligenceDataLoader.getAlertManagementData(),
          OperationalIntelligenceDataLoader.getIncidentResponseData(),
          OperationalIntelligenceDataLoader.getRiskComplianceData(),
          OperationalIntelligenceDataLoader.getThreatDetectionData()
        ]);

        setData({
          liveMonitoring,
          alertManagement,
          incidentResponse,
          riskCompliance,
          threatDetection
        });
      } catch (error) {
        console.error('Failed to load operational intelligence data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [domain]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-teal-600 bg-teal-100';
      case 'offline': return 'text-slate-600 bg-slate-100';
      case 'maintenance': return 'text-amber-600 bg-amber-100';
      default: return 'text-stone-600 bg-stone-100';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-violet-600 bg-violet-100 border-violet-200';
      case 'high': return 'text-amber-600 bg-amber-100 border-amber-200';
      case 'medium': return 'text-indigo-600 bg-indigo-100 border-indigo-200';
      case 'low': return 'text-teal-600 bg-teal-100 border-teal-200';
      default: return 'text-slate-600 bg-slate-100 border-slate-200';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center gap-3">
          <RefreshCw className="w-6 h-6 animate-spin text-indigo-600" />
          <span className="text-slate-600">Loading operational intelligence data...</span>
        </div>
      </div>
    );
  }

  if (!data) {
    return (
      <div className="text-center py-8">
        <AlertTriangle className="w-16 h-16 text-amber-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-slate-900 mb-2">Data Loading Error</h2>
        <p className="text-slate-600">Unable to load operational intelligence data.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-gradient-to-br from-indigo-500 to-violet-600 rounded-xl">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Operational Intelligence</h1>
            <p className="text-slate-600">Comprehensive monitoring, alerting, and compliance dashboard</p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={domain}
            onChange={(e) => setDomain(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm"
          >
            <option value="medical">Medical</option>
            <option value="financial">Financial</option>
            <option value="legal">Legal</option>
            <option value="operational">Operational</option>
          </select>

          <div className="flex items-center gap-2 px-3 py-2 bg-white rounded-lg border border-slate-200">
            <div className="w-2 h-2 bg-teal-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-slate-700">LIVE</span>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="live-monitoring" className="space-y-6">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="live-monitoring">Live Monitoring</TabsTrigger>
          <TabsTrigger value="alerts">Alerts</TabsTrigger>
          <TabsTrigger value="compliance">Compliance</TabsTrigger>
          <TabsTrigger value="incidents">Incidents</TabsTrigger>
          <TabsTrigger value="threats">Threats</TabsTrigger>
        </TabsList>

        {/* Live Monitoring Tab */}
        <TabsContent value="live-monitoring" className="space-y-6">
          {/* System Overview */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Total Sources</p>
                    <p className="text-3xl font-bold text-indigo-600">{data.liveMonitoring.liveMonitoringSystem.systemOverview.totalSources}</p>
                  </div>
                  <div className="p-3 bg-indigo-100 rounded-full">
                    <Camera className="w-6 h-6 text-indigo-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Active Sources</p>
                    <p className="text-3xl font-bold text-teal-600">{data.liveMonitoring.liveMonitoringSystem.systemOverview.activeSources}</p>
                  </div>
                  <div className="p-3 bg-teal-100 rounded-full">
                    <CheckCircle className="w-6 h-6 text-teal-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Live Viewers</p>
                    <p className="text-3xl font-bold text-violet-600">{data.liveMonitoring.liveMonitoringSystem.systemOverview.liveViewers}</p>
                  </div>
                  <div className="p-3 bg-violet-100 rounded-full">
                    <Users className="w-6 h-6 text-violet-600" />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Data Retention</p>
                    <p className="text-3xl font-bold text-amber-600">{data.liveMonitoring.liveMonitoringSystem.systemOverview.dataRetention}</p>
                  </div>
                  <div className="p-3 bg-amber-100 rounded-full">
                    <Activity className="w-6 h-6 text-amber-600" />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Live Sources */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Live Source Feeds</span>
                <div className="flex items-center gap-2 text-sm text-slate-600">
                  <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                  <span>All systems operational</span>
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.liveMonitoring.liveMonitoringSystem.observationSources.map((source: any) => (
                  <motion.div
                    key={source.id}
                    className="border border-slate-200 rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                    whileHover={{ scale: 1.02 }}
                  >
                    {/* Source Feed Preview */}
                    <div className="relative aspect-video bg-slate-900 flex items-center justify-center">
                      <div className="text-white text-center">
                        <Camera className="w-12 h-12 mx-auto mb-2 opacity-50" />
                        <p className="text-sm opacity-75">Live Feed</p>
                        <p className="text-xs opacity-50">{source.dataRate}</p>
                      </div>

                      {/* Status Indicator */}
                      <div className="absolute top-2 left-2 flex items-center gap-2">
                        {source.status === 'online' ? (
                          <div className="flex items-center gap-1 px-2 py-1 bg-teal-500/80 rounded text-white text-xs">
                            <Wifi className="w-3 h-3" />
                            LIVE
                          </div>
                        ) : (
                          <div className="flex items-center gap-1 px-2 py-1 bg-slate-500/80 rounded text-white text-xs">
                            <WifiOff className="w-3 h-3" />
                            OFFLINE
                          </div>
                        )}
                      </div>

                      {/* Controls Overlay */}
                      <div className="absolute bottom-2 right-2 flex items-center gap-1">
                        <button className="p-1 bg-black/50 rounded text-white hover:bg-black/70">
                          <Play className="w-4 h-4" />
                        </button>
                        <button className="p-1 bg-black/50 rounded text-white hover:bg-black/70">
                          <Volume2 className="w-4 h-4" />
                        </button>
                        <button className="p-1 bg-black/50 rounded text-white hover:bg-black/70">
                          <Maximize className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    {/* Source Details */}
                    <div className="p-4">
                      <div className="flex items-center justify-between mb-2">
                        <h3 className="font-semibold text-slate-900">{source.name}</h3>
                        <Badge className={getStatusColor(source.status)}>
                          {source.status}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-1 text-sm text-slate-600 mb-2">
                        <MapPin className="w-4 h-4" />
                        <span>{source.location}</span>
                      </div>

                      {/* Source Stats */}
                      <div className="grid grid-cols-2 gap-2 text-xs text-slate-600">
                        <div>
                          <span>Quality: {source.qualityScore}%</span>
                        </div>
                        <div>
                          <span>Latency: {source.networkLatency}</span>
                        </div>
                        <div>
                          <span>Viewers: {source.currentViewers}</span>
                        </div>
                        <div>
                          <span>Zone: {source.zone}</span>
                        </div>
                      </div>

                      {/* Recent Alerts */}
                      {source.alerts && source.alerts.length > 0 && (
                        <div className="mt-3 pt-3 border-t border-slate-200">
                          <div className="text-xs text-slate-600">Recent Alert:</div>
                          {source.alerts.map((alert: any, index: number) => (
                            <div key={index} className="flex items-center gap-1 text-xs text-amber-600 mt-1">
                              <AlertTriangle className="w-3 h-3" />
                              <span>{alert.time} - {alert.message}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Alerts Tab */}
        <TabsContent value="alerts" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Active Alerts</p>
                    <p className="text-3xl font-bold text-violet-600">{data.alertManagement.alertManagementSystem.systemStatus.activeNotifications}</p>
                  </div>
                  <AlertTriangle className="w-8 h-8 text-violet-400" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Resolved Today</p>
                    <p className="text-3xl font-bold text-teal-600">{data.alertManagement.alertManagementSystem.systemStatus.resolvedToday}</p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-teal-400" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Avg Response Time</p>
                    <p className="text-3xl font-bold text-indigo-600">{data.alertManagement.alertManagementSystem.systemStatus.avgResponseTime}</p>
                  </div>
                  <Clock className="w-8 h-8 text-indigo-400" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-slate-600">Escalated</p>
                    <p className="text-3xl font-bold text-amber-600">{data.alertManagement.alertManagementSystem.systemStatus.escalatedCount}</p>
                  </div>
                  <Shield className="w-8 h-8 text-amber-400" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Active Alerts */}
          <Card>
            <CardHeader>
              <CardTitle>Active Alerts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data.alertManagement.alertManagementSystem.activeAlerts.map((alert: any) => (
                  <div key={alert.id} className="p-4 border border-slate-200 rounded-lg">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-3">
                        <div className={`p-2 rounded-lg ${getSeverityColor(alert.priority).replace('text-', 'bg-').replace('600', '100')}`}>
                          <AlertTriangle className={`w-5 h-5 ${getSeverityColor(alert.priority).split(' ')[0]}`} />
                        </div>
                        <div>
                          <h3 className="font-semibold text-slate-900">{alert.title}</h3>
                          <p className="text-sm text-slate-600">{alert.description}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Badge className={getSeverityColor(alert.priority)}>
                          {alert.priority}
                        </Badge>
                        <Badge className={getStatusColor(alert.status)}>
                          {alert.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-slate-500">
                      <span>Source: {alert.source}</span>
                      <span>Assigned: {alert.assignedTo}</span>
                      <span>Impact: {alert.impactScore}/10</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Other tabs with placeholder content */}
        <TabsContent value="compliance">
          <Card>
            <CardHeader>
              <CardTitle>Compliance Overview</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">Compliance monitoring dashboard with governance tracking and audit trails.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="incidents">
          <Card>
            <CardHeader>
              <CardTitle>Incident Response</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">Active incident workflows and response team coordination.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="threats">
          <Card>
            <CardHeader>
              <CardTitle>Threat Detection</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-slate-600">AI-powered anomaly detection and threat intelligence.</p>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};
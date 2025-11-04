import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, AreaChart, Area,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Treemap, Sankey
} from 'recharts';
import { AlertTriangle, Phone, Users, Clock, TrendingUp, Shield, Activity, Map } from 'lucide-react';

/**
 * Emergency Services Voice Annotation Workflow Dashboard
 *
 * Shows the complete 7-step workflow:
 * 1. Get Requests - Incoming 911 calls
 * 2. Route Work - Assign to appropriate annotators
 * 3. Do Work - Multi-layer annotation process
 * 4. Check Quality - Quality validation
 * 5. Aggregate Results - Consensus building
 * 6. Package Results - Dispatch recommendations
 * 7. Validation Loops - Continuous improvement
 */

const EmergencyServicesWorkflowDashboard = () => {
  const [selectedTimeRange, setSelectedTimeRange] = useState('24h');
  const [selectedWorkflow, setSelectedWorkflow] = useState('overview');
  const [realTimeMode, setRealTimeMode] = useState(false);

  // Color scheme for emergency priority levels
  const priorityColors = {
    P1: '#dc2626', // Red - Immediate
    P2: '#f97316', // Orange - Urgent
    P3: '#eab308', // Yellow - Delayed
    P4: '#22c55e'  // Green - Non-emergency
  };

  // ==================== STEP 1: GET REQUESTS ====================
  const GetRequestsView = () => {
    const incomingCallsData = [
      { time: '00:00', calls: 45, emergency: 12, nonEmergency: 33 },
      { time: '04:00', calls: 32, emergency: 8, nonEmergency: 24 },
      { time: '08:00', calls: 78, emergency: 25, nonEmergency: 53 },
      { time: '12:00', calls: 95, emergency: 35, nonEmergency: 60 },
      { time: '16:00', calls: 88, emergency: 30, nonEmergency: 58 },
      { time: '20:00', calls: 92, emergency: 40, nonEmergency: 52 },
    ];

    const callTypeDistribution = [
      { type: 'Medical', count: 450, percentage: 40, avgResponseTime: 4.2 },
      { type: 'Police', count: 340, percentage: 30, avgResponseTime: 5.8 },
      { type: 'Fire', count: 110, percentage: 10, avgResponseTime: 3.9 },
      { type: 'Mental Health', count: 112, percentage: 10, avgResponseTime: 8.5 },
      { type: 'Other', count: 113, percentage: 10, avgResponseTime: 12.0 }
    ];

    const queueMetrics = {
      currentQueue: 23,
      avgWaitTime: '00:45',
      longestWait: '02:15',
      abandonedCalls: 3,
      callBackQueue: 8
    };

    return (
      <div className="space-y-6">
        {/* Queue Status Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-lg shadow-lg border-l-4 border-red-500">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Current Queue</p>
                <p className="text-2xl font-bold">{queueMetrics.currentQueue}</p>
              </div>
              <Phone className="h-8 w-8 text-red-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-lg border-l-4 border-yellow-500">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Avg Wait</p>
                <p className="text-2xl font-bold">{queueMetrics.avgWaitTime}</p>
              </div>
              <Clock className="h-8 w-8 text-yellow-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-lg border-l-4 border-orange-500">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Longest Wait</p>
                <p className="text-2xl font-bold">{queueMetrics.longestWait}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-lg border-l-4 border-gray-500">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Abandoned</p>
                <p className="text-2xl font-bold">{queueMetrics.abandonedCalls}</p>
              </div>
              <Phone className="h-8 w-8 text-gray-500" />
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg shadow-lg border-l-4 border-blue-500">
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-gray-600">Callback Queue</p>
                <p className="text-2xl font-bold">{queueMetrics.callBackQueue}</p>
              </div>
              <Phone className="h-8 w-8 text-blue-500" />
            </div>
          </div>
        </div>

        {/* Incoming Calls Timeline */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">📞 Incoming Call Volume (24h)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={incomingCallsData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="emergency" stackId="1" stroke="#dc2626" fill="#dc2626" name="Emergency" />
              <Area type="monotone" dataKey="nonEmergency" stackId="1" stroke="#22c55e" fill="#22c55e" name="Non-Emergency" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Call Type Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">📊 Call Type Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={callTypeDistribution}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({type, percentage}) => `${type}: ${percentage}%`}
                >
                  {callTypeDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#dc2626', '#3b82f6', '#f97316', '#8b5cf6', '#6b7280'][index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">⏱️ Response Time by Type</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={callTypeDistribution}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="type" />
                <YAxis label={{ value: 'Minutes', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Bar dataKey="avgResponseTime" fill="#3b82f6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    );
  };

  // ==================== STEP 2: ROUTE WORK ====================
  const RouteWorkView = () => {
    const routingMetrics = {
      totalAnnotators: 45,
      availableNow: 38,
      onBreak: 4,
      inTraining: 3,
      avgUtilization: 78
    };

    const annotatorAllocation = [
      { specialty: 'Emergency Dispatcher', available: 12, busy: 8, queue: 5 },
      { specialty: 'Paramedic Annotator', available: 8, busy: 7, queue: 3 },
      { specialty: 'Law Enforcement', available: 6, busy: 5, queue: 2 },
      { specialty: 'Crisis Counselor', available: 4, busy: 3, queue: 1 },
      { specialty: 'Audio Forensics', available: 3, busy: 2, queue: 0 },
      { specialty: 'Senior Supervisor', available: 5, busy: 4, queue: 1 }
    ];

    const routingEfficiency = [
      { hour: '00:00', autoRouted: 85, manualRouted: 15, avgTime: 2.3 },
      { hour: '04:00', autoRouted: 92, manualRouted: 8, avgTime: 1.8 },
      { hour: '08:00', autoRouted: 78, manualRouted: 22, avgTime: 3.1 },
      { hour: '12:00', autoRouted: 75, manualRouted: 25, avgTime: 3.5 },
      { hour: '16:00', autoRouted: 80, manualRouted: 20, avgTime: 2.9 },
      { hour: '20:00', autoRouted: 88, manualRouted: 12, avgTime: 2.1 }
    ];

    const escalationPaths = {
      activeShooter: { primary: 'Law Enforcement', secondary: 'Senior Supervisor', tertiary: 'SWAT Consultant' },
      medicalCritical: { primary: 'Paramedic Annotator', secondary: 'Emergency Dispatcher', tertiary: 'Medical Director' },
      childEndangered: { primary: 'Crisis Counselor', secondary: 'Pediatric Specialist', tertiary: 'CPS Liaison' },
      domesticViolence: { primary: 'DV Expert', secondary: 'Law Enforcement', tertiary: 'Crisis Counselor' }
    };

    return (
      <div className="space-y-6">
        {/* Annotator Availability */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Total Annotators</p>
            <p className="text-2xl font-bold">{routingMetrics.totalAnnotators}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Available Now</p>
            <p className="text-2xl font-bold text-green-600">{routingMetrics.availableNow}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">On Break</p>
            <p className="text-2xl font-bold text-yellow-600">{routingMetrics.onBreak}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">In Training</p>
            <p className="text-2xl font-bold text-blue-600">{routingMetrics.inTraining}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Utilization</p>
            <p className="text-2xl font-bold text-purple-600">{routingMetrics.avgUtilization}%</p>
          </div>
        </div>

        {/* Annotator Allocation by Specialty */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">👥 Annotator Allocation by Specialty</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={annotatorAllocation}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="specialty" angle={-45} textAnchor="end" height={100} />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="available" stackId="a" fill="#22c55e" name="Available" />
              <Bar dataKey="busy" stackId="a" fill="#f97316" name="Busy" />
              <Bar dataKey="queue" stackId="a" fill="#dc2626" name="Queued" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Routing Efficiency */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">🎯 Auto-Routing Efficiency</h3>
            <ResponsiveContainer width="100%" height={250}>
              <LineChart data={routingEfficiency}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line type="monotone" dataKey="autoRouted" stroke="#22c55e" strokeWidth={2} name="Auto-Routed %" />
                <Line type="monotone" dataKey="manualRouted" stroke="#dc2626" strokeWidth={2} name="Manual Override %" />
              </LineChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">⚡ Routing Time Performance</h3>
            <ResponsiveContainer width="100%" height={250}>
              <AreaChart data={routingEfficiency}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="hour" />
                <YAxis label={{ value: 'Seconds', angle: -90, position: 'insideLeft' }} />
                <Tooltip />
                <Area type="monotone" dataKey="avgTime" stroke="#3b82f6" fill="#3b82f6" fillOpacity={0.6} name="Avg Routing Time" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Escalation Paths */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">🚨 Critical Escalation Paths</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {Object.entries(escalationPaths).map(([scenario, path]) => (
              <div key={scenario} className="border border-gray-200 rounded-lg p-4">
                <h4 className="font-semibold text-red-600 mb-2">
                  {scenario.replace(/([A-Z])/g, ' $1').trim()}
                </h4>
                <div className="flex items-center space-x-2">
                  <div className="bg-red-100 px-3 py-1 rounded">
                    <p className="text-xs text-gray-600">Primary</p>
                    <p className="text-sm font-semibold">{path.primary}</p>
                  </div>
                  <span>→</span>
                  <div className="bg-orange-100 px-3 py-1 rounded">
                    <p className="text-xs text-gray-600">Secondary</p>
                    <p className="text-sm font-semibold">{path.secondary}</p>
                  </div>
                  <span>→</span>
                  <div className="bg-yellow-100 px-3 py-1 rounded">
                    <p className="text-xs text-gray-600">Tertiary</p>
                    <p className="text-sm font-semibold">{path.tertiary}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  // ==================== STEP 3: DO WORK ====================
  const DoWorkView = () => {
    const annotationLayers = [
      { layer: 'Threat Assessment', avgTime: 8, accuracy: 98.5, completed: 1250 },
      { layer: 'Acoustic Scene', avgTime: 12, accuracy: 94.2, completed: 1230 },
      { layer: 'Information Extraction', avgTime: 15, accuracy: 92.8, completed: 1220 },
      { layer: 'Speaker Analysis', avgTime: 10, accuracy: 89.5, completed: 1210 },
      { layer: 'Medical Triage', avgTime: 18, accuracy: 96.5, completed: 580 },
      { layer: 'Dispatch Support', avgTime: 20, accuracy: 95.0, completed: 1200 }
    ];

    const threatDetectionMetrics = {
      weaponsMentioned: 45,
      activeViolence: 23,
      medicalEmergency: 156,
      immediatedanger: 89,
      falsePositives: 12
    };

    const acousticSceneBreakdown = [
      { sound: 'Screaming', detections: 78, criticalLevel: 'High' },
      { sound: 'Gunshots', detections: 12, criticalLevel: 'Critical' },
      { sound: 'Glass Breaking', detections: 34, criticalLevel: 'Medium' },
      { sound: 'Dog Barking', detections: 156, criticalLevel: 'Low' },
      { sound: 'Traffic', detections: 234, criticalLevel: 'Context' },
      { sound: 'Crying Child', detections: 45, criticalLevel: 'High' }
    ];

    const annotationProgress = [
      { time: '00:00', inProgress: 12, completed: 88, failed: 2 },
      { time: '04:00', inProgress: 8, completed: 92, failed: 1 },
      { time: '08:00', inProgress: 25, completed: 125, failed: 5 },
      { time: '12:00', inProgress: 30, completed: 145, failed: 8 },
      { time: '16:00', inProgress: 28, completed: 138, failed: 6 },
      { time: '20:00', inProgress: 22, completed: 142, failed: 4 }
    ];

    const medicalTriageDistribution = [
      { category: 'Immediate (Red)', count: 45, percentage: 25 },
      { category: 'Delayed (Yellow)', count: 68, percentage: 38 },
      { category: 'Minor (Green)', count: 52, percentage: 29 },
      { category: 'Deceased (Black)', count: 3, percentage: 2 },
      { category: 'Unknown', count: 12, percentage: 6 }
    ];

    return (
      <div className="space-y-6">
        {/* Multi-Layer Annotation Performance */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">🔍 Multi-Layer Annotation Performance</h3>
          <div className="space-y-3">
            {annotationLayers.map((layer, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <div className="flex-1">
                    <h4 className="font-semibold">{layer.layer}</h4>
                    <div className="flex space-x-6 mt-2">
                      <span className="text-sm text-gray-600">
                        ⏱️ Avg: {layer.avgTime}s
                      </span>
                      <span className="text-sm text-gray-600">
                        ✅ Accuracy: {layer.accuracy}%
                      </span>
                      <span className="text-sm text-gray-600">
                        📊 Completed: {layer.completed}
                      </span>
                    </div>
                  </div>
                  <div className="w-32">
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-green-500 h-2 rounded-full"
                        style={{ width: `${layer.accuracy}%` }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Threat Detection Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-red-50 p-4 rounded-lg shadow-lg border-l-4 border-red-500">
            <p className="text-sm text-gray-600">Weapons Mentioned</p>
            <p className="text-2xl font-bold text-red-600">{threatDetectionMetrics.weaponsMentioned}</p>
          </div>
          <div className="bg-orange-50 p-4 rounded-lg shadow-lg border-l-4 border-orange-500">
            <p className="text-sm text-gray-600">Active Violence</p>
            <p className="text-2xl font-bold text-orange-600">{threatDetectionMetrics.activeViolence}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg shadow-lg border-l-4 border-purple-500">
            <p className="text-sm text-gray-600">Medical Emergency</p>
            <p className="text-2xl font-bold text-purple-600">{threatDetectionMetrics.medicalEmergency}</p>
          </div>
          <div className="bg-yellow-50 p-4 rounded-lg shadow-lg border-l-4 border-yellow-500">
            <p className="text-sm text-gray-600">Immediate Danger</p>
            <p className="text-2xl font-bold text-yellow-600">{threatDetectionMetrics.immediatedanger}</p>
          </div>
          <div className="bg-gray-50 p-4 rounded-lg shadow-lg border-l-4 border-gray-500">
            <p className="text-sm text-gray-600">False Positives</p>
            <p className="text-2xl font-bold text-gray-600">{threatDetectionMetrics.falsePositives}</p>
          </div>
        </div>

        {/* Acoustic Scene Analysis */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">🔊 Critical Sounds Detected</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={acousticSceneBreakdown}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="sound" angle={-45} textAnchor="end" height={100} />
                <YAxis />
                <Tooltip />
                <Bar dataKey="detections" fill={(entry) => {
                  const colors = { Critical: '#dc2626', High: '#f97316', Medium: '#eab308', Low: '#22c55e', Context: '#6b7280' };
                  return colors[entry.criticalLevel] || '#6b7280';
                }} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">⚕️ Medical Triage Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={medicalTriageDistribution}
                  dataKey="count"
                  nameKey="category"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({category, percentage}) => `${percentage}%`}
                >
                  {medicalTriageDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#dc2626', '#f97316', '#22c55e', '#1f2937', '#9ca3af'][index]} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Annotation Progress Timeline */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">📈 Annotation Progress (24h)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={annotationProgress}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="time" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area type="monotone" dataKey="completed" stackId="1" stroke="#22c55e" fill="#22c55e" name="Completed" />
              <Area type="monotone" dataKey="inProgress" stackId="1" stroke="#3b82f6" fill="#3b82f6" name="In Progress" />
              <Area type="monotone" dataKey="failed" stackId="1" stroke="#dc2626" fill="#dc2626" name="Failed" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  // ==================== STEP 4: CHECK QUALITY ====================
  const CheckQualityView = () => {
    const qualityMetrics = {
      overallScore: 94.5,
      threatAccuracy: 98.2,
      locationAccuracy: 92.8,
      medicalAccuracy: 95.5,
      dispatchAccuracy: 93.0
    };

    const qualityTrends = [
      { date: 'Mon', score: 92.5, humanAgreement: 88, autoQA: 95 },
      { date: 'Tue', score: 93.2, humanAgreement: 89, autoQA: 96 },
      { date: 'Wed', score: 94.1, humanAgreement: 91, autoQA: 96 },
      { date: 'Thu', score: 93.8, humanAgreement: 90, autoQA: 95 },
      { date: 'Fri', score: 94.5, humanAgreement: 92, autoQA: 97 },
      { date: 'Sat', score: 95.2, humanAgreement: 93, autoQA: 97 },
      { date: 'Sun', score: 94.8, humanAgreement: 92, autoQA: 96 }
    ];

    const qualityIssues = [
      { issue: 'Missing Location', count: 23, severity: 'Critical', trend: 'decreasing' },
      { issue: 'Incomplete Medical Info', count: 45, severity: 'High', trend: 'stable' },
      { issue: 'Audio Quality Poor', count: 67, severity: 'Medium', trend: 'increasing' },
      { issue: 'Speaker Misidentification', count: 12, severity: 'Medium', trend: 'decreasing' },
      { issue: 'Wrong Priority Level', count: 8, severity: 'Critical', trend: 'stable' }
    ];

    const interAnnotatorAgreement = [
      { category: 'Threat Level', agreement: 96.5 },
      { category: 'Medical Triage', agreement: 94.2 },
      { category: 'Location', agreement: 91.8 },
      { category: 'Priority', agreement: 93.5 },
      { category: 'Units Needed', agreement: 89.2 }
    ];

    const expertReviewQueue = {
      pending: 45,
      inReview: 12,
      completed: 234,
      escalated: 8
    };

    return (
      <div className="space-y-6">
        {/* Quality Score Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-gradient-to-r from-green-400 to-blue-500 p-4 rounded-lg shadow-lg text-white">
            <p className="text-sm opacity-90">Overall Quality</p>
            <p className="text-3xl font-bold">{qualityMetrics.overallScore}%</p>
            <p className="text-xs opacity-75">Target: 95%</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Threat Accuracy</p>
            <p className="text-2xl font-bold text-green-600">{qualityMetrics.threatAccuracy}%</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Location Accuracy</p>
            <p className="text-2xl font-bold text-yellow-600">{qualityMetrics.locationAccuracy}%</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Medical Accuracy</p>
            <p className="text-2xl font-bold text-blue-600">{qualityMetrics.medicalAccuracy}%</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Dispatch Accuracy</p>
            <p className="text-2xl font-bold text-purple-600">{qualityMetrics.dispatchAccuracy}%</p>
          </div>
        </div>

        {/* Quality Trends */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">📊 Quality Trends (7 Days)</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={qualityTrends}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis domain={[85, 100]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="score" stroke="#22c55e" strokeWidth={3} name="Overall Score" />
              <Line type="monotone" dataKey="humanAgreement" stroke="#3b82f6" strokeWidth={2} name="Human Agreement" />
              <Line type="monotone" dataKey="autoQA" stroke="#f97316" strokeWidth={2} name="Auto QA Score" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Quality Issues and Inter-Annotator Agreement */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">⚠️ Quality Issues Detected</h3>
            <div className="space-y-3">
              {qualityIssues.map((issue, index) => (
                <div key={index} className="flex justify-between items-center border-b pb-2">
                  <div className="flex-1">
                    <p className="font-medium">{issue.issue}</p>
                    <div className="flex space-x-4 mt-1">
                      <span className={`text-xs px-2 py-1 rounded ${
                        issue.severity === 'Critical' ? 'bg-red-100 text-red-600' :
                        issue.severity === 'High' ? 'bg-orange-100 text-orange-600' :
                        'bg-yellow-100 text-yellow-600'
                      }`}>
                        {issue.severity}
                      </span>
                      <span className="text-sm text-gray-500">Count: {issue.count}</span>
                    </div>
                  </div>
                  <div className={`text-sm ${
                    issue.trend === 'decreasing' ? 'text-green-600' :
                    issue.trend === 'increasing' ? 'text-red-600' :
                    'text-gray-600'
                  }`}>
                    {issue.trend === 'decreasing' ? '↓' :
                     issue.trend === 'increasing' ? '↑' : '→'}
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">🤝 Inter-Annotator Agreement</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={interAnnotatorAgreement} layout="horizontal">
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" domain={[85, 100]} />
                <YAxis dataKey="category" type="category" width={100} />
                <Tooltip />
                <Bar dataKey="agreement" fill="#8b5cf6" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Expert Review Queue */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">👨‍⚕️ Expert Review Queue</h3>
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center p-4 bg-yellow-50 rounded-lg">
              <p className="text-3xl font-bold text-yellow-600">{expertReviewQueue.pending}</p>
              <p className="text-sm text-gray-600">Pending Review</p>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <p className="text-3xl font-bold text-blue-600">{expertReviewQueue.inReview}</p>
              <p className="text-sm text-gray-600">In Review</p>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <p className="text-3xl font-bold text-green-600">{expertReviewQueue.completed}</p>
              <p className="text-sm text-gray-600">Completed Today</p>
            </div>
            <div className="text-center p-4 bg-red-50 rounded-lg">
              <p className="text-3xl font-bold text-red-600">{expertReviewQueue.escalated}</p>
              <p className="text-sm text-gray-600">Escalated</p>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ==================== STEP 5: AGGREGATE RESULTS ====================
  const AggregateResultsView = () => {
    const aggregationMetrics = {
      totalAnnotations: 3450,
      multiAnnotator: 892,
      consensusReached: 845,
      requiresEscalation: 47,
      avgAgreement: 91.5
    };

    const consensusBreakdown = [
      { type: 'Unanimous', count: 523, percentage: 58.6 },
      { type: 'Majority (>75%)', count: 245, percentage: 27.5 },
      { type: 'Split (50-75%)', count: 77, percentage: 8.6 },
      { type: 'No Consensus', count: 47, percentage: 5.3 }
    ];

    const aggregationMethods = [
      { method: 'Conservative (Highest Threat)', usage: 45, accuracy: 98.5 },
      { method: 'Weighted Voting', usage: 30, accuracy: 94.2 },
      { method: 'Expert Override', usage: 15, accuracy: 99.1 },
      { method: 'Statistical Mode', usage: 10, accuracy: 91.8 }
    ];

    const conflictResolution = [
      { conflict: 'Priority Level Disagreement', occurrences: 145, resolution: 'Highest Priority Wins', successRate: 96 },
      { conflict: 'Location Ambiguity', occurrences: 89, resolution: 'Union of All Locations', successRate: 88 },
      { conflict: 'Medical Triage Split', occurrences: 67, resolution: 'Expert Escalation', successRate: 99 },
      { conflict: 'Threat Assessment Variance', occurrences: 45, resolution: 'Conservative Approach', successRate: 97 }
    ];

    return (
      <div className="space-y-6">
        {/* Aggregation Overview */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Total Annotations</p>
            <p className="text-2xl font-bold">{aggregationMetrics.totalAnnotations}</p>
          </div>
          <div className="bg-blue-50 p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Multi-Annotator</p>
            <p className="text-2xl font-bold text-blue-600">{aggregationMetrics.multiAnnotator}</p>
          </div>
          <div className="bg-green-50 p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Consensus Reached</p>
            <p className="text-2xl font-bold text-green-600">{aggregationMetrics.consensusReached}</p>
          </div>
          <div className="bg-red-50 p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Needs Escalation</p>
            <p className="text-2xl font-bold text-red-600">{aggregationMetrics.requiresEscalation}</p>
          </div>
          <div className="bg-purple-50 p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Avg Agreement</p>
            <p className="text-2xl font-bold text-purple-600">{aggregationMetrics.avgAgreement}%</p>
          </div>
        </div>

        {/* Consensus Distribution */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">🎯 Consensus Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={consensusBreakdown}
                  dataKey="count"
                  nameKey="type"
                  cx="50%"
                  cy="50%"
                  outerRadius={100}
                  label={({type, percentage}) => `${type}: ${percentage}%`}
                >
                  {consensusBreakdown.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={['#22c55e', '#3b82f6', '#f97316', '#dc2626'][index]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">🔄 Aggregation Methods Performance</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={aggregationMethods}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="method" angle={-45} textAnchor="end" height={100} />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="usage" fill="#3b82f6" name="Usage %" />
                <Bar yAxisId="right" dataKey="accuracy" fill="#22c55e" name="Accuracy %" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Conflict Resolution */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">⚔️ Conflict Resolution Strategies</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Conflict Type
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Occurrences
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Resolution Strategy
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Success Rate
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {conflictResolution.map((conflict, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {conflict.conflict}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {conflict.occurrences}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                        {conflict.resolution}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      <div className="flex items-center">
                        <span className="mr-2">{conflict.successRate}%</span>
                        <div className="w-16 bg-gray-200 rounded-full h-2">
                          <div
                            className="bg-green-500 h-2 rounded-full"
                            style={{ width: `${conflict.successRate}%` }}
                          />
                        </div>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    );
  };

  // ==================== STEP 6: PACKAGE RESULTS (DISPATCH) ====================
  const PackageResultsView = () => {
    const dispatchMetrics = {
      totalDispatched: 1250,
      avgResponseTime: 4.8,
      unitsDeployed: 2890,
      successfulResolutions: 1145
    };

    const priorityDistribution = [
      { priority: 'P1 - Immediate', count: 245, avgResponse: 3.2, units: 'Multiple' },
      { priority: 'P2 - Urgent', count: 456, avgResponse: 5.8, units: '2-3' },
      { priority: 'P3 - Delayed', count: 389, avgResponse: 8.5, units: '1-2' },
      { priority: 'P4 - Non-Emergency', count: 160, avgResponse: 15.2, units: '1' }
    ];

    const unitDeployment = [
      { unit: 'Ambulance', deployed: 890, utilization: 78 },
      { unit: 'Police', deployed: 745, utilization: 82 },
      { unit: 'Fire', deployed: 234, utilization: 45 },
      { unit: 'SWAT', deployed: 12, utilization: 95 },
      { unit: 'Mental Health', deployed: 156, utilization: 68 },
      { unit: 'K9', deployed: 45, utilization: 55 }
    ];

    const hospitalRouting = [
      { hospital: 'Level 1 Trauma', routed: 145, capacity: 85 },
      { hospital: 'Emergency Dept', routed: 523, capacity: 72 },
      { hospital: 'Pediatric', routed: 89, capacity: 65 },
      { hospital: 'Burn Center', routed: 23, capacity: 45 },
      { hospital: 'Psychiatric', routed: 67, capacity: 58 }
    ];

    const outcomeTracking = [
      { outcome: 'Resolved On Scene', count: 567, percentage: 45.4 },
      { outcome: 'Transport to Hospital', count: 423, percentage: 33.8 },
      { outcome: 'Arrest Made', count: 145, percentage: 11.6 },
      { outcome: 'False Alarm', count: 67, percentage: 5.4 },
      { outcome: 'Transferred to Other Agency', count: 48, percentage: 3.8 }
    ];

    return (
      <div className="space-y-6">
        {/* Dispatch Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="bg-gradient-to-r from-red-500 to-orange-500 p-4 rounded-lg shadow-lg text-white">
            <p className="text-sm opacity-90">Total Dispatched</p>
            <p className="text-3xl font-bold">{dispatchMetrics.totalDispatched}</p>
          </div>
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 p-4 rounded-lg shadow-lg text-white">
            <p className="text-sm opacity-90">Avg Response</p>
            <p className="text-3xl font-bold">{dispatchMetrics.avgResponseTime} min</p>
          </div>
          <div className="bg-gradient-to-r from-green-500 to-teal-500 p-4 rounded-lg shadow-lg text-white">
            <p className="text-sm opacity-90">Units Deployed</p>
            <p className="text-3xl font-bold">{dispatchMetrics.unitsDeployed}</p>
          </div>
          <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-4 rounded-lg shadow-lg text-white">
            <p className="text-sm opacity-90">Resolved</p>
            <p className="text-3xl font-bold">{dispatchMetrics.successfulResolutions}</p>
          </div>
        </div>

        {/* Priority Response Times */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">🚨 Response by Priority Level</h3>
          <div className="space-y-3">
            {priorityDistribution.map((item, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h4 className="font-semibold" style={{ color: priorityColors[`P${index + 1}`] }}>
                      {item.priority}
                    </h4>
                    <div className="flex space-x-6 mt-2 text-sm text-gray-600">
                      <span>📊 Count: {item.count}</span>
                      <span>⏱️ Avg Response: {item.avgResponse} min</span>
                      <span>🚑 Units: {item.units}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="w-32 bg-gray-200 rounded-full h-3">
                      <div
                        className="h-3 rounded-full"
                        style={{
                          width: `${(item.count / 1250) * 100}%`,
                          backgroundColor: priorityColors[`P${index + 1}`]
                        }}
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Unit Deployment and Hospital Routing */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">🚑 Unit Deployment & Utilization</h3>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={unitDeployment}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="unit" />
                <YAxis yAxisId="left" />
                <YAxis yAxisId="right" orientation="right" />
                <Tooltip />
                <Legend />
                <Bar yAxisId="left" dataKey="deployed" fill="#3b82f6" name="Deployed" />
                <Line yAxisId="right" type="monotone" dataKey="utilization" stroke="#dc2626" strokeWidth={2} name="Utilization %" />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">🏥 Hospital Routing & Capacity</h3>
            <div className="space-y-3">
              {hospitalRouting.map((hospital, index) => (
                <div key={index} className="flex justify-between items-center">
                  <div className="flex-1">
                    <p className="font-medium">{hospital.hospital}</p>
                    <p className="text-sm text-gray-600">Routed: {hospital.routed}</p>
                  </div>
                  <div className="w-32">
                    <p className="text-sm text-right text-gray-600 mb-1">{hospital.capacity}%</p>
                    <div className="bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          hospital.capacity > 80 ? 'bg-red-500' :
                          hospital.capacity > 60 ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${hospital.capacity}%` }}
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Outcome Tracking */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">📊 Call Outcome Tracking</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={outcomeTracking}
                dataKey="count"
                nameKey="outcome"
                cx="50%"
                cy="50%"
                outerRadius={100}
                label={({outcome, percentage}) => `${outcome}: ${percentage}%`}
              >
                {outcomeTracking.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={['#22c55e', '#3b82f6', '#f97316', '#6b7280', '#8b5cf6'][index]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  // ==================== STEP 7: VALIDATION LOOPS ====================
  const ValidationLoopsView = () => {
    const learningMetrics = {
      goldenDatasetSize: 15000,
      weeklyCalibrations: 45,
      annotatorImprovementRate: 12.5,
      modelAccuracyGain: 8.2,
      falsePositiveReduction: 35
    };

    const annotatorPerformance = [
      { week: 'W1', avgScore: 82, topPerformer: 89, bottomPerformer: 73 },
      { week: 'W2', avgScore: 84, topPerformer: 91, bottomPerformer: 75 },
      { week: 'W3', avgScore: 86, topPerformer: 92, bottomPerformer: 78 },
      { week: 'W4', avgScore: 88, topPerformer: 94, bottomPerformer: 80 },
      { week: 'W5', avgScore: 90, topPerformer: 95, bottomPerformer: 83 },
      { week: 'W6', avgScore: 91, topPerformer: 96, bottomPerformer: 85 }
    ];

    const patternLearning = [
      { pattern: 'Active Shooter Protocol', detections: 12, accuracy: 100, improvement: '+15%' },
      { pattern: 'Cardiac Emergency', detections: 156, accuracy: 96.5, improvement: '+8%' },
      { pattern: 'Domestic Violence', detections: 89, accuracy: 94.2, improvement: '+12%' },
      { pattern: 'Child Emergency', detections: 45, accuracy: 98.5, improvement: '+6%' },
      { pattern: 'Mental Health Crisis', detections: 123, accuracy: 91.8, improvement: '+18%' }
    ];

    const feedbackIntegration = [
      { source: 'Dispatcher Feedback', items: 234, implemented: 189, impact: 'High' },
      { source: 'Hospital Outcomes', items: 156, implemented: 145, impact: 'Critical' },
      { source: 'Police Reports', items: 89, implemented: 78, impact: 'Medium' },
      { source: 'Caller Surveys', items: 567, implemented: 423, impact: 'Medium' },
      { source: 'Court Records', items: 23, implemented: 23, impact: 'Critical' }
    ];

    const modelPerformance = [
      { model: 'Threat Detection v2.1', f1Score: 0.965, precision: 0.978, recall: 0.952 },
      { model: 'Location Extraction v1.8', f1Score: 0.932, precision: 0.945, recall: 0.919 },
      { model: 'Medical Triage v3.0', f1Score: 0.958, precision: 0.971, recall: 0.945 },
      { model: 'Acoustic Scene v1.5', f1Score: 0.912, precision: 0.923, recall: 0.901 }
    ];

    return (
      <div className="space-y-6">
        {/* Learning Metrics Overview */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          <div className="bg-gradient-to-r from-indigo-500 to-purple-500 p-4 rounded-lg shadow-lg text-white">
            <p className="text-sm opacity-90">Golden Dataset</p>
            <p className="text-2xl font-bold">{learningMetrics.goldenDatasetSize}</p>
            <p className="text-xs opacity-75">Verified calls</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Weekly Calibrations</p>
            <p className="text-2xl font-bold text-blue-600">{learningMetrics.weeklyCalibrations}</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Annotator Improvement</p>
            <p className="text-2xl font-bold text-green-600">+{learningMetrics.annotatorImprovementRate}%</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">Model Accuracy Gain</p>
            <p className="text-2xl font-bold text-purple-600">+{learningMetrics.modelAccuracyGain}%</p>
          </div>
          <div className="bg-white p-4 rounded-lg shadow-lg">
            <p className="text-sm text-gray-600">False Positive ↓</p>
            <p className="text-2xl font-bold text-orange-600">{learningMetrics.falsePositiveReduction}%</p>
          </div>
        </div>

        {/* Annotator Performance Improvement */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">📈 Annotator Performance Improvement</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={annotatorPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="week" />
              <YAxis domain={[70, 100]} />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="avgScore" stroke="#3b82f6" strokeWidth={3} name="Average Score" />
              <Line type="monotone" dataKey="topPerformer" stroke="#22c55e" strokeWidth={2} name="Top Performer" />
              <Line type="monotone" dataKey="bottomPerformer" stroke="#f97316" strokeWidth={2} name="Bottom Performer" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Pattern Learning and Feedback Integration */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">🧠 Pattern Recognition Learning</h3>
            <div className="space-y-3">
              {patternLearning.map((pattern, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{pattern.pattern}</p>
                      <div className="flex space-x-4 mt-1 text-sm text-gray-600">
                        <span>Detections: {pattern.detections}</span>
                        <span>Accuracy: {pattern.accuracy}%</span>
                      </div>
                    </div>
                    <span className="text-green-600 font-semibold">{pattern.improvement}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white p-6 rounded-lg shadow-lg">
            <h3 className="text-lg font-bold mb-4">🔄 Feedback Integration</h3>
            <div className="space-y-3">
              {feedbackIntegration.map((feedback, index) => (
                <div key={index} className="border border-gray-200 rounded-lg p-3">
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="font-medium">{feedback.source}</p>
                      <div className="flex space-x-4 mt-1 text-sm text-gray-600">
                        <span>Items: {feedback.items}</span>
                        <span>Implemented: {feedback.implemented}</span>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded text-xs font-semibold ${
                      feedback.impact === 'Critical' ? 'bg-red-100 text-red-600' :
                      feedback.impact === 'High' ? 'bg-orange-100 text-orange-600' :
                      'bg-yellow-100 text-yellow-600'
                    }`}>
                      {feedback.impact}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Model Performance Metrics */}
        <div className="bg-white p-6 rounded-lg shadow-lg">
          <h3 className="text-lg font-bold mb-4">🤖 ML Model Performance</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={modelPerformance}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="model" angle={-45} textAnchor="end" height={100} />
              <YAxis domain={[0.85, 1]} />
              <Tooltip />
              <Legend />
              <Bar dataKey="f1Score" fill="#8b5cf6" name="F1 Score" />
              <Bar dataKey="precision" fill="#3b82f6" name="Precision" />
              <Bar dataKey="recall" fill="#22c55e" name="Recall" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  // Main Dashboard Render
  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-gradient-to-r from-red-600 to-red-800 text-white p-6 shadow-lg">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl font-bold flex items-center">
              <Shield className="mr-3 h-8 w-8" />
              Emergency Services Voice Annotation System
            </h1>
            <p className="mt-2 opacity-90">Multi-Layer Annotation Workflow for 911/999 Emergency Calls</p>
          </div>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <p className="text-sm opacity-75">System Status</p>
              <p className="text-lg font-semibold flex items-center">
                <Activity className="mr-2 h-5 w-5 text-green-300" />
                Operational
              </p>
            </div>
            {realTimeMode && (
              <div className="bg-red-700 px-4 py-2 rounded-lg animate-pulse">
                <p className="text-sm">LIVE MODE</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white shadow-md">
        <div className="flex overflow-x-auto">
          {[
            { id: 'overview', label: '📊 Overview', step: null },
            { id: 'get-requests', label: '1️⃣ Get Requests', step: 1 },
            { id: 'route-work', label: '2️⃣ Route Work', step: 2 },
            { id: 'do-work', label: '3️⃣ Do Work', step: 3 },
            { id: 'check-quality', label: '4️⃣ Check Quality', step: 4 },
            { id: 'aggregate-results', label: '5️⃣ Aggregate Results', step: 5 },
            { id: 'package-results', label: '6️⃣ Package/Dispatch', step: 6 },
            { id: 'validation-loops', label: '7️⃣ Validation Loops', step: 7 }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setSelectedWorkflow(tab.id)}
              className={`px-6 py-4 text-sm font-medium whitespace-nowrap border-b-2 ${
                selectedWorkflow === tab.id
                  ? 'border-red-600 text-red-600 bg-red-50'
                  : 'border-transparent text-gray-700 hover:text-red-600 hover:border-gray-300'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Time Range Selector */}
      <div className="bg-white px-6 py-3 border-b flex justify-between items-center">
        <div className="flex space-x-2">
          {['1h', '6h', '24h', '7d', '30d'].map((range) => (
            <button
              key={range}
              onClick={() => setSelectedTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-medium ${
                selectedTimeRange === range
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              {range}
            </button>
          ))}
        </div>
        <div className="flex items-center space-x-4">
          <button
            onClick={() => setRealTimeMode(!realTimeMode)}
            className={`px-4 py-2 rounded-lg text-sm font-medium flex items-center ${
              realTimeMode
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            <Activity className="mr-2 h-4 w-4" />
            {realTimeMode ? 'Live Updates On' : 'Live Updates Off'}
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-6">
        {selectedWorkflow === 'overview' && (
          <div className="space-y-6">
            {/* Overview combines key metrics from all steps */}
            <div className="grid grid-cols-1 md:grid-cols-7 gap-4">
              {[
                { label: 'Incoming Calls', value: '430', icon: Phone, color: 'red' },
                { label: 'In Queue', value: '23', icon: Clock, color: 'yellow' },
                { label: 'Annotating', value: '45', icon: Users, color: 'blue' },
                { label: 'Quality Score', value: '94.5%', icon: Shield, color: 'green' },
                { label: 'Consensus Rate', value: '91.5%', icon: Activity, color: 'purple' },
                { label: 'Dispatched', value: '1,250', icon: Map, color: 'orange' },
                { label: 'Learning Rate', value: '+12.5%', icon: TrendingUp, color: 'indigo' }
              ].map((metric, index) => (
                <div key={index} className={`bg-white p-4 rounded-lg shadow-lg border-t-4 border-${metric.color}-500`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <p className="text-xs text-gray-600">Step {index + 1}</p>
                      <p className="text-sm font-medium text-gray-700">{metric.label}</p>
                      <p className="text-2xl font-bold mt-1">{metric.value}</p>
                    </div>
                    <metric.icon className={`h-8 w-8 text-${metric.color}-500 opacity-50`} />
                  </div>
                </div>
              ))}
            </div>
            {/* Add workflow visualization here */}
          </div>
        )}

        {selectedWorkflow === 'get-requests' && <GetRequestsView />}
        {selectedWorkflow === 'route-work' && <RouteWorkView />}
        {selectedWorkflow === 'do-work' && <DoWorkView />}
        {selectedWorkflow === 'check-quality' && <CheckQualityView />}
        {selectedWorkflow === 'aggregate-results' && <AggregateResultsView />}
        {selectedWorkflow === 'package-results' && <PackageResultsView />}
        {selectedWorkflow === 'validation-loops' && <ValidationLoopsView />}
      </div>
    </div>
  );
};

export default EmergencyServicesWorkflowDashboard;
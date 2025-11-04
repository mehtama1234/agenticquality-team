import React, { useState, useEffect, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar,
  Treemap, Sankey, FunnelChart, Funnel, LabelList
} from 'recharts';
import {
  AlertCircle, TrendingUp, TrendingDown, Activity,
  Shield, Users, Clock, CheckCircle, XCircle, AlertTriangle,
  FileText, Brain, Microscope, Heart
} from 'lucide-react';

const HealthcareAnnotationDashboard = () => {
  const [selectedUseCase, setSelectedUseCase] = useState('medical-imaging');
  const [timeRange, setTimeRange] = useState('24h');
  const [viewMode, setViewMode] = useState('overview');

  // Color schemes for healthcare context
  const COLORS = {
    critical: '#ef4444',
    urgent: '#f97316',
    routine: '#3b82f6',
    success: '#10b981',
    warning: '#f59e0b',
    regulatory: '#8b5cf6',
    ai: '#06b6d4',
    human: '#ec4899'
  };

  // 1. REAL-TIME ANNOTATION PIPELINE VIEW
  const AnnotationPipelineView = () => {
    const pipelineData = [
      {
        stage: 'Incoming Cases',
        radiology: 248,
        pathology: 156,
        critical: 12,
        status: 'active'
      },
      {
        stage: 'AI Pre-Processing',
        radiology: 180,
        pathology: 120,
        processing: 68,
        status: 'processing'
      },
      {
        stage: 'Expert Annotation',
        radiology: 145,
        pathology: 98,
        inProgress: 35,
        status: 'human'
      },
      {
        stage: 'Quality Review',
        radiology: 120,
        pathology: 85,
        underReview: 25,
        status: 'quality'
      },
      {
        stage: 'Aggregation',
        radiology: 95,
        pathology: 70,
        consensus: 15,
        status: 'aggregating'
      },
      {
        stage: 'Clinical Report',
        radiology: 90,
        pathology: 65,
        completed: 155,
        status: 'complete'
      }
    ];

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Live Annotation Pipeline</h2>
          <div className="flex gap-2">
            <Badge color="red" dot>{pipelineData[0].critical} Critical</Badge>
            <Badge color="blue">{pipelineData[2].inProgress} In Progress</Badge>
          </div>
        </div>

        <ResponsiveContainer width="100%" height={400}>
          <Sankey
            data={pipelineData}
            node={{ fill: '#8884d8', opacity: 0.8 }}
            link={{ stroke: '#77777750' }}
            nodeWidth={30}
            nodePadding={20}
          />
        </ResponsiveContainer>

        {/* Real-time metrics below pipeline */}
        <div className="grid grid-cols-4 gap-4 mt-6">
          <MetricCard
            icon={<Clock />}
            label="Avg TAT (Critical)"
            value="18 min"
            trend="-12%"
            color={COLORS.critical}
          />
          <MetricCard
            icon={<Brain />}
            label="AI Contribution"
            value="68%"
            subtitle="Cell counting, ROI detection"
            color={COLORS.ai}
          />
          <MetricCard
            icon={<Users />}
            label="Active Experts"
            value="42"
            subtitle="15 Radiologists, 27 Pathologists"
            color={COLORS.human}
          />
          <MetricCard
            icon={<Shield />}
            label="Quality Score"
            value="94.2%"
            trend="+2.1%"
            color={COLORS.success}
          />
        </div>
      </div>
    );
  };

  // 2. QUALITY & COMPLIANCE MONITORING
  const QualityComplianceView = () => {
    const complianceData = {
      fda: {
        cohenKappa: 0.92,
        required: 0.90,
        status: 'compliant'
      },
      cap: {
        proficiencyRate: 0.95,
        required: 0.90,
        lastTest: '2024-09-15'
      },
      hipaa: {
        violations: 0,
        auditsCompleted: 142,
        encryptionRate: 1.0
      }
    };

    const qualityMetrics = [
      { metric: 'Diagnostic Concordance', value: 94, target: 90, unit: '%' },
      { metric: 'Inter-rater Agreement', value: 0.92, target: 0.90, unit: 'κ' },
      { metric: 'Critical Miss Rate', value: 0.2, target: 1.0, unit: '%' },
      { metric: 'False Positive Rate', value: 3.1, target: 5.0, unit: '%' },
      { metric: 'Annotation Completeness', value: 98.5, target: 95, unit: '%' }
    ];

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">Quality & Regulatory Compliance</h2>

        {/* Regulatory Status Cards */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <ComplianceCard
            title="FDA 510(k)"
            status="compliant"
            metric={`κ = ${complianceData.fda.cohenKappa}`}
            requirement={`Required: ${complianceData.fda.required}`}
          />
          <ComplianceCard
            title="CAP/CLIA"
            status="compliant"
            metric={`${(complianceData.cap.proficiencyRate * 100).toFixed(0)}% Pass Rate`}
            requirement="Next test: 30 days"
          />
          <ComplianceCard
            title="HIPAA"
            status="compliant"
            metric="Zero Violations"
            requirement={`${complianceData.hipaa.auditsCompleted} Audits`}
          />
        </div>

        {/* Quality Metrics Gauges */}
        <div className="grid grid-cols-5 gap-4">
          {qualityMetrics.map(metric => (
            <QualityGauge
              key={metric.metric}
              label={metric.metric}
              value={metric.value}
              target={metric.target}
              unit={metric.unit}
            />
          ))}
        </div>

        {/* Agreement Matrix */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3">Annotator Agreement Matrix</h3>
          <AgreementHeatmap />
        </div>
      </div>
    );
  };

  // 3. ANNOTATOR PERFORMANCE & WORKLOAD
  const AnnotatorPerformanceView = () => {
    const annotatorData = [
      {
        id: 'RAD-001',
        name: 'Dr. Smith',
        specialty: 'Neuroradiology',
        casesReviewed: 142,
        accuracy: 96.2,
        avgTime: 8.5,
        consensusRate: 94,
        criticalCatches: 3,
        status: 'active'
      },
      {
        id: 'PATH-005',
        name: 'Dr. Johnson',
        specialty: 'Hematopathology',
        casesReviewed: 89,
        accuracy: 94.8,
        avgTime: 22.3,
        consensusRate: 91,
        ki67Agreement: 0.92,
        status: 'active'
      }
      // ... more annotators
    ];

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">Expert Annotator Performance</h2>

        {/* Performance Distribution */}
        <div className="grid grid-cols-2 gap-6 mb-6">
          <div>
            <h3 className="text-lg font-semibold mb-3">Accuracy Distribution</h3>
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={getAccuracyDistribution()}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="range" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="radiologists" fill={COLORS.urgent} />
                <Bar dataKey="pathologists" fill={COLORS.routine} />
                <Legend />
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div>
            <h3 className="text-lg font-semibold mb-3">Workload Balance</h3>
            <ResponsiveContainer width="100%" height={250}>
              <Treemap
                data={getWorkloadData()}
                dataKey="cases"
                ratio={4/3}
                stroke="#fff"
                fill={COLORS.routine}
              >
                <Tooltip />
              </Treemap>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Individual Performance Table */}
        <AnnotatorPerformanceTable data={annotatorData} />
      </div>
    );
  };

  // 4. AI-HUMAN COLLABORATION METRICS
  const AIHumanCollaborationView = () => {
    const collaborationData = {
      aiTasks: {
        cellCounting: { count: 15420000, accuracy: 98.2 },
        roiDetection: { count: 8456, accuracy: 94.5 },
        preScreening: { count: 1245, accuracy: 91.2 },
        quantification: { count: 892, accuracy: 96.8 }
      },
      humanValidation: {
        aiAgreement: 89.5,
        overrides: 127,
        corrections: 45,
        confirmations: 1073
      },
      efficiency: {
        timeWithAI: 12.3,
        timeWithoutAI: 28.5,
        costSavings: 45.2
      }
    };

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">AI-Human Collaboration Analytics</h2>

        <div className="grid grid-cols-3 gap-6">
          {/* AI Contribution Breakdown */}
          <div>
            <h3 className="text-lg font-semibold mb-3">AI Task Distribution</h3>
            <ResponsiveContainer width="100%" height={300}>
              <PieChart>
                <Pie
                  data={getAITaskDistribution()}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={renderCustomLabel}
                  outerRadius={80}
                  fill="#8884d8"
                >
                  {getAITaskDistribution().map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS_ARRAY[index % COLORS_ARRAY.length]} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Collaboration Effectiveness */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Collaboration Metrics</h3>
            <RadarChart width={300} height={300} data={getCollaborationRadarData()}>
              <PolarGrid />
              <PolarAngleAxis dataKey="metric" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar name="Current" dataKey="value" stroke={COLORS.ai} fill={COLORS.ai} fillOpacity={0.6} />
              <Radar name="Target" dataKey="target" stroke={COLORS.success} fill={COLORS.success} fillOpacity={0.3} />
              <Legend />
            </RadarChart>
          </div>

          {/* Time & Cost Savings */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Efficiency Gains</h3>
            <div className="space-y-4">
              <EfficiencyMetric
                label="Time Reduction"
                before={collaborationData.efficiency.timeWithoutAI}
                after={collaborationData.efficiency.timeWithAI}
                unit="min/case"
              />
              <EfficiencyMetric
                label="Cost Savings"
                value={`${collaborationData.efficiency.costSavings}%`}
                comparison="vs manual annotation"
              />
              <EfficiencyMetric
                label="Throughput Increase"
                value="2.3x"
                comparison="cases per day"
              />
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 5. CRITICAL FINDINGS & ALERTS
  const CriticalFindingsView = () => {
    const criticalFindings = [
      {
        id: 'CF-2024-001',
        timestamp: '2024-10-05 14:23',
        type: 'Intracranial Hemorrhage',
        severity: 'CRITICAL',
        case: 'RAD-ICH-4521',
        annotator: 'Dr. Smith',
        escalated: true,
        timeToDetect: '3 min',
        clinicalAction: 'Neurosurgery consulted'
      },
      {
        id: 'CF-2024-002',
        timestamp: '2024-10-05 13:45',
        type: 'Pulmonary Embolism',
        severity: 'URGENT',
        case: 'RAD-PE-8934',
        annotator: 'AI + Dr. Lee',
        escalated: true,
        timeToDetect: '5 min',
        clinicalAction: 'Anticoagulation started'
      }
    ];

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-bold">Critical Findings & Alerts</h2>
          <div className="flex gap-2">
            <StatusBadge status="critical" count={3} />
            <StatusBadge status="urgent" count={8} />
            <StatusBadge status="routine" count={145} />
          </div>
        </div>

        {/* Real-time Alert Feed */}
        <div className="space-y-3 max-h-96 overflow-y-auto">
          {criticalFindings.map(finding => (
            <CriticalFindingCard key={finding.id} finding={finding} />
          ))}
        </div>

        {/* Response Time Analysis */}
        <div className="mt-6">
          <h3 className="text-lg font-semibold mb-3">Critical Finding Response Times</h3>
          <ResponsiveContainer width="100%" height={200}>
            <LineChart data={getResponseTimeData()}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="hour" />
              <YAxis label={{ value: 'Minutes', angle: -90, position: 'insideLeft' }} />
              <Tooltip />
              <Line type="monotone" dataKey="critical" stroke={COLORS.critical} strokeWidth={2} />
              <Line type="monotone" dataKey="urgent" stroke={COLORS.urgent} strokeWidth={2} />
              <Legend />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    );
  };

  // 6. QUANTIFICATION & MEASUREMENT TRACKING
  const QuantificationMetricsView = () => {
    const quantificationData = {
      pathology: {
        ki67: { mean: 32.5, std: 5.2, samples: 142 },
        pdl1: { positive: 67, negative: 45, equivocal: 12 },
        her2: { score0: 23, score1: 34, score2: 28, score3: 15 },
        mitotic: { mean: 8.2, range: [2, 18] }
      },
      radiology: {
        tumorSize: { mean: 3.2, std: 1.1, unit: 'cm' },
        suv: { mean: 4.8, std: 2.1 },
        volumetry: { mean: 125, std: 45, unit: 'cc' }
      }
    };

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">Quantification & Measurements</h2>

        <div className="grid grid-cols-2 gap-6">
          {/* Pathology Quantification */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Digital Pathology Metrics</h3>
            <div className="space-y-4">
              <QuantificationChart
                title="Ki-67 Index Distribution"
                data={getKi67Distribution()}
                type="histogram"
              />
              <QuantificationChart
                title="PD-L1 TPS Categories"
                data={getPDL1Categories()}
                type="pie"
              />
            </div>
          </div>

          {/* Radiology Measurements */}
          <div>
            <h3 className="text-lg font-semibold mb-3">Medical Imaging Measurements</h3>
            <div className="space-y-4">
              <MeasurementStats
                title="Tumor Size"
                mean={quantificationData.radiology.tumorSize.mean}
                std={quantificationData.radiology.tumorSize.std}
                unit={quantificationData.radiology.tumorSize.unit}
              />
              <VolumetricAnalysis data={quantificationData.radiology.volumetry} />
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 7. TRAINING & PROFICIENCY TRACKING
  const TrainingProficiencyView = () => {
    const proficiencyData = {
      recentTests: [
        { annotator: 'Dr. Smith', date: '2024-09-15', score: 94, passed: true },
        { annotator: 'Dr. Johnson', date: '2024-09-12', score: 88, passed: true },
        { annotator: 'Dr. Lee', date: '2024-09-10', score: 78, passed: false, remediation: true }
      ],
      upcomingTests: [
        { annotator: 'Dr. Brown', dueDate: '2024-10-15', type: 'CAP Proficiency' },
        { annotator: 'Dr. Davis', dueDate: '2024-10-20', type: 'Subspecialty Cert' }
      ],
      trainingModules: {
        completed: 234,
        inProgress: 45,
        required: 12
      }
    };

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">Training & Proficiency Management</h2>

        <div className="grid grid-cols-3 gap-6">
          {/* Proficiency Test Results */}
          <ProficiencyTestResults data={proficiencyData.recentTests} />

          {/* Training Progress */}
          <TrainingProgressChart data={proficiencyData.trainingModules} />

          {/* Certification Status */}
          <CertificationStatusBoard upcoming={proficiencyData.upcomingTests} />
        </div>
      </div>
    );
  };

  // 8. CLINICAL OUTCOMES TRACKING
  const ClinicalOutcomesView = () => {
    const outcomesData = {
      diagnosticAccuracy: {
        truePositives: 892,
        trueNegatives: 1245,
        falsePositives: 45,
        falseNegatives: 12,
        sensitivity: 98.7,
        specificity: 96.5
      },
      patientImpact: {
        treatmentChanged: 127,
        earlierDetection: 89,
        unnecessaryProceduresAvoided: 34
      },
      followUp: {
        confirmed: 234,
        revised: 12,
        pending: 45
      }
    };

    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h2 className="text-xl font-bold mb-6">Clinical Outcomes & Impact</h2>

        {/* Diagnostic Performance Matrix */}
        <ConfusionMatrix data={outcomesData.diagnosticAccuracy} />

        {/* Patient Impact Metrics */}
        <PatientImpactMetrics data={outcomesData.patientImpact} />

        {/* Follow-up Validation */}
        <FollowUpValidation data={outcomesData.followUp} />
      </div>
    );
  };

  // Main Dashboard Layout
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Healthcare Annotation Command Center</h1>
              <p className="text-sm text-gray-600">Real-time monitoring of medical annotation pipeline</p>
            </div>

            {/* Controls */}
            <div className="flex gap-4">
              <select
                value={selectedUseCase}
                onChange={(e) => setSelectedUseCase(e.target.value)}
                className="px-4 py-2 border rounded-lg"
              >
                <option value="medical-imaging">Medical Imaging (Radiology)</option>
                <option value="digital-pathology">Digital Pathology</option>
                <option value="all">All Use Cases</option>
              </select>

              <select
                value={timeRange}
                onChange={(e) => setTimeRange(e.target.value)}
                className="px-4 py-2 border rounded-lg"
              >
                <option value="1h">Last Hour</option>
                <option value="24h">Last 24 Hours</option>
                <option value="7d">Last 7 Days</option>
                <option value="30d">Last 30 Days</option>
              </select>

              <div className="flex gap-2">
                <button
                  onClick={() => setViewMode('overview')}
                  className={`px-4 py-2 rounded-lg ${viewMode === 'overview' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                >
                  Overview
                </button>
                <button
                  onClick={() => setViewMode('quality')}
                  className={`px-4 py-2 rounded-lg ${viewMode === 'quality' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                >
                  Quality
                </button>
                <button
                  onClick={() => setViewMode('performance')}
                  className={`px-4 py-2 rounded-lg ${viewMode === 'performance' ? 'bg-blue-600 text-white' : 'bg-gray-200'}`}
                >
                  Performance
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Alert Banner for Critical Issues */}
      <AlertBanner />

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="space-y-6">
          {/* Primary View based on selected mode */}
          {viewMode === 'overview' && (
            <>
              <AnnotationPipelineView />
              <div className="grid grid-cols-2 gap-6">
                <CriticalFindingsView />
                <AIHumanCollaborationView />
              </div>
            </>
          )}

          {viewMode === 'quality' && (
            <>
              <QualityComplianceView />
              <QuantificationMetricsView />
              <ClinicalOutcomesView />
            </>
          )}

          {viewMode === 'performance' && (
            <>
              <AnnotatorPerformanceView />
              <TrainingProficiencyView />
              <WorkloadDistributionView />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

// Helper Components
const MetricCard = ({ icon, label, value, subtitle, trend, color }) => (
  <div className="bg-white p-4 rounded-lg border border-gray-200">
    <div className="flex items-center justify-between">
      <div className="flex items-center gap-2">
        <div className={`p-2 rounded-lg bg-opacity-10`} style={{ backgroundColor: `${color}20` }}>
          {React.cloneElement(icon, { size: 20, color })}
        </div>
        <div>
          <p className="text-xs text-gray-600">{label}</p>
          <p className="text-xl font-bold">{value}</p>
          {subtitle && <p className="text-xs text-gray-500">{subtitle}</p>}
        </div>
      </div>
      {trend && (
        <span className={`text-sm font-medium ${trend.startsWith('+') ? 'text-green-600' : 'text-red-600'}`}>
          {trend}
        </span>
      )}
    </div>
  </div>
);

const ComplianceCard = ({ title, status, metric, requirement }) => (
  <div className={`p-4 rounded-lg border-2 ${status === 'compliant' ? 'border-green-500 bg-green-50' : 'border-red-500 bg-red-50'}`}>
    <div className="flex items-center justify-between mb-2">
      <h4 className="font-semibold">{title}</h4>
      {status === 'compliant' ?
        <CheckCircle className="text-green-600" size={20} /> :
        <XCircle className="text-red-600" size={20} />
      }
    </div>
    <p className="text-lg font-bold">{metric}</p>
    <p className="text-sm text-gray-600">{requirement}</p>
  </div>
);

const AlertBanner = () => {
  const [alerts, setAlerts] = useState([
    {
      id: 1,
      type: 'critical',
      message: '3 critical findings pending review - Intracranial hemorrhage detected',
      timestamp: new Date()
    }
  ]);

  if (alerts.length === 0) return null;

  return (
    <div className="bg-red-600 text-white px-4 py-2">
      <div className="max-w-7xl mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AlertCircle size={20} />
          <span>{alerts[0].message}</span>
        </div>
        <button onClick={() => setAlerts([])} className="text-white/80 hover:text-white">
          ✕
        </button>
      </div>
    </div>
  );
};

export default HealthcareAnnotationDashboard;
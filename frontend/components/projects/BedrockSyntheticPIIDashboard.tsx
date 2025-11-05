import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  Lock,
  Eye,
  Database,
  BarChart3,
  CheckCircle,
  AlertTriangle,
  TrendingUp,
  Clock,
  FileCheck,
  UserCheck,
  Settings,
  Key,
  Fingerprint,
  Globe,
  Users,
  CreditCard,
  Phone,
  MapPin,
  Calendar
} from 'lucide-react';
import { LineChart, Line, AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar, ScatterChart, Scatter } from 'recharts';

const BedrockSyntheticPIIDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState('overview');

  // Mock data for Bedrock Synthetic PII Generation Dashboard
  const piiOverview = {
    totalRecordsGenerated: 284679,
    piiTypesSupported: 12,
    privacyComplianceScore: 97.8,
    validationPassRate: 94.3,
    avgGenerationTime: 0.34,
    qualityScore: 89.6,
    synthesisAccuracy: 92.4,
    metadataIntegrity: 96.1,
    dailyGeneration: 12847,
    errorRate: 2.3
  };

  const piiGenerationTrends = [
    { date: '2024-09-01', recordsGenerated: 9842, qualityScore: 87.1, privacyCompliance: 95.2, validationRate: 91.7 },
    { date: '2024-09-08', recordsGenerated: 11267, qualityScore: 88.3, privacyCompliance: 96.4, validationRate: 92.9 },
    { date: '2024-09-15', recordsGenerated: 12134, qualityScore: 89.1, privacyCompliance: 97.1, validationRate: 93.8 },
    { date: '2024-09-22', recordsGenerated: 12689, qualityScore: 89.6, privacyCompliance: 97.8, validationRate: 94.3 },
    { date: '2024-09-29', recordsGenerated: 12847, qualityScore: 90.2, privacyCompliance: 98.1, validationRate: 94.7 },
    { date: '2024-10-06', recordsGenerated: 12934, qualityScore: 89.8, privacyCompliance: 97.9, validationRate: 94.1 }
  ];

  const piiTypeDistribution = [
    { type: 'Names', generated: 67842, accuracy: 94.7, complexity: 'Medium', examples: ['John Smith', 'Maria Rodriguez', 'Ahmed Hassan'] },
    { type: 'Email Addresses', generated: 45231, accuracy: 97.2, complexity: 'Low', examples: ['john.doe@email.com', 'test.user@domain.org'] },
    { type: 'Phone Numbers', generated: 38947, accuracy: 93.1, complexity: 'Medium', examples: ['+1-555-0123', '(555) 987-6543'] },
    { type: 'Addresses', generated: 42156, accuracy: 89.3, complexity: 'High', examples: ['123 Main St, City, State 12345'] },
    { type: 'SSN/National IDs', generated: 29834, accuracy: 96.8, complexity: 'High', examples: ['XXX-XX-XXXX format'] },
    { type: 'Credit Card Numbers', generated: 24567, accuracy: 98.1, complexity: 'Medium', examples: ['XXXX-XXXX-XXXX-XXXX format'] },
    { type: 'Birth Dates', generated: 36112, accuracy: 91.7, complexity: 'Low', examples: ['1985-03-15', '1992-11-08'] }
  ];

  const privacyComplianceMetrics = [
    { framework: 'GDPR Compliance', score: 98.2, requirements: 23, violations: 0, lastAudit: '2024-09-28' },
    { framework: 'CCPA Compliance', score: 97.8, requirements: 18, violations: 1, lastAudit: '2024-09-30' },
    { framework: 'HIPAA Standards', score: 96.4, requirements: 31, violations: 2, lastAudit: '2024-09-25' },
    { framework: 'SOX Requirements', score: 97.1, requirements: 15, violations: 0, lastAudit: '2024-09-29' },
    { framework: 'PCI DSS', score: 98.7, requirements: 12, violations: 0, lastAudit: '2024-09-27' },
    { framework: 'ISO 27001', score: 95.9, requirements: 27, violations: 3, lastAudit: '2024-09-26' }
  ];

  const validationMetrics = [
    { stage: 'Format Validation', passRate: 97.8, avgTime: 0.12, issues: 892, severity: 'Low' },
    { stage: 'Uniqueness Check', passRate: 94.3, avgTime: 0.28, issues: 2314, severity: 'Medium' },
    { stage: 'Realism Assessment', passRate: 89.7, avgTime: 0.45, issues: 4186, severity: 'Medium' },
    { stage: 'Privacy Compliance', passRate: 98.9, avgTime: 0.18, issues: 456, severity: 'Critical' },
    { stage: 'Metadata Integrity', passRate: 96.1, avgTime: 0.22, issues: 1567, severity: 'Medium' },
    { stage: 'Cross-Reference Check', passRate: 91.4, avgTime: 0.67, issues: 3489, severity: 'High' }
  ];

  const qualityMetrics = [
    { metric: 'Demographic Accuracy', score: 92.4, benchmark: 90, status: 'Above Target' },
    { metric: 'Geographic Distribution', score: 89.7, benchmark: 88, status: 'Above Target' },
    { metric: 'Temporal Consistency', score: 94.1, benchmark: 92, status: 'Above Target' },
    { metric: 'Cultural Authenticity', score: 87.3, benchmark: 85, status: 'Above Target' },
    { metric: 'Statistical Realism', score: 91.8, benchmark: 90, status: 'Above Target' },
    { metric: 'Pattern Diversity', score: 88.6, benchmark: 87, status: 'Above Target' }
  ];

  const securityAnalysis = [
    { category: 'Data Encryption', status: 'Implemented', coverage: 100, lastAudit: '2024-09-30', issues: 0 },
    { category: 'Access Controls', status: 'Implemented', coverage: 98.7, lastAudit: '2024-09-28', issues: 1 },
    { category: 'Audit Logging', status: 'Implemented', coverage: 100, lastAudit: '2024-09-29', issues: 0 },
    { category: 'Data Anonymization', status: 'Implemented', coverage: 97.4, lastAudit: '2024-09-27', issues: 2 },
    { category: 'Retention Policies', status: 'Implemented', coverage: 94.8, lastAudit: '2024-09-26', issues: 3 },
    { category: 'Breach Prevention', status: 'Implemented', coverage: 99.2, lastAudit: '2024-09-25', issues: 0 }
  ];

  const generationEfficiency = [
    { process: 'Name Generation', throughput: 2847, accuracy: 94.7, resourceUsage: 23.4 },
    { process: 'Address Synthesis', throughput: 1923, accuracy: 89.3, resourceUsage: 34.7 },
    { process: 'Contact Information', throughput: 3156, accuracy: 95.8, resourceUsage: 18.9 },
    { process: 'Financial Data', throughput: 1489, accuracy: 97.1, resourceUsage: 42.3 },
    { process: 'Identity Documents', throughput: 1267, accuracy: 96.4, resourceUsage: 38.7 },
    { process: 'Biometric Patterns', throughput: 892, accuracy: 91.2, resourceUsage: 56.8 }
  ];

  const riskAssessment = [
    { risk: 'Data Exposure', probability: 'Low', impact: 'Critical', mitigation: 'Encryption + Access Controls', status: 'Mitigated' },
    { risk: 'Pattern Recognition', probability: 'Medium', impact: 'High', mitigation: 'Diversity Algorithms', status: 'Monitoring' },
    { risk: 'Compliance Violation', probability: 'Low', impact: 'High', mitigation: 'Regular Audits', status: 'Mitigated' },
    { risk: 'Quality Degradation', probability: 'Medium', impact: 'Medium', mitigation: 'Continuous Validation', status: 'Monitoring' },
    { risk: 'System Overload', probability: 'Low', impact: 'Medium', mitigation: 'Resource Monitoring', status: 'Mitigated' },
    { risk: 'Unauthorized Access', probability: 'Low', impact: 'Critical', mitigation: 'Multi-Factor Auth', status: 'Mitigated' }
  ];

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6', '#06B6D4'];

  const renderTabContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Records Generated</p>
                    <p className="text-2xl font-bold text-gray-900">{piiOverview.totalRecordsGenerated.toLocaleString()}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Database className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">{piiOverview.dailyGeneration}/day</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Privacy Compliance</p>
                    <p className="text-2xl font-bold text-gray-900">{piiOverview.privacyComplianceScore}%</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <CheckCircle className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">GDPR Compliant</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Quality Score</p>
                    <p className="text-2xl font-bold text-gray-900">{piiOverview.qualityScore}%</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <FileCheck className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Improving</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">PII Types</p>
                    <p className="text-2xl font-bold text-gray-900">{piiOverview.piiTypesSupported}</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Key className="w-6 h-6 text-purple-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <Fingerprint className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Comprehensive</span>
                </div>
              </motion.div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <BarChart3 className="w-5 h-5 text-purple-600 mr-2" />
                  Generation & Compliance Trends
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={piiGenerationTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="date" />
                    <YAxis />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="recordsGenerated" stroke="#3B82F6" strokeWidth={2} name="Records Generated" />
                    <Line type="monotone" dataKey="privacyCompliance" stroke="#10B981" strokeWidth={2} name="Privacy Compliance %" />
                  </LineChart>
                </ResponsiveContainer>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Key className="w-5 h-5 text-purple-600 mr-2" />
                  PII Type Distribution
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={piiTypeDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ type, generated }) => `${type} (${(generated/1000).toFixed(0)}K)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="generated"
                    >
                      {piiTypeDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </motion.div>
            </div>
          </div>
        );

      case 'privacy-compliance':
        return (
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <Shield className="w-5 h-5 text-purple-600 mr-2" />
                Privacy Framework Compliance
              </h3>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {privacyComplianceMetrics.map((framework, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex justify-between items-center mb-4">
                      <h4 className="font-semibold text-gray-900">{framework.framework}</h4>
                      <div className="text-right">
                        <div className="text-lg font-bold text-purple-600">{framework.score}%</div>
                        <div className={`text-sm ${framework.violations === 0 ? 'text-purple-600' : 'text-purple-400'}`}>
                          {framework.violations} violations
                        </div>
                      </div>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-3 mb-4">
                      <div
                        className={`h-3 rounded-full ${
                          framework.score >= 98 ? 'bg-purple-500' :
                          framework.score >= 95 ? 'bg-purple-500' :
                          framework.score >= 90 ? 'bg-purple-500' : 'bg-purple-500'
                        }`}
                        style={{ width: `${framework.score}%` }}
                      ></div>
                    </div>

                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Requirements: </span>
                        <span className="font-medium">{framework.requirements}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Last Audit: </span>
                        <span className="font-medium">{framework.lastAudit}</span>
                      </div>
                    </div>

                    <div className="mt-3 text-center">
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        framework.violations === 0 ? 'bg-purple-100 text-purple-700' :
                        framework.violations <= 2 ? 'bg-purple-100 text-purple-400' : 'bg-purple-100 text-purple-700'
                      }`}>
                        {framework.violations === 0 ? '✅ Fully Compliant' :
                         framework.violations <= 2 ? '⚠️ Minor Issues' : '❌ Needs Attention'}
                      </span>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <Lock className="w-5 h-5 text-purple-600 mr-2" />
                Security Implementation Analysis
              </h3>
              <div className="space-y-4">
                {securityAnalysis.map((security, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-gray-200 rounded-lg p-4"
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center">
                        <div className="w-3 h-3 bg-purple-500 rounded-full mr-3"></div>
                        <h4 className="font-semibold text-gray-900">{security.category}</h4>
                        <span className="ml-3 px-2 py-1 bg-purple-100 text-purple-700 rounded-full text-xs font-medium">
                          {security.status}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {security.issues} issues
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                      <div>
                        <span className="text-gray-600">Coverage: </span>
                        <span className="font-medium text-purple-600">{security.coverage}%</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Last Audit: </span>
                        <span className="font-medium">{security.lastAudit}</span>
                      </div>
                      <div>
                        <span className="text-gray-600">Status: </span>
                        <span className={`font-medium ${security.issues === 0 ? 'text-purple-600' : 'text-purple-400'}`}>
                          {security.issues === 0 ? '✅ Secure' : '⚠️ Monitor'}
                        </span>
                      </div>
                    </div>

                    <div className="mt-3">
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div
                          className="bg-purple-500 h-2 rounded-full"
                          style={{ width: `${security.coverage}%` }}
                        ></div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          </div>
        );

      case 'quality-validation':
        return (
          <div className="space-y-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <FileCheck className="w-5 h-5 text-purple-600 mr-2" />
                Validation Pipeline Analysis
              </h3>
              <div className="space-y-4">
                {validationMetrics.map((validation, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className={`border rounded-lg p-6 ${
                      validation.severity === 'Critical' ? 'border-purple-300 bg-purple-50' :
                      validation.severity === 'High' ? 'border-purple-300 bg-purple-50' :
                      'border-gray-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-3 ${
                          validation.passRate >= 95 ? 'bg-purple-500' :
                          validation.passRate >= 90 ? 'bg-purple-500' :
                          validation.passRate >= 85 ? 'bg-purple-500' : 'bg-purple-500'
                        }`}></div>
                        <h4 className="font-semibold text-gray-900">{validation.stage}</h4>
                        <span className={`ml-3 px-2 py-1 rounded-full text-xs font-medium ${
                          validation.severity === 'Critical' ? 'bg-purple-100 text-purple-700' :
                          validation.severity === 'High' ? 'bg-purple-100 text-purple-400' :
                          validation.severity === 'Medium' ? 'bg-purple-100 text-purple-400' : 'bg-purple-100 text-purple-700'
                        }`}>
                          {validation.severity}
                        </span>
                      </div>
                      <div className="text-sm text-gray-600">
                        {validation.issues} issues
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{validation.passRate}%</div>
                        <div className="text-sm text-gray-600">Pass Rate</div>
                      </div>
                      <div className="text-center">
                        <div className="text-2xl font-bold text-purple-600">{validation.avgTime}s</div>
                        <div className="text-sm text-gray-600">Avg Time</div>
                      </div>
                      <div className="text-center">
                        <div className={`text-2xl font-bold ${
                          validation.passRate >= 95 ? 'text-purple-600' :
                          validation.passRate >= 90 ? 'text-purple-600' :
                          validation.passRate >= 85 ? 'text-purple-400' : 'text-purple-600'
                        }`}>
                          {validation.passRate >= 95 ? 'Excellent' :
                           validation.passRate >= 90 ? 'Good' :
                           validation.passRate >= 85 ? 'Fair' : 'Poor'}
                        </div>
                        <div className="text-sm text-gray-600">Status</div>
                      </div>
                    </div>

                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div
                        className={`h-2 rounded-full ${
                          validation.passRate >= 95 ? 'bg-purple-500' :
                          validation.passRate >= 90 ? 'bg-purple-500' :
                          validation.passRate >= 85 ? 'bg-purple-500' : 'bg-purple-500'
                        }`}
                        style={{ width: `${validation.passRate}%` }}
                      ></div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <BarChart3 className="w-5 h-5 text-purple-600 mr-2" />
                  Quality Metrics Assessment
                </h3>
                <div className="space-y-4">
                  {qualityMetrics.map((metric, index) => (
                    <div key={index} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-medium text-gray-900">{metric.metric}</span>
                        <div className="flex items-center space-x-2">
                          <span className="text-lg font-bold text-purple-600">{metric.score}</span>
                          <span className="text-sm text-purple-600">✅</span>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-2">
                        <div
                          className="bg-purple-500 h-2 rounded-full"
                          style={{ width: `${(metric.score / 100) * 100}%` }}
                        ></div>
                      </div>
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>Benchmark: {metric.benchmark}</span>
                        <span className="text-purple-600 font-medium">{metric.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                  <Clock className="w-5 h-5 text-purple-600 mr-2" />
                  Generation Efficiency
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={generationEfficiency}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="process" angle={-45} textAnchor="end" height={80} />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="throughput" fill="#3B82F6" name="Throughput (records/h)" />
                  </BarChart>
                </ResponsiveContainer>
              </motion.div>
            </div>
          </div>
        );

      case 'risk-monitoring':
        return (
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Risks Identified</p>
                    <p className="text-2xl font-bold text-gray-900">6</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <AlertTriangle className="w-6 h-6 text-purple-400" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <CheckCircle className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">4 Mitigated</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Critical Risks</p>
                    <p className="text-2xl font-bold text-gray-900">2</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <Shield className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <Lock className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Protected</span>
                </div>
              </motion.div>

              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
                className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Risk Score</p>
                    <p className="text-2xl font-bold text-gray-900">2.3/10</p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <CheckCircle className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
                <div className="mt-4 flex items-center text-sm">
                  <TrendingUp className="w-4 h-4 text-purple-500 mr-2" />
                  <span className="text-purple-600 font-medium">Low Risk</span>
                </div>
              </motion.div>
            </div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-6 flex items-center">
                <AlertTriangle className="w-5 h-5 text-purple-400 mr-2" />
                Risk Assessment Matrix
              </h3>
              <div className="space-y-4">
                {riskAssessment.map((risk, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="border border-gray-200 rounded-lg p-6"
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center">
                        <div className={`w-3 h-3 rounded-full mr-3 ${
                          risk.status === 'Mitigated' ? 'bg-purple-500' : 'bg-purple-500'
                        }`}></div>
                        <h4 className="font-semibold text-gray-900">{risk.risk}</h4>
                        <span className={`ml-3 px-2 py-1 rounded-full text-xs font-medium ${
                          risk.status === 'Mitigated' ? 'bg-purple-100 text-purple-700' : 'bg-purple-100 text-purple-400'
                        }`}>
                          {risk.status}
                        </span>
                      </div>
                      <div className="flex items-center space-x-4 text-sm">
                        <span className={`px-2 py-1 rounded ${
                          risk.probability === 'Low' ? 'bg-purple-100 text-purple-700' :
                          risk.probability === 'Medium' ? 'bg-purple-100 text-purple-400' : 'bg-purple-100 text-purple-700'
                        }`}>
                          {risk.probability} Prob.
                        </span>
                        <span className={`px-2 py-1 rounded ${
                          risk.impact === 'Medium' ? 'bg-purple-100 text-purple-400' :
                          risk.impact === 'High' ? 'bg-purple-100 text-purple-400' : 'bg-purple-100 text-purple-700'
                        }`}>
                          {risk.impact} Impact
                        </span>
                      </div>
                    </div>

                    <div className="text-sm text-gray-600 mb-2">
                      <span className="font-medium">Mitigation: </span>
                      {risk.mitigation}
                    </div>
                  </motion.div>
                ))}
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="bg-white rounded-xl shadow-sm p-6 border border-gray-100"
            >
              <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="w-5 h-5 text-purple-600 mr-2" />
                Validation Pass Rate Trends
              </h3>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={piiGenerationTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Area type="monotone" dataKey="validationRate" stroke="#10B981" fill="#D1FAE5" strokeWidth={2} name="Validation Pass Rate %" />
                </AreaChart>
              </ResponsiveContainer>
            </motion.div>
          </div>
        );

      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 flex items-center">
                <Shield className="w-8 h-8 text-purple-600 mr-3" />
                Bedrock Synthetic PII Generation Dashboard
              </h1>
              <p className="text-gray-600 mt-2">
                Privacy-Compliant Synthetic Data Generation with Comprehensive PII Analysis & Security Monitoring
              </p>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-right">
                <div className="text-2xl font-bold text-purple-600">{piiOverview.privacyComplianceScore}%</div>
                <div className="text-sm text-gray-600">Privacy Compliance</div>
              </div>
            </div>
          </div>
        </motion.div>

        <div className="flex space-x-1 mb-8">
          {[
            { id: 'overview', label: 'Generation Overview', icon: BarChart3 },
            { id: 'privacy-compliance', label: 'Privacy & Security', icon: Shield },
            { id: 'quality-validation', label: 'Quality & Validation', icon: FileCheck },
            { id: 'risk-monitoring', label: 'Risk Monitoring', icon: AlertTriangle }
          ].map((tab) => (
            <motion.button
              key={tab.id}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 rounded-lg flex items-center space-x-2 transition-colors ${
                activeTab === tab.id
                  ? 'bg-purple-600 text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-50'
              }`}
            >
              <tab.icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </motion.button>
          ))}
        </div>

        {renderTabContent()}
      </div>
    </div>
  );
};

export { BedrockSyntheticPIIDashboard };
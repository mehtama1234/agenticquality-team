import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Lock,
  Eye,
  FileCheck,
  AlertTriangle,
  CheckCircle,
  Clock,
  Settings,
  Database,
  UserCheck,
  XCircle,
  HelpCircle
} from 'lucide-react';

interface ComplianceCheck {
  id: string;
  name: string;
  description: string;
  status: 'compliant' | 'warning' | 'violation' | 'checking';
  lastChecked: Date;
  details: string;
  importance: 'critical' | 'high' | 'medium';
}

interface PrivacyCompliancePanelProps {
  className?: string;
}

// EXACT copy of design patterns from ClarityMetric and WorkflowShowcase
export const PrivacyCompliancePanel: React.FC<PrivacyCompliancePanelProps> = ({ className = '' }) => {
  const [complianceChecks, setComplianceChecks] = useState<ComplianceCheck[]>([
    {
      id: '1',
      name: 'Auto-Delete Old Videos',
      description: 'Videos get automatically deleted after 30 days',
      status: 'compliant',
      lastChecked: new Date(Date.now() - 5 * 60 * 1000),
      details: 'Old videos are being deleted properly to protect privacy',
      importance: 'critical'
    },
    {
      id: '2',
      name: 'Hide Personal Details',
      description: 'We remove identifying information from face data',
      status: 'compliant',
      lastChecked: new Date(Date.now() - 10 * 60 * 1000),
      details: 'Face data is anonymized - can\'t identify specific people',
      importance: 'critical'
    },
    {
      id: '3',
      name: 'Who Can See What',
      description: 'Check if right people have access to right things',
      status: 'warning',
      lastChecked: new Date(Date.now() - 2 * 60 * 60 * 1000),
      details: '2 people are accessing more than usual - might need review',
      importance: 'high'
    },
    {
      id: '4',
      name: 'European Privacy Rules',
      description: 'Making sure we follow GDPR privacy laws',
      status: 'compliant',
      lastChecked: new Date(Date.now() - 30 * 60 * 1000),
      details: 'Following all European privacy rules correctly',
      importance: 'critical'
    },
    {
      id: '5',
      name: 'Data Protection Locks',
      description: 'Making sure all data is properly encrypted',
      status: 'checking',
      lastChecked: new Date(Date.now() - 1 * 60 * 1000),
      details: 'Currently checking that all data has proper security locks',
      importance: 'high'
    }
  ]);

  const [overallScore, setOverallScore] = useState(94);

  // Simulate compliance updates
  useEffect(() => {
    const interval = setInterval(() => {
      setComplianceChecks(prev => prev.map(check => {
        if (check.status === 'checking' && Math.random() > 0.7) {
          return {
            ...check,
            status: Math.random() > 0.8 ? 'warning' : 'compliant',
            lastChecked: new Date()
          };
        }
        return check;
      }));

      // Update overall score
      setOverallScore(prev => {
        const newScore = prev + (Math.random() - 0.5) * 2;
        return Math.max(85, Math.min(100, newScore));
      });
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'border-purple-400 bg-purple-50 text-purple-700';
      case 'warning': return 'border-purple-600 bg-purple-100 text-purple-800';
      case 'violation': return 'border-purple-700 bg-purple-100 text-purple-900';
      default: return 'border-purple-500 bg-purple-50 text-purple-700';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant': return <CheckCircle className="w-4 h-4 text-purple-500" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-purple-600" />;
      case 'violation': return <XCircle className="w-4 h-4 text-purple-700" />;
      default: return <Clock className="w-4 h-4 text-purple-600 animate-spin" />;
    }
  };

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'critical': return 'bg-purple-200 text-purple-900';
      case 'high': return 'bg-purple-100 text-purple-800';
      default: return 'bg-purple-50 text-purple-700';
    }
  };

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

  const compliantCount = complianceChecks.filter(c => c.status === 'compliant').length;
  const warningCount = complianceChecks.filter(c => c.status === 'warning').length;
  const violationCount = complianceChecks.filter(c => c.status === 'violation').length;

  return (
    <motion.div
      className={`
        bg-white rounded-xl border shadow-sm
        border-purple-200 bg-gradient-to-br from-purple-50 to-white
        ${className}
      `}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header - EXACT copy from ClarityMetric */}
      <div className="p-4 border-b border-purple-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">Privacy Protection</h3>
                <div className="group relative">
                  <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                  <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50">
                    <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                      Making sure we follow privacy rules and protect your data
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500">Are we following privacy rules properly?</p>
            </div>
          </div>

          {/* Overall score */}
          <div className="text-right">
            <div className="group relative cursor-help">
              <motion.div
                className="text-2xl font-bold text-purple-600"
                animate={{ opacity: [1, 0.7, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
              >
                {overallScore.toFixed(0)}%
              </motion.div>
              <div className="text-xs text-gray-500">Privacy Score</div>
              <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-50">
                <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                  How well we're protecting privacy - higher is better
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="p-4">
        {/* Summary Stats - EXACT purple box style from WorkflowShowcase */}
        <div className="mb-4 bg-purple-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <FileCheck className="w-5 h-5 text-purple-600" />
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-purple-900">Privacy Checkup</h4>
              <div className="group relative">
                <HelpCircle className="w-4 h-4 text-purple-500 cursor-help" />
                <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50">
                  <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                    Quick overview of how we're protecting privacy
                  </div>
                </div>
              </div>
            </div>
            <span className="text-xs bg-purple-200 text-purple-800 px-2 py-0.5 rounded-full">
              Checking Right Now
            </span>
          </div>

          <div className="grid grid-cols-3 gap-4">
            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              <div className="group relative cursor-help">
                <div className="text-lg font-bold text-purple-500">
                  {compliantCount}
                </div>
                <div className="text-xs text-gray-600 flex items-center gap-1">
                  <CheckCircle className="w-3 h-3" /> All Good
                </div>
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                  <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                    Privacy rules we're following correctly
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <div className="group relative cursor-help">
                <div className="text-lg font-bold text-purple-600">
                  {warningCount}
                </div>
                <div className="text-xs text-gray-600 flex items-center gap-1">
                  <AlertTriangle className="w-3 h-3" /> Check These
                </div>
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                  <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                    Things that need attention but aren't urgent
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div
              className="text-center"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <div className="group relative cursor-help">
                <div className="text-lg font-bold text-purple-700">
                  {violationCount}
                </div>
                <div className="text-xs text-gray-600">❌ Problems</div>
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                  <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                    Privacy rules we're breaking - need to fix now
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        </div>

        {/* Compliance Checks */}
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {complianceChecks.map((check, idx) => (
            <motion.div
              key={check.id}
              className="bg-white rounded-lg p-3 border border-purple-200 shadow-sm"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.1 }}
            >
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                  <span className="text-sm font-semibold text-purple-700">
                    {idx + 1}
                  </span>
                </div>

                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h5 className="font-medium text-gray-900">{check.name}</h5>
                        <span className={`
                          text-xs px-2 py-0.5 rounded-full font-medium
                          ${getImportanceColor(check.importance)}
                        `}>
                          {check.importance}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 mb-1">{check.description}</p>
                      <p className="text-xs text-gray-500">{check.details}</p>
                    </div>

                    <div className={`
                      ml-4 flex items-center gap-2 px-3 py-1 rounded-full text-xs font-medium border
                      ${getStatusColor(check.status)}
                    `}>
                      {getStatusIcon(check.status)}
                      <span className="capitalize">{check.status}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      Last checked: {formatTime(check.lastChecked)}
                    </span>
                    <span className="text-purple-600">
                      ✓ Automated
                    </span>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Action Button */}
        <motion.button
          className="w-full mt-4 px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors flex items-center justify-center gap-2"
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
        >
          <Settings className="w-4 h-4" />
          Configure Compliance Settings
        </motion.button>
      </div>
    </motion.div>
  );
};
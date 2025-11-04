import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Shield,
  CheckCircle,
  AlertTriangle,
  XCircle,
  Clock,
  FileCheck,
  UserCheck,
  Settings,
  Activity,
  Heart,
  Calendar,
  HelpCircle,
  ChevronRight
} from 'lucide-react';

interface ComplianceCheck {
  id: string;
  category: 'hipaa' | 'fda' | 'iso_13485' | 'joint_commission';
  name: string;
  description: string;
  status: 'compliant' | 'warning' | 'violation' | 'pending';
  lastChecked: Date;
  nextDue?: Date;
  details?: string;
}

interface MedicalCompliancePanelProps {
  className?: string;
}

export const MedicalCompliancePanel: React.FC<MedicalCompliancePanelProps> = ({ className = '' }) => {
  const [complianceChecks, setComplianceChecks] = useState<ComplianceCheck[]>([
    {
      id: '1',
      category: 'hipaa',
      name: 'Patient Privacy Protection',
      description: 'HIPAA compliance for patient data handling',
      status: 'compliant',
      lastChecked: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      nextDue: new Date(Date.now() + 22 * 60 * 60 * 1000), // 22 hours from now
      details: 'All patient identifiers properly de-identified'
    },
    {
      id: '2',
      category: 'fda',
      name: 'Medical Device Clearance',
      description: 'FDA 510(k) clearance for robotic systems',
      status: 'compliant',
      lastChecked: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
      details: 'All surgical robots FDA approved for intended use'
    },
    {
      id: '3',
      category: 'iso_13485',
      name: 'Quality Management System',
      description: 'ISO 13485 medical device quality standards',
      status: 'compliant',
      lastChecked: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
      details: 'Quality management system fully documented'
    },
    {
      id: '4',
      category: 'joint_commission',
      name: 'Surgical Safety Checklist',
      description: 'Joint Commission surgical safety protocols',
      status: 'compliant',
      lastChecked: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
      details: 'All pre-operative safety checks completed'
    },
    {
      id: '5',
      category: 'hipaa',
      name: 'Audit Trail Logging',
      description: 'Complete audit trail for all data access',
      status: 'compliant',
      lastChecked: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
      details: 'All system access properly logged and monitored'
    },
    {
      id: '6',
      category: 'fda',
      name: 'Adverse Event Reporting',
      description: 'FDA MedWatch adverse event reporting system',
      status: 'warning',
      lastChecked: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
      nextDue: new Date(Date.now() + 20 * 60 * 60 * 1000), // 20 hours from now
      details: 'Minor equipment calibration reminder due soon'
    }
  ]);

  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);

  // Simulate periodic compliance checks
  useEffect(() => {
    const interval = setInterval(() => {
      setComplianceChecks(prev =>
        prev.map(check => ({
          ...check,
          lastChecked: new Date()
        }))
      );
    }, 60000); // Update every minute

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'compliant': return 'text-green-600 bg-green-50 border-green-200';
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'violation': return 'text-red-600 bg-red-50 border-red-200';
      case 'pending': return 'text-blue-600 bg-blue-50 border-blue-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'compliant': return <CheckCircle className="w-4 h-4" />;
      case 'warning': return <AlertTriangle className="w-4 h-4" />;
      case 'violation': return <XCircle className="w-4 h-4" />;
      case 'pending': return <Clock className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'hipaa': return <Shield className="w-4 h-4" />;
      case 'fda': return <FileCheck className="w-4 h-4" />;
      case 'iso_13485': return <Settings className="w-4 h-4" />;
      case 'joint_commission': return <UserCheck className="w-4 h-4" />;
      default: return <Activity className="w-4 h-4" />;
    }
  };

  const getCategoryName = (category: string) => {
    switch (category) {
      case 'hipaa': return 'HIPAA';
      case 'fda': return 'FDA';
      case 'iso_13485': return 'ISO 13485';
      case 'joint_commission': return 'Joint Commission';
      default: return category.toUpperCase();
    }
  };

  const formatTimeAgo = (timestamp: Date) => {
    const now = new Date();
    const diff = now.getTime() - timestamp.getTime();
    const minutes = Math.floor(diff / (1000 * 60));

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ${minutes % 60}m ago`;
  };

  const overallStatus = complianceChecks.some(c => c.status === 'violation') ? 'violation' :
    complianceChecks.some(c => c.status === 'warning') ? 'warning' : 'compliant';

  const filteredChecks = selectedCategory
    ? complianceChecks.filter(check => check.category === selectedCategory)
    : complianceChecks;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-xl shadow-lg border border-gray-200 ${className}`}
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Shield className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Medical Compliance</h3>
              <p className="text-sm text-gray-600">Regulatory compliance monitoring</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className={`px-3 py-1 rounded-full text-sm font-medium border ${getStatusColor(overallStatus)}`}>
              {getStatusIcon(overallStatus)}
              <span className="ml-1 capitalize">{overallStatus}</span>
            </div>
            <div className="group relative">
              <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
              <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-50">
                <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                  Real-time compliance monitoring for medical regulations
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="px-6 py-3 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center gap-2 overflow-x-auto">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
              selectedCategory === null
                ? 'bg-purple-100 text-purple-700'
                : 'bg-white text-gray-600 hover:bg-gray-100'
            }`}
          >
            All
          </button>
          {['hipaa', 'fda', 'iso_13485', 'joint_commission'].map((category) => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 rounded-full text-sm font-medium transition-colors ${
                selectedCategory === category
                  ? 'bg-purple-100 text-purple-700'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {getCategoryName(category)}
            </button>
          ))}
        </div>
      </div>

      {/* Compliance Checks */}
      <div className="p-6">
        <div className="space-y-3 max-h-80 overflow-y-auto">
          {filteredChecks.map((check) => (
            <motion.div
              key={check.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
            >
              <div className="flex items-start justify-between">
                <div className="flex items-start gap-3 flex-1">
                  <div className={`p-2 rounded-lg ${getStatusColor(check.status)}`}>
                    {getCategoryIcon(check.category)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <h4 className="font-medium text-gray-900">{check.name}</h4>
                      <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
                        {getCategoryName(check.category)}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">{check.description}</p>
                    {check.details && (
                      <p className="text-xs text-gray-500 mt-2">{check.details}</p>
                    )}
                    <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                      <div className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        <span>Checked: {formatTimeAgo(check.lastChecked)}</span>
                      </div>
                      {check.nextDue && (
                        <div className="flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          <span>Next: {formatTimeAgo(check.nextDue)}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium border ${getStatusColor(check.status)}`}>
                  {getStatusIcon(check.status)}
                  <span className="capitalize">{check.status}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Summary Stats */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-lg font-semibold text-green-600">
                {complianceChecks.filter(c => c.status === 'compliant').length}
              </div>
              <div className="text-xs text-gray-600">Compliant</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-yellow-600">
                {complianceChecks.filter(c => c.status === 'warning').length}
              </div>
              <div className="text-xs text-gray-600">Warnings</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-red-600">
                {complianceChecks.filter(c => c.status === 'violation').length}
              </div>
              <div className="text-xs text-gray-600">Violations</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-purple-600">
                {Math.round(complianceChecks.filter(c => c.status === 'compliant').length / complianceChecks.length * 100)}%
              </div>
              <div className="text-xs text-gray-600">Overall Score</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Shield,
  Camera,
  Radar,
  Lock,
  Users,
  Brain,
  Activity,
  Target,
  AlertTriangle,
  CheckCircle,
  Info,
  Eye,
  EyeOff,
  ChevronRight,
  ChevronDown,
  Layers,
  Settings,
  BarChart3,
  Clock,
  Zap,
  Monitor,
  Bell,
  Server,
  Database,
  Network,
  Cpu,
  FileText
} from 'lucide-react';

import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { SecurityProgressiveDisclosure } from './SecurityProgressiveDisclosure';

// Security levels for progressive disclosure
type SecurityLevel = 'basic' | 'intermediate' | 'expert';

interface SecuritySmartProgressiveInterfaceProps {
  className?: string;
}

export const SecuritySmartProgressiveInterface: React.FC<SecuritySmartProgressiveInterfaceProps> = ({
  className = ''
}) => {
  const [userSecurityLevel, setUserSecurityLevel] = useState<SecurityLevel>('basic');
  const [activeDemo, setActiveDemo] = useState<string | null>(null);

  // Security threat analysis progressive content
  const threatAnalysisLevels = [
    {
      id: 'basic',
      label: 'Basic Security Overview',
      icon: <Shield className="w-4 h-4" />,
      requiredLevel: 'basic' as const,
      content: (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <h4 className="font-medium text-green-900">System Status: Secure</h4>
            </div>
            <p className="text-green-800 text-sm">
              All security systems are operational. No immediate threats detected.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">24</div>
              <div className="text-sm text-blue-700">Active Cameras</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">0</div>
              <div className="text-sm text-purple-700">Active Alerts</div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'intermediate',
      label: 'Security Metrics & Analysis',
      icon: <BarChart3 className="w-4 h-4" />,
      requiredLevel: 'intermediate' as const,
      content: (
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="bg-white border rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <Target className="w-4 h-4 text-blue-600" />
                <span className="text-sm font-medium">Detection Rate</span>
              </div>
              <div className="text-xl font-bold text-gray-900">96.8%</div>
              <div className="text-xs text-green-600">+2.3% from last week</div>
            </div>
            <div className="bg-white border rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <Clock className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium">Response Time</span>
              </div>
              <div className="text-xl font-bold text-gray-900">12s</div>
              <div className="text-xs text-green-600">-5s improvement</div>
            </div>
            <div className="bg-white border rounded-lg p-3">
              <div className="flex items-center gap-2 mb-2">
                <AlertTriangle className="w-4 h-4 text-red-600" />
                <span className="text-sm font-medium">False Positives</span>
              </div>
              <div className="text-xl font-bold text-gray-900">3.2%</div>
              <div className="text-xs text-yellow-600">Within threshold</div>
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-3">Security Zones Status</h4>
            <div className="space-y-2">
              {[
                { name: 'Perimeter', status: 'secure', cameras: 8 },
                { name: 'Main Entrance', status: 'secure', cameras: 4 },
                { name: 'Parking Area', status: 'monitoring', cameras: 6 },
                { name: 'Loading Dock', status: 'secure', cameras: 6 }
              ].map((zone, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      zone.status === 'secure' ? 'bg-green-500' :
                      zone.status === 'monitoring' ? 'bg-yellow-500' : 'bg-red-500'
                    }`} />
                    <span className="text-sm font-medium text-gray-900">{zone.name}</span>
                  </div>
                  <div className="text-sm text-gray-600">{zone.cameras} cameras</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'expert',
      label: 'Advanced Threat Intelligence',
      icon: <Brain className="w-4 h-4" />,
      requiredLevel: 'expert' as const,
      content: (
        <div className="space-y-4">
          <div className="border rounded-lg p-4 bg-gray-50">
            <h4 className="font-medium text-gray-900 mb-3">AI Model Performance</h4>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">Person Detection Model</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="bg-blue-500 h-2 rounded-full" style={{ width: '97%' }} />
                  </div>
                  <span className="text-sm font-medium">97%</span>
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Vehicle Recognition</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="bg-green-500 h-2 rounded-full" style={{ width: '94%' }} />
                  </div>
                  <span className="text-sm font-medium">94%</span>
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Behavioral Analysis</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="bg-purple-500 h-2 rounded-full" style={{ width: '89%' }} />
                  </div>
                  <span className="text-sm font-medium">89%</span>
                </div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Anomaly Detection</div>
                <div className="flex items-center gap-2">
                  <div className="flex-1 bg-gray-200 rounded-full h-2">
                    <div className="bg-orange-500 h-2 rounded-full" style={{ width: '92%' }} />
                  </div>
                  <span className="text-sm font-medium">92%</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-3">System Architecture</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-2 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Server className="w-4 h-4 text-blue-600" />
                  <span className="text-sm">Processing Servers</span>
                </div>
                <span className="text-sm font-medium text-blue-600">3 active, 1 standby</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Database className="w-4 h-4 text-green-600" />
                  <span className="text-sm">Storage Systems</span>
                </div>
                <span className="text-sm font-medium text-green-600">2.3TB available</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Network className="w-4 h-4 text-purple-600" />
                  <span className="text-sm">Network Throughput</span>
                </div>
                <span className="text-sm font-medium text-purple-600">847 Mbps avg</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-orange-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Cpu className="w-4 h-4 text-orange-600" />
                  <span className="text-sm">GPU Utilization</span>
                </div>
                <span className="text-sm font-medium text-orange-600">73% average</span>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-yellow-50 border-yellow-200">
            <div className="flex items-start gap-2">
              <AlertTriangle className="w-5 h-5 text-yellow-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-yellow-900 mb-1">Performance Optimization Available</h4>
                <p className="text-sm text-yellow-800">
                  AI model retraining recommended based on recent data patterns.
                  Estimated 3-5% accuracy improvement possible.
                </p>
              </div>
            </div>
          </div>
        </div>
      )
    }
  ];

  // Access control progressive content
  const accessControlLevels = [
    {
      id: 'basic',
      label: 'Access Control Status',
      icon: <Lock className="w-4 h-4" />,
      requiredLevel: 'basic' as const,
      content: (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <CheckCircle className="w-5 h-5 text-green-600" />
              <h4 className="font-medium text-green-900">All Access Points Secure</h4>
            </div>
            <p className="text-green-800 text-sm">
              All doors and access points are functioning normally with no unauthorized access attempts.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">127</div>
              <div className="text-sm text-blue-700">Today's Access</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">100%</div>
              <div className="text-sm text-green-700">Success Rate</div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'intermediate',
      label: 'Access Analytics & Monitoring',
      icon: <Users className="w-4 h-4" />,
      requiredLevel: 'intermediate' as const,
      content: (
        <div className="space-y-4">
          <div className="border rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-3">Access Point Activity</h4>
            <div className="space-y-2">
              {[
                { name: 'Main Entrance', accesses: 45, status: 'normal' },
                { name: 'Employee Entrance', accesses: 67, status: 'normal' },
                { name: 'Loading Dock', accesses: 12, status: 'normal' },
                { name: 'Emergency Exit A', accesses: 3, status: 'monitoring' }
              ].map((point, index) => (
                <div key={index} className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <div className={`w-3 h-3 rounded-full ${
                      point.status === 'normal' ? 'bg-green-500' : 'bg-yellow-500'
                    }`} />
                    <span className="text-sm font-medium text-gray-900">{point.name}</span>
                  </div>
                  <div className="text-sm text-gray-600">{point.accesses} accesses today</div>
                </div>
              ))}
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-3">Authentication Methods</h4>
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-blue-50 rounded-lg p-3">
                <div className="text-lg font-bold text-blue-600">78%</div>
                <div className="text-sm text-blue-700">Badge + PIN</div>
              </div>
              <div className="bg-purple-50 rounded-lg p-3">
                <div className="text-lg font-bold text-purple-600">22%</div>
                <div className="text-sm text-purple-700">Biometric</div>
              </div>
            </div>
          </div>
        </div>
      )
    },
    {
      id: 'expert',
      label: 'Advanced Security Analytics',
      icon: <Brain className="w-4 h-4" />,
      requiredLevel: 'expert' as const,
      content: (
        <div className="space-y-4">
          <div className="border rounded-lg p-4 bg-gray-50">
            <h4 className="font-medium text-gray-900 mb-3">Biometric Performance</h4>
            <div className="grid grid-cols-3 gap-4">
              <div>
                <div className="text-sm text-gray-600 mb-1">Fingerprint Recognition</div>
                <div className="text-lg font-bold text-green-600">99.2%</div>
                <div className="text-xs text-green-600">+0.3% this month</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Facial Recognition</div>
                <div className="text-lg font-bold text-blue-600">97.8%</div>
                <div className="text-xs text-blue-600">Stable</div>
              </div>
              <div>
                <div className="text-sm text-gray-600 mb-1">Iris Scanning</div>
                <div className="text-lg font-bold text-purple-600">99.7%</div>
                <div className="text-xs text-purple-600">+0.1% this month</div>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4">
            <h4 className="font-medium text-gray-900 mb-3">Security Protocols</h4>
            <div className="space-y-2">
              <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                <span className="text-sm">Multi-Factor Authentication</span>
                <span className="text-sm font-medium text-green-600">Enabled</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                <span className="text-sm">Anti-Tailgating Detection</span>
                <span className="text-sm font-medium text-green-600">Active</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-green-50 rounded-lg">
                <span className="text-sm">Time-Based Access Control</span>
                <span className="text-sm font-medium text-green-600">Enforced</span>
              </div>
              <div className="flex items-center justify-between p-2 bg-yellow-50 rounded-lg">
                <span className="text-sm">Duress Code Detection</span>
                <span className="text-sm font-medium text-yellow-600">Monitoring</span>
              </div>
            </div>
          </div>

          <div className="border rounded-lg p-4 bg-blue-50 border-blue-200">
            <div className="flex items-start gap-2">
              <Info className="w-5 h-5 text-blue-600 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-900 mb-1">Security Enhancement Available</h4>
                <p className="text-sm text-blue-800">
                  New behavioral analytics module can improve unauthorized access detection by 15%.
                  Deployment scheduled for next maintenance window.
                </p>
              </div>
            </div>
          </div>
        </div>
      )
    }
  ];

  // Demo scenarios
  const demoScenarios = [
    {
      id: 'threat-analysis',
      title: 'Threat Analysis System',
      description: 'AI-powered threat detection with progressive detail levels',
      icon: <Radar className="w-5 h-5" />,
      levels: threatAnalysisLevels
    },
    {
      id: 'access-control',
      title: 'Access Control Management',
      description: 'Multi-factor authentication and access monitoring',
      icon: <Lock className="w-5 h-5" />,
      levels: accessControlLevels
    }
  ];

  return (
    <div className={`security-smart-progressive-interface ${className}`}>
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-4 mb-4">
          <div className="p-3 bg-purple-100 rounded-xl">
            <Layers className="w-8 h-8 text-purple-600" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Security Smart Progressive Interface</h1>
            <p className="text-gray-600">
              Adaptive security interfaces that reveal information based on user expertise level
            </p>
          </div>
        </div>

        {/* Security Level Selector */}
        <div className="flex items-center gap-4">
          <span className="text-sm font-medium text-gray-700">Security Level:</span>
          <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-1">
            {(['basic', 'intermediate', 'expert'] as SecurityLevel[]).map((level) => (
              <button
                key={level}
                onClick={() => setUserSecurityLevel(level)}
                className={`px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                  userSecurityLevel === level
                    ? 'bg-white text-purple-700 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {level.charAt(0).toUpperCase() + level.slice(1)}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Progressive Interface Demos */}
      <div className="space-y-6">
        {demoScenarios.map((scenario) => (
          <Card key={scenario.id} className="overflow-hidden">
            <div
              className="p-6 cursor-pointer hover:bg-gray-50 transition-colors"
              onClick={() => setActiveDemo(activeDemo === scenario.id ? null : scenario.id)}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="p-2 bg-purple-100 rounded-lg">
                    {scenario.icon}
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900">{scenario.title}</h3>
                    <p className="text-sm text-gray-600">{scenario.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm text-purple-600 font-medium">
                    {scenario.levels.filter(level => {
                      if (!level.requiredLevel) return true;
                      const levelOrder = { basic: 0, intermediate: 1, expert: 2 };
                      return levelOrder[userSecurityLevel] >= levelOrder[level.requiredLevel];
                    }).length} levels available
                  </span>
                  <motion.div
                    animate={{ rotate: activeDemo === scenario.id ? 90 : 0 }}
                    transition={{ duration: 0.2 }}
                  >
                    <ChevronRight className="w-5 h-5 text-gray-400" />
                  </motion.div>
                </div>
              </div>
            </div>

            <AnimatePresence>
              {activeDemo === scenario.id && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                  className="overflow-hidden"
                >
                  <div className="border-t border-gray-200 p-6">
                    <SecurityProgressiveDisclosure
                      title={`${scenario.title} - Progressive Details`}
                      description={`Explore ${scenario.title.toLowerCase()} with increasing levels of detail based on your security expertise`}
                      levels={scenario.levels}
                      securityLevel={userSecurityLevel}
                      showLevelIndicator={true}
                      compact={false}
                    />
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>
        ))}
      </div>

      {/* Features Overview */}
      <Card className="mt-8 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Smart Progressive Interface Features</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-blue-100 rounded-lg">
              <Eye className="w-4 h-4 text-blue-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Adaptive Disclosure</h4>
              <p className="text-sm text-gray-600">
                Content adapts to user expertise level automatically
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-green-100 rounded-lg">
              <Users className="w-4 h-4 text-green-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Role-Based Views</h4>
              <p className="text-sm text-gray-600">
                Different interfaces for security operators, analysts, and experts
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Brain className="w-4 h-4 text-purple-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Smart Recommendations</h4>
              <p className="text-sm text-gray-600">
                AI-powered suggestions based on user behavior and security context
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-orange-100 rounded-lg">
              <Target className="w-4 h-4 text-orange-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Context-Aware</h4>
              <p className="text-sm text-gray-600">
                Interface adjusts based on current security status and threats
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-red-100 rounded-lg">
              <Shield className="w-4 h-4 text-red-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Security-First</h4>
              <p className="text-sm text-gray-600">
                All interactions maintain security protocols and access controls
              </p>
            </div>
          </div>
          <div className="flex items-start gap-3">
            <div className="p-2 bg-gray-100 rounded-lg">
              <Zap className="w-4 h-4 text-gray-600" />
            </div>
            <div>
              <h4 className="font-medium text-gray-900">Real-Time Updates</h4>
              <p className="text-sm text-gray-600">
                Live data integration with security monitoring systems
              </p>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default SecuritySmartProgressiveInterface;
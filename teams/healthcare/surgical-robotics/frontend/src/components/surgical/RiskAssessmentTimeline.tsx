import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  CheckCircle,
  Clock,
  Activity,
  Heart,
  Thermometer,
  Droplets,
  Eye,
  Shield,
  TrendingUp,
  TrendingDown,
  HelpCircle
} from 'lucide-react';

interface RiskEvent {
  id: string;
  timestamp: Date;
  type: 'vital_signs' | 'technique' | 'equipment' | 'patient_response';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  resolved: boolean;
  duration?: string;
}

interface RiskAssessmentTimelineProps {
  className?: string;
}

export const RiskAssessmentTimeline: React.FC<RiskAssessmentTimelineProps> = ({ className = '' }) => {
  const [riskEvents, setRiskEvents] = useState<RiskEvent[]>([
    {
      id: '1',
      timestamp: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
      type: 'vital_signs',
      severity: 'low',
      title: 'Heart Rate Variation',
      description: 'Slight increase in heart rate detected during instrument insertion',
      resolved: true,
      duration: '2 min'
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 15 * 60 * 1000), // 15 minutes ago
      type: 'technique',
      severity: 'medium',
      title: 'Instrument Positioning',
      description: 'Suboptimal grasper positioning detected - corrected by surgeon',
      resolved: true,
      duration: '3 min'
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 25 * 60 * 1000), // 25 minutes ago
      type: 'equipment',
      severity: 'low',
      title: 'Camera Calibration',
      description: 'Laparoscope focus adjustment completed',
      resolved: true,
      duration: '1 min'
    },
    {
      id: '4',
      timestamp: new Date(Date.now() - 35 * 60 * 1000), // 35 minutes ago
      type: 'patient_response',
      severity: 'low',
      title: 'Anesthesia Adjustment',
      description: 'Minor anesthesia level adjustment for optimal patient comfort',
      resolved: true,
      duration: '4 min'
    }
  ]);

  // Simulate new risk events
  useEffect(() => {
    const interval = setInterval(() => {
      // Randomly add new events (low probability)
      if (Math.random() < 0.1) {
        const newEvent: RiskEvent = {
          id: Date.now().toString(),
          timestamp: new Date(),
          type: ['vital_signs', 'technique', 'equipment', 'patient_response'][Math.floor(Math.random() * 4)] as any,
          severity: ['low', 'medium'][Math.floor(Math.random() * 2)] as any,
          title: 'Routine Monitoring',
          description: 'All parameters within normal ranges',
          resolved: false
        };

        setRiskEvents(prev => [newEvent, ...prev].slice(0, 10));

        // Auto-resolve after 3 seconds
        setTimeout(() => {
          setRiskEvents(prev =>
            prev.map(event =>
              event.id === newEvent.id
                ? { ...event, resolved: true, duration: '< 1 min' }
                : event
            )
          );
        }, 3000);
      }
    }, 30000); // Check every 30 seconds

    return () => clearInterval(interval);
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'low': return 'text-green-600 bg-green-50 border-green-200';
      case 'medium': return 'text-yellow-600 bg-yellow-50 border-yellow-200';
      case 'high': return 'text-orange-600 bg-orange-50 border-orange-200';
      case 'critical': return 'text-red-600 bg-red-50 border-red-200';
      default: return 'text-gray-600 bg-gray-50 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'vital_signs': return <Heart className="w-4 h-4" />;
      case 'technique': return <Activity className="w-4 h-4" />;
      case 'equipment': return <Eye className="w-4 h-4" />;
      case 'patient_response': return <Thermometer className="w-4 h-4" />;
      default: return <Shield className="w-4 h-4" />;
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
              <AlertTriangle className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Risk Assessment Timeline</h3>
              <p className="text-sm text-gray-600">Real-time surgical risk monitoring</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
              All Clear
            </div>
            <div className="group relative">
              <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
              <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-50">
                <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                  Timeline of surgical risks and patient safety events
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="p-6">
        <div className="space-y-4 max-h-96 overflow-y-auto">
          <AnimatePresence>
            {riskEvents.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: index * 0.1 }}
                className="relative flex gap-4"
              >
                {/* Timeline line */}
                {index < riskEvents.length - 1 && (
                  <div className="absolute left-4 top-10 w-px h-12 bg-gray-200"></div>
                )}

                {/* Event icon */}
                <div className={`flex-shrink-0 w-8 h-8 rounded-full border-2 flex items-center justify-center ${getSeverityColor(event.severity)}`}>
                  {getTypeIcon(event.type)}
                </div>

                {/* Event content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium text-gray-900">{event.title}</h4>
                        <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getSeverityColor(event.severity)}`}>
                          {event.severity}
                        </span>
                        {event.resolved && (
                          <CheckCircle className="w-4 h-4 text-green-600" />
                        )}
                      </div>
                      <p className="text-sm text-gray-600 mt-1">{event.description}</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                        <div className="flex items-center gap-1">
                          <Clock className="w-3 h-3" />
                          <span>{formatTimeAgo(event.timestamp)}</span>
                        </div>
                        {event.duration && (
                          <div className="flex items-center gap-1">
                            <TrendingUp className="w-3 h-3" />
                            <span>Duration: {event.duration}</span>
                          </div>
                        )}
                        <div className="flex items-center gap-1">
                          <span className="capitalize">{event.type.replace('_', ' ')}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary Stats */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <div className="grid grid-cols-4 gap-4">
            <div className="text-center">
              <div className="text-lg font-semibold text-green-600">
                {riskEvents.filter(e => e.resolved).length}
              </div>
              <div className="text-xs text-gray-600">Resolved</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-yellow-600">
                {riskEvents.filter(e => !e.resolved).length}
              </div>
              <div className="text-xs text-gray-600">Active</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-blue-600">
                {Math.round(riskEvents.filter(e => e.resolved).length / riskEvents.length * 100)}%
              </div>
              <div className="text-xs text-gray-600">Resolution Rate</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold text-purple-600">2.3min</div>
              <div className="text-xs text-gray-600">Avg Response</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Shield,
  Clock,
  CheckCircle,
  Eye,
  Activity,
  TrendingUp,
  Filter,
  HelpCircle
} from 'lucide-react';

interface ThreatEvent {
  id: string;
  timestamp: Date;
  type: 'detection' | 'alert' | 'resolved' | 'escalated';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  confidence: number;
  location?: string;
}

interface ThreatDetectionTimelineProps {
  className?: string;
}

// EXACT copy of design patterns from WorkflowShowcase and ClarityMetric
export const ThreatDetectionTimeline: React.FC<ThreatDetectionTimelineProps> = ({ className = '' }) => {
  const [events, setEvents] = useState<ThreatEvent[]>([
    {
      id: '1',
      timestamp: new Date(Date.now() - 2 * 60 * 1000),
      type: 'alert',
      severity: 'high',
      title: 'Someone Acting Strange',
      description: 'Person moving in unusual way near restricted area',
      confidence: 0.94,
      location: 'Camera 3 - North Entrance'
    },
    {
      id: '2',
      timestamp: new Date(Date.now() - 8 * 60 * 1000),
      type: 'detection',
      severity: 'medium',
      title: 'New Person Spotted',
      description: 'Someone we don\'t recognize entered the area',
      confidence: 0.87,
      location: 'Camera 1 - Main Lobby'
    },
    {
      id: '3',
      timestamp: new Date(Date.now() - 15 * 60 * 1000),
      type: 'resolved',
      severity: 'low',
      title: 'False Alarm - All Clear',
      description: 'Turned out to be an authorized person',
      confidence: 0.98,
      location: 'Camera 2 - East Wing'
    },
    {
      id: '4',
      timestamp: new Date(Date.now() - 23 * 60 * 1000),
      type: 'escalated',
      severity: 'critical',
      title: 'Someone Tried to Break In',
      description: 'Unauthorized person tried to access secure door',
      confidence: 0.99,
      location: 'Camera 4 - Server Room'
    }
  ]);

  const [filter, setFilter] = useState<'all' | 'high' | 'critical'>('all');

  // Simulate real-time events
  useEffect(() => {
    const interval = setInterval(() => {
      if (Math.random() > 0.7) {
        const newEvent: ThreatEvent = {
          id: Date.now().toString(),
          timestamp: new Date(),
          type: Math.random() > 0.6 ? 'detection' : 'alert',
          severity: ['low', 'medium', 'high'][Math.floor(Math.random() * 3)] as any,
          title: 'Something Just Happened',
          description: 'New security event detected right now',
          confidence: 0.8 + Math.random() * 0.2,
          location: `Camera ${Math.floor(Math.random() * 5) + 1}`
        };

        setEvents(prev => [newEvent, ...prev].slice(0, 10));
      }
    }, 5000);

    return () => clearInterval(interval);
  }, []);

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'border-purple-700 bg-purple-100 text-purple-900';
      case 'high': return 'border-purple-600 bg-purple-100 text-purple-800';
      case 'medium': return 'border-purple-400 bg-purple-50 text-purple-700';
      default: return 'border-purple-300 bg-purple-50 text-purple-600';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'alert': return <AlertTriangle className="w-4 h-4" />;
      case 'resolved': return <CheckCircle className="w-4 h-4" />;
      case 'escalated': return <TrendingUp className="w-4 h-4" />;
      default: return <Eye className="w-4 h-4" />;
    }
  };

  const filteredEvents = events.filter(event =>
    filter === 'all' || event.severity === filter
  );

  const formatTime = (date: Date) => {
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);

    if (minutes < 1) return 'Just now';
    if (minutes < 60) return `${minutes}m ago`;
    const hours = Math.floor(minutes / 60);
    return `${hours}h ago`;
  };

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
              <Activity className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">Security Events</h3>
                <div className="group relative">
                  <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                  <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50">
                    <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                      Timeline of what happened - newest first
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500">What's happening in your security system</p>
            </div>
          </div>

          {/* Filter controls */}
          <div className="flex items-center gap-2">
            <div className="flex rounded-lg bg-purple-100 p-1">
              {['all', 'high', 'critical'].map((filterType) => (
                <button
                  key={filterType}
                  onClick={() => setFilter(filterType as any)}
                  className={`px-3 py-1 text-xs font-medium rounded transition-all ${
                    filter === filterType
                      ? 'bg-purple-600 text-white'
                      : 'text-purple-600 hover:bg-purple-200'
                  }`}
                >
                  {filterType === 'all' ? 'All' : filterType.charAt(0).toUpperCase() + filterType.slice(1)}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Timeline Content */}
      <div className="p-4">
        {/* Summary Stats - EXACT purple box style from WorkflowShowcase */}
        <div className="mb-4 bg-purple-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-5 h-5 text-purple-600" />
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-purple-900">Today's Summary</h4>
              <div className="group relative">
                <HelpCircle className="w-4 h-4 text-purple-500 cursor-help" />
                <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50">
                  <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                    Quick overview of security activity today
                  </div>
                </div>
              </div>
            </div>
            <span className="text-xs bg-purple-200 text-purple-800 px-2 py-0.5 rounded-full">
              Last 24 hours
            </span>
          </div>

          <div className="grid grid-cols-4 gap-4">
            {[
              { label: 'Things Happened', value: '127', color: 'text-purple-600', tooltip: 'Total security events detected today' },
              { label: 'Need Attention', value: '3', color: 'text-purple-700', tooltip: 'Events that require your review' },
              { label: 'All Handled', value: '124', color: 'text-purple-500', tooltip: 'Events that were resolved successfully' },
              { label: 'Response Time', value: '2.3m', color: 'text-purple-800', tooltip: 'How fast we handle security events' }
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                className="text-center group relative cursor-help"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className={`text-lg font-bold ${stat.color}`}>
                  {stat.value}
                </div>
                <div className="text-xs text-gray-600">{stat.label}</div>
                <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 hidden group-hover:block z-50">
                  <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                    {stat.tooltip}
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Events Timeline */}
        <div className="space-y-3 max-h-64 overflow-y-auto">
          <AnimatePresence>
            {filteredEvents.map((event, idx) => (
              <motion.div
                key={event.id}
                className="relative"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                transition={{ delay: idx * 0.05 }}
              >
                {/* Timeline line */}
                {idx < filteredEvents.length - 1 && (
                  <div className="absolute left-6 top-12 w-px h-8 bg-purple-200" />
                )}

                <div className="flex gap-3">
                  {/* Timeline dot */}
                  <div className={`
                    w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0
                    ${getSeverityColor(event.severity)} border-2
                  `}>
                    {getTypeIcon(event.type)}
                  </div>

                  {/* Event content */}
                  <div className="flex-1 bg-white rounded-lg p-3 border border-purple-200 shadow-sm">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <h5 className="font-medium text-gray-900">{event.title}</h5>
                          <span className={`
                            text-xs px-2 py-0.5 rounded-full font-medium
                            ${getSeverityColor(event.severity)}
                          `}>
                            {event.severity}
                          </span>
                        </div>
                        <p className="text-sm text-gray-600 mb-2">{event.description}</p>
                        <div className="flex items-center gap-4 text-xs text-gray-500">
                          <span className="flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatTime(event.timestamp)}
                          </span>
                          {event.location && (
                            <span className="flex items-center gap-1">
                              <Eye className="w-3 h-3" />
                              {event.location}
                            </span>
                          )}
                          <span className="text-purple-600 font-medium">
                            {(event.confidence * 100).toFixed(0)}% confidence
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {filteredEvents.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            <Filter className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p>No events match the current filter</p>
          </div>
        )}
      </div>
    </motion.div>
  );
};
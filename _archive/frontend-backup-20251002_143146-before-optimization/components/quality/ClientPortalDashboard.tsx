import React, { useEffect, useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  Award,
  BarChart3,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  Download,
  Eye,
  FileText,
  Target,
  Timer,
  TrendingDown,
  TrendingUp,
  Users,
  X,
} from 'lucide-react';

import { Button } from '../ui/buttons/Button';

interface Milestone {
  id: string;
  name: string;
  status: 'completed' | 'in-progress' | 'upcoming';
  dueDate: string;
  completionRate: number;
}

interface Alert {
  id: string;
  type: 'milestone' | 'quality' | 'delivery' | 'general';
  title: string;
  message: string;
  timestamp: string;
  priority: 'high' | 'medium' | 'low';
}

interface QualityMetric {
  id: string;
  label: string;
  value: string;
  trend: 'up' | 'down' | 'stable';
  change: string;
}

const ClientPortalDashboard: React.FC = () => {
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 60000);
    return () => clearInterval(timer);
  }, []);

  const projectMetrics = [
    {
      id: 'completion',
      label: 'Project Progress',
      value: '87.5%',
      icon: <Target className="w-5 h-5" />,
      trend: 'up',
      change: '+12% this week',
      color: 'purple',
    },
    {
      id: 'quality',
      label: 'Quality Score',
      value: '94.8%',
      icon: <Award className="w-5 h-5" />,
      trend: 'up',
      change: '+2.3% vs baseline',
      color: 'purple',
    },
    {
      id: 'tasks',
      label: 'Tasks Completed',
      value: '1,247',
      icon: <CheckCircle2 className="w-5 h-5" />,
      trend: 'up',
      change: '52 today',
      color: 'purple',
    },
    {
      id: 'efficiency',
      label: 'Time Efficiency',
      value: '96.2%',
      icon: <Timer className="w-5 h-5" />,
      trend: 'up',
      change: 'On schedule',
      color: 'purple',
    },
  ];

  const milestones: Milestone[] = [
    {
      id: '1',
      name: 'Data Collection Phase',
      status: 'completed',
      dueDate: '2024-09-15',
      completionRate: 100,
    },
    {
      id: '2',
      name: 'Quality Review Checkpoint',
      status: 'completed',
      dueDate: '2024-09-28',
      completionRate: 100,
    },
    {
      id: '3',
      name: 'Annotation Processing',
      status: 'in-progress',
      dueDate: '2024-10-15',
      completionRate: 73,
    },
    {
      id: '4',
      name: 'Final Quality Assurance',
      status: 'upcoming',
      dueDate: '2024-10-25',
      completionRate: 0,
    },
    {
      id: '5',
      name: 'Project Delivery',
      status: 'upcoming',
      dueDate: '2024-10-30',
      completionRate: 0,
    },
  ];

  const recentAlerts: Alert[] = [
    {
      id: '1',
      type: 'milestone',
      title: 'Milestone Completed',
      message: 'Quality Review Checkpoint completed ahead of schedule',
      timestamp: '2 hours ago',
      priority: 'medium',
    },
    {
      id: '2',
      type: 'quality',
      title: 'Quality Threshold Exceeded',
      message: 'Project quality score improved to 94.8% (+2.3%)',
      timestamp: '1 day ago',
      priority: 'high',
    },
    {
      id: '3',
      type: 'delivery',
      title: 'Timeline Update',
      message: 'Annotation Processing phase tracking 15% ahead of schedule',
      timestamp: '2 days ago',
      priority: 'medium',
    },
  ];

  const qualityMetrics: QualityMetric[] = [
    {
      id: 'accuracy',
      label: 'First-Pass Accuracy',
      value: '94.8%',
      trend: 'up',
      change: '+2.1%',
    },
    {
      id: 'consistency',
      label: 'Quality Consistency',
      value: '97.3%',
      trend: 'up',
      change: '+1.5%',
    },
    {
      id: 'revision',
      label: 'Revision Rate',
      value: '2.1%',
      trend: 'down',
      change: '-0.8%',
    },
    {
      id: 'satisfaction',
      label: 'QA Pass Rate',
      value: '98.9%',
      trend: 'stable',
      change: '0.0%',
    },
  ];

  const getTrendIcon = (trend: string) => {
    switch (trend) {
      case 'up':
        return <TrendingUp className="w-4 h-4 text-purple-600" />;
      case 'down':
        return <TrendingDown className="w-4 h-4 text-gray-600" />;
      default:
        return <Activity className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-purple-600 bg-purple-50';
      case 'in-progress':
        return 'text-purple-600 bg-purple-50';
      case 'upcoming':
        return 'text-gray-600 bg-gray-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'milestone':
        return <Target className="w-4 h-4" />;
      case 'quality':
        return <Award className="w-4 h-4" />;
      case 'delivery':
        return <Clock className="w-4 h-4" />;
      default:
        return <Bell className="w-4 h-4" />;
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'border-l-purple-500 bg-purple-50';
      case 'medium':
        return 'border-l-purple-400 bg-purple-25';
      default:
        return 'border-l-gray-400 bg-gray-50';
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Main Content */}
      <div className="px-8 py-8">
        {/* Key Metrics Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {projectMetrics.map((metric) => (
            <motion.div
              key={metric.id}
              className="bg-white border border-gray-200 rounded-xl p-6 hover:shadow-lg transition-all duration-200 cursor-pointer"
              whileHover={{ scale: 1.02 }}
              onClick={() => setActiveModal(metric.id)}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="p-2 bg-purple-50 rounded-lg">
                  {React.cloneElement(metric.icon, { className: 'w-5 h-5 text-purple-600' })}
                </div>
                {getTrendIcon(metric.trend)}
              </div>
              <div className="space-y-1">
                <div className="text-2xl font-bold text-gray-900">{metric.value}</div>
                <div className="text-sm text-gray-600">{metric.label}</div>
                <div className="text-xs text-purple-600 font-medium">{metric.change}</div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Dashboard Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Project Timeline */}
          <div className="lg:col-span-2">
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-900">Project Timeline</h2>
                <Button
                  onClick={() => setActiveModal('timeline')}
                  variant="ghost"
                  size="sm"
                  leftIcon={<Eye className="w-4 h-4" />}
                  className="text-purple-600 hover:text-purple-700"
                >
                  View Details
                </Button>
              </div>

              <div className="space-y-4">
                {milestones.map((milestone, index) => (
                  <div key={milestone.id} className="flex items-center gap-4">
                    <div className="flex flex-col items-center">
                      <div
                        className={`w-4 h-4 rounded-full border-2 ${
                          milestone.status === 'completed'
                            ? 'bg-purple-600 border-purple-600'
                            : milestone.status === 'in-progress'
                              ? 'bg-purple-100 border-purple-600'
                              : 'bg-gray-100 border-gray-300'
                        }`}
                      >
                        {milestone.status === 'completed' && (
                          <CheckCircle2 className="w-3 h-3 text-white m-0.5" />
                        )}
                      </div>
                      {index < milestones.length - 1 && (
                        <div
                          className={`w-px h-8 ${
                            milestone.status === 'completed' ? 'bg-purple-300' : 'bg-gray-200'
                          }`}
                        />
                      )}
                    </div>

                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="font-medium text-gray-900">{milestone.name}</div>
                          <div className="text-sm text-gray-600">Due: {milestone.dueDate}</div>
                        </div>
                        <div className="text-right">
                          <div className="text-sm font-medium text-gray-900">
                            {milestone.completionRate}%
                          </div>
                          <div
                            className={`text-xs px-2 py-1 rounded-full ${getStatusColor(milestone.status)}`}
                          >
                            {milestone.status.replace('-', ' ')}
                          </div>
                        </div>
                      </div>

                      {milestone.status === 'in-progress' && (
                        <div className="mt-2">
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-600 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${milestone.completionRate}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Recent Activity & Alerts */}
          <div className="space-y-6">
            {/* Quality Insights */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Quality Insights</h3>
                <Button
                  onClick={() => setActiveModal('quality')}
                  variant="ghost"
                  size="icon"
                  className="text-purple-600 hover:text-purple-700 h-8 w-8"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>

              <div className="space-y-4">
                {qualityMetrics.map((metric) => (
                  <div key={metric.id} className="flex items-center justify-between">
                    <div>
                      <div className="text-sm font-medium text-gray-900">{metric.label}</div>
                      <div className="text-xs text-gray-600">{metric.change} change</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg font-bold text-gray-900">{metric.value}</span>
                      {getTrendIcon(metric.trend)}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Alerts */}
            <div className="bg-white border border-gray-200 rounded-xl p-6">
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-lg font-bold text-gray-900">Recent Updates</h3>
                <Button
                  onClick={() => setActiveModal('alerts')}
                  variant="ghost"
                  size="icon"
                  className="text-purple-600 hover:text-purple-700 h-8 w-8"
                >
                  <ChevronRight className="w-5 h-5" />
                </Button>
              </div>

              <div className="space-y-4">
                {recentAlerts.map((alert) => (
                  <div
                    key={alert.id}
                    className={`border-l-4 pl-4 pr-2 py-3 rounded-r-lg ${getPriorityColor(alert.priority)}`}
                  >
                    <div className="flex items-start gap-3">
                      <div className="p-1 bg-white rounded">
                        {React.cloneElement(getAlertIcon(alert.type), {
                          className: 'w-4 h-4 text-purple-600',
                        })}
                      </div>
                      <div className="flex-1">
                        <div className="text-sm font-medium text-gray-900">{alert.title}</div>
                        <div className="text-xs text-gray-600 mt-1">{alert.message}</div>
                        <div className="text-xs text-gray-500 mt-1">{alert.timestamp}</div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Modal Placeholder - would implement specific modals for each metric */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModal(null)}
          >
            <motion.div
              className="bg-white rounded-xl p-8 max-w-2xl w-full max-h-[80vh] overflow-y-auto"
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold text-gray-900">
                  {activeModal === 'completion' && 'Project Progress Details'}
                  {activeModal === 'quality' && 'Quality Insights'}
                  {activeModal === 'tasks' && 'Task Completion Details'}
                  {activeModal === 'efficiency' && 'Time Efficiency Breakdown'}
                  {activeModal === 'timeline' && 'Detailed Timeline View'}
                  {activeModal === 'alerts' && 'All Project Updates'}
                </h2>
                <Button
                  onClick={() => setActiveModal(null)}
                  variant="ghost"
                  size="icon"
                  className="h-10 w-10"
                >
                  <X className="w-6 h-6" />
                </Button>
              </div>

              <div className="text-gray-600">
                Detailed view for {activeModal} would be implemented here with comprehensive charts,
                tables, and interactive elements.
              </div>

              <div className="flex items-center justify-end gap-3 mt-6 pt-6 border-t border-gray-200">
                <Button variant="secondary" size="sm">
                  Export Data
                </Button>
                <Button variant="primary" size="sm">
                  View Full Report
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ClientPortalDashboard;

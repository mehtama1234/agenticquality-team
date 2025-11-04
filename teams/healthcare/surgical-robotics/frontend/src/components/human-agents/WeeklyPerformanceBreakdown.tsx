import React from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  TrendingUp,
  BarChart3,
  Clock,
  CheckCircle,
  Target,
  Users,
  Star
} from 'lucide-react';

const WeeklyPerformanceBreakdown: React.FC = () => {
  const weeklyData = [
    { day: 'Mon', completed: 95, quality: 94.2, efficiency: 87.3 },
    { day: 'Tue', completed: 87, quality: 96.1, efficiency: 89.1 },
    { day: 'Wed', completed: 102, quality: 95.8, efficiency: 92.4 },
    { day: 'Thu', completed: 78, quality: 97.2, efficiency: 88.7 },
    { day: 'Fri', completed: 89, quality: 95.5, efficiency: 90.2 },
    { day: 'Sat', completed: 45, quality: 93.8, efficiency: 85.1 },
    { day: 'Sun', completed: 23, quality: 91.2, efficiency: 82.3 }
  ];

  const maxCompleted = Math.max(...weeklyData.map(d => d.completed));

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Calendar className="w-6 h-6 text-purple-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Weekly Performance Breakdown</h3>
          <p className="text-sm text-gray-600">Daily performance metrics and trends</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Daily Completion Rates</h4>
            <div className="space-y-3">
              {weeklyData.map((data, index) => (
                <motion.div
                  key={index}
                  className="flex items-center gap-3"
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  <span className="text-sm font-medium text-gray-900 w-8">{data.day}</span>
                  <div className="flex-1 bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-purple-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${(data.completed / maxCompleted) * 100}%` }}
                    />
                  </div>
                  <span className="text-sm font-medium text-gray-900 w-12">{data.completed}</span>
                </motion.div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Quality Metrics</h4>
            <div className="space-y-3">
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700">Avg Quality Score</span>
                </div>
                <span className="font-semibold text-green-600">95.1%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-gray-700">Avg Efficiency</span>
                </div>
                <span className="font-semibold text-blue-600">87.9%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Star className="w-4 h-4 text-purple-600" />
                  <span className="text-sm text-gray-700">Peak Day</span>
                </div>
                <span className="font-semibold text-purple-600">Wednesday</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WeeklyPerformanceBreakdown;
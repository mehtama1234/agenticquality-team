import React from 'react';
import { motion } from 'framer-motion';
import {
  BarChart3,
  TrendingUp,
  TrendingDown,
  Users,
  Target,
  Award,
  Zap,
  Star
} from 'lucide-react';

interface PerformanceComparisonDashboardProps {
  timeRange: string;
  program: string;
}

const PerformanceComparisonDashboard: React.FC<PerformanceComparisonDashboardProps> = ({
  timeRange,
  program
}) => {
  const comparisonData = [
    {
      category: 'Security Training Graduates',
      current: 89.3,
      previous: 84.7,
      trend: 'up',
      participants: 28
    },
    {
      category: 'Video Analysis Certified',
      current: 95.1,
      previous: 93.8,
      trend: 'up',
      participants: 15
    },
    {
      category: 'Security Leadership Track',
      current: 87.6,
      previous: 89.2,
      trend: 'down',
      participants: 8
    },
    {
      category: 'Threat Detection Specialists',
      current: 92.4,
      previous: 90.1,
      trend: 'up',
      participants: 22
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <BarChart3 className="w-6 h-6 text-purple-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Performance Comparison</h3>
          <p className="text-sm text-gray-600">Comparative analysis across training programs ({timeRange})</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="space-y-4">
          {comparisonData.map((data, index) => (
            <motion.div
              key={index}
              className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-all duration-200"
              whileHover={{ scale: 1.01 }}
            >
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                    <Users className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{data.category}</h4>
                    <div className="text-sm text-gray-600">{data.participants} participants</div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <div className="text-2xl font-bold text-purple-600">{data.current}%</div>
                    <div className="text-sm text-gray-600">Current</div>
                  </div>
                  <div className="flex items-center gap-1">
                    {data.trend === 'up' ? (
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-600" />
                    )}
                    <span className={`text-sm font-medium ${
                      data.trend === 'up' ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {data.trend === 'up' ? '+' : ''}
                      {(data.current - data.previous).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-gray-600 mb-1">Current Period</div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-purple-600 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${data.current}%` }}
                    />
                  </div>
                </div>
                <div>
                  <div className="text-sm text-gray-600 mb-1">Previous Period</div>
                  <div className="w-full bg-gray-200 rounded-full h-3">
                    <div
                      className="bg-gray-400 h-3 rounded-full transition-all duration-300"
                      style={{ width: `${data.previous}%` }}
                    />
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PerformanceComparisonDashboard;
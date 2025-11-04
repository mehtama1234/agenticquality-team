import React from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  TrendingUp,
  BarChart3,
  Activity,
  Calendar,
  Zap,
  Target,
  Users
} from 'lucide-react';

interface SecurityTemporalAnalyticsProps {
  timeRange: string;
}

const SecurityTemporalAnalytics: React.FC<SecurityTemporalAnalyticsProps> = ({ timeRange }) => {
  const temporalData = [
    { period: 'Week 1', performance: 87.3, analyses: 1247, quality: 94.2 },
    { period: 'Week 2', performance: 89.1, analyses: 1356, quality: 95.1 },
    { period: 'Week 3', performance: 91.7, analyses: 1423, quality: 96.3 },
    { period: 'Week 4', performance: 93.2, analyses: 1534, quality: 97.1 }
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <Clock className="w-6 h-6 text-purple-600" />
        <div>
          <h3 className="text-lg font-semibold text-gray-900">Security Temporal Analytics</h3>
          <p className="text-sm text-gray-600">Performance trends over {timeRange}</p>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Performance Trends</h4>
            <div className="space-y-4">
              {temporalData.map((data, index) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                  <span className="text-sm font-medium text-gray-900">{data.period}</span>
                  <div className="flex items-center gap-4">
                    <span className="text-sm text-purple-600 font-medium">{data.performance}%</span>
                    <TrendingUp className="w-4 h-4 text-green-600" />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-semibold text-gray-900 mb-4">Key Metrics</h4>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-600" />
                  <span className="text-sm text-gray-700">Avg Performance</span>
                </div>
                <span className="font-semibold text-purple-600">90.3%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-blue-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-600" />
                  <span className="text-sm text-gray-700">Quality Score</span>
                </div>
                <span className="font-semibold text-blue-600">95.7%</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-green-50 rounded-lg">
                <div className="flex items-center gap-2">
                  <Zap className="w-4 h-4 text-green-600" />
                  <span className="text-sm text-gray-700">Total Analyses</span>
                </div>
                <span className="font-semibold text-green-600">5,560</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SecurityTemporalAnalytics;
import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, AreaChart, Area, BarChart, Bar, ComposedChart,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  PieChart, Pie, Cell
} from 'recharts';
import { IsaacEmeraldTemporalData, chartConfigs } from './isaac_emerald_dashboard_data';

const IsaacEmeraldDashboard = () => {
  const [selectedWeek, setSelectedWeek] = useState(null);
  const [viewMode, setViewMode] = useState('overview'); // overview, quality, performance, delivery

  const data = IsaacEmeraldTemporalData;

  // Color schemes for different chart types
  const colors = {
    primary: '#8884d8',
    secondary: '#82ca9d',
    warning: '#ffc658',
    error: '#ff7300',
    success: '#00C851'
  };

  // KPI Cards Component
  const KPICards = () => (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-blue-500">
        <h3 className="text-lg font-semibold text-gray-700">Weeks Completed</h3>
        <p className="text-3xl font-bold text-blue-600">{data.summaryStats.totalWeeksCompleted}/15</p>
        <p className="text-sm text-gray-500">93.3% Complete</p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-green-500">
        <h3 className="text-lg font-semibold text-gray-700">Avg Quality Score</h3>
        <p className="text-3xl font-bold text-green-600">{data.summaryStats.avgQualityScore}</p>
        <p className="text-sm text-gray-500">Out of 100</p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-yellow-500">
        <h3 className="text-lg font-semibold text-gray-700">Data Growth</h3>
        <p className="text-3xl font-bold text-yellow-600">{data.summaryStats.dataGrowthRate}</p>
        <p className="text-sm text-gray-500">From Week 1 to 15</p>
      </div>
      <div className="bg-white p-6 rounded-lg shadow-lg border-l-4 border-purple-500">
        <h3 className="text-lg font-semibold text-gray-700">Success Rate</h3>
        <p className="text-3xl font-bold text-purple-600">{data.summaryStats.projectSuccessRate}</p>
        <p className="text-sm text-gray-500">Overall Project</p>
      </div>
    </div>
  );

  // Quality Trends Chart
  const QualityTrendsChart = () => (
    <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
      <h3 className="text-xl font-semibold mb-4">Quality Score Progression Over 15 Weeks</h3>
      <ResponsiveContainer width="100%" height={400}>
        <LineChart data={data.qualityTrends}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="week"
            label={{ value: 'Week', position: 'insideBottom', offset: -10 }}
          />
          <YAxis
            label={{ value: 'Quality Score', angle: -90, position: 'insideLeft' }}
          />
          <Tooltip
            formatter={(value, name) => [value, name === 'qualityScore' ? 'Quality Score' : name]}
            labelFormatter={(label) => `Week ${label}`}
          />
          <Legend />
          <Line
            type="monotone"
            dataKey="qualityScore"
            stroke={colors.primary}
            strokeWidth={3}
            dot={{ fill: colors.primary, strokeWidth: 2, r: 6 }}
            name="Quality Score"
          />
          <Line
            type="monotone"
            dataKey="dataVolumeMb"
            stroke={colors.secondary}
            strokeWidth={2}
            name="Data Volume (MB)"
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  // Error Pattern Evolution Chart
  const ErrorPatternsChart = () => (
    <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
      <h3 className="text-xl font-semibold mb-4">Error Pattern Evolution</h3>
      <ResponsiveContainer width="100%" height={400}>
        <AreaChart data={data.errorPatterns}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="week" />
          <YAxis label={{ value: 'Rate (%)', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Legend />
          <Area
            type="monotone"
            dataKey="errorRate"
            stackId="1"
            stroke={colors.error}
            fill={colors.error}
            name="Error Rate"
          />
          <Area
            type="monotone"
            dataKey="retryRate"
            stackId="1"
            stroke={colors.warning}
            fill={colors.warning}
            name="Retry Rate"
          />
          <Area
            type="monotone"
            dataKey="successRate"
            stackId="1"
            stroke={colors.success}
            fill={colors.success}
            name="Success Rate"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  // Training Effectiveness Chart
  const TrainingEffectivenessChart = () => (
    <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
      <h3 className="text-xl font-semibold mb-4">Training Effectiveness & Model Progression</h3>
      <ResponsiveContainer width="100%" height={400}>
        <ComposedChart data={data.trainingProgression}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="week" />
          <YAxis label={{ value: 'Effectiveness (%)', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="modelAccuracy" fill={colors.primary} name="Model Accuracy" />
          <Line
            type="monotone"
            dataKey="dataQuality"
            stroke={colors.secondary}
            strokeWidth={3}
            name="Data Quality"
          />
          <Line
            type="monotone"
            dataKey="toolIntegration"
            stroke={colors.warning}
            strokeWidth={3}
            name="Tool Integration"
          />
        </ComposedChart>
      </ResponsiveContainer>
    </div>
  );

  // Tool Complexity Evolution
  const ToolComplexityChart = () => (
    <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
      <h3 className="text-xl font-semibold mb-4">Tool Complexity Evolution</h3>
      <ResponsiveContainer width="100%" height={400}>
        <AreaChart data={data.toolComplexityEvolution}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="week" />
          <YAxis label={{ value: 'Usage (%)', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Legend />
          <Area
            type="monotone"
            dataKey="parallel"
            stackId="1"
            stroke="#8884d8"
            fill="#8884d8"
            name="Parallel Tool"
          />
          <Area
            type="monotone"
            dataKey="double"
            stackId="1"
            stroke="#82ca9d"
            fill="#82ca9d"
            name="Double Tool"
          />
          <Area
            type="monotone"
            dataKey="triple"
            stackId="1"
            stroke="#ffc658"
            fill="#ffc658"
            name="Triple Tool"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );

  // Weekly Performance Table
  const PerformanceTable = () => (
    <div className="bg-white p-6 rounded-lg shadow-lg mb-8">
      <h3 className="text-xl font-semibold mb-4">Weekly Performance Summary</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full table-auto">
          <thead>
            <tr className="bg-gray-50">
              <th className="px-4 py-2 text-left">Week</th>
              <th className="px-4 py-2 text-left">Quality Score</th>
              <th className="px-4 py-2 text-left">Files Delivered</th>
              <th className="px-4 py-2 text-left">Data Volume (MB)</th>
              <th className="px-4 py-2 text-left">Tool Complexity</th>
              <th className="px-4 py-2 text-left">Error Rate</th>
            </tr>
          </thead>
          <tbody>
            {data.qualityTrends.map((week, index) => (
              <tr key={week.week} className={index % 2 === 0 ? 'bg-gray-50' : 'bg-white'}>
                <td className="px-4 py-2 font-semibold">Week {week.week}</td>
                <td className="px-4 py-2">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    week.qualityScore >= 70 ? 'bg-green-200 text-green-800' :
                    week.qualityScore >= 40 ? 'bg-yellow-200 text-yellow-800' :
                    'bg-red-200 text-red-800'
                  }`}>
                    {week.qualityScore.toFixed(1)}
                  </span>
                </td>
                <td className="px-4 py-2">{week.fileCount}</td>
                <td className="px-4 py-2">{week.dataVolumeMb}</td>
                <td className="px-4 py-2">
                  <span className={`px-2 py-1 rounded text-xs font-bold ${
                    week.toolComplexity === 'triple' ? 'bg-purple-200 text-purple-800' :
                    week.toolComplexity === 'double' ? 'bg-blue-200 text-blue-800' :
                    'bg-gray-200 text-gray-800'
                  }`}>
                    {week.toolComplexity}
                  </span>
                </td>
                <td className="px-4 py-2">
                  {data.errorPatterns.find(e => e.week === week.week)?.errorRate || 'N/A'}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  // Main Dashboard Layout
  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {data.projectInfo.name} - Temporal Analytics Dashboard
          </h1>
          <p className="text-gray-600">
            Project Duration: {data.projectInfo.projectStart} to {data.projectInfo.projectEnd}
            ({data.projectInfo.duration})
          </p>
          <p className="text-sm text-gray-500">
            Total Deliveries: {data.projectInfo.totalDeliveries} |
            Total Data Volume: {data.projectInfo.totalDataVolume} |
            Missing Week: {data.projectInfo.missingWeeks.join(', ')}
          </p>
        </div>

        {/* Navigation Tabs */}
        <div className="mb-8">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              {['overview', 'quality', 'performance', 'delivery'].map((mode) => (
                <button
                  key={mode}
                  onClick={() => setViewMode(mode)}
                  className={`py-2 px-1 border-b-2 font-medium text-sm ${
                    viewMode === mode
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  {mode.charAt(0).toUpperCase() + mode.slice(1)}
                </button>
              ))}
            </nav>
          </div>
        </div>

        {/* KPI Cards - Always shown */}
        <KPICards />

        {/* Dynamic Content Based on View Mode */}
        {viewMode === 'overview' && (
          <>
            <QualityTrendsChart />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
              <ErrorPatternsChart />
              <ToolComplexityChart />
            </div>
          </>
        )}

        {viewMode === 'quality' && (
          <>
            <QualityTrendsChart />
            <TrainingEffectivenessChart />
          </>
        )}

        {viewMode === 'performance' && (
          <>
            <TrainingEffectivenessChart />
            <ErrorPatternsChart />
          </>
        )}

        {viewMode === 'delivery' && (
          <>
            <ToolComplexityChart />
            <PerformanceTable />
          </>
        )}
      </div>
    </div>
  );
};

export default IsaacEmeraldDashboard;
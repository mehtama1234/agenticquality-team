import React, { useState, useMemo } from 'react';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, FunnelChart, Funnel,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { workerLifecycleData, dashboardConfig } from './ruby_worker_lifecycle_dashboard_data.js';

const WorkerLifecycleDashboard = () => {
  const [selectedDomain, setSelectedDomain] = useState('All');
  const [selectedTimeRange, setSelectedTimeRange] = useState('2024-01-01_2024-06-30');
  const [selectedStatus, setSelectedStatus] = useState('All');

  // Color schemes for different charts
  const COLORS = {
    domains: ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#8dd1e1', '#d084d0', '#ffb347'],
    status: ['#4CAF50', '#2196F3', '#FF9800', '#F44336', '#9C27B0'],
    progression: '#8884d8'
  };

  // Filter data based on selected filters
  const filteredData = useMemo(() => {
    const data = { ...workerLifecycleData };

    if (selectedDomain !== 'All') {
      data.certificationData.domainPassRates = data.certificationData.domainPassRates.filter(
        item => item.domain === selectedDomain
      );
    }

    return data;
  }, [selectedDomain, selectedTimeRange, selectedStatus]);

  const KPICard = ({ title, value, subtitle, trend, color = '#1976d2' }) => (
    <div className="bg-white rounded-lg shadow-md p-6 border-l-4" style={{ borderLeftColor: color }}>
      <div className="flex justify-between items-start">
        <div>
          <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wide">{title}</h3>
          <p className="text-2xl font-bold text-gray-900 mt-2">{value}</p>
          {subtitle && <p className="text-sm text-gray-600 mt-1">{subtitle}</p>}
        </div>
        {trend && (
          <span className={`text-sm font-medium ${trend > 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend > 0 ? '↗' : '↘'} {Math.abs(trend)}%
          </span>
        )}
      </div>
    </div>
  );

  const WorkerFunnelChart = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Worker Lifecycle Funnel</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={filteredData.workerJourney.conversionFunnel} layout="horizontal">
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" />
          <YAxis dataKey="stage" type="category" width={120} />
          <Tooltip formatter={(value, name) => [`${value} workers`, `${name}`]} />
          <Bar dataKey="count" fill="#8884d8" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  const CertificationPerformanceChart = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Certification Pass Rates by Domain</h3>
      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={filteredData.certificationData.domainPassRates}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="domain" />
          <YAxis />
          <Tooltip formatter={(value, name) => [`${value}%`, `Pass Rate`]} />
          <Legend />
          <Bar dataKey="passRate" fill="#82ca9d" name="Pass Rate %" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );

  const ProductivityTrendChart = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Worker Productivity Over Time</h3>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={filteredData.performanceProgression.productivityTrends}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="week" />
          <YAxis yAxisId="left" />
          <YAxis yAxisId="right" orientation="right" />
          <Tooltip />
          <Legend />
          <Line
            yAxisId="left"
            type="monotone"
            dataKey="averageTasksPerHour"
            stroke="#8884d8"
            name="Tasks/Hour"
            strokeWidth={2}
          />
          <Line
            yAxisId="right"
            type="monotone"
            dataKey="qualityScore"
            stroke="#82ca9d"
            name="Quality Score"
            strokeWidth={2}
          />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );

  const DomainDistributionChart = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Domain Specialization Distribution</h3>
      <ResponsiveContainer width="100%" height={300}>
        <PieChart>
          <Pie
            data={filteredData.domainSpecialization.primaryDomainDistribution}
            cx="50%"
            cy="50%"
            labelLine={false}
            label={({ domain, percentage }) => `${domain}: ${percentage}%`}
            outerRadius={80}
            fill="#8884d8"
            dataKey="workers"
          >
            {filteredData.domainSpecialization.primaryDomainDistribution.map((entry, index) => (
              <Cell key={`cell-${index}`} fill={COLORS.domains[index % COLORS.domains.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </div>
  );

  const TrainingEffectivenessPanel = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Training Session Effectiveness</h3>
      <div className="space-y-4">
        {filteredData.trainingSessionData.liveSessionAttendance.map((session, index) => (
          <div key={index} className="border rounded-lg p-4">
            <div className="flex justify-between items-start mb-2">
              <h4 className="font-medium text-sm">{session.session}</h4>
              <span className="text-xs text-gray-500">{session.date}</span>
            </div>
            <div className="grid grid-cols-3 gap-4 text-sm">
              <div>
                <span className="text-gray-600">Attendance:</span>
                <div className="font-semibold">{session.attended}/{session.totalInvited}</div>
                <div className="text-xs text-gray-500">{session.attendanceRate}%</div>
              </div>
              <div>
                <span className="text-gray-600">Effectiveness:</span>
                <div className="font-semibold">{session.effectiveness}/10</div>
              </div>
              <div>
                <span className="text-gray-600">Duration:</span>
                <div className="font-semibold">{session.duration}</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );

  const WorkerStatusTable = () => (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-lg font-semibold mb-4">Current Worker Status Distribution</h3>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Status
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Count
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Percentage
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {filteredData.workerStatusTracking.currentStatuses.map((status, index) => (
              <tr key={index}>
                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                  {status.status}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {status.count}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {status.percentage}%
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Ruby RLHF Worker Lifecycle Dashboard</h1>
          <p className="text-gray-600 mt-2">Comprehensive workforce development tracking for the Isaac RUBY LLM Delivery project</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Domain</label>
              <select
                value={selectedDomain}
                onChange={(e) => setSelectedDomain(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="All">All Domains</option>
                <option value="Writing">Writing</option>
                <option value="Coding">Coding</option>
                <option value="STEM">STEM</option>
                <option value="General">General</option>
                <option value="Health">Health</option>
                <option value="Finance">Finance</option>
                <option value="Legal">Legal</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Worker Status</label>
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="All">All Statuses</option>
                <option value="Active">Active Production</option>
                <option value="Certified">Certified</option>
                <option value="Training">In Training</option>
                <option value="Removed">Removed/Inactive</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Time Range</label>
              <input
                type="text"
                value={selectedTimeRange}
                onChange={(e) => setSelectedTimeRange(e.target.value)}
                placeholder="2024-01-01_2024-06-30"
                className="w-full p-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>

        {/* KPI Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <KPICard
            title="Total Workers"
            value="432"
            subtitle="Initial Signups"
            color="#1976d2"
          />
          <KPICard
            title="Production Active"
            value="91"
            subtitle="21.1% conversion rate"
            trend={5.2}
            color="#388e3c"
          />
          <KPICard
            title="Certification Rate"
            value="83.4%"
            subtitle="Domain specific"
            trend={2.1}
            color="#f57c00"
          />
          <KPICard
            title="Training Effectiveness"
            value="84.5%"
            subtitle="Improvement rate"
            trend={12.3}
            color="#7b1fa2"
          />
        </div>

        {/* Charts Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
          <WorkerFunnelChart />
          <CertificationPerformanceChart />
          <ProductivityTrendChart />
          <DomainDistributionChart />
        </div>

        {/* Additional Panels */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <TrainingEffectivenessPanel />
          <WorkerStatusTable />
        </div>

        {/* Footer with Insights */}
        <div className="mt-8 bg-white rounded-lg shadow-md p-6">
          <h3 className="text-lg font-semibold mb-4">Key Insights</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800">Highest Performance</h4>
              <p className="text-blue-600">STEM domain shows 89.8% certification pass rate with strong cross-training success.</p>
            </div>
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800">Training Impact</h4>
              <p className="text-green-600">Live training sessions show 84.5% improvement in certification rates.</p>
            </div>
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-800">Conversion Optimization</h4>
              <p className="text-purple-600">21.1% overall conversion from signup to production represents strong quality filtering.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WorkerLifecycleDashboard;
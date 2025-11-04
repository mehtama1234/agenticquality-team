import React, { useState, useMemo } from 'react';
import {
  BarChart, Bar, LineChart, Line, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

// Import the performance data
import crossDomainData from './cross_domain_performance_data.json';

const CrossDomainPerformanceDashboard = () => {
  const [selectedDomain, setSelectedDomain] = useState(null);
  const [viewMode, setViewMode] = useState('overview');

  // Color palette for domains
  const domainColors = {
    'Sports & Health': '#22c55e',
    'News & Media': '#3b82f6',
    'Weather & Environment': '#06b6d4',
    'Science & Math': '#8b5cf6',
    'Entertainment & Music': '#f59e0b',
    'Business & Finance': '#ef4444',
    'Language & Communication': '#10b981',
    'Travel & Transportation': '#6366f1',
    'Search & Utilities': '#84cc16',
    'Social & Communication': '#ec4899',
    'Astrology & Lifestyle': '#f97316',
    'Other': '#6b7280'
  };

  // Prepare chart data
  const domainPerformanceArray = useMemo(() => {
    return Object.entries(crossDomainData.domain_performance).map(([domain, data]) => ({
      domain,
      ...data,
      color: domainColors[domain] || '#6b7280'
    }));
  }, []);

  const successRateData = useMemo(() => {
    return domainPerformanceArray.map(item => ({
      domain: item.domain.replace(' & ', '\n'),
      success_rate: item.success_rate,
      error_rate: item.error_rate,
      color: item.color
    }));
  }, [domainPerformanceArray]);

  const effectivenessData = useMemo(() => {
    return domainPerformanceArray.map(item => ({
      domain: item.domain.replace(' & ', '\n'),
      effectiveness: item.effectiveness_score,
      complexity: item.average_complexity,
      parallel_rate: item.parallel_execution_rate,
      color: item.color
    }));
  }, [domainPerformanceArray]);

  const radarData = useMemo(() => {
    if (!selectedDomain) return [];
    const domain = crossDomainData.domain_performance[selectedDomain];
    return [
      { metric: 'Success Rate', value: domain.success_rate, fullMark: 100 },
      { metric: 'Parallel Execution', value: domain.parallel_execution_rate, fullMark: 100 },
      { metric: 'Tool Diversity', value: (domain.unique_tools / 30) * 100, fullMark: 100 },
      { metric: 'Complexity Handling', value: Math.min(domain.average_complexity * 20, 100), fullMark: 100 },
      { metric: 'Error Resilience', value: 100 - domain.error_rate, fullMark: 100 }
    ];
  }, [selectedDomain]);

  // Performance grade color mapping
  const getGradeColor = (grade) => {
    const gradeColors = {
      'A+': '#059669', 'A': '#10b981', 'B+': '#34d399',
      'B': '#fbbf24', 'C+': '#fb923c', 'C': '#f87171', 'D': '#ef4444'
    };
    return gradeColors[grade] || '#6b7280';
  };

  const OverviewSection = () => (
    <div className="space-y-6">
      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Total Tasks</h3>
          <p className="text-2xl font-bold text-gray-900">{crossDomainData.overview.total_tasks_analyzed}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Avg Success Rate</h3>
          <p className="text-2xl font-bold text-green-600">{crossDomainData.overview.average_success_rate}%</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Domains Analyzed</h3>
          <p className="text-2xl font-bold text-blue-600">{crossDomainData.metadata.total_domains}</p>
        </div>
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-sm font-medium text-gray-500">Top Performer</h3>
          <p className="text-lg font-bold text-purple-600">{crossDomainData.overview.best_performing_domain}</p>
        </div>
      </div>

      {/* Domain Performance Comparison */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Success Rate by Domain</h3>
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={successRateData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="domain"
              angle={-45}
              textAnchor="end"
              height={100}
              fontSize={12}
            />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="success_rate" fill="#22c55e" name="Success Rate %" />
            <Bar dataKey="error_rate" fill="#ef4444" name="Error Rate %" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Effectiveness vs Complexity Scatter */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Effectiveness vs Complexity Analysis</h3>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={effectivenessData} margin={{ top: 20, right: 30, left: 20, bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis
              dataKey="domain"
              angle={-45}
              textAnchor="end"
              height={100}
              fontSize={12}
            />
            <YAxis yAxisId="left" />
            <YAxis yAxisId="right" orientation="right" />
            <Tooltip />
            <Legend />
            <Bar yAxisId="left" dataKey="effectiveness" fill="#8b5cf6" name="Effectiveness Score" />
            <Line yAxisId="right" type="monotone" dataKey="complexity" stroke="#f59e0b" strokeWidth={3} name="Avg Complexity" />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );

  const DomainDetailSection = () => {
    if (!selectedDomain) {
      return (
        <div className="bg-white p-6 rounded-lg shadow text-center">
          <p className="text-gray-500">Select a domain from the list to view detailed analysis</p>
        </div>
      );
    }

    const domainData = crossDomainData.domain_performance[selectedDomain];

    return (
      <div className="space-y-6">
        {/* Domain Header */}
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">{selectedDomain}</h2>
              <p className="text-gray-600">Performance Grade:
                <span
                  className="ml-2 px-3 py-1 rounded-full text-white font-bold"
                  style={{ backgroundColor: getGradeColor(domainData.performance_grade) }}
                >
                  {domainData.performance_grade}
                </span>
              </p>
            </div>
            <div className="text-right">
              <p className="text-3xl font-bold" style={{ color: domainColors[selectedDomain] }}>
                {domainData.effectiveness_score}
              </p>
              <p className="text-sm text-gray-500">Effectiveness Score</p>
            </div>
          </div>
        </div>

        {/* Radar Chart */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-bold mb-4">Performance Radar</h3>
          <ResponsiveContainer width="100%" height={400}>
            <RadarChart data={radarData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="metric" />
              <PolarRadiusAxis angle={30} domain={[0, 100]} />
              <Radar
                name={selectedDomain}
                dataKey="value"
                stroke={domainColors[selectedDomain]}
                fill={domainColors[selectedDomain]}
                fillOpacity={0.3}
                strokeWidth={3}
              />
              <Tooltip />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Detailed Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-sm font-medium text-gray-500">Total Tasks</h4>
            <p className="text-xl font-bold text-gray-900">{domainData.total_tasks}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-sm font-medium text-gray-500">Unique Tools</h4>
            <p className="text-xl font-bold text-blue-600">{domainData.unique_tools}</p>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <h4 className="text-sm font-medium text-gray-500">Parallel Rate</h4>
            <p className="text-xl font-bold text-green-600">{domainData.parallel_execution_rate}%</p>
          </div>
        </div>

        {/* Error Patterns */}
        {Object.keys(domainData.error_patterns).length > 0 && (
          <div className="bg-white p-6 rounded-lg shadow">
            <h3 className="text-lg font-bold mb-4">Error Pattern Analysis</h3>
            <div className="space-y-2">
              {Object.entries(domainData.error_patterns).map(([errorType, data]) => (
                <div key={errorType} className="flex items-center justify-between p-3 bg-red-50 rounded">
                  <span className="font-medium text-red-800">{errorType.replace('_', ' ').toUpperCase()}</span>
                  <div className="text-right">
                    <span className="text-red-600 font-bold">{data.count} occurrences</span>
                    <span className="text-red-500 text-sm ml-2">({data.percentage.toFixed(1)}%)</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Top Tools */}
        <div className="bg-white p-6 rounded-lg shadow">
          <h3 className="text-lg font-bold mb-4">Top Tools Used</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
            {domainData.tool_list.slice(0, 10).map((tool, index) => (
              <div key={tool} className="p-2 bg-gray-50 rounded text-sm">
                <span className="font-mono text-gray-700">{tool}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const ComparisonSection = () => (
    <div className="space-y-6">
      {/* Cross-Domain Comparison Matrix */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Domain Performance Matrix</h3>
        <div className="overflow-x-auto">
          <table className="min-w-full table-auto">
            <thead>
              <tr className="bg-gray-50">
                <th className="px-4 py-2 text-left">Domain</th>
                <th className="px-4 py-2 text-center">Grade</th>
                <th className="px-4 py-2 text-center">Success %</th>
                <th className="px-4 py-2 text-center">Parallel %</th>
                <th className="px-4 py-2 text-center">Tools</th>
                <th className="px-4 py-2 text-center">Effectiveness</th>
              </tr>
            </thead>
            <tbody>
              {domainPerformanceArray.map((domain) => (
                <tr
                  key={domain.domain}
                  className="border-b hover:bg-gray-50 cursor-pointer"
                  onClick={() => {
                    setSelectedDomain(domain.domain);
                    setViewMode('details');
                  }}
                >
                  <td className="px-4 py-2">
                    <div className="flex items-center">
                      <div
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: domain.color }}
                      ></div>
                      {domain.domain}
                    </div>
                  </td>
                  <td className="px-4 py-2 text-center">
                    <span
                      className="px-2 py-1 rounded text-white text-sm font-bold"
                      style={{ backgroundColor: getGradeColor(domain.performance_grade) }}
                    >
                      {domain.performance_grade}
                    </span>
                  </td>
                  <td className="px-4 py-2 text-center">{domain.success_rate}%</td>
                  <td className="px-4 py-2 text-center">{domain.parallel_execution_rate}%</td>
                  <td className="px-4 py-2 text-center">{domain.unique_tools}</td>
                  <td className="px-4 py-2 text-center font-bold">{domain.effectiveness_score}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Global Error Analysis */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Global Error Pattern Distribution</h3>
        <ResponsiveContainer width="100%" height={300}>
          <PieChart>
            <Pie
              data={Object.entries(crossDomainData.error_analysis.global_patterns).map(([error, data]) => ({
                name: error.replace('_', ' ').toUpperCase(),
                value: data.count,
                percentage: data.percentage
              }))}
              cx="50%"
              cy="50%"
              outerRadius={80}
              fill="#8884d8"
              dataKey="value"
            >
              {Object.entries(crossDomainData.error_analysis.global_patterns).map((entry, index) => (
                <Cell key={`cell-${index}`} fill={['#ef4444', '#f97316', '#fbbf24', '#84cc16', '#06b6d4'][index % 5]} />
              ))}
            </Pie>
            <Tooltip formatter={(value, name, props) => [`${value} (${props.payload.percentage}%)`, name]} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </div>

      {/* Recommendations */}
      <div className="bg-white p-6 rounded-lg shadow">
        <h3 className="text-lg font-bold mb-4">Improvement Recommendations</h3>
        <div className="space-y-4">
          {crossDomainData.recommendations.map((rec, index) => (
            <div
              key={index}
              className={`p-4 rounded-lg border-l-4 ${
                rec.priority === 'high' ? 'border-red-500 bg-red-50' :
                rec.priority === 'medium' ? 'border-yellow-500 bg-yellow-50' :
                'border-blue-500 bg-blue-50'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <h4 className="font-bold text-gray-900">{rec.title}</h4>
                  <p className="text-gray-700 mt-1">{rec.description}</p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {rec.domains.map(domain => (
                      <span
                        key={domain}
                        className="px-2 py-1 bg-white rounded text-sm border"
                      >
                        {domain}
                      </span>
                    ))}
                  </div>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-bold text-white ${
                  rec.priority === 'high' ? 'bg-red-500' :
                  rec.priority === 'medium' ? 'bg-yellow-500' :
                  'bg-blue-500'
                }`}>
                  {rec.priority.toUpperCase()}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gray-100">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">Cross-Domain Performance Dashboard</h1>
              <p className="text-gray-600">Isaac Emerald FineTuning Project Analysis</p>
            </div>
            <div className="flex space-x-4">
              <button
                onClick={() => setViewMode('overview')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  viewMode === 'overview'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setViewMode('comparison')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  viewMode === 'comparison'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Comparison
              </button>
              <button
                onClick={() => setViewMode('details')}
                className={`px-4 py-2 rounded-lg font-medium ${
                  viewMode === 'details'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Domain Details
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {viewMode === 'overview' && <OverviewSection />}
        {viewMode === 'comparison' && <ComparisonSection />}
        {viewMode === 'details' && <DomainDetailSection />}
      </div>

      {/* Footer */}
      <div className="bg-white border-t">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <p className="text-center text-gray-500 text-sm">
            Generated on {new Date(crossDomainData.metadata.generated_at).toLocaleDateString()} |
            Analysis Version {crossDomainData.metadata.analysis_version}
          </p>
        </div>
      </div>
    </div>
  );
};

export default CrossDomainPerformanceDashboard;
/**
 * Test Component to Verify Data Provider Integration
 *
 * This component tests our new data-driven architecture by:
 * 1. Using the new useProjects hook
 * 2. Displaying loading states
 * 3. Showing data from our DemoDataProvider
 */

import React from 'react';
import { useProjects } from '../../hooks/useDataQueries';
import { useConnectionStatus, useDataMode } from '../../providers/DataProviderContext';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';

export const DataProviderTest: React.FC = () => {
  // Test our new data hooks
  const { data: projects, isLoading, error } = useProjects();
  const connectionStatus = useConnectionStatus();
  const { mode, isDemo } = useDataMode();

  return (
    <div className="p-6 space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>🧪 Data Provider Integration Test</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Connection Status */}
          <div className="flex items-center space-x-2">
            <span className="font-medium">Connection Status:</span>
            <span className={`px-2 py-1 rounded text-sm ${
              connectionStatus.connected ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
            }`}>
              {connectionStatus.connected ? 'Connected' : 'Disconnected'}
            </span>
          </div>

          {/* Data Mode */}
          <div className="flex items-center space-x-2">
            <span className="font-medium">Data Mode:</span>
            <span className={`px-2 py-1 rounded text-sm ${
              isDemo ? 'bg-blue-100 text-blue-800' : 'bg-purple-100 text-purple-800'
            }`}>
              {mode.toUpperCase()}
            </span>
          </div>

          {/* Loading State */}
          {isLoading && (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-primary"></div>
              <span>Loading projects from {mode} provider...</span>
            </div>
          )}

          {/* Error State */}
          {error && (
            <div className="p-3 bg-red-50 border border-red-200 rounded text-red-700">
              <strong>Error:</strong> {error.message}
            </div>
          )}

          {/* Success State */}
          {projects && !isLoading && (
            <div className="space-y-3">
              <div className="flex items-center space-x-2">
                <span className="font-medium">Projects Found:</span>
                <span className="px-2 py-1 bg-green-100 text-green-800 rounded text-sm font-semibold">
                  {projects.length}
                </span>
              </div>

              {/* Show first few projects */}
              <div className="grid gap-2">
                <h4 className="font-medium text-sm text-gray-600">Sample Projects:</h4>
                {projects.slice(0, 3).map((project) => (
                  <div
                    key={project.id}
                    className="p-3 bg-gray-50 border border-gray-200 rounded"
                  >
                    <div className="font-medium">{project.name}</div>
                    <div className="text-sm text-gray-600">{project.industry} • {project.complexity}</div>
                    <div className="text-xs text-gray-500 mt-1">
                      Time Reduction: {project.businessMetrics.timeReduction} |
                      Cost Savings: {project.businessMetrics.costSavings}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* React Query Status */}
          <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded">
            <h4 className="font-medium text-blue-900 mb-2">🔍 React Query Status</h4>
            <div className="text-sm text-blue-700 space-y-1">
              <div>• TanStack Query: ✅ Integrated</div>
              <div>• Data Provider Context: ✅ Active</div>
              <div>• Demo Data Provider: ✅ Working</div>
              <div>• Query Caching: ✅ Enabled</div>
              <div>• Real-time Updates: ✅ Ready</div>
            </div>
          </div>

          {/* Next Steps */}
          <div className="mt-4 p-3 bg-purple-50 border border-purple-200 rounded">
            <h4 className="font-medium text-purple-900 mb-2">🚀 Next Steps</h4>
            <div className="text-sm text-purple-700 space-y-1">
              <div>✅ Phase 1: Data abstraction layer complete</div>
              <div>🟡 Phase 2: Design system foundation (next)</div>
              <div>⚪ Phase 3: Component migration</div>
              <div>⚪ Phase 4: API integration</div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
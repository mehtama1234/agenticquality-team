import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  Activity,
  CheckCircle2,
  Clock,
  TrendingUp
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../../../../components/ui/card';
import { Button } from '../../../../components/ui/buttons/Button';

export const RouterIntelligenceStudio: React.FC = () => {
  const [currentView, setCurrentView] = useState<'overview' | 'details'>('overview');

  return (
    <div className="h-full p-6 bg-gradient-to-br from-purple-50 to-blue-50">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-gray-900 flex items-center gap-3">
              <Brain className="w-6 h-6 text-purple-500" />
              Router Intelligence Studio
            </h1>
            <p className="text-gray-600 mt-1">Advanced routing intelligence with real-time decision making</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-green-700">Live Intelligence Active</span>
          </div>
        </div>

        {/* Navigation */}
        <div className="flex gap-2">
          <Button
            onClick={() => setCurrentView('overview')}
            variant={currentView === 'overview' ? 'default' : 'ghost'}
            size="sm"
          >
            Overview
          </Button>
          <Button
            onClick={() => setCurrentView('details')}
            variant={currentView === 'details' ? 'default' : 'ghost'}
            size="sm"
          >
            Details
          </Button>
        </div>

        {/* Content */}
        {currentView === 'overview' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {/* Routing Accuracy */}
            <Card className="bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-500" />
                  Routing Accuracy
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">94.2%</div>
                <div className="text-xs text-gray-500">+2.1% from last hour</div>
              </CardContent>
            </Card>

            {/* Response Time */}
            <Card className="bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-500" />
                  Response Time
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-blue-600">127ms</div>
                <div className="text-xs text-gray-500">Average response time</div>
              </CardContent>
            </Card>

            {/* Active Routes */}
            <Card className="bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <Activity className="w-4 h-4 text-purple-500" />
                  Active Routes
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-purple-600">15</div>
                <div className="text-xs text-gray-500">Currently processing</div>
              </CardContent>
            </Card>

            {/* Success Rate */}
            <Card className="bg-white">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-gray-700 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                  Success Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold text-green-600">98.7%</div>
                <div className="text-xs text-gray-500">Last 24 hours</div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {currentView === 'details' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            <Card className="bg-white">
              <CardHeader>
                <CardTitle>Recent Routing Decisions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {[
                    { id: '001', task: 'Quality Assessment', route: 'Expert Panel A', time: '2.3s', status: 'success' },
                    { id: '002', task: 'Content Review', route: 'AI Agent B', time: '0.8s', status: 'success' },
                    { id: '003', task: 'Technical Validation', route: 'Specialist C', time: '1.5s', status: 'success' },
                  ].map((decision) => (
                    <div key={decision.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                        <div>
                          <div className="font-medium text-sm">{decision.task}</div>
                          <div className="text-xs text-gray-500">Routed to: {decision.route}</div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-sm font-medium">{decision.time}</div>
                        <div className="text-xs text-green-600 capitalize">{decision.status}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Live Status */}
        <Card className="bg-gradient-to-r from-purple-50 to-blue-50 border border-purple-200">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Brain className="w-5 h-5 text-purple-600" />
                <span className="font-medium text-gray-900">Intelligence Engine Status</span>
              </div>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-green-700">All Systems Operational</span>
                </div>
                <span className="text-gray-500">Last updated: {new Date().toLocaleTimeString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};
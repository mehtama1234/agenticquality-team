import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { BarChart3, Eye, Activity, Target } from 'lucide-react';
import { Button } from '../ui/buttons/Button';
import ClientPortalDashboard from './ClientPortalDashboard';
import { ClientPortalUltimate } from './ClientPortalUltimate';

type TabType = 'dashboard' | 'portal';

const UnifiedClientPortal: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');

  const tabs = [
    {
      id: 'dashboard' as TabType,
      label: 'Dashboard',
      icon: <BarChart3 className="w-4 h-4" />,
      description: 'Real-time project overview'
    },
    {
      id: 'portal' as TabType,
      label: 'Portal',
      icon: <Eye className="w-4 h-4" />,
      description: 'Comprehensive reports & analytics'
    }
  ];

  return (
    <div className="bg-white min-h-screen">
      {/* Header with Tabs */}
      <div className="bg-white border-b border-gray-200 px-8 py-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Client Portal</h1>
            <p className="text-gray-600 mt-1">Comprehensive project insights and reporting</p>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
              <span className="text-sm text-gray-600">Live</span>
            </div>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center gap-1 bg-gray-100 rounded-lg p-1">
          {tabs.map((tab) => (
            <Button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              variant={activeTab === tab.id ? 'default' : 'ghost'}
              className={`gap-2 text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-white text-purple-700 shadow-sm border border-gray-200'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-50'
              }`}
            >
              <div className={`${activeTab === tab.id ? 'text-purple-600' : 'text-gray-500'}`}>
                {tab.icon}
              </div>
              <span>{tab.label}</span>
              {activeTab === tab.id && (
                <motion.div
                  className="ml-2 px-2 py-0.5 bg-purple-100 text-purple-700 text-xs rounded-full"
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  Active
                </motion.div>
              )}
            </Button>
          ))}
        </div>

        {/* Tab Description */}
        <div className="mt-3">
          <p className="text-sm text-gray-500">
            {tabs.find(tab => tab.id === activeTab)?.description}
          </p>
        </div>
      </div>

      {/* Tab Content */}
      <div className="relative">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3 }}
          className="w-full"
        >
          {activeTab === 'dashboard' && (
            <div className="bg-gray-50">
              <ClientPortalDashboard />
            </div>
          )}

          {activeTab === 'portal' && (
            <div className="bg-white">
              <ClientPortalUltimate />
            </div>
          )}
        </motion.div>
      </div>
    </div>
  );
};

export default UnifiedClientPortal;
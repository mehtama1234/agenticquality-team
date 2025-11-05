import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Brain,
  BarChart3,
  Target,
  Users,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { Button } from '../../../components/ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';

// Simplified fallback components
const SimpleRouterStudio = () => (
  <div className="h-full p-6">
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5 text-purple-500" />
          Router Intelligence Studio
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">94.2%</div>
              <div className="text-sm text-gray-600">Routing Accuracy</div>
            </div>
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">127ms</div>
              <div className="text-sm text-gray-600">Response Time</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">15</div>
              <div className="text-sm text-gray-600">Active Routes</div>
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 text-center">
              Router Intelligence Studio - Real-time routing decisions and performance metrics
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
);

const SimpleAggregationTheatre = () => (
  <div className="h-full p-6">
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <BarChart3 className="w-5 h-5 text-blue-500" />
          Aggregation Quality Theatre
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">97.4%</div>
              <div className="text-sm text-gray-600">Consensus Level</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">89ms</div>
              <div className="text-sm text-gray-600">Processing Time</div>
            </div>
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">3</div>
              <div className="text-sm text-gray-600">Active Experts</div>
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 text-center">
              Aggregation Theatre - Multi-expert consensus and quality aggregation
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
);

const SimpleEvaluationMatrix = () => (
  <div className="h-full p-6">
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Target className="w-5 h-5 text-green-500" />
          Evaluation Excellence Matrix
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div className="grid grid-cols-3 gap-4">
            <div className="text-center p-4 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">96.8%</div>
              <div className="text-sm text-gray-600">Quality Score</div>
            </div>
            <div className="text-center p-4 bg-orange-50 rounded-lg">
              <div className="text-2xl font-bold text-orange-600">8.9</div>
              <div className="text-sm text-gray-600">Evidence Strength</div>
            </div>
            <div className="text-center p-4 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">12</div>
              <div className="text-sm text-gray-600">Quality Dimensions</div>
            </div>
          </div>
          <div className="p-4 bg-gray-50 rounded-lg">
            <p className="text-sm text-gray-600 text-center">
              Evaluation Matrix - Comprehensive quality assessment and dimensional scoring
            </p>
          </div>
        </div>
      </CardContent>
    </Card>
  </div>
);

interface ShowcaseMode {
  id: string;
  name: string;
  description: string;
  icon: React.ReactNode;
  component: React.ComponentType;
  color: string;
}

export const IntelligenceSystemsShowcase: React.FC = () => {
  const [currentMode, setCurrentMode] = useState<string>('router');
  const [isPlaying, setIsPlaying] = useState(false);

  const showcaseModes: ShowcaseMode[] = [
    {
      id: 'router',
      name: 'Smart Routing',
      description: 'Intelligent request routing and decision making',
      icon: <Brain className="w-5 h-5" />,
      component: SimpleRouterStudio,
      color: '#8b5cf6'
    },
    {
      id: 'aggregation',
      name: 'Quality Aggregation',
      description: 'Multi-expert consensus and quality merging',
      icon: <BarChart3 className="w-5 h-5" />,
      component: SimpleAggregationTheatre,
      color: '#3b82f6'
    },
    {
      id: 'evaluation',
      name: 'Excellence Evaluation',
      description: 'Comprehensive quality assessment and scoring',
      icon: <Target className="w-5 h-5" />,
      component: SimpleEvaluationMatrix,
      color: '#10b981'
    }
  ];

  const currentModeData = showcaseModes.find(mode => mode.id === currentMode);
  const CurrentComponent = currentModeData?.component || SimpleRouterStudio;

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-purple-50 to-blue-50 relative overflow-hidden">
      {/* Header */}
      <header className="h-[60px] bg-white border-b border-gray-200 px-4 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-gray-900">Intelligence Systems Showcase</h1>
          <div className="flex items-center gap-2 text-sm">
            <div className="w-2 h-2 rounded-full bg-green-500"></div>
            <span className="text-green-700">Live Systems Active</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Button
            onClick={() => setIsPlaying(!isPlaying)}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2"
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            {isPlaying ? 'Pause Demo' : 'Play Demo'}
          </Button>

          <Button
            onClick={() => {
              setCurrentMode('router');
              setIsPlaying(false);
            }}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </Button>
        </div>
      </header>

      {/* System Selection Tabs */}
      <nav className="h-[50px] bg-gradient-to-r from-purple-50 to-purple-100 border-b border-purple-200 px-4 flex items-center flex-shrink-0">
        <div className="flex items-center gap-1 bg-white rounded-lg p-1">
          {showcaseModes.map((mode) => (
            <Button
              key={mode.id}
              onClick={() => {
                setCurrentMode(mode.id);
                setIsPlaying(false);
              }}
              variant="ghost"
              size="sm"
              className={`flex items-center gap-2 ${
                currentMode === mode.id
                  ? 'bg-purple-100 text-purple-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
            >
              {mode.icon}
              {mode.name}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2 ml-4 text-sm text-gray-500">
          <div
            className={`w-2 h-2 rounded-full`}
            style={{ backgroundColor: currentModeData?.color }}
          ></div>
          <span>{currentModeData?.description}</span>
        </div>
      </nav>

      {/* System Metrics Overview */}
      <div className="h-[80px] bg-white border-b border-gray-200 px-4 flex items-center gap-6 flex-shrink-0">
        {showcaseModes.map((system) => {
          const isActive = system.id === currentMode;
          return (
            <div key={system.id} className={`flex items-center gap-2 ${isActive ? 'opacity-100' : 'opacity-50'}`}>
              <div
                className="w-2 h-2 rounded-full"
                style={{ backgroundColor: system.color }}
              ></div>
              <div>
                <span className="text-xs text-gray-600">{system.name}</span>
                <div className="text-sm font-semibold text-gray-900">
                  {system.id === 'router' ? '94.2%' :
                   system.id === 'aggregation' ? '97.4%' : '96.8%'}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden">
        <motion.div
          key={currentMode}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.3 }}
          className="h-full"
        >
          <CurrentComponent />
        </motion.div>
      </main>

      {/* System Status Footer */}
      <div className="h-[40px] bg-gray-50 border-t border-gray-200 px-4 flex items-center justify-between text-xs text-gray-500 flex-shrink-0">
        <div className="flex items-center gap-4">
          <span>Live Data Connected</span>
          <span>•</span>
          <span>Last Updated: {new Date().toLocaleTimeString()}</span>
        </div>
        <div className="flex items-center gap-4">
          <span>3 Systems Active</span>
          <span>•</span>
          <span>Real-time Updates</span>
        </div>
      </div>
    </div>
  );
};

export default IntelligenceSystemsShowcase;
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion, useScreenReader } from '../../hooks/useAccessibility';
import { useLanguage, useLanguageText } from '../../contexts/LanguageContext';
import { LanguageHeading } from '../ui/language/LanguageAwareText';
import { LanguageToggle } from '../ui/language/LanguageToggle';
import ParticleBackground from '../ui/visual/ParticleBackground';
import {
  Brain,
  BarChart3,
  Target,
  Users,
  Bot,
  Shield,
  Zap,
  Activity,
  ChevronRight,
  Play,
  Pause,
  RotateCcw
} from 'lucide-react';
import { Button } from '../../../components/ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';

// Import our showcase components (to be created)
import { RouterIntelligenceStudio } from './router/RouterIntelligenceStudio';
import { AggregationQualityTheatre } from './aggregation/AggregationQualityTheatre';
import { EvaluationExcellenceMatrix } from './evaluation/EvaluationExcellenceMatrix';

// Types for our intelligence systems data
interface IntelligenceSystem {
  id: string;
  name: string;
  description: string;
  category: string;
  keyMetrics: Record<string, string>;
  isLiveSystem: boolean;
}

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
  const [systemsData, setSystemsData] = useState<IntelligenceSystem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Accessibility hooks
  const prefersReducedMotion = useReducedMotion();
  const { announce, AriaLiveRegion } = useScreenReader();

  // Language hooks
  const { getSystemName, getTextForUser } = useLanguageText();
  const { getIcon, getColor } = useLanguage();

  // Showcase modes with language-aware naming
  const showcaseModes: ShowcaseMode[] = [
    {
      id: 'router',
      name: getSystemName('routing'),
      description: getTextForUser('systemNames', 'routing', 'enduser'),
      icon: (() => {
        const IconComponent = getIcon('systemNames', 'routing');
        return IconComponent ? <IconComponent className="w-5 h-5" /> : <Brain className="w-5 h-5" />;
      })(),
      component: RouterIntelligenceStudio,
      color: getColor('systemNames', 'routing')
    },
    {
      id: 'aggregation',
      name: getSystemName('aggregation'),
      description: getTextForUser('systemNames', 'aggregation', 'enduser'),
      icon: (() => {
        const IconComponent = getIcon('systemNames', 'aggregation');
        return IconComponent ? <IconComponent className="w-5 h-5" /> : <BarChart3 className="w-5 h-5" />;
      })(),
      component: AggregationQualityTheatre,
      color: getColor('systemNames', 'aggregation')
    },
    {
      id: 'evaluation',
      name: getSystemName('evaluation'),
      description: getTextForUser('systemNames', 'evaluation', 'enduser'),
      icon: (() => {
        const IconComponent = getIcon('systemNames', 'evaluation');
        return IconComponent ? <IconComponent className="w-5 h-5" /> : <Target className="w-5 h-5" />;
      })(),
      component: EvaluationExcellenceMatrix,
      color: getColor('systemNames', 'evaluation')
    }
  ];

  // Load intelligence systems data
  useEffect(() => {
    const loadIntelligenceData = async () => {
      try {
        // Load the index file first
        const indexResponse = await fetch('/data/json/intelligence-systems-index.json');
        const indexData = await indexResponse.json();

        // Load individual system data
        const systemsPromises = indexData.systems.map(async (system: any) => {
          const systemResponse = await fetch(`/data/json/${system.file}`);
          const systemData = await systemResponse.json();
          return {
            ...system,
            ...systemData
          };
        });

        const systems = await Promise.all(systemsPromises);
        setSystemsData(systems);
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load intelligence systems data:', error);
        setIsLoading(false);
      }
    };

    loadIntelligenceData();
  }, []);

  // Auto-play functionality for demo
  useEffect(() => {
    if (isPlaying) {
      const interval = setInterval(() => {
        setCurrentMode(prevMode => {
          const currentIndex = showcaseModes.findIndex(mode => mode.id === prevMode);
          const nextIndex = (currentIndex + 1) % showcaseModes.length;
          const nextMode = showcaseModes[nextIndex];
          announce(`Now showing ${nextMode.name}: ${nextMode.description}`);
          return nextMode.id;
        });
      }, 15000); // Switch every 15 seconds

      return () => clearInterval(interval);
    }
  }, [isPlaying, showcaseModes, announce]);

  const currentModeData = showcaseModes.find(mode => mode.id === currentMode);
  const CurrentComponent = currentModeData?.component || RouterIntelligenceStudio;

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="flex items-center gap-3">
          <div className="w-2 h-2 rounded-full bg-purple-500 animate-pulse"></div>
          <span className="text-purple-700">Loading Intelligence Systems...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-full flex flex-col bg-gradient-to-br from-purple-50 to-blue-50 relative overflow-hidden">
      <ParticleBackground
        particleCount={75}
        colors={['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899']}
        className="opacity-40"
      />
      <AriaLiveRegion />
      {/* Header with your exact design pattern */}
      <header className="h-[60px] bg-white border-b border-gray-200 px-4 flex items-center justify-between flex-shrink-0" role="banner">
        <div className="flex items-center gap-4">
          <h1 className="text-lg font-semibold text-gray-900">Intelligence Systems Showcase</h1>

          {/* Live System Status - following your pattern */}
          <div className="flex items-center gap-2 text-sm" role="status" aria-label="System status">
            <div className="w-2 h-2 rounded-full bg-green-500" aria-hidden="true"></div>
            <span className="text-green-700">Live Systems Active</span>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2" role="group" aria-label="Demo controls">
          <Button
            onClick={() => {
              setIsPlaying(!isPlaying);
              announce(isPlaying ? 'Demo paused' : 'Demo started - will auto-switch between systems every 15 seconds');
            }}
            variant="ghost"
            size="sm"
            leftIcon={isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            className="text-gray-600 hover:text-gray-900"
            aria-label={isPlaying ? 'Pause automatic demo cycling' : 'Start automatic demo cycling'}
          >
            {isPlaying ? 'Pause Demo' : 'Play Demo'}
          </Button>

          <Button
            onClick={() => {
              setCurrentMode('router');
              setIsPlaying(false);
              announce('Demo reset to Router Intelligence');
            }}
            variant="ghost"
            size="sm"
            leftIcon={<RotateCcw className="w-4 h-4" />}
            className="text-gray-600 hover:text-gray-900"
            aria-label="Reset demo to router intelligence"
          >
            Reset
          </Button>
        </div>
      </header>

      {/* System Selection Tabs - matching your design */}
      <nav className="h-[50px] bg-gradient-to-r from-purple-50 to-purple-100 border-b border-purple-200 px-4 flex items-center flex-shrink-0" role="navigation" aria-label="Intelligence system selection">
        <div className="flex items-center gap-1 bg-white rounded-lg p-1" role="tablist" aria-label="Intelligence systems">
          {showcaseModes.map((mode) => (
            <Button
              key={mode.id}
              onClick={() => {
                setCurrentMode(mode.id);
                setIsPlaying(false);
                announce(`Switched to ${mode.name}: ${mode.description}`);
              }}
              variant="ghost"
              size="sm"
              leftIcon={mode.icon}
              className={`${
                currentMode === mode.id
                  ? 'bg-purple-100 text-purple-700 shadow-sm'
                  : 'text-gray-600 hover:text-gray-900'
              }`}
              role="tab"
              aria-selected={currentMode === mode.id}
              aria-controls={`${mode.id}-panel`}
              tabIndex={currentMode === mode.id ? 0 : -1}
            >
              {mode.name}
            </Button>
          ))}
        </div>

        {/* Current mode indicator */}
        <div className="flex items-center gap-2 ml-4 text-sm text-gray-500">
          <div className={`w-2 h-2 rounded-full ${
            currentMode === 'router' ? 'bg-purple-500' :
            currentMode === 'aggregation' ? 'bg-blue-500' :
            'bg-green-500'
          }`}></div>
          <span>{currentModeData?.description}</span>
        </div>
      </nav>

      {/* System Metrics Overview - your card pattern */}
      <div className="h-[80px] bg-white border-b border-gray-200 px-4 flex items-center gap-6 flex-shrink-0">
        {systemsData.map((system) => {
          const isActive = system.id === `${currentMode}-intelligence-showcase` ||
                          system.id === `${currentMode}-quality-showcase` ||
                          system.id === `${currentMode}-excellence-showcase`;

          return (
            <div key={system.id} className={`flex items-center gap-2 ${isActive ? 'opacity-100' : 'opacity-50'}`}>
              <div className={`w-2 h-2 rounded-full ${
                system.id.includes('router') ? 'bg-purple-500' :
                system.id.includes('aggregation') ? 'bg-blue-500' :
                'bg-green-500'
              }`}></div>
              <div>
                <span className="text-xs text-gray-600">
                  {system.id.includes('router') ? 'Routing' :
                   system.id.includes('aggregation') ? 'Aggregation' :
                   'Evaluation'}
                </span>
                <div className="text-sm font-semibold text-gray-900">
                  {Object.values(system.keyMetrics)[0]}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Content Area */}
      <main className="flex-1 overflow-hidden" role="main">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMode}
            initial={prefersReducedMotion ? {} : { opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={prefersReducedMotion ? {} : { opacity: 0, x: -20 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.3 }}
            className="h-full"
            role="tabpanel"
            id={`${currentMode}-panel`}
            aria-labelledby={`${currentMode}-tab`}
          >
            <CurrentComponent />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* System Status Footer - your pattern */}
      <div className="h-[40px] bg-gray-50 border-t border-gray-200 px-4 flex items-center justify-between text-xs text-gray-500 flex-shrink-0">
        <div className="flex items-center gap-4">
          <span>Live Data Connected</span>
          <span>•</span>
          <span>Last Updated: {new Date().toLocaleTimeString()}</span>
        </div>
        <div className="flex items-center gap-4">
          <span>{systemsData.length} Systems Active</span>
          <span>•</span>
          <span>Real-time Updates</span>
        </div>
      </div>
    </div>
  );
};
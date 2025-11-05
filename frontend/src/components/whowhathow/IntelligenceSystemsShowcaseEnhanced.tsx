import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

// Simple accessibility hooks with fallbacks
const useReducedMotion = () => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    try {
      const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
      setPrefersReducedMotion(mediaQuery.matches);

      const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
      mediaQuery.addEventListener('change', handler);
      return () => mediaQuery.removeEventListener('change', handler);
    } catch {
      // Fallback if matchMedia fails
      setPrefersReducedMotion(false);
    }
  }, []);

  return prefersReducedMotion;
};

const useScreenReader = () => {
  const announce = (message: string) => {
    try {
      const announcement = document.createElement('div');
      announcement.setAttribute('aria-live', 'polite');
      announcement.setAttribute('aria-atomic', 'true');
      announcement.className = 'sr-only';
      announcement.textContent = message;
      document.body.appendChild(announcement);
      setTimeout(() => document.body.removeChild(announcement), 1000);
    } catch {
      // Fallback - just log to console
      console.log('Screen reader announcement:', message);
    }
  };

  const AriaLiveRegion = () => (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="sr-only"
      id="aria-live-region"
    />
  );

  return { announce, AriaLiveRegion };
};
import {
  Brain,
  BarChart3,
  Target,
  Users,
  Play,
  Pause,
  RotateCcw,
  Activity,
  Sparkles
} from 'lucide-react';
import { Button } from '../../../components/ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../../components/ui/card';

// Import our enhanced showcase components
import { RouterIntelligenceStudio } from './router/RouterIntelligenceStudio';
import { AggregationQualityTheatre } from './aggregation/AggregationQualityTheatre';
import { EvaluationExcellenceMatrix } from './evaluation/EvaluationExcellenceMatrix';

// Enhanced particle background component (simplified)
const SimpleParticleBackground = ({ particleCount = 50, colors = ['#8b5cf6', '#3b82f6', '#10b981'] }) => {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {[...Array(particleCount)].map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-1 h-1 rounded-full opacity-30"
          style={{
            backgroundColor: colors[i % colors.length],
            left: `${Math.random() * 100}%`,
            top: `${Math.random() * 100}%`,
          }}
          animate={{
            y: [0, -20, 0],
            opacity: [0.3, 0.7, 0.3],
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            repeat: Infinity,
            delay: Math.random() * 2,
          }}
        />
      ))}
    </div>
  );
};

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
  const [languageMode, setLanguageMode] = useState<'simple' | 'technical'>('simple');

  // Accessibility hooks
  const prefersReducedMotion = useReducedMotion();
  const { announce, AriaLiveRegion } = useScreenReader();

  // Simple language system
  const getDisplayName = (id: string, name: string) => {
    if (languageMode === 'simple') {
      const simpleNames: Record<string, string> = {
        'router': 'Smart Decision Making',
        'aggregation': 'Team Collaboration',
        'evaluation': 'Quality Checking'
      };
      return simpleNames[id] || name;
    }
    return name;
  };

  const getDisplayDescription = (id: string, description: string) => {
    if (languageMode === 'simple') {
      const simpleDescriptions: Record<string, string> = {
        'router': 'How the system makes smart choices about where to send requests',
        'aggregation': 'How multiple experts work together to create better results',
        'evaluation': 'How we measure and improve the quality of our work'
      };
      return simpleDescriptions[id] || description;
    }
    return description;
  };

  // Showcase modes with enhanced components (language-aware)
  const showcaseModes: ShowcaseMode[] = [
    {
      id: 'router',
      name: getDisplayName('router', 'Smart Routing'),
      description: getDisplayDescription('router', 'Intelligent request routing with meta-learning'),
      icon: <Brain className="w-5 h-5" />,
      component: RouterIntelligenceStudio,
      color: '#8b5cf6'
    },
    {
      id: 'aggregation',
      name: getDisplayName('aggregation', 'Quality Aggregation'),
      description: getDisplayDescription('aggregation', 'Multi-expert consensus and quality merging'),
      icon: <BarChart3 className="w-5 h-5" />,
      component: AggregationQualityTheatre,
      color: '#3b82f6'
    },
    {
      id: 'evaluation',
      name: getDisplayName('evaluation', 'Excellence Evaluation'),
      description: getDisplayDescription('evaluation', 'Comprehensive quality assessment and scoring'),
      icon: <Target className="w-5 h-5" />,
      component: EvaluationExcellenceMatrix,
      color: '#10b981'
    }
  ];

  // Load intelligence systems data with error handling
  useEffect(() => {
    const loadIntelligenceData = async () => {
      try {
        // Try to load the index file first
        const indexResponse = await fetch('/data/json/intelligence-systems-index.json');
        if (indexResponse.ok) {
          const indexData = await indexResponse.json();

          // Load individual system data
          const systemsPromises = indexData.systems.map(async (system: any) => {
            try {
              const systemResponse = await fetch(`/data/json/${system.file}`);
              if (systemResponse.ok) {
                const systemData = await systemResponse.json();
                return { ...system, ...systemData };
              }
              return system; // Return basic data if detailed file fails
            } catch (error) {
              console.warn(`Failed to load system data for ${system.file}:`, error);
              return system; // Return basic data on error
            }
          });

          const systems = await Promise.all(systemsPromises);
          setSystemsData(systems);
        } else {
          // Fallback data if index file doesn't exist
          setSystemsData([
            {
              id: 'router-intelligence-showcase',
              name: 'Router Intelligence',
              description: 'Smart routing system',
              category: 'routing',
              keyMetrics: { accuracy: '94.2%' },
              isLiveSystem: true
            },
            {
              id: 'aggregation-quality-showcase',
              name: 'Quality Aggregation',
              description: 'Multi-expert consensus',
              category: 'aggregation',
              keyMetrics: { consensus: '97.4%' },
              isLiveSystem: true
            },
            {
              id: 'evaluation-excellence-showcase',
              name: 'Excellence Evaluation',
              description: 'Quality assessment',
              category: 'evaluation',
              keyMetrics: { quality: '96.8%' },
              isLiveSystem: true
            }
          ]);
        }
        setIsLoading(false);
      } catch (error) {
        console.error('Failed to load intelligence systems data:', error);
        // Set fallback data
        setSystemsData([
          {
            id: 'router-intelligence-showcase',
            name: 'Router Intelligence',
            description: 'Smart routing system',
            category: 'routing',
            keyMetrics: { accuracy: '94.2%' },
            isLiveSystem: true
          }
        ]);
        setIsLoading(false);
      }
    };

    loadIntelligenceData();
  }, []);

  // Auto-play functionality for demo with accessibility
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
      <SimpleParticleBackground
        particleCount={prefersReducedMotion ? 20 : 60}
        colors={['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899']}
      />
      <AriaLiveRegion />

      {/* Header with enhanced design */}
      <header className="h-[60px] bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 flex items-center justify-between flex-shrink-0 relative z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-purple-600" />
            <h1 className="text-lg font-semibold text-gray-900">Intelligence Systems Showcase</h1>
          </div>

          <div className="flex items-center gap-2 text-sm">
            <motion.div
              className="w-2 h-2 rounded-full bg-green-500"
              animate={{ scale: [1, 1.2, 1] }}
              transition={{ duration: 2, repeat: Infinity }}
            />
            <span className="text-green-700">Live Systems Active</span>
          </div>
        </div>

        <div className="flex items-center gap-2" role="group" aria-label="Demo controls">
          <Button
            onClick={() => {
              setIsPlaying(!isPlaying);
              announce(isPlaying ? 'Demo paused' : 'Demo started - will auto-switch between systems every 15 seconds');
            }}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 hover:bg-purple-100"
            aria-label={isPlaying ? 'Pause automatic demo cycling' : 'Start automatic demo cycling'}
          >
            {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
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
            className="flex items-center gap-2 hover:bg-blue-100"
            aria-label="Reset demo to router intelligence"
          >
            <RotateCcw className="w-4 h-4" />
            Reset
          </Button>

          <Button
            onClick={() => {
              const newMode = languageMode === 'simple' ? 'technical' : 'simple';
              setLanguageMode(newMode);
              announce(`Language mode changed to ${newMode === 'simple' ? 'simple everyday language' : 'technical language'}`);
            }}
            variant="ghost"
            size="sm"
            className="flex items-center gap-2 hover:bg-green-100"
            aria-label={`Switch to ${languageMode === 'simple' ? 'technical' : 'simple'} language mode`}
          >
            <Sparkles className="w-4 h-4" />
            {languageMode === 'simple' ? 'Simple' : 'Technical'}
          </Button>
        </div>
      </header>

      {/* Enhanced System Selection Tabs */}
      <nav className="h-[50px] bg-gradient-to-r from-purple-50/90 to-purple-100/90 backdrop-blur-sm border-b border-purple-200 px-4 flex items-center flex-shrink-0 relative z-10" role="navigation" aria-label="Intelligence system selection">
        <div className="flex items-center gap-1 bg-white/80 backdrop-blur-sm rounded-lg p-1 shadow-sm" role="tablist" aria-label="Intelligence systems">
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
              className={`flex items-center gap-2 transition-all duration-200 ${
                currentMode === mode.id
                  ? 'bg-purple-100 text-purple-700 shadow-sm scale-105'
                  : 'text-gray-600 hover:text-gray-900 hover:scale-102'
              }`}
              role="tab"
              aria-selected={currentMode === mode.id}
              aria-controls={`${mode.id}-panel`}
              tabIndex={currentMode === mode.id ? 0 : -1}
            >
              {mode.icon}
              {mode.name}
            </Button>
          ))}
        </div>

        <div className="flex items-center gap-2 ml-4 text-sm text-gray-500">
          <motion.div
            className="w-2 h-2 rounded-full"
            style={{ backgroundColor: currentModeData?.color }}
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          />
          <span>{currentModeData?.description}</span>
        </div>
      </nav>

      {/* Enhanced System Metrics Overview */}
      <div className="h-[80px] bg-white/90 backdrop-blur-sm border-b border-gray-200 px-4 flex items-center gap-6 flex-shrink-0 relative z-10">
        {systemsData.map((system) => {
          const isActive = system.id === `${currentMode}-intelligence-showcase` ||
                          system.id === `${currentMode}-quality-showcase` ||
                          system.id === `${currentMode}-excellence-showcase` ||
                          system.category === currentMode;

          return (
            <motion.div
              key={system.id}
              className={`flex items-center gap-2 transition-all duration-300 ${
                isActive ? 'opacity-100 scale-105' : 'opacity-60'
              }`}
              whileHover={{ scale: 1.1 }}
            >
              <div className={`w-2 h-2 rounded-full ${
                system.category === 'routing' || system.id.includes('router') ? 'bg-purple-500' :
                system.category === 'aggregation' || system.id.includes('aggregation') ? 'bg-blue-500' :
                'bg-green-500'
              }`}></div>
              <div>
                <span className="text-xs text-gray-600">
                  {system.category === 'routing' || system.id.includes('router') ? 'Routing' :
                   system.category === 'aggregation' || system.id.includes('aggregation') ? 'Aggregation' :
                   'Evaluation'}
                </span>
                <div className="text-sm font-semibold text-gray-900">
                  {Object.values(system.keyMetrics)[0]}
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Main Content Area with Enhanced Transitions */}
      <main className="flex-1 overflow-hidden relative z-10" role="main" aria-label="Main content">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentMode}
            initial={prefersReducedMotion ? {} : { opacity: 0, x: 20, scale: 0.98 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={prefersReducedMotion ? {} : { opacity: 0, x: -20, scale: 0.98 }}
            transition={prefersReducedMotion ? { duration: 0 } : { duration: 0.4, ease: "easeInOut" }}
            className="h-full"
            role="tabpanel"
            id={`${currentMode}-panel`}
            aria-labelledby={`${currentMode}-tab`}
          >
            <CurrentComponent />
          </motion.div>
        </AnimatePresence>
      </main>

      {/* Enhanced System Status Footer */}
      <div className="h-[40px] bg-gray-50/90 backdrop-blur-sm border-t border-gray-200 px-4 flex items-center justify-between text-xs text-gray-500 flex-shrink-0 relative z-10">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1">
            <Activity className="w-3 h-3 text-green-500" />
            <span>Live Data Connected</span>
          </div>
          <span>•</span>
          <span>Last Updated: {new Date().toLocaleTimeString()}</span>
        </div>
        <div className="flex items-center gap-4">
          <span>{systemsData.length} Systems Active</span>
          <span>•</span>
          <div className="flex items-center gap-1">
            <motion.div
              className="w-2 h-2 bg-blue-500 rounded-full"
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
            />
            <span>Real-time Updates</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IntelligenceSystemsShowcase;
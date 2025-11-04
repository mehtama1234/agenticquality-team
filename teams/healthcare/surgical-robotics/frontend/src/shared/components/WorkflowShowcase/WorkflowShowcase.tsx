import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  CheckCircle,
  Clock,
  Shield,
  X,
} from 'lucide-react';

// Generic stage interface for maximum reusability
export interface ProcessingStage {
  id: string;
  name: string;
  icon: React.ComponentType<any>;
  duration: string;
  description: string;
  details: string[];
  qualityControls: string[];
  automation: number;
  humanInvolvement: string;
  liveMetrics?: {
    [key: string]: string;
  };
}

export interface QualityCheck {
  id: string;
  name: string;
  status: 'running' | 'passed' | 'failed' | 'warning';
  score?: number;
  details?: string;
}

export interface WorkflowShowcaseProps {
  /** Array of processing stages to display */
  stages: ProcessingStage[];
  /** Title for the workflow */
  title?: string;
  /** Description for the workflow */
  description?: string;
  /** Quality checks configuration per stage */
  stageQualityChecks?: Record<string, Array<{ name: string; threshold?: number }>>;
  /** Callback when navigation is requested */
  onNavigate?: (view: string) => void;
  /** Custom navigation buttons */
  navigationButtons?: React.ReactNode;
  /** Whether to show quality overlay by default */
  defaultShowQuality?: boolean;
  /** Auto-progress through stages (in ms) */
  autoProgressInterval?: number;
  /** Custom theme colors */
  theme?: {
    primary: string;
    secondary: string;
    accent: string;
  };
  /** Additional CSS classes */
  className?: string;
}

export function WorkflowShowcase({
  stages,
  title = "Workflow Architecture",
  description = "Explore how our processing pipeline transforms data into results",
  stageQualityChecks = {},
  onNavigate,
  navigationButtons,
  defaultShowQuality = true,
  autoProgressInterval = 4000,
  theme = {
    primary: 'purple',
    secondary: 'gray',
    accent: 'green'
  },
  className = ''
}: WorkflowShowcaseProps) {
  const [visualStyle, setVisualStyle] = useState<'linear' | 'journey'>('journey');
  const [activeStage, setActiveStage] = useState(0);
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [showSidePanel, setShowSidePanel] = useState(false);
  const [showQualityOverlay, setShowQualityOverlay] = useState(defaultShowQuality);
  const [activeQualityChecks, setActiveQualityChecks] = useState<QualityCheck[]>([]);

  const handleMouseMove = (e: React.MouseEvent) => {
    setMousePosition({ x: e.clientX, y: e.clientY });
  };

  const handleStageHover = (idx: number, e: React.MouseEvent) => {
    setHoveredStage(idx);
    handleMouseMove(e);
  };

  const handleStageClick = (idx: number) => {
    setActiveStage(idx);
    setShowSidePanel(true);
  };

  // Auto-progress through stages for demo
  React.useEffect(() => {
    if (visualStyle === 'journey' && autoProgressInterval > 0) {
      const interval = setInterval(() => {
        setActiveStage((prev) => {
          if (prev >= stages.length - 1) return 0;
          return prev + 1;
        });
      }, autoProgressInterval);
      return () => clearInterval(interval);
    }
  }, [visualStyle, autoProgressInterval, stages.length]);

  // Update quality checks when stage changes
  React.useEffect(() => {
    if (showQualityOverlay) {
      const currentStageId = stages[activeStage].id;
      const checks = stageQualityChecks[currentStageId] || [];

      // Initialize all checks as running
      setActiveQualityChecks(
        checks.map((check) => ({
          id: `${currentStageId}-${check.name}`,
          name: check.name,
          status: 'running' as const,
          score: undefined,
          details: undefined,
        }))
      );

      // Simulate checks completing over time
      checks.forEach((check, index) => {
        setTimeout(
          () => {
            setActiveQualityChecks((prev) => {
              const updated = [...prev];
              const checkIndex = updated.findIndex((c) => c.name === check.name);
              if (checkIndex !== -1) {
                const score = check.threshold
                  ? check.threshold - 5 + Math.random() * 10
                  : 85 + Math.random() * 15;

                updated[checkIndex] = {
                  ...updated[checkIndex],
                  status:
                    score >= (check.threshold || 90)
                      ? 'passed'
                      : score >= (check.threshold || 90) - 5
                        ? 'warning'
                        : 'failed',
                  score: Math.round(score * 10) / 10,
                  details:
                    score >= (check.threshold || 90)
                      ? 'Quality threshold met'
                      : `Below threshold of ${check.threshold}%`,
                };
              }
              return updated;
            });
          },
          500 + index * 300
        );
      });
    }
  }, [activeStage, showQualityOverlay, stageQualityChecks, stages]);

  const getThemeClass = (variant: 'bg' | 'text' | 'border', intensity: number = 600) => {
    return `${variant}-${theme.primary}-${intensity}`;
  };

  return (
    <div className={`space-y-6 ${className}`}>
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setShowQualityOverlay(!showQualityOverlay)}
              className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors flex items-center gap-2 ${
                showQualityOverlay
                  ? `${getThemeClass('bg')} text-white`
                  : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
              }`}
            >
              <Shield className="w-4 h-4" />
              Quality Controls
            </button>
            {navigationButtons}
          </div>
        </div>
        <p className="text-gray-600">{description}</p>
      </div>

      {/* View Toggle */}
      <div className="flex gap-2">
        <button
          onClick={() => setVisualStyle('linear')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            visualStyle === 'linear'
              ? `${getThemeClass('bg')} text-white`
              : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          Linear Flow
        </button>
        <button
          onClick={() => setVisualStyle('journey')}
          className={`px-4 py-2 rounded-lg font-medium transition-colors ${
            visualStyle === 'journey'
              ? `${getThemeClass('bg')} text-white`
              : 'border border-gray-300 text-gray-700 hover:bg-gray-50'
          }`}
        >
          Journey Map
        </button>
      </div>

      {/* Linear Flow View */}
      {visualStyle === 'linear' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Linear Process Flow</h3>

          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-6 left-0 w-full h-0.5 bg-gray-200" />
            <div
              className={`absolute top-6 left-0 h-0.5 ${getThemeClass('bg')} transition-all duration-500`}
              style={{ width: `${((activeStage + 1) / stages.length) * 100}%` }}
            />

            {/* Stages */}
            <div className="relative flex justify-between">
              {stages.map((stage, idx) => (
                <div
                  key={stage.id}
                  className="flex flex-col items-center cursor-pointer group"
                  onMouseEnter={(e) => handleStageHover(idx, e)}
                  onMouseLeave={() => setHoveredStage(null)}
                  onClick={() => handleStageClick(idx)}
                >
                  <div
                    className={`w-12 h-12 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform ${
                      idx <= activeStage
                        ? `${getThemeClass('bg')} text-white`
                        : 'bg-white border-2 border-gray-300 text-gray-400'
                    }`}
                  >
                    {React.createElement(stage.icon, { className: 'w-6 h-6' })}
                  </div>
                  <div className="mt-3 text-center">
                    <p className="text-sm font-medium text-gray-900">{stage.name}</p>
                    <p className="text-xs text-gray-500">{stage.duration}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Journey Map View */}
      {visualStyle === 'journey' && (
        <div
          className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 relative overflow-hidden"
          onMouseMove={handleMouseMove}
        >
          {/* Animated background gradient */}
          <motion.div
            className="absolute inset-0 opacity-5"
            animate={{
              background: [
                `radial-gradient(circle at 20% 80%, var(--tw-colors-${theme.primary}-600) 0%, transparent 50%)`,
                `radial-gradient(circle at 80% 20%, var(--tw-colors-${theme.primary}-600) 0%, transparent 50%)`,
                `radial-gradient(circle at 20% 80%, var(--tw-colors-${theme.primary}-600) 0%, transparent 50%)`,
              ],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Particle effects */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className={`absolute w-1 h-1 ${getThemeClass('bg', 400)} rounded-full`}
                initial={{
                  x: Math.random() * 100 + '%',
                  y: 100 + '%',
                  opacity: 0,
                }}
                animate={{
                  y: -10 + '%',
                  opacity: [0, 0.5, 0],
                }}
                transition={{
                  duration: 5 + Math.random() * 5,
                  repeat: Infinity,
                  delay: Math.random() * 5,
                  ease: 'easeOut',
                }}
              />
            ))}
          </div>

          <div className="relative">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Journey Map View</h3>
            <p className="text-gray-600 text-sm mb-8">
              Follow the processing journey from start to finish
            </p>

            {/* Journey Path */}
            <div className="relative h-64">
              <svg className="absolute inset-0 w-full h-full">
                <defs>
                  {/* Dynamic gradient based on theme */}
                  <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor={`var(--tw-colors-${theme.primary}-600)`} stopOpacity="0.3" />
                    <stop
                      offset={`${((activeStage + 1) / stages.length) * 100}%`}
                      stopColor={`var(--tw-colors-${theme.primary}-600)`}
                      stopOpacity="1"
                    />
                    <stop
                      offset={`${((activeStage + 1) / stages.length) * 100 + 5}%`}
                      stopColor={`var(--tw-colors-${theme.primary}-600)`}
                      stopOpacity="0.3"
                    />
                    <stop offset="100%" stopColor={`var(--tw-colors-${theme.primary}-600)`} stopOpacity="0" />
                  </linearGradient>

                  {/* Glow filter */}
                  <filter id="pathGlow">
                    <feGaussianBlur stdDeviation="3" result="coloredBlur" />
                    <feMerge>
                      <feMergeNode in="coloredBlur" />
                      <feMergeNode in="SourceGraphic" />
                    </feMerge>
                  </filter>
                </defs>

                {/* Background path */}
                <path
                  d="M 50 65 Q 200 25, 350 65 T 650 65 Q 800 105, 950 65"
                  fill="none"
                  stroke="#d1d5db"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  opacity="0.5"
                />

                {/* Progress path with gradient */}
                <motion.path
                  d="M 50 65 Q 200 25, 350 65 T 650 65 Q 800 105, 950 65"
                  fill="none"
                  stroke="url(#pathGradient)"
                  strokeWidth="3"
                  filter="url(#pathGlow)"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: (activeStage + 1) / stages.length }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                />

                {/* Leading light effect */}
                <motion.circle
                  r="4"
                  fill={`var(--tw-colors-${theme.primary}-600)`}
                  filter="url(#pathGlow)"
                  animate={{
                    offsetDistance: `${((activeStage + 1) / stages.length) * 100}%`,
                    opacity: [0.8, 1, 0.8],
                  }}
                  transition={{
                    offsetDistance: { duration: 0.5, ease: 'easeInOut' },
                    opacity: { duration: 1, repeat: Infinity },
                  }}
                >
                  <animateMotion dur="0s" repeatCount="1">
                    <mpath href="#journeyPath" />
                  </animateMotion>
                </motion.circle>

                {/* Define the path for the animateMotion */}
                <path
                  id="journeyPath"
                  d="M 50 65 Q 200 25, 350 65 T 650 65 Q 800 105, 950 65"
                  fill="none"
                  stroke="none"
                />
              </svg>

              {/* Stage Markers */}
              <div className="absolute inset-0 flex items-center justify-between px-8">
                {stages.map((stage, idx) => {
                  const isActive = idx === activeStage;
                  const isPassed = idx < activeStage;

                  return (
                    <motion.div
                      key={stage.id}
                      initial={{ scale: 0, y: 20 }}
                      animate={{ scale: 1, y: 0 }}
                      transition={{
                        delay: idx * 0.1,
                        type: 'spring',
                        stiffness: 260,
                        damping: 20,
                      }}
                      className="relative"
                    >
                      {/* Pulsing ring for active stage */}
                      {isActive && (
                        <>
                          <motion.div
                            className={`absolute -inset-2 rounded-full ${getThemeClass('bg', 400)}`}
                            animate={{
                              scale: [1, 1.5, 1],
                              opacity: [0.5, 0, 0.5],
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: 'easeInOut',
                            }}
                          />

                          {/* Quality check indicator */}
                          {showQualityOverlay && activeQualityChecks.length > 0 && (
                            <motion.div
                              className="absolute -top-2 -right-2 w-6 h-6 bg-white rounded-full shadow-lg flex items-center justify-center"
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ type: 'spring', stiffness: 500 }}
                            >
                              <Shield className={`w-3.5 h-3.5 ${getThemeClass('text')}`} />
                            </motion.div>
                          )}
                        </>
                      )}

                      <div
                        className="cursor-pointer group"
                        onMouseEnter={(e) => handleStageHover(idx, e)}
                        onMouseLeave={() => setHoveredStage(null)}
                        onClick={() => handleStageClick(idx)}
                      >
                        {/* Main stage bubble */}
                        <motion.div
                          className={`relative w-10 h-10 rounded-full flex items-center justify-center transition-all duration-200 ${
                            idx <= activeStage
                              ? `${getThemeClass('bg')} text-white shadow-lg`
                              : 'bg-white text-gray-400 border-2 border-gray-300'
                          }`}
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {React.createElement(stage.icon, { className: 'w-5 h-5 relative z-10' })}

                          {/* Completion checkmark overlay */}
                          {isPassed && (
                            <motion.div
                              className={`absolute inset-0 rounded-full ${getThemeClass('bg', 500)} flex items-center justify-center`}
                              initial={{ scale: 0 }}
                              animate={{ scale: 1 }}
                              transition={{ delay: 0.3, type: 'spring' }}
                            >
                              <CheckCircle className="w-5 h-5 text-white" />
                            </motion.div>
                          )}
                        </motion.div>

                        {/* Stage label with fade-in */}
                        <motion.div
                          className="absolute top-14 left-1/2 transform -translate-x-1/2 text-center w-24"
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.1 + 0.2 }}
                        >
                          <p className="text-xs font-medium text-gray-900">{stage.name}</p>
                          <p className="text-xs text-gray-500">{stage.duration}</p>

                          {/* Live metrics indicator */}
                          {stage.liveMetrics && isActive && (
                            <motion.div
                              className="mt-1 flex items-center justify-center gap-1"
                              initial={{ opacity: 0 }}
                              animate={{ opacity: [0.5, 1, 0.5] }}
                              transition={{ duration: 2, repeat: Infinity }}
                            >
                              <div className={`w-1.5 h-1.5 rounded-full ${getThemeClass('bg')}`} />
                              <span className={`text-xs ${getThemeClass('text')}`}>Live</span>
                            </motion.div>
                          )}
                        </motion.div>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </div>

            {/* Quality Control Overlay */}
            {showQualityOverlay && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: -10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -10 }}
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                className="absolute top-4 right-4 w-96"
              >
                <div className="bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden">
                  {/* Card background animation */}
                  <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-white opacity-60" />
                  {/* Header with current stage */}
                  <div className="relative px-4 py-3 border-b border-gray-200">
                    <div className="flex items-start gap-3">
                      <div className={`w-10 h-10 rounded-lg ${getThemeClass('bg', 100)} flex items-center justify-center`}>
                        {React.createElement(stages[activeStage].icon, {
                          className: `w-5 h-5 ${getThemeClass('text')}`,
                        })}
                      </div>
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 flex items-center gap-2">
                          <Shield className={`w-4 h-4 ${getThemeClass('text')}`} />
                          Quality Controls
                        </h4>
                        <p className="text-sm text-gray-600">
                          {stages[activeStage].name}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Active quality checks */}
                  <div className="relative p-4 space-y-3">
                    <AnimatePresence mode="wait">
                      {activeQualityChecks.map((check, idx) => (
                        <motion.div
                          key={check.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 20 }}
                          transition={{ delay: idx * 0.1 }}
                          className="relative"
                        >
                          <div
                            className={`flex items-start gap-2 p-3 rounded-lg border transition-all ${
                              check.status === 'running'
                                ? 'bg-gray-50 border-gray-200'
                                : check.status === 'passed'
                                  ? `${getThemeClass('bg', 50)} ${getThemeClass('border', 200)}`
                                  : check.status === 'warning'
                                    ? `${getThemeClass('bg', 100)} ${getThemeClass('border', 300)}`
                                    : 'bg-red-50 border-red-200'
                            }`}
                          >
                            {/* Status indicator */}
                            <div className="relative flex-shrink-0">
                              {check.status === 'running' ? (
                                <motion.div
                                  className={`w-4 h-4 rounded-full border-2 ${getThemeClass('border')} border-t-transparent`}
                                  animate={{ rotate: 360 }}
                                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                />
                              ) : check.status === 'passed' ? (
                                <CheckCircle className={`w-4 h-4 ${getThemeClass('text')}`} />
                              ) : check.status === 'warning' ? (
                                <AlertCircle className={`w-4 h-4 ${getThemeClass('text', 500)}`} />
                              ) : (
                                <X className="w-4 h-4 text-red-600" />
                              )}
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between">
                                <div>
                                  <p className="text-sm font-medium text-gray-900">{check.name}</p>
                                  {check.details && (
                                    <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">{check.details}</p>
                                  )}
                                </div>
                                {/* Score */}
                                {check.score !== undefined && (
                                  <div className="text-right flex-shrink-0 ml-3">
                                    <p
                                      className={`text-sm font-bold ${
                                        check.status === 'passed'
                                          ? getThemeClass('text')
                                          : check.status === 'warning'
                                            ? getThemeClass('text', 500)
                                            : check.status === 'failed'
                                              ? 'text-red-600'
                                              : 'text-gray-600'
                                      }`}
                                    >
                                      {check.score}%
                                    </p>
                                  </div>
                                )}
                              </div>
                            </div>
                          </div>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  </div>

                  {/* Stage progress indicator */}
                  <div className="px-4 pb-3">
                    <div className="flex items-center justify-between text-xs text-gray-600 mb-2">
                      <span>Stage Progress</span>
                      <span>
                        {activeStage + 1} of {stages.length}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      {stages.map((stage, idx) => (
                        <div
                          key={idx}
                          className={`h-1 flex-1 rounded-full transition-all ${
                            idx <= activeStage ? getThemeClass('bg') : 'bg-gray-200'
                          }`}
                          title={stage.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </div>
        </div>
      )}

      {/* Floating Hover Card */}
      <AnimatePresence>
        {hoveredStage !== null && (
          <motion.div
            initial={{ opacity: 0, scale: 0.8, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.8, y: 20 }}
            style={{
              position: 'fixed',
              top: Math.min(mousePosition.y + 10, window.innerHeight - 350),
              left: Math.min(mousePosition.x + 10, window.innerWidth - 320),
              zIndex: 9999,
            }}
            transition={{
              type: 'spring',
              stiffness: 500,
              damping: 30,
            }}
            className="w-80 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden pointer-events-none"
          >
            {/* Card background animation */}
            <div className={`absolute inset-0 bg-gradient-to-br ${getThemeClass('bg', 50)} to-white opacity-50`} />

            {/* Card content */}
            <div className="relative p-4">
              <div className="flex items-start gap-3 mb-3">
                <div className={`w-10 h-10 rounded-lg ${getThemeClass('bg', 100)} flex items-center justify-center`}>
                  {React.createElement(stages[hoveredStage].icon, {
                    className: `w-5 h-5 ${getThemeClass('text')}`,
                  })}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">
                    {stages[hoveredStage].name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {stages[hoveredStage].description}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h5 className="text-xs font-medium text-gray-700 mb-1">Activities:</h5>
                  <ul className="text-xs text-gray-600 space-y-0.5">
                    {stages[hoveredStage].details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-1">
                        <span className={`${getThemeClass('text')} mt-0.5`}>•</span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className={`${getThemeClass('bg', 50)} rounded-lg p-3`}>
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className={`w-4 h-4 ${getThemeClass('text')}`} />
                    <h5 className={`text-sm font-semibold ${getThemeClass('text', 900)}`}>
                      Quality Controls ({stages[hoveredStage].qualityControls.length})
                    </h5>
                  </div>
                  <div className="space-y-1.5">
                    {stages[hoveredStage].qualityControls.map((control, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <div className={`w-1.5 h-1.5 rounded-full ${getThemeClass('bg')} mt-1.5 flex-shrink-0`} />
                        <span className={`text-xs ${getThemeClass('text', 800)} leading-relaxed`}>{control}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-xs">
                      <span className="text-gray-500">Duration:</span>
                      <span className="ml-1 font-medium">
                        {stages[hoveredStage].duration}
                      </span>
                    </div>
                    <div className="text-xs">
                      <span className="text-gray-500">Automation:</span>
                      <span className="ml-1 font-medium">
                        {Math.round(stages[hoveredStage].automation * 100)}%
                      </span>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded p-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600 font-medium">Quality Score Target:</span>
                      <span className={`${getThemeClass('text')} font-semibold`}>95%+</span>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-100">
                  <motion.div
                    className={`h-full ${getThemeClass('bg')}`}
                    initial={{ width: 0 }}
                    animate={{ width: `${((hoveredStage + 1) / stages.length) * 100}%` }}
                    transition={{ duration: 0.3 }}
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Side Panel */}
      <AnimatePresence>
        {showSidePanel && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black z-40"
              onClick={() => setShowSidePanel(false)}
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed right-0 top-0 h-full w-96 bg-white shadow-xl z-50 overflow-hidden"
            >
              <div className="relative h-full overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Stage Details</h2>
                    <button
                      onClick={() => setShowSidePanel(false)}
                      className="h-8 w-8 rounded-lg hover:bg-gray-100 flex items-center justify-center transition-colors"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className={`w-14 h-14 rounded-lg ${getThemeClass('bg', 100)} flex items-center justify-center`}>
                        {React.createElement(stages[activeStage].icon, {
                          className: `w-7 h-7 ${getThemeClass('text')}`,
                        })}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {stages[activeStage].name}
                        </h3>
                        <p className="text-gray-600">{stages[activeStage].description}</p>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Key Activities</h4>
                      <ul className="space-y-2">
                        {stages[activeStage].details.map((detail, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                            <CheckCircle className={`w-4 h-4 ${getThemeClass('text')} mt-0.5`} />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className={`${getThemeClass('bg', 50)} rounded-lg p-4`}>
                      <div className="flex items-center gap-2 mb-3">
                        <Shield className={`w-5 h-5 ${getThemeClass('text')}`} />
                        <h4 className={`font-semibold ${getThemeClass('text', 900)}`}>Quality Controls</h4>
                        <span className={`text-xs ${getThemeClass('bg', 200)} ${getThemeClass('text', 800)} px-2 py-0.5 rounded-full`}>
                          {stages[activeStage].qualityControls.length} checks
                        </span>
                      </div>
                      <div className="space-y-2">
                        {stages[activeStage].qualityControls.map((control, idx) => (
                          <div
                            key={idx}
                            className={`bg-white rounded-lg p-3 border ${getThemeClass('border', 200)}`}
                          >
                            <div className="flex items-start gap-3">
                              <div className={`w-8 h-8 rounded-lg ${getThemeClass('bg', 100)} flex items-center justify-center flex-shrink-0`}>
                                <span className={`text-sm font-semibold ${getThemeClass('text', 700)}`}>
                                  {idx + 1}
                                </span>
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">{control}</p>
                                <div className="mt-1 flex items-center gap-4 text-xs">
                                  <span className={getThemeClass('text')}>
                                    {stages[activeStage].automation > 0.8
                                      ? '✓ Automated'
                                      : 'Manual Review'}
                                  </span>
                                  <span className="text-gray-500">
                                    {idx === 0 ? 'Primary Check' : 'Secondary Check'}
                                  </span>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>

                    {stages[activeStage].liveMetrics && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Live Metrics</h4>
                        <div className="grid grid-cols-2 gap-3">
                          {Object.entries(stages[activeStage].liveMetrics).map(
                            ([key, value]) => (
                              <div key={key} className="bg-gray-50 rounded-lg p-3">
                                <p className="text-xs text-gray-500">{key}</p>
                                <p className="text-lg font-semibold text-gray-900">{value}</p>
                              </div>
                            )
                          )}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4 pt-4 border-t">
                      <div>
                        <p className="text-sm text-gray-500">Duration</p>
                        <p className="font-medium">{stages[activeStage].duration}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Automation</p>
                        <p className="font-medium">
                          {Math.round(stages[activeStage].automation * 100)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Human Role</p>
                        <p className="font-medium">
                          {stages[activeStage].humanInvolvement}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
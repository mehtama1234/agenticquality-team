import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  Brain,
  CheckCircle,
  Clock,
  Database,
  FileOutput,
  FileText,
  Search,
  Send,
  Shield,
  Sparkles,
  Upload,
  UserCheck,
  Users,
  X,
} from 'lucide-react';

import { Button } from '../ui/buttons/Button';

// Stage type definition
interface ProcessingStage {
  id: string;
  name: string;
  icon: any;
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

interface WorkflowShowcaseProps {
  onNavigate?: (view: string) => void;
}

// Processing Pipeline Stages - Complete Flow
const processingStages: ProcessingStage[] = [
  {
    id: 'input',
    name: 'Data Ingestion',
    icon: Upload,
    duration: '2-5 min',
    description: 'Client uploads documents and data',
    details: ['Document ingestion', 'Format validation', 'Initial categorization'],
    qualityControls: ['Format validation', 'Size limits', 'Security scan'],
    automation: 0.95,
    humanInvolvement: 'Minimal',
  },
  {
    id: 'parse',
    name: 'Parse & Extract',
    icon: FileText,
    duration: '1-3 min',
    description: 'Convert to workable format',
    details: ['OCR for images/PDFs', 'Structure detection', 'Metadata extraction'],
    qualityControls: ['OCR accuracy check', 'Structure validation'],
    automation: 0.9,
    humanInvolvement: 'None',
  },
  {
    id: 'detect',
    name: 'Feature Detection',
    icon: Search,
    duration: '30s',
    description: 'Identify what needs processing',
    details: [
      'Determine annotation requirements',
      'Classify complexity level',
      'Route to appropriate workflow',
    ],
    qualityControls: ['Classification accuracy', 'Routing validation'],
    automation: 0.85,
    humanInvolvement: 'Exception handling',
  },
  {
    id: 'ai-pre',
    name: 'AI Pre-Processing',
    icon: Brain,
    duration: '1-2 min',
    description: 'Pre-annotation with AI models',
    details: [
      'Pre-annotation with AI models',
      'Confidence scoring',
      'Suggested labels/annotations',
      'Edge case detection for human review',
    ],
    qualityControls: ['Bias detection', 'Confidence thresholds', 'Edge case flagging'],
    automation: 1.0,
    humanInvolvement: 'None',
    liveMetrics: {
      'Processing Rate': '150/min',
      'Confidence Avg': '87.3%',
      'Edge Cases': '12%',
    },
  },
  {
    id: 'annotate',
    name: 'Human Annotation',
    icon: Users,
    duration: '10-30 min',
    description: 'Expert annotators add labels with AI assistance',
    details: [
      'Task Assignment based on annotator expertise',
      'Annotation Interface with AI suggestions',
      'Collaborative annotation for complex cases',
      'Real-time quality feedback to annotators',
    ],
    qualityControls: ['Real-time feedback', 'Consensus checking', 'Quality scoring'],
    automation: 0.3,
    humanInvolvement: 'Primary',
    liveMetrics: {
      'Active Annotators': '24',
      'Avg Time/Task': '12.5 min',
      'AI Assist Rate': '78%',
    },
  },
  {
    id: 'verify',
    name: 'Human Verification',
    icon: UserCheck,
    duration: '5-15 min',
    description: 'QA review and validation',
    details: [
      'QA Review by senior annotators',
      'Consensus building for disagreements',
      'Expert validation for critical data',
      'Training data creation from verified annotations',
    ],
    qualityControls: ['Inter-rater reliability', 'Expert validation', 'Quality gates'],
    automation: 0.2,
    humanInvolvement: 'Primary',
    liveMetrics: {
      'QA Reviewers': '6',
      'Consensus Rate': '94.2%',
      'Issues Found': '3',
    },
  },
  {
    id: 'quality',
    name: 'Quality Checkpoints',
    icon: Shield,
    duration: '30s',
    description: 'Validation gates',
    details: [
      'Automated validation rules',
      'Inter-annotator agreement checks',
      'Bias detection',
      'Completeness verification',
    ],
    qualityControls: ['All quality dimensions validated'],
    automation: 0.95,
    humanInvolvement: 'Exception only',
  },
  {
    id: 'ai-post',
    name: 'AI Post-Processing',
    icon: Sparkles,
    duration: '1-2 min',
    description: 'Learn and enhance from human input',
    details: [
      'Learn from human corrections',
      'Apply validated patterns',
      'Enhance AI models with new training data',
      'Final automated checks',
    ],
    qualityControls: ['Pattern validation', 'Model improvement tracking'],
    automation: 1.0,
    humanInvolvement: 'None',
  },
  {
    id: 'aggregate',
    name: 'Aggregation',
    icon: Database,
    duration: '1 min',
    description: 'Merge and consolidate results',
    details: [
      'Merge human and AI annotations',
      'Resolve conflicts',
      'Generate consensus results',
      'Create audit trails',
    ],
    qualityControls: ['Conflict resolution', 'Audit trail generation'],
    automation: 0.9,
    humanInvolvement: 'Minimal',
  },
  {
    id: 'output',
    name: 'Output Generation',
    icon: FileOutput,
    duration: '2 min',
    description: 'Create deliverables',
    details: [
      'Format for client requirements',
      'Quality reports',
      'Confidence metrics',
      'Annotation documentation',
    ],
    qualityControls: ['Format validation', 'Completeness check'],
    automation: 0.95,
    humanInvolvement: 'None',
  },
  {
    id: 'deliver',
    name: 'Client Delivery',
    icon: Send,
    duration: '1 min',
    description: 'Package and send results',
    details: ['Package results', 'Include quality metrics', 'Provide feedback mechanisms'],
    qualityControls: ['Delivery confirmation', 'Client acceptance'],
    automation: 0.85,
    humanInvolvement: 'Client communication',
  },
];

export function WorkflowShowcase({ onNavigate }: WorkflowShowcaseProps) {
  const [visualStyle, setVisualStyle] = useState<'linear' | 'journey'>('journey');
  const [activeStage, setActiveStage] = useState(0);
  const [hoveredStage, setHoveredStage] = useState<number | null>(null);
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
  const [showSidePanel, setShowSidePanel] = useState(false);
  const [showQualityOverlay, setShowQualityOverlay] = useState(true);

  // Quality checks happening at current stage
  const [activeQualityChecks, setActiveQualityChecks] = useState<
    Array<{
      id: string;
      name: string;
      status: 'running' | 'passed' | 'failed' | 'warning';
      score?: number;
      details?: string;
    }>
  >([]);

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
    if (visualStyle === 'journey') {
      const interval = setInterval(() => {
        setActiveStage((prev) => {
          if (prev >= processingStages.length - 1) return 0;
          return prev + 1;
        });
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [visualStyle]);

  // Quality checks for each stage
  const stageQualityChecks: Record<string, Array<{ name: string; threshold?: number }>> = {
    input: [
      { name: 'Format Validation', threshold: 100 },
      { name: 'File Size Check', threshold: 100 },
      { name: 'Security Scan', threshold: 100 },
      { name: 'Metadata Completeness', threshold: 95 },
    ],
    parse: [
      { name: 'OCR Accuracy', threshold: 95 },
      { name: 'Structure Detection', threshold: 90 },
      { name: 'Language Detection', threshold: 98 },
      { name: 'Content Integrity', threshold: 100 },
    ],
    detect: [
      { name: 'Classification Accuracy', threshold: 92 },
      { name: 'Complexity Assessment', threshold: 85 },
      { name: 'Routing Validation', threshold: 100 },
    ],
    'ai-pre': [
      { name: 'Model Confidence', threshold: 85 },
      { name: 'Bias Detection', threshold: 95 },
      { name: 'Edge Case Detection', threshold: 90 },
      { name: 'Prediction Consistency', threshold: 88 },
    ],
    annotate: [
      { name: 'Inter-Annotator Agreement', threshold: 90 },
      { name: 'Guideline Compliance', threshold: 95 },
      { name: 'Completeness Check', threshold: 100 },
      { name: 'Time Efficiency', threshold: 80 },
    ],
    verify: [
      { name: 'Expert Consensus', threshold: 94 },
      { name: 'Quality Score', threshold: 95 },
      { name: 'Error Detection', threshold: 98 },
      { name: 'Training Data Quality', threshold: 92 },
    ],
    quality: [
      { name: 'Final Accuracy Check', threshold: 96 },
      { name: 'Bias-Free Validation', threshold: 98 },
      { name: 'Compliance Verification', threshold: 100 },
      { name: 'Completeness Validation', threshold: 100 },
    ],
    'ai-post': [
      { name: 'Model Learning Rate', threshold: 85 },
      { name: 'Pattern Recognition', threshold: 90 },
      { name: 'Improvement Tracking', threshold: 88 },
    ],
    aggregate: [
      { name: 'Conflict Resolution', threshold: 95 },
      { name: 'Data Consistency', threshold: 98 },
      { name: 'Audit Trail Complete', threshold: 100 },
    ],
    output: [
      { name: 'Format Compliance', threshold: 100 },
      { name: 'Quality Report', threshold: 95 },
      { name: 'Documentation Complete', threshold: 100 },
    ],
    deliver: [
      { name: 'Package Integrity', threshold: 100 },
      { name: 'Delivery Confirmation', threshold: 100 },
      { name: 'Client Requirements Met', threshold: 98 },
    ],
  };

  // Update quality checks when stage changes
  React.useEffect(() => {
    if (showQualityOverlay) {
      const currentStageId = processingStages[activeStage].id;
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
                  ? check.threshold - 5 + Math.random() * 10 // Score around threshold
                  : 85 + Math.random() * 15; // Default range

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
        ); // Stagger the completions
      });
    }
  }, [activeStage, showQualityOverlay]);

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center justify-between mb-2">
          <h2 className="text-2xl font-bold text-gray-900">Workflow Architecture</h2>
          <div className="flex items-center gap-2">
            <Button
              onClick={() => setShowQualityOverlay(!showQualityOverlay)}
              variant={showQualityOverlay ? "primary" : "outline"}
              size="sm"
              leftIcon={<Shield className="w-4 h-4" />}
            >
              Quality Controls
            </Button>
            {onNavigate && (
              <>
                <Button
                  onClick={() => onNavigate('timeline-player')}
                  variant="outline"
                  size="sm"
                  leftIcon={<Clock className="w-4 h-4" />}
                >
                  Timeline View
                </Button>
                <Button
                  onClick={() => onNavigate('dashboard')}
                  variant="outline"
                  size="sm"
                  leftIcon={<Brain className="w-4 h-4" />}
                >
                  Quality Hub
                </Button>
              </>
            )}
          </div>
        </div>
        <p className="text-gray-600">
          Explore how our processing pipeline transforms raw data into perfect annotations
        </p>
      </div>

      {/* View Toggle */}
      <div className="flex gap-2">
        <Button
          onClick={() => setVisualStyle('linear')}
          variant={visualStyle === 'linear' ? 'primary' : 'outline'}
        >
          Linear Flow
        </Button>
        <Button
          onClick={() => setVisualStyle('journey')}
          variant={visualStyle === 'journey' ? 'primary' : 'outline'}
        >
          Journey Map
        </Button>
      </div>

      {/* Linear Flow View */}
      {visualStyle === 'linear' && (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Linear Process Flow</h3>

          <div className="relative">
            {/* Progress Line */}
            <div className="absolute top-6 left-0 w-full h-0.5 bg-gray-200" />
            <div
              className="absolute top-6 left-0 h-0.5 bg-purple-600 transition-all duration-500"
              style={{ width: `${((activeStage + 1) / processingStages.length) * 100}%` }}
            />

            {/* Stages */}
            <div className="relative flex justify-between">
              {processingStages.map((stage, idx) => (
                <div
                  key={stage.id}
                  className="flex flex-col items-center cursor-pointer group"
                  onMouseEnter={(e) => handleStageHover(idx, e)}
                  onMouseLeave={() => setHoveredStage(null)}
                  onClick={() => handleStageClick(idx)}
                >
                  <div
                    className={`
                    w-12 h-12 rounded-full flex items-center justify-center
                    ${idx <= activeStage ? 'bg-purple-600' : 'bg-white border-2 border-gray-300'}
                    group-hover:scale-110 transition-transform
                  `}
                  >
                    {React.createElement(stage.icon, {
                      className: `w-6 h-6 ${idx <= activeStage ? 'text-white' : 'text-gray-400'}`,
                    })}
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
                'radial-gradient(circle at 20% 80%, #9333ea 0%, transparent 50%)',
                'radial-gradient(circle at 80% 20%, #9333ea 0%, transparent 50%)',
                'radial-gradient(circle at 20% 80%, #9333ea 0%, transparent 50%)',
              ],
            }}
            transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
          />

          {/* Particle effects */}
          <div className="absolute inset-0 overflow-hidden">
            {[...Array(20)].map((_, i) => (
              <motion.div
                key={i}
                className="absolute w-1 h-1 bg-purple-400 rounded-full"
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
              Follow the annotation journey from start to finish
            </p>

            {/* Journey Path */}
            <div className="relative h-40">
              <svg className="absolute inset-0 w-full h-full">
                <defs>
                  {/* Gradient for the path */}
                  <linearGradient id="pathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                    <stop offset="0%" stopColor="#9333ea" stopOpacity="0.3" />
                    <stop
                      offset={`${((activeStage + 1) / processingStages.length) * 100}%`}
                      stopColor="#9333ea"
                      stopOpacity="1"
                    />
                    <stop
                      offset={`${((activeStage + 1) / processingStages.length) * 100 + 5}%`}
                      stopColor="#9333ea"
                      stopOpacity="0.3"
                    />
                    <stop offset="100%" stopColor="#9333ea" stopOpacity="0" />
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

                {/* Shadow path */}
                <path
                  d="M 50 65 Q 200 25, 350 65 T 650 65 Q 800 105, 950 65"
                  fill="none"
                  stroke="#000000"
                  strokeWidth="4"
                  opacity="0.1"
                  transform="translate(2, 2)"
                />

                {/* Background path */}
                <path
                  d="M 50 65 Q 200 25, 350 65 T 650 65 Q 800 105, 950 65"
                  fill="none"
                  stroke="#d1d5db"
                  strokeWidth="2"
                  strokeDasharray="5 5"
                  opacity="0.5"
                />

                {/* Animated dashed background */}
                <motion.path
                  d="M 50 65 Q 200 25, 350 65 T 650 65 Q 800 105, 950 65"
                  fill="none"
                  stroke="#e5e7eb"
                  strokeWidth="1"
                  strokeDasharray="2 8"
                  animate={{ strokeDashoffset: [0, -10] }}
                  transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                />

                {/* Progress path with gradient */}
                <motion.path
                  d="M 50 65 Q 200 25, 350 65 T 650 65 Q 800 105, 950 65"
                  fill="none"
                  stroke="url(#pathGradient)"
                  strokeWidth="3"
                  filter="url(#pathGlow)"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: (activeStage + 1) / processingStages.length }}
                  transition={{ duration: 0.5, ease: 'easeInOut' }}
                />

                {/* Leading light effect */}
                <motion.circle
                  r="4"
                  fill="#9333ea"
                  filter="url(#pathGlow)"
                  animate={{
                    offsetDistance: `${((activeStage + 1) / processingStages.length) * 100}%`,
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
                {processingStages.map((stage, idx) => {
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
                            className="absolute -inset-2 rounded-full bg-purple-400"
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
                          <motion.div
                            className="absolute -inset-3 rounded-full bg-purple-300"
                            animate={{
                              scale: [1, 1.8, 1],
                              opacity: [0.3, 0, 0.3],
                            }}
                            transition={{
                              duration: 2,
                              repeat: Infinity,
                              ease: 'easeInOut',
                              delay: 0.2,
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
                              <Shield className="w-3.5 h-3.5 text-purple-600" />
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
                        {/* Hover effect background */}
                        <motion.div
                          className="absolute -inset-1 rounded-full bg-purple-100"
                          initial={{ scale: 0, opacity: 0 }}
                          whileHover={{ scale: 1.2, opacity: 0.3 }}
                          transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                        />

                        {/* Main stage bubble */}
                        <motion.div
                          className={`
                            relative w-10 h-10 rounded-full flex items-center justify-center
                            transition-all duration-200
                            ${
                              idx <= activeStage
                                ? 'bg-purple-600 text-white shadow-lg'
                                : 'bg-white text-gray-400 border-2 border-gray-300'
                            }
                          `}
                          whileHover={{ scale: 1.15 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          {React.createElement(stage.icon, { className: 'w-5 h-5 relative z-10' })}

                          {/* Completion checkmark overlay */}
                          {isPassed && (
                            <motion.div
                              className="absolute inset-0 rounded-full bg-purple-500 flex items-center justify-center"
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
                              <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                              <span className="text-xs text-purple-600">Live</span>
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
              <div className="absolute top-4 right-4 w-96">
                <div className="bg-white/95 backdrop-blur-sm rounded-lg border border-purple-200 shadow-xl overflow-hidden">
                  {/* Header with current stage */}
                  <div className="bg-purple-50 border-b border-purple-100 px-4 py-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-gray-900 flex items-center gap-2">
                          <Shield className="w-4 h-4 text-purple-600" />
                          Quality Controls
                        </h4>
                        <p className="text-xs text-gray-600 mt-0.5">
                          Stage: {processingStages[activeStage].name}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        {React.createElement(processingStages[activeStage].icon, {
                          className: 'w-5 h-5 text-purple-600',
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Active quality checks */}
                  <div className="p-4 space-y-2">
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
                            className={`
                            flex items-center justify-between p-2.5 rounded-lg border transition-all
                            ${
                              check.status === 'running'
                                ? 'bg-gray-50 border-gray-200'
                                : check.status === 'passed'
                                  ? 'bg-purple-50 border-purple-200'
                                  : check.status === 'warning'
                                    ? 'bg-purple-50 border-purple-200'
                                    : 'bg-purple-50 border-purple-200'
                            }
                          `}
                          >
                            <div className="flex items-center gap-2">
                              {/* Status indicator */}
                              <div className="relative">
                                {check.status === 'running' ? (
                                  <motion.div
                                    className="w-4 h-4 rounded-full border-2 border-purple-600 border-t-transparent"
                                    animate={{ rotate: 360 }}
                                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                                  />
                                ) : check.status === 'passed' ? (
                                  <CheckCircle className="w-4 h-4 text-purple-600" />
                                ) : check.status === 'warning' ? (
                                  <AlertCircle className="w-4 h-4 text-purple-400" />
                                ) : (
                                  <X className="w-4 h-4 text-purple-600" />
                                )}
                              </div>

                              <div>
                                <p className="text-sm font-medium text-gray-900">{check.name}</p>
                                {check.details && (
                                  <p className="text-xs text-gray-600 mt-0.5">{check.details}</p>
                                )}
                              </div>
                            </div>

                            {/* Score */}
                            {check.score !== undefined && (
                              <div className="text-right">
                                <p
                                  className={`
                                  text-sm font-bold
                                  ${
                                    check.status === 'passed'
                                      ? 'text-purple-600'
                                      : check.status === 'warning'
                                        ? 'text-purple-400'
                                        : check.status === 'failed'
                                          ? 'text-purple-600'
                                          : 'text-gray-600'
                                  }
                                `}
                                >
                                  {check.score}%
                                </p>
                              </div>
                            )}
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
                        {activeStage + 1} of {processingStages.length}
                      </span>
                    </div>
                    <div className="flex gap-1">
                      {processingStages.map((stage, idx) => (
                        <div
                          key={idx}
                          className={`
                            h-1 flex-1 rounded-full transition-all
                            ${idx <= activeStage ? 'bg-purple-600' : 'bg-gray-200'}
                          `}
                          title={stage.name}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Floating Card */}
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
            <div className="absolute inset-0 bg-gradient-to-br from-purple-50 to-white opacity-50" />

            {/* Card content */}
            <div className="relative p-4">
              <div className="flex items-start gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                  {React.createElement(processingStages[hoveredStage].icon, {
                    className: 'w-5 h-5 text-purple-600',
                  })}
                </div>
                <div className="flex-1">
                  <h4 className="font-medium text-gray-900">
                    {processingStages[hoveredStage].name}
                  </h4>
                  <p className="text-sm text-gray-600">
                    {processingStages[hoveredStage].description}
                  </p>
                </div>
              </div>

              <div className="space-y-3">
                <div>
                  <h5 className="text-xs font-medium text-gray-700 mb-1">Activities:</h5>
                  <ul className="text-xs text-gray-600 space-y-0.5">
                    {processingStages[hoveredStage].details.map((detail, idx) => (
                      <li key={idx} className="flex items-start gap-1">
                        <span className="text-purple-600 mt-0.5">•</span>
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-purple-50 rounded-lg p-3">
                  <div className="flex items-center gap-2 mb-2">
                    <Shield className="w-4 h-4 text-purple-600" />
                    <h5 className="text-sm font-semibold text-purple-900">
                      Quality Controls ({processingStages[hoveredStage].qualityControls.length})
                    </h5>
                  </div>
                  <div className="space-y-1.5">
                    {processingStages[hoveredStage].qualityControls.map((control, idx) => (
                      <div key={idx} className="flex items-start gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-purple-600 mt-1.5 flex-shrink-0" />
                        <span className="text-xs text-purple-800 leading-relaxed">{control}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-2 border-t space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="text-xs">
                      <span className="text-gray-500">Duration:</span>
                      <span className="ml-1 font-medium">
                        {processingStages[hoveredStage].duration}
                      </span>
                    </div>
                    <div className="text-xs">
                      <span className="text-gray-500">Automation:</span>
                      <span className="ml-1 font-medium">
                        {Math.round(processingStages[hoveredStage].automation * 100)}%
                      </span>
                    </div>
                  </div>
                  <div className="bg-gray-50 rounded p-2">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-gray-600 font-medium">Quality Score Target:</span>
                      <span className="text-purple-600 font-semibold">95%+</span>
                    </div>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="absolute bottom-0 left-0 right-0 h-1 bg-gray-100">
                  <motion.div
                    className="h-full bg-purple-600"
                    initial={{ width: 0 }}
                    animate={{ width: `${((hoveredStage + 1) / processingStages.length) * 100}%` }}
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
              {/* Animated background pattern */}
              <div className="absolute inset-0 opacity-5">
                <div
                  className="absolute inset-0"
                  style={{
                    backgroundImage: `radial-gradient(circle at 2px 2px, #9333ea 1px, transparent 1px)`,
                    backgroundSize: '32px 32px',
                  }}
                />
              </div>

              <div className="relative h-full overflow-y-auto">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-xl font-bold text-gray-900">Stage Details</h2>
                    <Button
                      onClick={() => setShowSidePanel(false)}
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 hover:bg-gray-100"
                    >
                      <X className="w-5 h-5" />
                    </Button>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-14 h-14 rounded-lg bg-purple-100 flex items-center justify-center">
                        {React.createElement(processingStages[activeStage].icon, {
                          className: 'w-7 h-7 text-purple-600',
                        })}
                      </div>
                      <div>
                        <h3 className="text-lg font-semibold text-gray-900">
                          {processingStages[activeStage].name}
                        </h3>
                        <p className="text-gray-600">{processingStages[activeStage].description}</p>
                      </div>
                    </div>

                    <div>
                      <h4 className="font-medium text-gray-900 mb-2">Key Activities</h4>
                      <ul className="space-y-2">
                        {processingStages[activeStage].details.map((detail, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-gray-600">
                            <CheckCircle className="w-4 h-4 text-purple-600 mt-0.5" />
                            {detail}
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="flex items-center gap-2 mb-3">
                        <Shield className="w-5 h-5 text-purple-600" />
                        <h4 className="font-semibold text-purple-900">Quality Controls</h4>
                        <span className="text-xs bg-purple-200 text-purple-800 px-2 py-0.5 rounded-full">
                          {processingStages[activeStage].qualityControls.length} checks
                        </span>
                      </div>
                      <div className="space-y-2">
                        {processingStages[activeStage].qualityControls.map((control, idx) => (
                          <div
                            key={idx}
                            className="bg-white rounded-lg p-3 border border-purple-200"
                          >
                            <div className="flex items-start gap-3">
                              <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                                <span className="text-sm font-semibold text-purple-700">
                                  {idx + 1}
                                </span>
                              </div>
                              <div className="flex-1">
                                <p className="text-sm font-medium text-gray-900">{control}</p>
                                <div className="mt-1 flex items-center gap-4 text-xs">
                                  <span className="text-purple-600">
                                    {processingStages[activeStage].automation > 0.8
                                      ? '✓ Automated'
                                      : '👤 Manual Review'}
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
                      <div className="mt-3 p-2 bg-purple-100 rounded text-xs text-purple-800">
                        <strong>Note:</strong> All quality controls must pass before proceeding to
                        next stage
                      </div>
                    </div>

                    {processingStages[activeStage].liveMetrics && (
                      <div>
                        <h4 className="font-medium text-gray-900 mb-2">Live Metrics</h4>
                        <div className="grid grid-cols-2 gap-3">
                          {Object.entries(processingStages[activeStage].liveMetrics).map(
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
                        <p className="font-medium">{processingStages[activeStage].duration}</p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Automation</p>
                        <p className="font-medium">
                          {Math.round(processingStages[activeStage].automation * 100)}%
                        </p>
                      </div>
                      <div>
                        <p className="text-sm text-gray-500">Human Role</p>
                        <p className="font-medium">
                          {processingStages[activeStage].humanInvolvement}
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

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Route,
  Bot,
  Shield,
  Package,
  FileText,
  RefreshCw,
  Clock,
  Zap,
  HelpCircle,
  Users,
  Activity,
  CheckCircle,
  AlertTriangle,
  Brain,
  Heart
} from 'lucide-react';

interface ProcessingStep {
  id: number;
  name: string;
  simpleDescription: string;
  technicalDescription: string;
  icon: React.ReactNode;
  estimatedTime: string;
  status: 'pending' | 'processing' | 'completed' | 'error';
  qualityChecks: string[];
  showcaseFeatures?: { [key: string]: string };
}

const SURGICAL_PROCESSING_STEPS: ProcessingStep[] = [
  {
    id: 1,
    name: 'Get Requests',
    simpleDescription: 'Take in surgical data and check it',
    technicalDescription: 'Surgical data intake, validation, and HIPAA compliance verification',
    icon: <Upload className="w-6 h-6" />,
    estimatedTime: '0.5s',
    status: 'pending',
    qualityChecks: ['Patient ID validation', 'Consent verification', 'Data format check']
  },
  {
    id: 2,
    name: 'Route Work',
    simpleDescription: 'Find the right people and AI agents to help',
    technicalDescription: 'Expert specialization matching and intelligent work distribution',
    icon: <Route className="w-6 h-6" />,
    estimatedTime: '0.2s',
    status: 'pending',
    qualityChecks: ['Doctor specialization match', 'AI agent capability', 'Workload balance'],
    showcaseFeatures: {
      'Expert Matching': 'Cardiac specialists → heart surgery, orthopedic → bone surgery',
      'Load Balancing': 'Distribute work evenly across available annotators',
      'Backup Assignment': 'Automatic fallback to secondary experts if primary unavailable'
    }
  },
  {
    id: 3,
    name: 'Do Work',
    simpleDescription: 'Process surgical data and watch for safety',
    technicalDescription: 'Collaborative human-AI surgical annotation with real-time safety monitoring',
    icon: <Bot className="w-6 h-6" />,
    estimatedTime: '15-45min',
    status: 'pending',
    qualityChecks: ['Tool tracking accuracy >95%', 'Safety monitoring active', 'Anatomy labeling precision']
  },
  {
    id: 4,
    name: 'Check Quality',
    simpleDescription: 'Make sure the work is good quality',
    technicalDescription: 'Multi-dimensional quality validation against medical standards',
    icon: <Shield className="w-6 h-6" />,
    estimatedTime: '5-10s',
    status: 'pending',
    qualityChecks: ['Medical accuracy score >92%', 'Inter-annotator agreement', 'Golden dataset match'],
    showcaseFeatures: {
      'Quality Rubric': '7-point medical accuracy scoring matrix',
      'Conflict Resolution': 'Systematic handling of expert disagreements',
      'Golden Dataset': 'Validation against verified surgical annotations'
    }
  },
  {
    id: 5,
    name: 'Aggregate Results',
    simpleDescription: 'Put all the results together',
    technicalDescription: 'Expert consensus building and weighted result aggregation',
    icon: <Package className="w-6 h-6" />,
    estimatedTime: '1-2s',
    status: 'pending',
    qualityChecks: ['Conflict resolution', 'Expert consensus', 'Confidence weighting'],
    showcaseFeatures: {
      'Expert Weighting': 'Senior surgeons get 2x weight in final decisions',
      'Consensus Algorithm': 'Multi-stage agreement calculation',
      'Confidence Scoring': 'Bayesian confidence aggregation across experts'
    }
  },
  {
    id: 6,
    name: 'Package Results',
    simpleDescription: 'Pack up results and send warnings if needed',
    technicalDescription: 'HIPAA-compliant result packaging with automated alert system',
    icon: <FileText className="w-6 h-6" />,
    estimatedTime: '0.5s',
    status: 'pending',
    qualityChecks: ['HIPAA privacy check', 'Alert system validation', 'Format compatibility']
  }
];

interface SurgicalPipelineShowcaseProps {
  isRunning?: boolean;
  onStart?: () => void;
  onReset?: () => void;
}

export const SurgicalPipelineShowcase: React.FC<SurgicalPipelineShowcaseProps> = ({
  isRunning = false,
  onStart,
  onReset
}) => {
  const [steps, setSteps] = useState<ProcessingStep[]>(SURGICAL_PROCESSING_STEPS);
  const [currentStep, setCurrentStep] = useState(0);
  const [showTechnical, setShowTechnical] = useState(false);
  const [totalTime, setTotalTime] = useState(0);
  const [expandedStep, setExpandedStep] = useState<number | null>(null);

  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isRunning && currentStep < steps.length) {
      interval = setInterval(() => {
        setSteps(prev => prev.map((step, index) => ({
          ...step,
          status: index < currentStep ? 'completed' :
                  index === currentStep ? 'processing' : 'pending'
        })));

        const currentStepTime = parseFloat(steps[currentStep]?.estimatedTime || '1') * 1000;

        setTimeout(() => {
          setCurrentStep(prev => prev + 1);
          setTotalTime(prev => prev + currentStepTime / 1000);
        }, currentStepTime);
      }, 100);
    }

    return () => clearInterval(interval);
  }, [isRunning, currentStep, steps]);

  const resetPipeline = () => {
    setSteps(SURGICAL_PROCESSING_STEPS.map(step => ({ ...step, status: 'pending' })));
    setCurrentStep(0);
    setTotalTime(0);
    setExpandedStep(null);
    onReset?.();
  };

  const isComplete = currentStep >= steps.length;
  const isProcessing = isRunning && !isComplete;

  return (
    <div className="bg-white rounded-xl border border-purple-200 p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
            <Heart className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Surgical Data Annotation Pipeline</h2>
            <p className="text-sm text-gray-500">
              6 steps from upload to quality-validated surgical annotations
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Technical/Simple Toggle */}
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Simple</span>
            <button
              onClick={() => setShowTechnical(!showTechnical)}
              className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                showTechnical ? 'bg-purple-600' : 'bg-gray-200'
              }`}
            >
              <span
                className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                  showTechnical ? 'translate-x-6' : 'translate-x-1'
                }`}
              />
            </button>
            <span className="text-sm text-gray-600">Technical</span>
          </div>

          {/* Control Buttons */}
          {!isProcessing && !isComplete && (
            <motion.button
              onClick={onStart}
              className="px-4 py-2 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors flex items-center gap-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <Heart className="w-4 h-4" />
              Start Processing
            </motion.button>
          )}

          {(isComplete || isProcessing) && (
            <motion.button
              onClick={resetPipeline}
              className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors flex items-center gap-2"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
            >
              <RefreshCw className="w-4 h-4" />
              Reset Demo
            </motion.button>
          )}
        </div>
      </div>

      {/* Progress Overview */}
      <div className="mb-6 bg-purple-50 rounded-lg p-4">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-semibold text-purple-900">Processing Progress</h3>
          <div className="flex items-center gap-4 text-sm">
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4 text-purple-600" />
              <span className="text-purple-700">{totalTime.toFixed(1)}s elapsed</span>
            </div>
            <div className="text-purple-700">
              {isComplete ? '✅ Complete' :
               isProcessing ? `🔄 Step ${currentStep + 1} of ${steps.length}` :
               '⏸️ Ready to start'}
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="w-full bg-purple-200 rounded-full h-2">
          <motion.div
            className="bg-purple-600 h-2 rounded-full"
            initial={{ width: 0 }}
            animate={{ width: `${(currentStep / steps.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      </div>

      {/* Steps Visualization */}
      <div className="space-y-4">
        {steps.map((step, index) => (
          <motion.div
            key={step.id}
            className={`relative border-2 rounded-lg transition-all ${
              step.status === 'completed' ? 'border-purple-300 bg-purple-50' :
              step.status === 'processing' ? 'border-purple-500 bg-purple-100' :
              'border-gray-200 bg-gray-50'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
            {/* Main Step Content */}
            <div className="flex items-start gap-4 p-4">
              {/* Step Number/Status */}
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center flex-shrink-0 ${
                step.status === 'completed' ? 'bg-purple-500 text-white' :
                step.status === 'processing' ? 'bg-purple-600 text-white' :
                'bg-gray-300 text-gray-600'
              }`}>
                {step.status === 'completed' ? (
                  <CheckCircle className="w-6 h-6" />
                ) : step.status === 'processing' ? (
                  <motion.div
                    className="w-5 h-5 border-2 border-white border-t-transparent rounded-full"
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  />
                ) : (
                  step.icon
                )}
              </div>

              {/* Step Content */}
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <h4 className="font-semibold text-gray-900">{step.name}</h4>
                  <span className="text-xs bg-purple-200 text-purple-800 px-2 py-1 rounded-full">
                    ~{step.estimatedTime}
                  </span>
                  {step.showcaseFeatures && (
                    <button
                      onClick={() => setExpandedStep(expandedStep === index ? null : index)}
                      className="text-purple-600 hover:text-purple-800"
                    >
                      <Brain className="w-4 h-4" />
                    </button>
                  )}
                </div>

                <p className="text-sm text-gray-600 mb-3">
                  {showTechnical ? step.technicalDescription : step.simpleDescription}
                </p>

                {/* Quality Checks */}
                <div className="flex flex-wrap gap-2">
                  {step.qualityChecks.map((check, checkIndex) => (
                    <span
                      key={checkIndex}
                      className={`text-xs px-2 py-1 rounded-full ${
                        step.status === 'completed' ? 'bg-purple-100 text-green-700' :
                        step.status === 'processing' ? 'bg-purple-100 text-yellow-700' :
                        'bg-gray-100 text-gray-600'
                      }`}
                    >
                      {step.status === 'completed' ? '✅' :
                       step.status === 'processing' ? '⏳' : '⏸️'} {check}
                    </span>
                  ))}
                </div>
              </div>

              {/* Processing Animation */}
              {step.status === 'processing' && (
                <motion.div
                  className="absolute right-4 top-4"
                  animate={{ opacity: [1, 0.5, 1] }}
                  transition={{ duration: 1, repeat: Infinity }}
                >
                  <span className="text-purple-600 font-medium text-sm">
                    Processing...
                  </span>
                </motion.div>
              )}
            </div>

            {/* Expanded Feature Details */}
            <AnimatePresence>
              {expandedStep === index && step.showcaseFeatures && (
                <motion.div
                  className="border-t border-purple-200 bg-purple-25 p-4"
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <h5 className="font-medium text-purple-900 mb-2">Showcase Features:</h5>
                  <div className="space-y-2">
                    {Object.entries(step.showcaseFeatures).map(([feature, description]) => (
                      <div key={feature} className="flex items-start gap-2">
                        <Zap className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
                        <div>
                          <span className="font-medium text-purple-800">{feature}:</span>
                          <span className="text-purple-700 ml-1">{description}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Connection Line */}
            {index < steps.length - 1 && (
              <div className={`absolute left-10 -bottom-4 w-px h-8 ${
                step.status === 'completed' ? 'bg-purple-300' : 'bg-gray-300'
              }`} />
            )}
          </motion.div>
        ))}
      </div>

      {/* Completion Summary */}
      <AnimatePresence>
        {isComplete && (
          <motion.div
            className="mt-6 bg-green-50 border border-green-200 rounded-lg p-4"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
          >
            <div className="flex items-center gap-3">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <div>
                <h3 className="font-semibold text-green-900">Processing Complete!</h3>
                <p className="text-sm text-green-700">
                  Surgical data annotated in {totalTime.toFixed(1)} seconds with all quality checks passed
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
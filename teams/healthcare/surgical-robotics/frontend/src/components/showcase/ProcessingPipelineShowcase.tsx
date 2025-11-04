import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  Route,
  Bot,
  CheckCircle,
  Package,
  FileText,
  RefreshCw,
  Clock,
  Zap,
  HelpCircle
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
}

const PROCESSING_STEPS: ProcessingStep[] = [
  {
    id: 1,
    name: 'Get Video Ready',
    simpleDescription: 'Upload and prepare your video for analysis',
    technicalDescription: 'Request validation, file processing, and metadata extraction',
    icon: <Upload className="w-6 h-6" />,
    estimatedTime: '0.5s',
    status: 'pending',
    qualityChecks: ['Video format supported', 'File size within limits', 'Duration acceptable']
  },
  {
    id: 2,
    name: 'Find AI Helpers',
    simpleDescription: 'Choose the best AI agents for this specific job',
    technicalDescription: 'Agent capability matching and intelligent work routing',
    icon: <Route className="w-6 h-6" />,
    estimatedTime: '0.2s',
    status: 'pending',
    qualityChecks: ['Agent availability', 'Capability matching', 'Load balancing']
  },
  {
    id: 3,
    name: 'Find People',
    simpleDescription: 'AI looks through video to find all people',
    technicalDescription: 'Computer vision face detection with temporal consistency',
    icon: <Bot className="w-6 h-6" />,
    estimatedTime: '8-15s',
    status: 'pending',
    qualityChecks: ['Detection accuracy >85%', 'Temporal consistency', 'Confidence thresholds']
  },
  {
    id: 4,
    name: 'Check Behavior',
    simpleDescription: 'AI analyzes if anyone is acting suspicious',
    technicalDescription: 'Behavioral pattern analysis and threat classification',
    icon: <Bot className="w-6 h-6" />,
    estimatedTime: '5-10s',
    status: 'pending',
    qualityChecks: ['Behavior accuracy >90%', 'Context awareness', 'Multi-class classification']
  },
  {
    id: 5,
    name: 'Quality Double-Check',
    simpleDescription: 'Make sure all AI results are accurate',
    technicalDescription: 'Multi-dimensional quality validation and threshold checking',
    icon: <CheckCircle className="w-6 h-6" />,
    estimatedTime: '1-2s',
    status: 'pending',
    qualityChecks: ['IoU validation', 'Confidence scoring', 'Consistency checks']
  },
  {
    id: 6,
    name: 'Combine Results',
    simpleDescription: 'Put together findings from all AI helpers',
    technicalDescription: 'Result aggregation with confidence weighting',
    icon: <Package className="w-6 h-6" />,
    estimatedTime: '0.5s',
    status: 'pending',
    qualityChecks: ['Conflict resolution', 'Evidence synthesis', 'Confidence calculation']
  },
  {
    id: 7,
    name: 'Create Report',
    simpleDescription: 'Package everything in simple, easy-to-understand format',
    technicalDescription: 'Result formatting and privacy-compliant packaging',
    icon: <FileText className="w-6 h-6" />,
    estimatedTime: '0.3s',
    status: 'pending',
    qualityChecks: ['Privacy compliance', 'Format validation', 'Audit trail']
  }
];

interface ProcessingPipelineShowcaseProps {
  isRunning?: boolean;
  onStart?: () => void;
  onReset?: () => void;
}

export const ProcessingPipelineShowcase: React.FC<ProcessingPipelineShowcaseProps> = ({
  isRunning = false,
  onStart,
  onReset
}) => {
  const [steps, setSteps] = useState<ProcessingStep[]>(PROCESSING_STEPS);
  const [currentStep, setCurrentStep] = useState(0);
  const [showTechnical, setShowTechnical] = useState(false);
  const [totalTime, setTotalTime] = useState(0);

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
    setSteps(PROCESSING_STEPS.map(step => ({ ...step, status: 'pending' })));
    setCurrentStep(0);
    setTotalTime(0);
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
            <Zap className="w-5 h-5 text-purple-600" />
          </div>
          <div>
            <h2 className="text-2xl font-bold text-gray-900">How We Process Videos</h2>
            <p className="text-sm text-gray-500">
              7 steps from upload to results - all automatic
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
              <Zap className="w-4 h-4" />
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
            className={`relative flex items-start gap-4 p-4 rounded-lg border-2 transition-all ${
              step.status === 'completed' ? 'border-purple-300 bg-purple-50' :
              step.status === 'processing' ? 'border-purple-500 bg-purple-100' :
              'border-gray-200 bg-gray-50'
            }`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
          >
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
                <div className="group relative">
                  <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                  <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50">
                    <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap max-w-xs">
                      {showTechnical ? step.technicalDescription : step.simpleDescription}
                    </div>
                  </div>
                </div>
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

            {/* Connection Line */}
            {index < steps.length - 1 && (
              <div className={`absolute left-10 top-16 w-px h-8 ${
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
                  Video analyzed in {totalTime.toFixed(1)} seconds with all quality checks passed
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
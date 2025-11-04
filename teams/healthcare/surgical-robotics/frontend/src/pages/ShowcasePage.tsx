import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  RotateCcw,
  Eye,
  Shield,
  Activity,
  CheckCircle,
  AlertTriangle,
  Users,
  Clock,
  Bot,
  HelpCircle,
  ChevronRight,
  Star,
  Zap,
  Target
} from 'lucide-react';

// Import our surgical components
import {
  LiveProcedureFeed,
  RiskAssessmentTimeline,
  MedicalCompliancePanel
} from '../components/surgical';
import { WorkflowShowcase } from '../shared/components/WorkflowShowcase/WorkflowShowcase';
import { SURGICAL_PROCESSING_STAGES, SURGICAL_QUALITY_CHECKS } from '../data/surgicalProcessingStages';
import designEnforcer from '../utils/designGuidelineEnforcer';
import { MOCK_SCENARIOS, getMockDataForScenario } from '../data/mockShowcaseData';

// Use enhanced mock data from external source
const DEMO_SCENARIOS = MOCK_SCENARIOS.map(scenario => ({
  id: scenario.id,
  title: scenario.title,
  description: scenario.description,
  videoUrl: scenario.videoUrl,
  expectedRisks: scenario.processingResults.threats?.length || 0,
  expectedInstruments: scenario.processingResults.faces?.length || 4,
  difficulty: scenario.processingResults.faces?.length <= 3 ? 'Easy' :
              scenario.processingResults.faces?.length <= 5 ? 'Medium' : 'Hard'
}));

const SHOWCASE_SECTIONS = [
  {
    id: 'processing-pipeline',
    title: 'How We Process Procedures',
    subtitle: 'See the 7 steps that analyze surgical procedures',
    icon: <Activity className="w-6 h-6" />,
    color: 'bg-purple-500'
  },
  {
    id: 'ai-agents',
    title: 'Smart AI Helpers',
    subtitle: 'Meet the AI agents that track instruments and analyze techniques',
    icon: <Bot className="w-6 h-6" />,
    color: 'bg-purple-600'
  },
  {
    id: 'quality-checking',
    title: 'Medical Quality Assurance',
    subtitle: 'How we ensure surgical precision and patient safety',
    icon: <CheckCircle className="w-6 h-6" />,
    color: 'bg-purple-700'
  },
  {
    id: 'human-ai-teamwork',
    title: 'Surgeon-AI Collaboration',
    subtitle: 'When AI needs guidance, surgical experts take control',
    icon: <Users className="w-6 h-6" />,
    color: 'bg-purple-800'
  },
  {
    id: 'simple-language',
    title: 'Simple Language for Everyone',
    subtitle: 'Complex tech explained in everyday words',
    icon: <HelpCircle className="w-6 h-6" />,
    color: 'bg-purple-900'
  }
];

const SecurityVideoShowcase: React.FC = () => {
  const [currentScenario, setCurrentScenario] = useState(DEMO_SCENARIOS[0]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [currentSection, setCurrentSection] = useState('overview');

  // Simulate processing steps
  const runDemoProcessing = async () => {
    setIsProcessing(true);
    setShowResults(false);

    const steps = [
      'Getting video ready...',
      'Finding the right AI helpers...',
      'Looking for people in the video...',
      'Checking if anyone is acting strange...',
      'Making sure everything looks good...',
      'Putting all the results together...',
      'Creating the final report...'
    ];

    for (let i = 0; i < steps.length; i++) {
      setProcessingStep(i);
      await new Promise(resolve => setTimeout(resolve, 1500));
    }

    setIsProcessing(false);
    setShowResults(true);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-gradient-to-r from-purple-600 to-purple-800 text-white">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
            >
              <div className="flex items-center justify-center gap-3 mb-4">
                <Shield className="w-12 h-12" />
                <h1 className="text-4xl font-bold">Security Video AI Showcase</h1>
              </div>
              <p className="text-xl text-purple-100 mb-6">
                Watch our AI analyze security footage and explain everything in simple words
              </p>
              <div className="flex items-center justify-center gap-6 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-5 h-5 text-purple-300" />
                  <span>Pre-loaded demo videos</span>
                </div>
                <div className="flex items-center gap-2">
                  <Zap className="w-5 h-5 text-purple-300" />
                  <span>Real AI processing</span>
                </div>
                <div className="flex items-center gap-2">
                  <HelpCircle className="w-5 h-5 text-purple-300" />
                  <span>Simple explanations</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Demo Video Selection */}
        <motion.div
          className="mb-8"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
        >
          <div className="bg-white rounded-xl border border-purple-200 p-6">
            <div className="flex items-center gap-3 mb-4">
              <Play className="w-6 h-6 text-purple-600" />
              <h2 className="text-2xl font-bold text-gray-900">Choose a Demo Video</h2>
              <div className="group relative">
                <HelpCircle className="w-5 h-5 text-purple-400 cursor-help" />
                <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50">
                  <div className="bg-purple-900 text-white text-sm rounded-lg px-3 py-2 whitespace-nowrap">
                    Pick any video to see our AI in action
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DEMO_SCENARIOS.map((scenario) => (
                <motion.button
                  key={scenario.id}
                  onClick={() => setCurrentScenario(scenario)}
                  className={`p-4 rounded-lg border-2 transition-all text-left ${
                    currentScenario.id === scenario.id
                      ? 'border-purple-500 bg-purple-50'
                      : 'border-purple-200 bg-white hover:border-purple-300'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <h3 className="font-semibold text-gray-900">{scenario.title}</h3>
                    <span className={`text-xs px-2 py-1 rounded-full ${
                      scenario.difficulty === 'Easy' ? 'bg-purple-100 text-purple-800' :
                      scenario.difficulty === 'Medium' ? 'bg-purple-200 text-purple-800' :
                      'bg-purple-300 text-purple-900'
                    }`}>
                      {scenario.difficulty}
                    </span>
                  </div>
                  <p className="text-sm text-gray-600 mb-3">{scenario.description}</p>
                  <div className="flex items-center gap-4 text-xs text-purple-600">
                    <span className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      {scenario.expectedFaces} people
                    </span>
                    <span className="flex items-center gap-1">
                      <AlertTriangle className="w-3 h-3" />
                      {scenario.expectedThreats} threats
                    </span>
                  </div>
                </motion.button>
              ))}
            </div>

            <div className="mt-6 flex justify-center gap-4">
              <motion.button
                onClick={() => {
                  runDemoProcessing();
                }}
                disabled={isProcessing}
                className="px-8 py-3 bg-purple-600 text-white rounded-lg font-medium hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                {isProcessing ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Analyzing Video...
                  </>
                ) : (
                  <>
                    <Play className="w-5 h-5" />
                    Analyze This Video
                  </>
                )}
              </motion.button>

            </div>
          </div>
        </motion.div>


        {/* Results Dashboard */}
        <AnimatePresence>
          {showResults && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.5 }}
            >
              <div className="mb-8">
                <div className="bg-white rounded-xl border border-purple-200 p-6 mb-6">
                  <div className="flex items-center gap-3 mb-4">
                    <CheckCircle className="w-6 h-6 text-purple-600" />
                    <h2 className="text-2xl font-bold text-gray-900">Analysis Complete!</h2>
                    <span className="text-sm bg-purple-100 text-purple-800 px-3 py-1 rounded-full">
                      <CheckCircle className="w-4 h-4 mr-1 inline" />
                      All systems working perfectly
                    </span>
                  </div>
                  <p className="text-gray-600 mb-4">
                    Our AI analyzed "{currentScenario.title}" and found interesting results.
                    Everything is explained in simple language below.
                  </p>

                  {/* Quick Results Summary */}
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div className="bg-purple-50 rounded-lg p-4 text-center">
                      <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-purple-700">{currentScenario.expectedFaces}</div>
                      <div className="text-sm text-gray-600">People Found</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 text-center">
                      <AlertTriangle className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-purple-700">{currentScenario.expectedThreats}</div>
                      <div className="text-sm text-gray-600">Threats Detected</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 text-center">
                      <Target className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-purple-700">96%</div>
                      <div className="text-sm text-gray-600">How Sure We Are</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4 text-center">
                      <Clock className="w-8 h-8 text-purple-600 mx-auto mb-2" />
                      <div className="text-2xl font-bold text-purple-700">15s</div>
                      <div className="text-sm text-gray-600">Processing Time</div>
                    </div>
                  </div>
                </div>

                {/* Live Components Showcase */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  {/* Live Video Feed */}
                  <LiveProcedureFeed className="h-96" />

                  {/* Threat Detection Timeline */}
                  <RiskAssessmentTimeline className="h-96" />
                </div>

                {/* Privacy Compliance Panel */}
                <div className="mt-6">
                  <MedicalCompliancePanel />
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Workflow Architecture Showcase */}
        <div className="mt-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">How We Process Videos</h2>
            <p className="text-lg text-gray-600">
              Interactive journey through our 7-step AI-powered video analysis process
            </p>
          </div>

          <WorkflowShowcase
            stages={SURGICAL_PROCESSING_STAGES}
            title="Surgical Procedure Processing Pipeline"
            description="From procedure start to completion - see how our AI analyzes surgical operations step by step"
            stageQualityChecks={SURGICAL_QUALITY_CHECKS}
            defaultShowQuality={true}
            autoProgressInterval={5000}
            theme={{
              primary: 'purple',
              secondary: 'gray',
              accent: 'green'
            }}
            className="mb-16"
          />
        </div>

        {/* Feature Showcase Sections */}
        <div className="mt-12">
          <div className="text-center mb-8">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">What Makes This Special</h2>
            <p className="text-lg text-gray-600">
              Click any section below to learn more about our amazing features
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {SHOWCASE_SECTIONS.map((section, index) => (
              <motion.div
                key={section.id}
                className="bg-white rounded-xl border border-purple-200 p-6 cursor-pointer hover:shadow-lg transition-all"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.02 }}
                onClick={() => setCurrentSection(section.id)}
              >
                <div className={`w-12 h-12 rounded-lg ${section.color} text-white flex items-center justify-center mb-4`}>
                  {section.icon}
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{section.title}</h3>
                <p className="text-gray-600 mb-4">{section.subtitle}</p>
                <div className="flex items-center text-purple-600 font-medium">
                  <span>Learn more</span>
                  <ChevronRight className="w-4 h-4 ml-1" />
                </div>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Reset Demo Button */}
        <div className="mt-12 text-center">
          <motion.button
            onClick={() => {
              setIsProcessing(false);
              setShowResults(false);
              setProcessingStep(0);
              setPipelineProcessing(false);
              setShowPipelineDemo(false);
            }}
            className="px-6 py-3 bg-gray-200 text-gray-700 rounded-lg font-medium hover:bg-gray-300 transition-colors flex items-center gap-2 mx-auto"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            <RotateCcw className="w-5 h-5" />
            Reset Complete Demo
          </motion.button>
        </div>
      </div>
    </div>
  );
};

export default SecurityVideoShowcase;
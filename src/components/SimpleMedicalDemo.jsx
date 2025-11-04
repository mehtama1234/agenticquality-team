import React, { useState } from 'react';
import {
  Activity, Users, Clock, Play, Pause, Eye, Mic,
  Brain, Microscope, Zap, Target, Shield, Award
} from 'lucide-react';

const SimpleMedicalDemo = () => {
  const [activeDemo, setActiveDemo] = useState('landing');

  const LandingPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="relative max-w-6xl mx-auto px-4 py-20">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-8">
              <Activity className="text-blue-400" size={48} />
              <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Revolutionary Medical AI
              </h1>
              <Activity className="text-purple-400" size={48} />
            </div>

            <h2 className="text-3xl font-bold mb-6">Transform Medical Annotation</h2>

            <p className="text-xl text-gray-300 mb-8 max-w-4xl mx-auto">
              Experience the future of medical annotation. AI-powered interfaces that reduce
              30-minute tasks to 5 minutes while improving accuracy and saving lives.
            </p>

            {/* Main Demo Buttons */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto mb-12">
              {/* Radiology Demo */}
              <div className="group p-8 bg-gray-800/50 backdrop-blur rounded-xl border border-gray-700 hover:border-blue-500 transition-all duration-300 hover:transform hover:scale-105">
                <div className="flex items-center gap-3 mb-6">
                  <Brain className="text-blue-400" size={40} />
                  <div>
                    <h3 className="text-2xl font-bold">Medical Imaging</h3>
                    <p className="text-gray-400">Radiology Interface</p>
                  </div>
                </div>

                <p className="text-gray-300 mb-6">
                  AI-powered interface for X-rays, CT, MRI scans with voice control
                  and real-time collaboration.
                </p>

                <div className="grid grid-cols-3 gap-4 mb-6 text-center">
                  <div>
                    <div className="text-2xl font-bold text-blue-400">75%</div>
                    <div className="text-xs text-gray-500">Faster</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-green-400">98.5%</div>
                    <div className="text-xs text-gray-500">Accuracy</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-yellow-400">3min</div>
                    <div className="text-xs text-gray-500">Critical Alerts</div>
                  </div>
                </div>

                <button
                  onClick={() => setActiveDemo('radiology')}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
                >
                  Try Radiology Interface
                </button>
              </div>

              {/* Pathology Demo */}
              <div className="group p-8 bg-gray-800/50 backdrop-blur rounded-xl border border-gray-700 hover:border-green-500 transition-all duration-300 hover:transform hover:scale-105">
                <div className="flex items-center gap-3 mb-6">
                  <Microscope className="text-green-400" size={40} />
                  <div>
                    <h3 className="text-2xl font-bold">Digital Pathology</h3>
                    <p className="text-gray-400">Whole Slide Imaging</p>
                  </div>
                </div>

                <p className="text-gray-300 mb-6">
                  Gigapixel image annotation with AI-powered cell counting
                  and quantification workflows.
                </p>

                <div className="grid grid-cols-3 gap-4 mb-6 text-center">
                  <div>
                    <div className="text-2xl font-bold text-green-400">2.8M</div>
                    <div className="text-xs text-gray-500">Cells/Min</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-purple-400">96.8%</div>
                    <div className="text-xs text-gray-500">AI Accuracy</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold text-yellow-400">12GB</div>
                    <div className="text-xs text-gray-500">File Size</div>
                  </div>
                </div>

                <button
                  onClick={() => setActiveDemo('pathology')}
                  className="w-full py-3 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-colors"
                >
                  Try Pathology Interface
                </button>
              </div>
            </div>

            {/* Performance Metrics */}
            <div className="grid grid-cols-4 gap-8 max-w-4xl mx-auto">
              <div className="text-center">
                <div className="text-3xl font-bold text-blue-400">5x</div>
                <div className="text-sm text-gray-400">Faster</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-400">99%</div>
                <div className="text-sm text-gray-400">Accuracy</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-yellow-400">66%</div>
                <div className="text-sm text-gray-400">Cost Savings</div>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-purple-400">100%</div>
                <div className="text-sm text-gray-400">FDA Compliant</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-16 bg-gray-900/50">
        <div className="max-w-6xl mx-auto px-4">
          <h3 className="text-3xl font-bold text-center mb-12">Revolutionary Features</h3>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="p-6 bg-gray-800/50 rounded-xl border border-gray-700">
              <Brain className="text-blue-400 mb-4" size={32} />
              <h4 className="text-lg font-semibold mb-2">AI Prediction</h4>
              <p className="text-gray-300 text-sm">
                Anticipates findings before you see them. Pre-highlights abnormalities
                with confidence scores.
              </p>
            </div>

            <div className="p-6 bg-gray-800/50 rounded-xl border border-gray-700">
              <Mic className="text-green-400 mb-4" size={32} />
              <h4 className="text-lg font-semibold mb-2">Voice Control</h4>
              <p className="text-gray-300 text-sm">
                Hands-free annotation perfect for sterile environments.
                Natural language commands.
              </p>
            </div>

            <div className="p-6 bg-gray-800/50 rounded-xl border border-gray-700">
              <Users className="text-purple-400 mb-4" size={32} />
              <h4 className="text-lg font-semibold mb-2">Real-Time Collaboration</h4>
              <p className="text-gray-300 text-sm">
                Multiple experts working together. Live cursor sharing
                and voice channels.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const RadiologyInterface = () => (
    <div className="h-screen flex flex-col bg-gray-950">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-900 text-white border-b border-gray-700">
        <div className="flex items-center gap-4">
          <Brain className="text-blue-400" size={24} />
          <div>
            <h1 className="text-lg font-semibold">Medical Imaging Interface</h1>
            <p className="text-sm text-gray-400">RAD-2024-1847 - STAT Pulmonary Embolism</p>
          </div>
        </div>

        <button
          onClick={() => setActiveDemo('landing')}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded text-sm"
        >
          ← Back to Demo
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-12 gap-4 p-4">
        {/* AI Assistant Panel */}
        <div className="col-span-3 bg-gray-900 rounded-lg p-4 text-white">
          <div className="flex items-center gap-2 mb-4">
            <Brain className="text-blue-400" size={20} />
            <h3 className="font-semibold">AI Assistant</h3>
          </div>

          <div className="space-y-3">
            <div className="p-3 bg-red-900/30 rounded border border-red-700">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-red-500" />
                <span className="text-sm font-medium">Critical Finding</span>
                <span className="text-xs text-gray-400">92%</span>
              </div>
              <div className="text-xs text-gray-300 mb-2">Filling defect in R main pulmonary artery</div>
              <div className="flex gap-2">
                <button className="px-2 py-1 bg-green-600 rounded text-xs">Accept</button>
                <button className="px-2 py-1 bg-gray-600 rounded text-xs">Review</button>
              </div>
            </div>

            <div className="p-3 bg-yellow-900/30 rounded border border-yellow-700">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-2 h-2 rounded-full bg-yellow-500" />
                <span className="text-sm font-medium">Ground Glass</span>
                <span className="text-xs text-gray-400">78%</span>
              </div>
              <div className="text-xs text-gray-300 mb-2">RUL posterior segment</div>
              <div className="flex gap-2">
                <button className="px-2 py-1 bg-green-600 rounded text-xs">Accept</button>
                <button className="px-2 py-1 bg-gray-600 rounded text-xs">Review</button>
              </div>
            </div>
          </div>

          <div className="mt-6 p-3 bg-blue-900/30 rounded border border-blue-700">
            <div className="flex items-center gap-2 text-blue-400 text-sm mb-1">
              <Target size={16} />
              Suggested Protocol
            </div>
            <div className="text-sm">PE Protocol recommended</div>
          </div>
        </div>

        {/* Main Viewer */}
        <div className="col-span-6 bg-black rounded-lg flex items-center justify-center relative">
          <div className="text-center text-gray-400">
            <div className="text-6xl mb-4">🫁</div>
            <div className="text-xl mb-2">CT Pulmonary Angiogram</div>
            <div className="text-sm">John Doe, 68M - Axial view</div>
            <div className="text-xs mt-2">AI findings highlighted in red/yellow</div>
          </div>

          {/* Simulated AI Overlays */}
          <div className="absolute top-20 left-32 w-16 h-12 border-2 border-red-500 bg-red-500/20 rounded">
            <div className="absolute -top-6 left-0 text-xs text-white bg-red-600 px-2 py-1 rounded">
              PE (92%)
            </div>
          </div>

          <div className="absolute top-40 right-24 w-20 h-16 border-2 border-yellow-500 bg-yellow-500/20 rounded">
            <div className="absolute -top-6 left-0 text-xs text-white bg-yellow-600 px-2 py-1 rounded">
              GGO (78%)
            </div>
          </div>

          {/* Voice Control */}
          <div className="absolute bottom-4 right-4">
            <button className="p-3 bg-red-600 rounded-full text-white animate-pulse">
              <Mic size={20} />
            </button>
          </div>
        </div>

        {/* Report Panel */}
        <div className="col-span-3 bg-gray-900 rounded-lg p-4 text-white">
          <h3 className="font-semibold mb-4">Clinical Report</h3>

          <textarea
            className="w-full h-40 bg-gray-800 border border-gray-700 rounded p-2 text-sm resize-none"
            placeholder="Voice dictation active... 🎤"
            defaultValue="FINDINGS:
Filling defect in right main pulmonary artery extending to segmental branches, consistent with acute pulmonary embolism.

IMPRESSION:
1. Acute pulmonary embolism, right-sided
2. Consider anticoagulation
3. Clinical correlation recommended"
          />

          <div className="flex gap-2 mt-3">
            <button className="px-3 py-1 bg-green-600 rounded text-xs">
              Sign & Send
            </button>
            <button className="px-3 py-1 bg-blue-600 rounded text-xs">
              Call Clinician
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const PathologyInterface = () => (
    <div className="h-screen flex flex-col bg-gray-950">
      {/* Header */}
      <div className="flex items-center justify-between p-4 bg-gray-900 text-white border-b border-gray-700">
        <div className="flex items-center gap-4">
          <Microscope className="text-green-400" size={24} />
          <div>
            <h1 className="text-lg font-semibold">Digital Pathology Interface</h1>
            <p className="text-sm text-gray-400">WSI-2024-0892 - Breast biopsy (12.3 GB)</p>
          </div>
        </div>

        <button
          onClick={() => setActiveDemo('landing')}
          className="px-4 py-2 bg-green-600 hover:bg-green-700 rounded text-sm"
        >
          ← Back to Demo
        </button>
      </div>

      {/* Main Content */}
      <div className="flex-1 grid grid-cols-12 gap-4 p-4">
        {/* AI Cell Counting */}
        <div className="col-span-3 bg-gray-900 rounded-lg p-4 text-white">
          <div className="flex items-center gap-2 mb-4">
            <Target className="text-blue-400" size={20} />
            <h3 className="font-semibold">AI Cell Analysis</h3>
          </div>

          <div className="space-y-4">
            <div className="p-3 bg-gray-800 rounded">
              <div className="text-sm font-medium mb-2">Total Cells Counted</div>
              <div className="text-2xl font-bold text-blue-400">2,847,392</div>
              <div className="text-xs text-gray-400">Processing complete</div>
            </div>

            <div className="p-3 bg-gray-800 rounded">
              <div className="text-sm font-medium mb-2">Ki-67 Index</div>
              <div className="text-2xl font-bold text-green-400">35.2%</div>
              <div className="text-xs text-gray-400">High proliferation</div>
            </div>

            <div className="p-3 bg-gray-800 rounded">
              <div className="text-sm font-medium mb-2">Mitotic Count</div>
              <div className="text-2xl font-bold text-yellow-400">8.2/10 HPF</div>
              <div className="text-xs text-gray-400">Grade 2 contribution</div>
            </div>

            <button className="w-full py-2 bg-blue-600 rounded text-sm">
              Generate Report
            </button>
          </div>
        </div>

        {/* Main Slide Viewer */}
        <div className="col-span-6 bg-black rounded-lg flex items-center justify-center relative">
          <div className="text-center text-gray-400">
            <div className="text-6xl mb-4">🔬</div>
            <div className="text-xl mb-2">Whole Slide Image</div>
            <div className="text-sm">H&E Stain - 20x magnification</div>
            <div className="text-xs mt-2">45,000 × 32,000 pixels (12.3 GB)</div>
          </div>

          {/* Simulated Tissue Regions */}
          <div className="absolute top-16 left-20 w-24 h-20 border-2 border-red-500 bg-red-500/20 rounded">
            <div className="absolute -top-6 left-0 text-xs text-white bg-red-600 px-2 py-1 rounded">
              Tumor (94%)
            </div>
          </div>

          <div className="absolute bottom-20 right-16 w-20 h-16 border-2 border-green-500 bg-green-500/20 rounded">
            <div className="absolute -top-6 left-0 text-xs text-white bg-green-600 px-2 py-1 rounded">
              Normal
            </div>
          </div>

          {/* Magnification Control */}
          <div className="absolute bottom-4 left-4 flex gap-2">
            <button className="px-2 py-1 bg-blue-600 rounded text-xs">4x</button>
            <button className="px-2 py-1 bg-blue-600 rounded text-xs">10x</button>
            <button className="px-2 py-1 bg-blue-800 rounded text-xs">20x</button>
            <button className="px-2 py-1 bg-gray-600 rounded text-xs">40x</button>
          </div>
        </div>

        {/* Quantification Panel */}
        <div className="col-span-3 bg-gray-900 rounded-lg p-4 text-white">
          <h3 className="font-semibold mb-4">Quantification</h3>

          <div className="space-y-4">
            <div className="p-3 bg-gray-800 rounded">
              <div className="text-sm font-medium mb-2">Nottingham Grade</div>
              <div className="text-lg font-bold">Grade 2</div>
              <div className="text-xs text-gray-400 mt-1">
                Tubules: 3, Nuclear: 2, Mitotic: 2
              </div>
            </div>

            <div className="p-3 bg-gray-800 rounded">
              <div className="text-sm font-medium mb-2">ER/PR Status</div>
              <div className="text-sm">ER: Positive (90%)</div>
              <div className="text-sm">PR: Positive (75%)</div>
            </div>

            <div className="p-3 bg-gray-800 rounded">
              <div className="text-sm font-medium mb-2">HER2 Score</div>
              <div className="text-lg font-bold">2+</div>
              <div className="text-xs text-gray-400">FISH recommended</div>
            </div>

            <button className="w-full py-2 bg-green-600 rounded text-sm">
              Consensus Review
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (activeDemo === 'radiology') return <RadiologyInterface />;
  if (activeDemo === 'pathology') return <PathologyInterface />;
  return <LandingPage />;
};

export default SimpleMedicalDemo;
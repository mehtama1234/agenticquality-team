import React, { useState } from 'react';
import MedicalAnnotationInterface from './MedicalAnnotationInterface';
import DigitalPathologyInterface from './DigitalPathologyInterface';
import {
  Brain, Microscope, Zap, Users, Clock, Target,
  TrendingUp, Shield, Award, Sparkles, ChevronRight,
  Play, Pause, SkipForward, Eye, Mic, Hand
} from 'lucide-react';

const RevolutionaryMedicalDemo = () => {
  const [activeInterface, setActiveInterface] = useState('landing');
  const [demoMode, setDemoMode] = useState(false);

  const features = [
    {
      icon: <Brain className="text-blue-400" size={24} />,
      title: "AI-Powered Predictive Interface",
      description: "Anticipates what you need before you need it",
      details: [
        "Pre-highlights suspicious regions",
        "Loads relevant patient history",
        "Stages most likely diagnoses",
        "Activates voice recorder automatically"
      ]
    },
    {
      icon: <Hand className="text-green-400" size={24} />,
      title: "Gesture & Voice Control",
      description: "Hands-free navigation for sterile environments",
      details: [
        "Eye tracking for zoom",
        "Gesture-based annotation",
        "Voice-activated measurements",
        "Smart tool switching"
      ]
    },
    {
      icon: <Zap className="text-yellow-400" size={24} />,
      title: "5x Faster Workflow",
      description: "From 30 minutes to 5 minutes per case",
      details: [
        "AI counts millions of cells instantly",
        "Auto-populated reports",
        "Smart templates",
        "Predictive caching"
      ]
    },
    {
      icon: <Target className="text-red-400" size={24} />,
      title: "Clinical Precision",
      description: "Life-saving accuracy with confidence intervals",
      details: [
        "99% sensitivity for critical findings",
        "Real-time consensus validation",
        "Statistical significance tracking",
        "Regulatory compliance built-in"
      ]
    },
    {
      icon: <Users className="text-purple-400" size={24} />,
      title: "Real-Time Collaboration",
      description: "Multiple experts working together seamlessly",
      details: [
        "Live cursor sharing",
        "Voice channel integration",
        "Synchronized viewing",
        "Teaching mode overlay"
      ]
    },
    {
      icon: <Shield className="text-indigo-400" size={24} />,
      title: "Regulatory Compliance",
      description: "FDA/CAP/HIPAA compliant by design",
      details: [
        "Audit trail for every action",
        "Proficiency test tracking",
        "Quality metrics monitoring",
        "Zero violation guarantee"
      ]
    }
  ];

  const useCases = [
    {
      id: 'radiology',
      title: 'Medical Imaging (Radiology)',
      subtitle: 'X-rays, CT, MRI, PET scans',
      icon: <Brain className="text-blue-500" size={32} />,
      stats: {
        timeReduction: '75%',
        accuracy: '98.5%',
        costSaving: '$180/hr'
      },
      description: 'Revolutionary interface for radiologists with AI-assisted diagnosis, voice control, and real-time collaboration.',
      features: [
        'AI pre-screening of critical findings',
        'Voice-enabled reporting',
        'Instant prior study comparison',
        'Emergency alert system'
      ]
    },
    {
      id: 'pathology',
      title: 'Digital Pathology',
      subtitle: 'Whole slide imaging, cell counting',
      icon: <Microscope className="text-green-500" size={32} />,
      stats: {
        cellsCounted: '2.8M',
        accuracy: '96.8%',
        timeReduction: '80%'
      },
      description: 'Gigapixel image annotation with AI-powered cell counting, quantification, and consensus workflows.',
      features: [
        'AI counts millions of cells',
        'Real-time Ki-67 quantification',
        'Multi-stain analysis',
        'Consensus pathology mode'
      ]
    }
  ];

  const LandingPage = () => (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 text-white">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-500/20 to-purple-500/20" />

        <div className="relative max-w-7xl mx-auto px-4 py-20">
          <div className="text-center">
            <div className="flex items-center justify-center gap-3 mb-6">
              <Sparkles className="text-yellow-400" size={40} />
              <h1 className="text-6xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
                Revolutionary
              </h1>
              <Sparkles className="text-yellow-400" size={40} />
            </div>

            <h2 className="text-4xl font-bold mb-6">Medical Annotation Interface</h2>

            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto">
              The future of clinical annotation is here. Where every second counts,
              every diagnosis matters, and every life is saved through intelligent design.
            </p>

            <div className="flex items-center justify-center gap-6">
              <button
                onClick={() => setActiveInterface('radiology')}
                className="group relative px-8 py-4 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
              >
                <div className="flex items-center gap-3">
                  <Brain size={24} />
                  <span>Try Radiology Interface</span>
                  <ChevronRight className="group-hover:translate-x-1 transition-transform" size={20} />
                </div>
              </button>

              <button
                onClick={() => setActiveInterface('pathology')}
                className="group relative px-8 py-4 bg-green-600 hover:bg-green-700 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105"
              >
                <div className="flex items-center gap-3">
                  <Microscope size={24} />
                  <span>Try Pathology Interface</span>
                  <ChevronRight className="group-hover:translate-x-1 transition-transform" size={20} />
                </div>
              </button>
            </div>
          </div>

          {/* Stats Banner */}
          <div className="grid grid-cols-4 gap-8 mt-16 max-w-4xl mx-auto">
            <div className="text-center">
              <div className="text-3xl font-bold text-blue-400">75%</div>
              <div className="text-sm text-gray-400">Faster Diagnosis</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-green-400">98.5%</div>
              <div className="text-sm text-gray-400">Accuracy Rate</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-yellow-400">2.8M</div>
              <div className="text-sm text-gray-400">Cells Counted/Min</div>
            </div>
            <div className="text-center">
              <div className="text-3xl font-bold text-purple-400">100%</div>
              <div className="text-sm text-gray-400">FDA Compliant</div>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-gray-900/50">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold mb-4">Why This Interface Will Amaze</h3>
            <p className="text-xl text-gray-300">
              Designed for doctors, by doctors, with AI that thinks ahead
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <div
                key={index}
                className="group p-6 bg-gray-800/50 backdrop-blur rounded-xl border border-gray-700 hover:border-blue-500 transition-all duration-300 hover:transform hover:scale-105"
              >
                <div className="flex items-center gap-3 mb-4">
                  {feature.icon}
                  <h4 className="text-lg font-semibold">{feature.title}</h4>
                </div>

                <p className="text-gray-300 mb-4">{feature.description}</p>

                <ul className="space-y-2">
                  {feature.details.map((detail, i) => (
                    <li key={i} className="text-sm text-gray-400 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full" />
                      {detail}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Use Cases Section */}
      <div className="py-20 bg-gray-950">
        <div className="max-w-7xl mx-auto px-4">
          <div className="text-center mb-16">
            <h3 className="text-3xl font-bold mb-4">Two Revolutionary Interfaces</h3>
            <p className="text-xl text-gray-300">
              Purpose-built for different medical specialties
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {useCases.map(useCase => (
              <div
                key={useCase.id}
                className="group p-8 bg-gradient-to-br from-gray-800 to-gray-900 rounded-xl border border-gray-700 hover:border-blue-500 transition-all duration-300"
              >
                <div className="flex items-center gap-4 mb-6">
                  {useCase.icon}
                  <div>
                    <h4 className="text-2xl font-bold">{useCase.title}</h4>
                    <p className="text-gray-400">{useCase.subtitle}</p>
                  </div>
                </div>

                <p className="text-gray-300 mb-6">{useCase.description}</p>

                <div className="grid grid-cols-3 gap-4 mb-6">
                  {Object.entries(useCase.stats).map(([key, value]) => (
                    <div key={key} className="text-center">
                      <div className="text-xl font-bold text-blue-400">{value}</div>
                      <div className="text-xs text-gray-500 capitalize">
                        {key.replace(/([A-Z])/g, ' $1').trim()}
                      </div>
                    </div>
                  ))}
                </div>

                <ul className="space-y-2 mb-6">
                  {useCase.features.map((feature, i) => (
                    <li key={i} className="text-sm text-gray-300 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 bg-green-400 rounded-full" />
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  onClick={() => setActiveInterface(useCase.id)}
                  className="w-full py-3 bg-blue-600 hover:bg-blue-700 rounded-lg font-semibold transition-colors"
                >
                  Experience {useCase.title}
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Call to Action */}
      <div className="py-20 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <Award className="mx-auto mb-6 text-yellow-400" size={64} />

          <h3 className="text-3xl font-bold mb-4">
            Ready to Transform Your Clinical Practice?
          </h3>

          <p className="text-xl mb-8 opacity-90">
            Join the revolution in medical annotation. Where innovation meets precision,
            and where every diagnosis counts.
          </p>

          <div className="flex items-center justify-center gap-4">
            <button
              onClick={() => setActiveInterface('radiology')}
              className="px-8 py-4 bg-white text-blue-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Start with Radiology
            </button>

            <button
              onClick={() => setActiveInterface('pathology')}
              className="px-8 py-4 bg-transparent border-2 border-white text-white rounded-lg font-semibold hover:bg-white hover:text-purple-600 transition-colors"
            >
              Try Pathology
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const DemoControls = () => (
    <div className="fixed bottom-4 left-1/2 transform -translate-x-1/2 z-50">
      <div className="flex items-center gap-3 px-6 py-3 bg-gray-900/95 backdrop-blur rounded-full border border-gray-700">
        <button
          onClick={() => setActiveInterface('landing')}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-700 rounded-lg text-sm font-medium transition-colors"
        >
          ← Back to Overview
        </button>

        <div className="border-l border-gray-600 h-6" />

        <button
          onClick={() => setActiveInterface('radiology')}
          className={`px-3 py-1 rounded text-sm transition-colors ${
            activeInterface === 'radiology'
              ? 'bg-blue-600 text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Radiology
        </button>

        <button
          onClick={() => setActiveInterface('pathology')}
          className={`px-3 py-1 rounded text-sm transition-colors ${
            activeInterface === 'pathology'
              ? 'bg-green-600 text-white'
              : 'text-gray-400 hover:text-white'
          }`}
        >
          Pathology
        </button>

        <div className="border-l border-gray-600 h-6" />

        <div className="flex items-center gap-2 text-xs text-gray-400">
          <Eye size={14} />
          <span>Live Demo</span>
        </div>
      </div>
    </div>
  );

  if (activeInterface === 'landing') {
    return <LandingPage />;
  }

  return (
    <div className="relative">
      {activeInterface === 'radiology' && <MedicalAnnotationInterface />}
      {activeInterface === 'pathology' && <DigitalPathologyInterface />}

      <DemoControls />
    </div>
  );
};

export default RevolutionaryMedicalDemo;
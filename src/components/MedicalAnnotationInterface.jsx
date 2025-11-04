import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ZoomIn, ZoomOut, RotateCw, Maximize, Minimize,
  Mic, MicOff, Eye, Brain, Ruler, PenTool,
  MousePointer, Move, Circle, Square, ArrowRight,
  Clock, AlertTriangle, CheckCircle, Users,
  Volume2, Play, Pause, SkipForward, Rewind,
  Layers, GitCompare, Settings, HelpCircle, Save
} from 'lucide-react';

const MedicalAnnotationInterface = () => {
  // Core State Management
  const [currentCase, setCurrentCase] = useState(null);
  const [viewMode, setViewMode] = useState('zen'); // 'zen' | 'power' | 'collaborative'
  const [isVoiceActive, setIsVoiceActive] = useState(false);
  const [aiFindings, setAiFindings] = useState([]);
  const [annotations, setAnnotations] = useState([]);
  const [selectedTool, setSelectedTool] = useState('select');
  const [zoomLevel, setZoomLevel] = useState(1);
  const [isCollaborating, setIsCollaborating] = useState(false);

  // Advanced State
  const [gestureMode, setGestureMode] = useState(false);
  const [contextBubble, setContextBubble] = useState(null);
  const [reportDraft, setReportDraft] = useState('');
  const [timelinePosition, setTimelinePosition] = useState(100); // Latest study

  const canvasRef = useRef(null);
  const voiceRef = useRef(null);

  // Simulated case data
  useEffect(() => {
    setCurrentCase({
      id: 'RAD-2024-1847',
      type: 'CT Pulmonary Angiogram',
      patient: 'John Doe, 68M',
      urgency: 'STAT',
      indication: 'Possible Pulmonary Embolism',
      history: 'Shortness of breath, D-dimer positive, chest pain',
      imageUrl: '/api/dicom/RAD-2024-1847/current',
      priorStudies: [
        { date: '2024-01-15', type: 'Chest X-ray' },
        { date: '2023-08-22', type: 'CT Chest' },
        { date: '2023-02-11', type: 'Chest X-ray' }
      ],
      aiAnalysis: {
        processing: false,
        confidence: 0.92,
        findings: [
          {
            id: 1,
            type: 'Filling defect',
            location: 'Right main pulmonary artery',
            confidence: 0.92,
            severity: 'critical',
            coordinates: { x: 320, y: 240, width: 45, height: 30 },
            measurements: { length: '2.3cm', width: '1.2cm' },
            hounsfield: 42
          },
          {
            id: 2,
            type: 'Ground glass opacities',
            location: 'RUL posterior segment',
            confidence: 0.78,
            severity: 'moderate',
            coordinates: { x: 180, y: 160, width: 60, height: 40 },
            measurements: { area: '3.2cm²' }
          },
          {
            id: 3,
            type: 'Cardiomegaly',
            location: 'Cardiac silhouette',
            confidence: 0.45,
            severity: 'mild',
            coordinates: { x: 250, y: 300, width: 120, height: 80 },
            measurements: { ctr: '0.52' }
          }
        ]
      }
    });
  }, []);

  // Voice Recognition Setup
  useEffect(() => {
    if ('webkitSpeechRecognition' in window) {
      const recognition = new window.webkitSpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;

      recognition.onresult = (event) => {
        const transcript = Array.from(event.results)
          .map(result => result[0].transcript)
          .join('');

        handleVoiceCommand(transcript);
      };

      voiceRef.current = recognition;
    }
  }, []);

  // Voice Command Handler
  const handleVoiceCommand = useCallback((transcript) => {
    const command = transcript.toLowerCase();

    if (command.includes('suspicious') || command.includes('abnormal')) {
      // Auto-create annotation at current cursor position
      addAnnotation('suspicious', 'voice');
    } else if (command.includes('measure')) {
      setSelectedTool('ruler');
    } else if (command.includes('next case')) {
      // Load next case
    } else if (command.includes('compare to prior')) {
      setViewMode('comparison');
    } else if (command.includes('standard pe positive')) {
      generateStandardReport('pe_positive');
    }

    // Add to report draft
    setReportDraft(prev => prev + ' ' + transcript);
  }, []);

  // Gesture Handlers
  const handleGesture = useCallback((gestureType, data) => {
    switch (gestureType) {
      case 'pinch_zoom':
        setZoomLevel(prev => Math.max(0.1, Math.min(5, prev * data.scale)));
        break;
      case 'two_finger_swipe_right':
        // Next case
        break;
      case 'three_finger_tap':
        // Show AI suggestions
        setContextBubble({ type: 'ai_suggestions', visible: true });
        break;
      case 'draw_circle':
        addAnnotation('circle', data);
        break;
    }
  }, []);

  const addAnnotation = (type, data) => {
    const newAnnotation = {
      id: Date.now(),
      type,
      coordinates: data?.coordinates || { x: 200, y: 200 },
      timestamp: new Date(),
      annotator: 'current_user',
      confidence: data?.confidence || 1.0
    };

    setAnnotations(prev => [...prev, newAnnotation]);
  };

  const generateStandardReport = (template) => {
    const templates = {
      pe_positive: `FINDINGS:
Filling defect in right main pulmonary artery extending to segmental branches, consistent with acute pulmonary embolism.

IMPRESSION:
1. Acute pulmonary embolism, right-sided
2. Consider anticoagulation
3. Clinical correlation recommended`
    };

    setReportDraft(templates[template] || '');
  };

  // Smart Context Bubble Component
  const ContextBubble = ({ finding, position }) => {
    if (!finding) return null;

    return (
      <div
        className="absolute z-50 bg-gray-900 text-white p-3 rounded-lg shadow-xl border border-gray-700 min-w-64"
        style={{ left: position?.x || 0, top: position?.y || 0 }}
      >
        <div className="text-sm font-semibold text-blue-400 mb-2">
          AI Analysis - {(finding.confidence * 100).toFixed(0)}% confidence
        </div>

        <div className="space-y-2 text-sm">
          <div>📊 <span className="text-green-400">{finding.type}</span></div>
          <div>📍 {finding.location}</div>
          {finding.measurements && (
            <div>📏 {Object.entries(finding.measurements).map(([key, value]) => (
              <span key={key} className="mr-2">{key}: {value}</span>
            ))}</div>
          )}
          {finding.hounsfield && (
            <div>🔬 Hounsfield: {finding.hounsfield} HU</div>
          )}
        </div>

        <div className="flex gap-2 mt-3">
          <button className="px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-xs">
            Accept
          </button>
          <button className="px-2 py-1 bg-yellow-600 hover:bg-yellow-700 rounded text-xs">
            Modify
          </button>
          <button className="px-2 py-1 bg-gray-600 hover:bg-gray-700 rounded text-xs">
            Reject
          </button>
        </div>
      </div>
    );
  };

  // AI Assistant Panel Component
  const AIAssistantPanel = () => (
    <div className="bg-gray-900 text-white p-4 rounded-lg border border-gray-700">
      <div className="flex items-center gap-2 mb-4">
        <Brain className="text-blue-400" size={20} />
        <h3 className="font-semibold">AI Assistant</h3>
        {currentCase?.aiAnalysis?.processing && (
          <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      <div className="space-y-3">
        {currentCase?.aiAnalysis?.findings?.map((finding, index) => (
          <div
            key={finding.id}
            className="p-3 bg-gray-800 rounded border border-gray-700 hover:border-blue-500 cursor-pointer transition-colors"
            onMouseEnter={() => setContextBubble({ finding, visible: true })}
            onMouseLeave={() => setContextBubble(null)}
          >
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className={`w-2 h-2 rounded-full ${
                  finding.severity === 'critical' ? 'bg-red-500' :
                  finding.severity === 'moderate' ? 'bg-yellow-500' : 'bg-green-500'
                }`} />
                <span className="text-sm font-medium">{finding.type}</span>
              </div>
              <span className="text-xs text-gray-400">{(finding.confidence * 100).toFixed(0)}%</span>
            </div>

            <div className="text-xs text-gray-300 mb-2">{finding.location}</div>

            <div className="flex gap-2">
              <button className="px-2 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs">
                View
              </button>
              <button className="px-2 py-1 bg-green-600 hover:bg-green-700 rounded text-xs">
                Accept
              </button>
              <button className="px-2 py-1 bg-gray-600 hover:bg-gray-700 rounded text-xs">
                Modify
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-4 p-3 bg-blue-900/30 rounded border border-blue-700">
        <div className="flex items-center gap-2 text-blue-400 text-sm mb-1">
          <AlertTriangle size={16} />
          Suggested Protocol
        </div>
        <div className="text-sm">PE Protocol recommended</div>
      </div>
    </div>
  );

  // Smart Toolbar Component
  const SmartToolbar = () => {
    const tools = [
      { id: 'select', icon: MousePointer, label: 'Select' },
      { id: 'zoom', icon: ZoomIn, label: 'Zoom' },
      { id: 'measure', icon: Ruler, label: 'Measure' },
      { id: 'annotate', icon: PenTool, label: 'Annotate' },
      { id: 'circle', icon: Circle, label: 'Circle' },
      { id: 'square', icon: Square, label: 'Rectangle' }
    ];

    return (
      <div className="flex gap-2 p-2 bg-gray-900/90 backdrop-blur rounded-lg border border-gray-700">
        {tools.map(tool => (
          <button
            key={tool.id}
            onClick={() => setSelectedTool(tool.id)}
            className={`p-2 rounded transition-colors ${
              selectedTool === tool.id
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
            title={tool.label}
          >
            <tool.icon size={20} />
          </button>
        ))}
      </div>
    );
  };

  // Voice Controls Component
  const VoiceControls = () => (
    <div className="flex items-center gap-2 p-2 bg-gray-900/90 backdrop-blur rounded-lg border border-gray-700">
      <button
        onClick={() => {
          setIsVoiceActive(!isVoiceActive);
          if (!isVoiceActive) {
            voiceRef.current?.start();
          } else {
            voiceRef.current?.stop();
          }
        }}
        className={`p-2 rounded transition-colors ${
          isVoiceActive
            ? 'bg-red-600 text-white animate-pulse'
            : 'text-gray-400 hover:text-white hover:bg-gray-700'
        }`}
      >
        {isVoiceActive ? <Mic size={20} /> : <MicOff size={20} />}
      </button>

      <div className="text-xs text-gray-400">
        {isVoiceActive ? 'Listening...' : 'Voice inactive'}
      </div>
    </div>
  );

  // Case Timeline Component
  const CaseTimeline = () => (
    <div className="bg-gray-900 text-white p-4 rounded-lg border border-gray-700">
      <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
        <Clock size={16} />
        Patient Timeline
      </h4>

      <div className="space-y-2 mb-4">
        {currentCase?.priorStudies?.map((study, index) => (
          <div
            key={index}
            className="flex items-center justify-between p-2 bg-gray-800 rounded cursor-pointer hover:bg-gray-700"
          >
            <div>
              <div className="text-sm">{study.type}</div>
              <div className="text-xs text-gray-400">{study.date}</div>
            </div>
            <GitCompare size={16} className="text-blue-400" />
          </div>
        ))}
      </div>

      <div className="relative">
        <div className="text-xs text-gray-400 mb-2">Time Travel</div>
        <input
          type="range"
          min="0"
          max="100"
          value={timelinePosition}
          onChange={(e) => setTimelinePosition(e.target.value)}
          className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer"
        />
        <div className="flex justify-between text-xs text-gray-500 mt-1">
          <span>2020</span>
          <span>2024</span>
        </div>
      </div>
    </div>
  );

  // Report Panel Component
  const ReportPanel = () => (
    <div className="bg-gray-900 text-white p-4 rounded-lg border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-sm font-semibold">Clinical Report</h4>
        <div className="flex gap-2">
          <button className="p-1 text-gray-400 hover:text-white">
            <Volume2 size={16} />
          </button>
          <button className="p-1 text-gray-400 hover:text-white">
            <Save size={16} />
          </button>
        </div>
      </div>

      <textarea
        value={reportDraft}
        onChange={(e) => setReportDraft(e.target.value)}
        placeholder="Start dictating or typing your report..."
        className="w-full h-40 bg-gray-800 border border-gray-700 rounded p-2 text-sm resize-none focus:border-blue-500 focus:outline-none"
      />

      <div className="flex gap-2 mt-3">
        <button className="px-3 py-1 bg-blue-600 hover:bg-blue-700 rounded text-xs">
          Generate Standard Report
        </button>
        <button className="px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-xs">
          Sign & Send
        </button>
      </div>
    </div>
  );

  // Collaborative Features Component
  const CollaborativePanel = () => (
    <div className="bg-gray-900 text-white p-4 rounded-lg border border-gray-700">
      <div className="flex items-center gap-2 mb-4">
        <Users className="text-green-400" size={16} />
        <h4 className="text-sm font-semibold">Live Collaboration</h4>
        <div className="w-2 h-2 bg-green-400 rounded-full" />
      </div>

      <div className="space-y-3">
        <div className="flex items-center gap-3 p-2 bg-gray-800 rounded">
          <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-xs">
            DJ
          </div>
          <div>
            <div className="text-sm">Dr. Johnson</div>
            <div className="text-xs text-gray-400">Viewing with you</div>
          </div>
          <Volume2 size={16} className="text-green-400" />
        </div>

        <div className="p-3 bg-blue-900/30 rounded border border-blue-700">
          <div className="text-xs text-blue-400 mb-1">Dr. Johnson</div>
          <div className="text-sm">"Notice the irregular margins here"</div>
        </div>

        <div className="space-y-1">
          <div className="text-xs text-gray-400">Shared Notes:</div>
          <div className="text-sm">• Spiculated margins concerning</div>
          <div className="text-sm">• Recommend biopsy</div>
        </div>
      </div>
    </div>
  );

  // Main Image Viewer Component
  const ImageViewer = () => (
    <div className="relative flex-1 bg-black rounded-lg overflow-hidden">
      {/* Main medical image would go here */}
      <div className="w-full h-full flex items-center justify-center bg-gray-900">
        <div className="text-center text-gray-400">
          <div className="text-xl mb-2">🫁</div>
          <div>DICOM Viewer</div>
          <div className="text-sm">{currentCase?.type}</div>
          <div className="text-xs mt-2">Zoom: {(zoomLevel * 100).toFixed(0)}%</div>
        </div>
      </div>

      {/* AI Findings Overlay */}
      {currentCase?.aiAnalysis?.findings?.map(finding => (
        <div
          key={finding.id}
          className={`absolute border-2 cursor-pointer transition-all ${
            finding.severity === 'critical' ? 'border-red-500' :
            finding.severity === 'moderate' ? 'border-yellow-500' : 'border-green-500'
          }`}
          style={{
            left: finding.coordinates.x,
            top: finding.coordinates.y,
            width: finding.coordinates.width,
            height: finding.coordinates.height,
            transform: `scale(${zoomLevel})`
          }}
          onMouseEnter={() => setContextBubble({
            finding,
            position: { x: finding.coordinates.x, y: finding.coordinates.y - 100 },
            visible: true
          })}
          onMouseLeave={() => setContextBubble(null)}
        >
          <div className={`w-full h-full bg-current opacity-20`} />
          <div className="absolute -top-6 left-0 text-xs text-white bg-black/70 px-2 py-1 rounded">
            {(finding.confidence * 100).toFixed(0)}%
          </div>
        </div>
      ))}

      {/* Context Bubble */}
      {contextBubble?.visible && (
        <ContextBubble
          finding={contextBubble.finding}
          position={contextBubble.position}
        />
      )}

      {/* Floating Toolbar */}
      <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
        <SmartToolbar />
      </div>

      {/* Voice Controls */}
      <div className="absolute top-4 right-4">
        <VoiceControls />
      </div>
    </div>
  );

  // Status Bar Component
  const StatusBar = () => (
    <div className={`h-1 w-full transition-colors ${
      currentCase?.urgency === 'STAT' ? 'bg-red-500' :
      currentCase?.urgency === 'URGENT' ? 'bg-yellow-500' : 'bg-green-500'
    }`} />
  );

  // Case Header Component
  const CaseHeader = () => (
    <div className="flex items-center justify-between p-4 bg-gray-900 text-white border-b border-gray-700">
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">{currentCase?.id}</span>
            <span className={`px-2 py-1 rounded text-xs font-medium ${
              currentCase?.urgency === 'STAT' ? 'bg-red-600' :
              currentCase?.urgency === 'URGENT' ? 'bg-yellow-600' : 'bg-blue-600'
            }`}>
              {currentCase?.urgency}
            </span>
          </div>
          <div className="text-sm text-gray-400">{currentCase?.type}</div>
        </div>

        <div>
          <div className="text-sm">{currentCase?.patient}</div>
          <div className="text-xs text-gray-400">{currentCase?.indication}</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setViewMode(viewMode === 'zen' ? 'power' : 'zen')}
          className="p-2 text-gray-400 hover:text-white"
        >
          {viewMode === 'zen' ? <Maximize size={20} /> : <Minimize size={20} />}
        </button>

        <button
          onClick={() => setIsCollaborating(!isCollaborating)}
          className="p-2 text-gray-400 hover:text-white"
        >
          <Users size={20} />
        </button>

        <button className="p-2 text-gray-400 hover:text-white">
          <Settings size={20} />
        </button>
      </div>
    </div>
  );

  // Layout Renderer
  const renderLayout = () => {
    if (viewMode === 'zen') {
      return (
        <div className="flex-1 relative">
          <ImageViewer />
        </div>
      );
    }

    if (viewMode === 'power') {
      return (
        <div className="flex-1 grid grid-cols-12 gap-4 p-4">
          {/* Prior Studies */}
          <div className="col-span-2">
            <CaseTimeline />
          </div>

          {/* Main Viewer */}
          <div className="col-span-7">
            <ImageViewer />
          </div>

          {/* AI Assistant */}
          <div className="col-span-3 space-y-4">
            <AIAssistantPanel />

            {isCollaborating && <CollaborativePanel />}

            <ReportPanel />
          </div>
        </div>
      );
    }

    return <ImageViewer />;
  };

  if (!currentCase) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <div className="text-xl mb-2">Loading case...</div>
          <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-950">
      <StatusBar />
      <CaseHeader />
      {renderLayout()}
    </div>
  );
};

export default MedicalAnnotationInterface;
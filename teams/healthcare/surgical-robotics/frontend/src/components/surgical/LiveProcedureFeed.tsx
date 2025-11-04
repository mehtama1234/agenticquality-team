import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Eye,
  Activity,
  AlertTriangle,
  CheckCircle,
  HelpCircle,
  Scissors,
  Target
} from 'lucide-react';

interface InstrumentDetection {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  type: 'laparoscope' | 'grasper' | 'cautery' | 'suction';
  status: 'optimal' | 'suboptimal' | 'concerning';
}

interface LiveProcedureFeedProps {
  className?: string;
}

// EXACT copy of design patterns from WorkflowShowcase
export const LiveProcedureFeed: React.FC<LiveProcedureFeedProps> = ({ className = '' }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [instrumentDetections, setInstrumentDetections] = useState<InstrumentDetection[]>([
    { id: '1', x: 150, y: 200, width: 40, height: 60, confidence: 0.98, type: 'laparoscope', status: 'optimal' },
    { id: '2', x: 220, y: 180, width: 35, height: 55, confidence: 0.96, type: 'grasper', status: 'optimal' },
    { id: '3', x: 300, y: 165, width: 38, height: 58, confidence: 0.97, type: 'cautery', status: 'optimal' },
    { id: '4', x: 180, y: 190, width: 32, height: 52, confidence: 0.95, type: 'suction', status: 'optimal' }
  ]);

  const videoRef = useRef<HTMLDivElement>(null);

  // Simulate live instrument detection updates
  useEffect(() => {
    const interval = setInterval(() => {
      setInstrumentDetections(prev => prev.map(instrument => ({
        ...instrument,
        confidence: Math.max(0.85, Math.min(1, instrument.confidence + (Math.random() - 0.5) * 0.05))
      })));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getInstrumentColor = (status: string) => {
    switch (status) {
      case 'optimal': return 'border-green-400 bg-green-50';
      case 'suboptimal': return 'border-yellow-400 bg-yellow-50';
      case 'concerning': return 'border-red-400 bg-red-50';
      default: return 'border-gray-400 bg-gray-50';
    }
  };

  const getInstrumentIcon = (type: string) => {
    switch (type) {
      case 'laparoscope': return <Eye className="w-3 h-3 text-blue-600" />;
      case 'grasper': return <Target className="w-3 h-3 text-green-600" />;
      case 'cautery': return <Activity className="w-3 h-3 text-orange-600" />;
      case 'suction': return <Scissors className="w-3 h-3 text-purple-600" />;
      default: return <Activity className="w-3 h-3 text-gray-600" />;
    }
  };

  const togglePlay = () => setIsPlaying(!isPlaying);
  const toggleMute = () => setIsMuted(!isMuted);
  const toggleFullscreen = () => setIsFullscreen(!isFullscreen);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-white rounded-xl shadow-lg border border-gray-200 overflow-hidden ${className}`}
    >
      {/* Header */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-blue-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Eye className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <h3 className="font-semibold text-gray-900">Live Procedure Feed</h3>
              <p className="text-sm text-gray-600">OR 1 - Laparoscopic Surgery</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-xs text-gray-600 font-medium">LIVE</span>
            </div>
            <div className="group relative">
              <HelpCircle className="w-4 h-4 text-gray-400 cursor-help" />
              <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-50">
                <div className="bg-gray-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                  Real-time surgical instrument tracking
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Container */}
      <div
        ref={videoRef}
        className="relative bg-gradient-to-br from-gray-900 to-gray-800 aspect-video overflow-hidden"
      >
        {/* Mock surgical scene background */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-900/30 to-green-900/30"></div>

        {/* Simulated surgical cavity */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-80 h-60 bg-gradient-to-br from-red-900/40 to-pink-900/40 rounded-full blur-sm"></div>

        {/* Instrument Detection Overlays */}
        <AnimatePresence>
          {instrumentDetections.map((instrument) => (
            <motion.div
              key={instrument.id}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className={`absolute border-2 rounded-lg ${getInstrumentColor(instrument.status)}`}
              style={{
                left: instrument.x,
                top: instrument.y,
                width: instrument.width,
                height: instrument.height,
              }}
            >
              {/* Instrument label */}
              <div className="absolute -top-8 left-0 bg-white rounded-md px-2 py-1 shadow-md border">
                <div className="flex items-center gap-1">
                  {getInstrumentIcon(instrument.type)}
                  <span className="text-xs font-medium text-gray-700 capitalize">
                    {instrument.type}
                  </span>
                  <span className="text-xs text-gray-500">
                    {Math.round(instrument.confidence * 100)}%
                  </span>
                </div>
              </div>

              {/* Status indicator */}
              <div className="absolute -bottom-6 left-0">
                <div className={`px-2 py-1 rounded text-xs font-medium ${
                  instrument.status === 'optimal' ? 'bg-green-100 text-green-700' :
                  instrument.status === 'suboptimal' ? 'bg-yellow-100 text-yellow-700' :
                  'bg-red-100 text-red-700'
                }`}>
                  {instrument.status}
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>

        {/* Controls Overlay */}
        <div className="absolute bottom-4 left-4 right-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <button
              onClick={togglePlay}
              className="p-2 bg-white/90 hover:bg-white rounded-lg shadow-md transition-colors"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 text-gray-700" />
              ) : (
                <Play className="w-4 h-4 text-gray-700" />
              )}
            </button>
            <button
              onClick={toggleMute}
              className="p-2 bg-white/90 hover:bg-white rounded-lg shadow-md transition-colors"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-gray-700" />
              ) : (
                <Volume2 className="w-4 h-4 text-gray-700" />
              )}
            </button>
          </div>

          <div className="flex items-center gap-2">
            <div className="px-3 py-1 bg-white/90 rounded-lg shadow-md">
              <span className="text-sm font-medium text-gray-700">
                {instrumentDetections.length} instruments tracked
              </span>
            </div>
            <button
              onClick={toggleFullscreen}
              className="p-2 bg-white/90 hover:bg-white rounded-lg shadow-md transition-colors"
            >
              <Maximize2 className="w-4 h-4 text-gray-700" />
            </button>
          </div>
        </div>

        {/* Procedure Status */}
        <div className="absolute top-4 right-4">
          <div className="bg-white/90 rounded-lg shadow-md px-3 py-2">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-600" />
              <span className="text-sm font-medium text-gray-700">Procedure Active</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="px-6 py-4 bg-gray-50 border-t border-gray-200">
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-lg font-semibold text-purple-600">96.8%</div>
            <div className="text-xs text-gray-600">Precision</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-green-600">{instrumentDetections.length}</div>
            <div className="text-xs text-gray-600">Instruments</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-blue-600">42min</div>
            <div className="text-xs text-gray-600">Duration</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-semibold text-orange-600">Low</div>
            <div className="text-xs text-gray-600">Risk Level</div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
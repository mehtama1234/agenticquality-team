import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Play,
  Pause,
  Volume2,
  VolumeX,
  Maximize2,
  Eye,
  Shield,
  Activity,
  AlertTriangle,
  CheckCircle,
  HelpCircle
} from 'lucide-react';

interface FaceDetection {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  confidence: number;
  status: 'safe' | 'threat' | 'unknown';
}

interface LiveVideoFeedProps {
  className?: string;
}

// EXACT copy of design patterns from WorkflowShowcase
export const LiveVideoFeed: React.FC<LiveVideoFeedProps> = ({ className = '' }) => {
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [faceDetections, setFaceDetections] = useState<FaceDetection[]>([
    { id: '1', x: 120, y: 80, width: 80, height: 100, confidence: 0.94, status: 'safe' },
    { id: '2', x: 280, y: 140, width: 75, height: 95, confidence: 0.87, status: 'unknown' },
    { id: '3', x: 180, y: 200, width: 70, height: 90, confidence: 0.98, status: 'threat' }
  ]);

  const videoRef = useRef<HTMLDivElement>(null);

  // Simulate live face detection updates
  useEffect(() => {
    const interval = setInterval(() => {
      setFaceDetections(prev => prev.map(face => ({
        ...face,
        confidence: Math.max(0.5, Math.min(1, face.confidence + (Math.random() - 0.5) * 0.1))
      })));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const getFaceStatusColor = (status: string) => {
    switch (status) {
      case 'safe': return 'border-purple-300 bg-purple-50';
      case 'threat': return 'border-purple-600 bg-purple-100';
      default: return 'border-purple-500 bg-purple-50';
    }
  };

  const getFaceStatusIcon = (status: string) => {
    switch (status) {
      case 'safe': return <CheckCircle className="w-3 h-3 text-purple-500" />;
      case 'threat': return <AlertTriangle className="w-3 h-3 text-purple-700" />;
      default: return <Eye className="w-3 h-3 text-purple-600" />;
    }
  };

  return (
    <motion.div
      className={`
        bg-white rounded-xl border shadow-sm
        border-purple-200 bg-gradient-to-br from-purple-50 to-white
        ${className}
      `}
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Header - EXACT copy from ClarityMetric */}
      <div className="p-4 border-b border-purple-200">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
              <Eye className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-gray-900">Live Video Feed</h3>
                <div className="group relative">
                  <HelpCircle className="w-4 h-4 text-purple-400 cursor-help" />
                  <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50">
                    <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                      Watch live camera footage with automatic face detection
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-xs text-gray-500">Who's in the camera view right now</p>
            </div>
          </div>

          {/* Status badge */}
          <div className="group relative inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-white bg-purple-600">
            <Activity className="w-3 h-3" />
            <span>LIVE</span>
            <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-50">
              <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                <CheckCircle className="w-3 h-3 mr-1 inline" /> Camera is recording right now
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Video Container */}
      <div className="p-4">
        <div
          ref={videoRef}
          className="relative w-full h-64 bg-gray-900 rounded-lg overflow-hidden"
        >
          {/* Simulated video background */}
          <div className="absolute inset-0 bg-gradient-to-br from-gray-800 to-gray-900" />

          {/* Animated background pattern - EXACT copy from WorkflowShowcase */}
          <div className="absolute inset-0 opacity-10">
            <motion.div
              className="absolute inset-0"
              style={{
                backgroundImage: `radial-gradient(circle at 2px 2px, #9333ea 1px, transparent 1px)`,
                backgroundSize: '32px 32px',
              }}
              animate={{
                backgroundPosition: ['0px 0px', '32px 32px']
              }}
              transition={{
                duration: 10,
                repeat: Infinity,
                ease: 'linear'
              }}
            />
          </div>

          {/* Face Detection Overlays */}
          <AnimatePresence>
            {faceDetections.map((face) => (
              <motion.div
                key={face.id}
                className={`absolute border-2 ${getFaceStatusColor(face.status)} rounded`}
                style={{
                  left: `${face.x}px`,
                  top: `${face.y}px`,
                  width: `${face.width}px`,
                  height: `${face.height}px`,
                }}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{
                  opacity: 1,
                  scale: 1,
                  borderColor: face.status === 'threat' ? '#7c3aed' : face.status === 'safe' ? '#a855f7' : '#9333ea'
                }}
                transition={{ duration: 0.3 }}
              >
                {/* Face ID and confidence */}
                <div className="absolute -top-6 left-0 flex items-center gap-1 text-xs">
                  {getFaceStatusIcon(face.status)}
                  <span className="text-white bg-black bg-opacity-70 px-1 rounded">
                    {(face.confidence * 100).toFixed(0)}%
                  </span>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {/* Video Controls */}
          <div className="absolute bottom-4 left-4 right-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <motion.button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-8 h-8 rounded-lg bg-white bg-opacity-20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-opacity-30 transition-all"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </motion.button>

                <motion.button
                  onClick={() => setIsMuted(!isMuted)}
                  className="w-8 h-8 rounded-lg bg-white bg-opacity-20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-opacity-30 transition-all"
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                </motion.button>
              </div>

              <motion.button
                onClick={() => setIsFullscreen(!isFullscreen)}
                className="w-8 h-8 rounded-lg bg-white bg-opacity-20 backdrop-blur-sm flex items-center justify-center text-white hover:bg-opacity-30 transition-all"
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <Maximize2 className="w-4 h-4" />
              </motion.button>
            </div>
          </div>
        </div>

        {/* Detection Summary - EXACT purple box style from WorkflowShowcase */}
        <div className="mt-4 bg-purple-50 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-5 h-5 text-purple-600" />
            <div className="flex items-center gap-2">
              <h4 className="font-semibold text-purple-900">Active Detections</h4>
              <div className="group relative">
                <HelpCircle className="w-4 h-4 text-purple-500 cursor-help" />
                <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50">
                  <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                    People the camera can see right now
                  </div>
                </div>
              </div>
            </div>
            <span className="text-xs bg-purple-200 text-purple-800 px-2 py-0.5 rounded-full">
              {faceDetections.length} people spotted
            </span>
          </div>

          <div className="space-y-2">
            {faceDetections.map((face, idx) => (
              <motion.div
                key={face.id}
                className="bg-white rounded-lg p-3 border border-purple-200"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
              >
                <div className="flex items-start gap-3">
                  <div className="w-8 h-8 rounded-lg bg-purple-100 flex items-center justify-center flex-shrink-0">
                    <span className="text-sm font-semibold text-purple-700">
                      {idx + 1}
                    </span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <div className="group relative">
                        <p className="text-sm font-medium text-gray-900 cursor-help">
                          Person #{face.id}
                        </p>
                        <div className="absolute bottom-full left-0 mb-2 hidden group-hover:block z-50">
                          <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                            Someone the camera found in the video
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {getFaceStatusIcon(face.status)}
                        <div className="group relative">
                          <span className="text-sm font-semibold cursor-help">
                            {(face.confidence * 100).toFixed(1)}%
                          </span>
                          <div className="absolute bottom-full right-0 mb-2 hidden group-hover:block z-50">
                            <div className="bg-purple-900 text-white text-xs rounded-lg px-3 py-2 whitespace-nowrap">
                              How sure the camera is about this person
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="mt-1 flex items-center gap-4 text-xs">
                      <span className="text-purple-600">
                        ✓ Watching now
                      </span>
                      <span className="text-gray-500">
                        {face.status === 'threat' ? (
                          <><AlertTriangle className="w-3 h-3 mr-1 inline" /> Needs attention</>
                        ) : (
                          <><CheckCircle className="w-3 h-3 mr-1 inline" /> All good</>
                        )}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  );
};
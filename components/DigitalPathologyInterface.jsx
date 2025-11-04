import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  ZoomIn, ZoomOut, RotateCw, Grid, Layers, Target,
  Microscope, Calculator, Eye, Brush, Eraser,
  Play, Pause, SkipForward, Rewind, Volume2,
  Activity, TrendingUp, Hash, Percent, Ruler,
  Palette, Beaker, FlaskConical, Cpu, Brain,
  Users, MessageSquare, Clock, AlertTriangle,
  CheckCircle, Save, Download, Share, Settings
} from 'lucide-react';

const DigitalPathologyInterface = () => {
  // Core State
  const [currentSlide, setCurrentSlide] = useState(null);
  const [magnification, setMagnification] = useState(20); // 4x, 10x, 20x, 40x
  const [viewPosition, setViewPosition] = useState({ x: 0, y: 0 });
  const [selectedStain, setSelectedStain] = useState('H&E');

  // Annotation State
  const [cellAnnotations, setCellAnnotations] = useState([]);
  const [regionAnnotations, setRegionAnnotations] = useState([]);
  const [quantificationResults, setQuantificationResults] = useState({});
  const [selectedTool, setSelectedTool] = useState('navigate');

  // AI Integration
  const [aiCellCounting, setAiCellCounting] = useState({ status: 'idle', count: 0 });
  const [aiRegionSegmentation, setAiRegionSegmentation] = useState([]);
  const [smartAnnotationMode, setSmartAnnotationMode] = useState(true);

  // Collaboration
  const [activePathologists, setActivePathologists] = useState([]);
  const [consensusMode, setConsensusMode] = useState(false);

  // Performance
  const [tileCache, setTileCache] = useState(new Map());
  const [streamingStatus, setStreamingStatus] = useState('ready');

  const canvasRef = useRef(null);
  const streamingRef = useRef(null);

  // Initialize slide data
  useEffect(() => {
    setCurrentSlide({
      id: 'WSI-2024-0892',
      patient: 'Sarah Johnson, 45F',
      specimen: 'Breast biopsy, right upper outer quadrant',
      staining: ['H&E', 'Ki-67', 'ER', 'PR', 'HER2'],
      dimensions: { width: 45000, height: 32000 }, // Gigapixel
      fileSize: '12.3 GB',
      scanDate: '2024-10-05',
      priority: 'routine',
      diagnosis: {
        primary: 'Invasive ductal carcinoma',
        grade: null, // To be determined
        stage: null,
        markers: {}
      },
      aiPreAnalysis: {
        tissueDetection: { confidence: 0.98, area: '85%' },
        tumorRegions: [
          { id: 1, type: 'invasive', confidence: 0.94, area: 2400 },
          { id: 2, type: 'dcis', confidence: 0.87, area: 1200 }
        ],
        cellCounts: {
          total: 2847392,
          tumor: 892471,
          normal: 1654821,
          inflammatory: 300100
        },
        quantification: {
          ki67: { processing: true, estimated: 35.2 },
          her2: { processing: false, score: null },
          mitotic: { count: 14, per10hpf: 8.2 }
        }
      }
    });
  }, []);

  // Streaming Tile Manager for Gigapixel Images
  const TileManager = {
    getTile: useCallback(async (x, y, zoom) => {
      const tileKey = `${x}_${y}_${zoom}`;

      if (tileCache.has(tileKey)) {
        return tileCache.get(tileKey);
      }

      setStreamingStatus('loading');

      // Simulate tile loading
      return new Promise(resolve => {
        setTimeout(() => {
          const tile = {
            id: tileKey,
            x, y, zoom,
            imageData: `tile_${tileKey}.jpg`,
            cellData: generateCellData(x, y, zoom)
          };

          setTileCache(prev => new Map(prev.set(tileKey, tile)));
          setStreamingStatus('ready');
          resolve(tile);
        }, 100);
      });
    }, [tileCache]),

    prefetchSurrounding: useCallback((centerX, centerY, zoom) => {
      // Prefetch 8 surrounding tiles
      const offsets = [
        [-1, -1], [0, -1], [1, -1],
        [-1,  0],          [1,  0],
        [-1,  1], [0,  1], [1,  1]
      ];

      offsets.forEach(([dx, dy]) => {
        const x = centerX + dx;
        const y = centerY + dy;
        if (x >= 0 && y >= 0) {
          TileManager.getTile(x, y, zoom);
        }
      });
    }, [])
  };

  const generateCellData = (x, y, zoom) => {
    // Simulate cell detection in tile
    const cellCount = Math.floor(Math.random() * 500) + 100;
    const cells = [];

    for (let i = 0; i < cellCount; i++) {
      cells.push({
        id: `cell_${x}_${y}_${i}`,
        type: Math.random() > 0.7 ? 'tumor' : 'normal',
        position: {
          x: Math.random() * 256,
          y: Math.random() * 256
        },
        properties: {
          area: Math.random() * 20 + 5,
          intensity: Math.random() * 255,
          shape: Math.random() > 0.8 ? 'irregular' : 'regular'
        }
      });
    }

    return cells;
  };

  // AI-Powered Cell Counting
  const startAICellCounting = useCallback(async () => {
    setAiCellCounting({ status: 'processing', count: 0 });

    // Simulate AI processing millions of cells
    let currentCount = 0;
    const targetCount = currentSlide?.aiPreAnalysis?.cellCounts?.total || 2847392;

    const interval = setInterval(() => {
      currentCount += Math.floor(Math.random() * 50000) + 10000;

      if (currentCount >= targetCount) {
        currentCount = targetCount;
        clearInterval(interval);

        setAiCellCounting({
          status: 'complete',
          count: currentCount,
          breakdown: currentSlide?.aiPreAnalysis?.cellCounts
        });

        // Auto-calculate Ki-67 index
        calculateKi67Index();
      } else {
        setAiCellCounting({ status: 'processing', count: currentCount });
      }
    }, 200);
  }, [currentSlide]);

  // Ki-67 Quantification
  const calculateKi67Index = useCallback(() => {
    const totalCells = 15420; // Sample size for statistical validity
    const positiveCells = Math.floor(totalCells * 0.352); // 35.2%

    setQuantificationResults(prev => ({
      ...prev,
      ki67: {
        totalCells,
        positiveCells,
        index: (positiveCells / totalCells * 100).toFixed(1),
        confidence: 0.94,
        hotspotLocation: { x: 15420, y: 8930 },
        statisticalPower: 0.98
      }
    }));
  }, []);

  // Nottingham Grading Calculator
  const calculateNottinghamGrade = useCallback(() => {
    const tubuleFormation = 3; // User input needed
    const nuclearPleomorphism = 2; // User input needed
    const mitoticCount = currentSlide?.aiPreAnalysis?.quantification?.mitotic?.per10hpf || 8.2;

    let mitoticScore;
    if (mitoticCount < 8) mitoticScore = 1;
    else if (mitoticCount < 17) mitoticScore = 2;
    else mitoticScore = 3;

    const totalScore = tubuleFormation + nuclearPleomorphism + mitoticScore;
    let grade;
    if (totalScore <= 5) grade = 1;
    else if (totalScore <= 7) grade = 2;
    else grade = 3;

    setQuantificationResults(prev => ({
      ...prev,
      nottingham: {
        tubules: tubuleFormation,
        nuclear: nuclearPleomorphism,
        mitotic: mitoticScore,
        totalScore,
        grade
      }
    }));
  }, [currentSlide]);

  // Smart Annotation Components
  const CellCountingPanel = () => (
    <div className="bg-gray-900 text-white p-4 rounded-lg border border-gray-700">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Hash className="text-blue-400" size={16} />
          <h3 className="font-semibold">AI Cell Counting</h3>
        </div>

        {aiCellCounting.status === 'processing' && (
          <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      <div className="space-y-3">
        <div className="flex justify-between items-center">
          <span className="text-sm">Total Cells Counted</span>
          <span className="text-lg font-bold text-blue-400">
            {aiCellCounting.count.toLocaleString()}
          </span>
        </div>

        {aiCellCounting.status === 'complete' && aiCellCounting.breakdown && (
          <div className="space-y-2 text-sm">
            <div className="flex justify-between">
              <span className="text-gray-400">Tumor cells</span>
              <span>{aiCellCounting.breakdown.tumor.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Normal cells</span>
              <span>{aiCellCounting.breakdown.normal.toLocaleString()}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Inflammatory</span>
              <span>{aiCellCounting.breakdown.inflammatory.toLocaleString()}</span>
            </div>
          </div>
        )}

        <button
          onClick={startAICellCounting}
          disabled={aiCellCounting.status === 'processing'}
          className="w-full py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 rounded text-sm"
        >
          {aiCellCounting.status === 'idle' ? 'Start AI Counting' :
           aiCellCounting.status === 'processing' ? 'Counting...' : 'Recount'}
        </button>
      </div>
    </div>
  );

  const QuantificationPanel = () => (
    <div className="bg-gray-900 text-white p-4 rounded-lg border border-gray-700">
      <div className="flex items-center gap-2 mb-4">
        <Calculator className="text-green-400" size={16} />
        <h3 className="font-semibold">Quantification</h3>
      </div>

      <div className="space-y-4">
        {/* Ki-67 Index */}
        <div className="p-3 bg-gray-800 rounded">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Ki-67 Index</span>
            {quantificationResults.ki67 && (
              <span className="text-lg font-bold text-green-400">
                {quantificationResults.ki67.index}%
              </span>
            )}
          </div>

          {quantificationResults.ki67 && (
            <div className="text-xs text-gray-400 space-y-1">
              <div>Positive: {quantificationResults.ki67.positiveCells}</div>
              <div>Total: {quantificationResults.ki67.totalCells}</div>
              <div>Confidence: {(quantificationResults.ki67.confidence * 100).toFixed(0)}%</div>
            </div>
          )}

          <button
            onClick={calculateKi67Index}
            className="mt-2 px-3 py-1 bg-green-600 hover:bg-green-700 rounded text-xs"
          >
            Calculate
          </button>
        </div>

        {/* Mitotic Count */}
        <div className="p-3 bg-gray-800 rounded">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Mitotic Count</span>
            <span className="text-lg font-bold text-yellow-400">
              {currentSlide?.aiPreAnalysis?.quantification?.mitotic?.per10hpf || 0}/10 HPF
            </span>
          </div>

          <div className="text-xs text-gray-400">
            Total count: {currentSlide?.aiPreAnalysis?.quantification?.mitotic?.count || 0}
          </div>
        </div>

        {/* Nottingham Grade */}
        <div className="p-3 bg-gray-800 rounded">
          <div className="flex justify-between items-center mb-2">
            <span className="text-sm font-medium">Nottingham Grade</span>
            {quantificationResults.nottingham && (
              <span className="text-lg font-bold text-purple-400">
                Grade {quantificationResults.nottingham.grade}
              </span>
            )}
          </div>

          {quantificationResults.nottingham && (
            <div className="text-xs text-gray-400 space-y-1">
              <div>Tubules: {quantificationResults.nottingham.tubules}</div>
              <div>Nuclear: {quantificationResults.nottingham.nuclear}</div>
              <div>Mitotic: {quantificationResults.nottingham.mitotic}</div>
              <div>Total: {quantificationResults.nottingham.totalScore}</div>
            </div>
          )}

          <button
            onClick={calculateNottinghamGrade}
            className="mt-2 px-3 py-1 bg-purple-600 hover:bg-purple-700 rounded text-xs"
          >
            Calculate Grade
          </button>
        </div>
      </div>
    </div>
  );

  const MagnificationControl = () => {
    const magnifications = [4, 10, 20, 40, 100];

    return (
      <div className="flex items-center gap-2 p-2 bg-gray-900/90 backdrop-blur rounded-lg border border-gray-700">
        <Microscope size={16} className="text-blue-400" />

        {magnifications.map(mag => (
          <button
            key={mag}
            onClick={() => setMagnification(mag)}
            className={`px-2 py-1 rounded text-xs transition-colors ${
              magnification === mag
                ? 'bg-blue-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            {mag}x
          </button>
        ))}

        <div className="ml-2 text-xs text-gray-400">
          {magnification}x objective
        </div>
      </div>
    );
  };

  const StainSelector = () => {
    const stains = currentSlide?.staining || ['H&E'];

    return (
      <div className="flex items-center gap-2 p-2 bg-gray-900/90 backdrop-blur rounded-lg border border-gray-700">
        <Palette size={16} className="text-purple-400" />

        {stains.map(stain => (
          <button
            key={stain}
            onClick={() => setSelectedStain(stain)}
            className={`px-2 py-1 rounded text-xs transition-colors ${
              selectedStain === stain
                ? 'bg-purple-600 text-white'
                : 'text-gray-400 hover:text-white hover:bg-gray-700'
            }`}
          >
            {stain}
          </button>
        ))}
      </div>
    );
  };

  const AnnotationTools = () => {
    const tools = [
      { id: 'navigate', icon: Eye, label: 'Navigate' },
      { id: 'cell_select', icon: Target, label: 'Select Cells' },
      { id: 'region_draw', icon: Brush, label: 'Draw Region' },
      { id: 'measure', icon: Ruler, label: 'Measure' },
      { id: 'erase', icon: Eraser, label: 'Erase' }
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
            <tool.icon size={16} />
          </button>
        ))}

        <div className="border-l border-gray-700 mx-2" />

        <button
          onClick={() => setSmartAnnotationMode(!smartAnnotationMode)}
          className={`p-2 rounded transition-colors ${
            smartAnnotationMode
              ? 'bg-green-600 text-white'
              : 'text-gray-400 hover:text-white hover:bg-gray-700'
          }`}
          title="Smart Annotation Mode"
        >
          <Brain size={16} />
        </button>
      </div>
    );
  };

  const GigapixelViewer = () => (
    <div className="relative flex-1 bg-black rounded-lg overflow-hidden">
      {/* Pathology slide viewer */}
      <div className="w-full h-full flex items-center justify-center bg-gray-900">
        <div className="text-center text-gray-400">
          <div className="text-4xl mb-4">🔬</div>
          <div className="text-xl mb-2">Whole Slide Imaging</div>
          <div className="text-sm">{currentSlide?.specimen}</div>
          <div className="text-xs mt-2">
            {currentSlide?.dimensions.width.toLocaleString()} × {currentSlide?.dimensions.height.toLocaleString()} pixels
          </div>
          <div className="text-xs">File size: {currentSlide?.fileSize}</div>
          <div className="text-xs mt-2">
            Magnification: {magnification}x | Stain: {selectedStain}
          </div>

          {streamingStatus === 'loading' && (
            <div className="flex items-center justify-center gap-2 mt-4">
              <div className="w-4 h-4 border-2 border-blue-400 border-t-transparent rounded-full animate-spin" />
              <span className="text-sm">Streaming tiles...</span>
            </div>
          )}
        </div>
      </div>

      {/* AI Region Overlays */}
      {currentSlide?.aiPreAnalysis?.tumorRegions?.map(region => (
        <div
          key={region.id}
          className="absolute border-2 border-red-500 bg-red-500/20 cursor-pointer"
          style={{
            left: `${20 + region.id * 15}%`,
            top: `${30 + region.id * 10}%`,
            width: '80px',
            height: '60px'
          }}
          title={`${region.type} - ${(region.confidence * 100).toFixed(0)}% confidence`}
        >
          <div className="absolute -top-6 left-0 text-xs text-white bg-red-600 px-2 py-1 rounded">
            {region.type} ({(region.confidence * 100).toFixed(0)}%)
          </div>
        </div>
      ))}

      {/* Navigation Controls */}
      <div className="absolute bottom-4 left-4">
        <MagnificationControl />
      </div>

      <div className="absolute bottom-4 center">
        <AnnotationTools />
      </div>

      <div className="absolute bottom-4 right-4">
        <StainSelector />
      </div>

      {/* Mini Navigator */}
      <div className="absolute top-4 right-4 w-32 h-24 bg-gray-800 border border-gray-600 rounded">
        <div className="w-full h-full bg-gray-700 flex items-center justify-center text-xs text-gray-400">
          Overview
        </div>
        <div className="absolute top-2 left-2 w-4 h-3 border border-blue-400 bg-blue-400/30" />
      </div>
    </div>
  );

  const SlideHeader = () => (
    <div className="flex items-center justify-between p-4 bg-gray-900 text-white border-b border-gray-700">
      <div className="flex items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-semibold">{currentSlide?.id}</span>
            <span className="px-2 py-1 rounded text-xs font-medium bg-blue-600">
              {currentSlide?.priority?.toUpperCase()}
            </span>
          </div>
          <div className="text-sm text-gray-400">{currentSlide?.specimen}</div>
        </div>

        <div>
          <div className="text-sm">{currentSlide?.patient}</div>
          <div className="text-xs text-gray-400">Scan date: {currentSlide?.scanDate}</div>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={() => setConsensusMode(!consensusMode)}
          className="p-2 text-gray-400 hover:text-white"
        >
          <Users size={20} />
        </button>

        <button className="p-2 text-gray-400 hover:text-white">
          <Save size={20} />
        </button>

        <button className="p-2 text-gray-400 hover:text-white">
          <Settings size={20} />
        </button>
      </div>
    </div>
  );

  if (!currentSlide) {
    return (
      <div className="h-screen flex items-center justify-center bg-gray-900 text-white">
        <div className="text-center">
          <div className="text-xl mb-2">Loading slide...</div>
          <div className="w-8 h-8 border-2 border-blue-400 border-t-transparent rounded-full animate-spin mx-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gray-950">
      <SlideHeader />

      <div className="flex-1 grid grid-cols-12 gap-4 p-4">
        {/* AI Analysis Panel */}
        <div className="col-span-3 space-y-4">
          <CellCountingPanel />
          <QuantificationPanel />

          {consensusMode && (
            <div className="bg-gray-900 text-white p-4 rounded-lg border border-gray-700">
              <div className="flex items-center gap-2 mb-3">
                <Users className="text-green-400" size={16} />
                <h3 className="font-semibold">Consensus Mode</h3>
              </div>

              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span>Dr. Smith (Breast Path)</span>
                  <span className="text-green-400">Active</span>
                </div>
                <div className="flex justify-between">
                  <span>Dr. Johnson (General Path)</span>
                  <span className="text-yellow-400">Reviewing</span>
                </div>
              </div>

              <div className="mt-3 p-2 bg-blue-900/30 rounded text-xs">
                Agreement needed on Ki-67 index (Dr. Smith: 35.2%, Dr. Johnson: 33.8%)
              </div>
            </div>
          )}
        </div>

        {/* Main Viewer */}
        <div className="col-span-9">
          <GigapixelViewer />
        </div>
      </div>
    </div>
  );
};

export default DigitalPathologyInterface;
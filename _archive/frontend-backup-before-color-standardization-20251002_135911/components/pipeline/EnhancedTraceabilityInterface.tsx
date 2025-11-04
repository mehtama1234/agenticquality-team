import React, { useState, useEffect } from 'react';
import { Card } from '../ui/card';
import { Button } from '../ui/buttons/Button';
import { Badge } from '../ui/badge';
import { ScrollArea } from '../ui/scroll-area';
import {
  ZoomIn,
  ZoomOut,
  ChevronLeft,
  ChevronRight,
  FileText,
  Target,
  Shield,
  Brain,
  Workflow,
  Users,
  BarChart3,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Activity,
  Settings,
  Database,
  Network,
  Lock,
  DollarSign,
  Eye,
  Search,
  Upload,
  Download,
  Info,
  Zap
} from 'lucide-react';


interface Extraction {
  id: string;
  text: string;
  page: number;
  categoryId: string;
  confidence: number;
  timestamp: string;
  businessImpact: string;
  extractionType: 'direct_quote' | 'inferred' | 'derived';
  regulatoryFlag?: 'HIPAA' | 'GDPR' | 'SOX';
  costImpact?: number;
}

interface Category {
  id: string;
  name: string;
  color: string;
  priority: 'critical' | 'high' | 'medium' | 'low';
  icon: React.ReactNode;
  description: string;
}

// Enhanced categories for guideline processing
const mockCategories: Category[] = [
  {
    id: 'quality-requirements',
    name: 'Quality Requirements',
    color: '#dc2626',
    priority: 'critical',
    icon: <Target className="w-4 h-4" />,
    description: 'Quality thresholds and acceptance criteria'
  },
  {
    id: 'workflow-steps',
    name: 'Workflow Steps',
    color: '#ea580c',
    priority: 'high',
    icon: <Workflow className="w-4 h-4" />,
    description: 'Sequential process steps and dependencies'
  },
  {
    id: 'ai-requirements',
    name: 'AI Agent Requirements',
    color: '#0ea5e9',
    priority: 'high',
    icon: <Brain className="w-4 h-4" />,
    description: 'AI processing capabilities and configurations'
  },
  {
    id: 'human-roles',
    name: 'Human Roles',
    color: '#10b981',
    priority: 'high',
    icon: <Users className="w-4 h-4" />,
    description: 'Human oversight and decision points'
  },
  {
    id: 'compliance',
    name: 'Compliance & Regulatory',
    color: '#7c3aed',
    priority: 'critical',
    icon: <Shield className="w-4 h-4" />,
    description: 'Legal and regulatory requirements'
  },
  {
    id: 'performance-metrics',
    name: 'Performance Metrics',
    color: '#0d9488',
    priority: 'medium',
    icon: <BarChart3 className="w-4 h-4" />,
    description: 'KPIs and measurement criteria'
  },
  {
    id: 'data-specs',
    name: 'Data Specifications',
    color: '#8b5cf6',
    priority: 'high',
    icon: <Database className="w-4 h-4" />,
    description: 'Data format and structure requirements'
  },
  {
    id: 'error-handling',
    name: 'Error Handling',
    color: '#ef4444',
    priority: 'high',
    icon: <AlertTriangle className="w-4 h-4" />,
    description: 'Exception handling and recovery procedures'
  }
];

// Mock extractions with realistic guideline content
const mockExtractions: Extraction[] = [
  {
    id: 'ext-1',
    text: 'accuracy threshold of 95% or higher',
    page: 1,
    categoryId: 'quality-requirements',
    confidence: 98,
    timestamp: '2024-01-15T10:30:00Z',
    businessImpact: 'Ensures high-quality annotations meet medical standards',
    extractionType: 'direct_quote',
    regulatoryFlag: 'HIPAA'
  },
  {
    id: 'ext-2',
    text: 'dual human review for critical findings',
    page: 1,
    categoryId: 'human-roles',
    confidence: 95,
    timestamp: '2024-01-15T10:35:00Z',
    businessImpact: 'Reduces false positives in medical diagnosis',
    extractionType: 'direct_quote'
  },
  {
    id: 'ext-3',
    text: 'AI confidence scoring below 85% triggers human review',
    page: 2,
    categoryId: 'ai-requirements',
    confidence: 92,
    timestamp: '2024-01-15T10:40:00Z',
    businessImpact: 'Optimizes human-AI collaboration efficiency',
    extractionType: 'direct_quote'
  },
  {
    id: 'ext-4',
    text: 'DICOM compliance for all medical imaging workflows',
    page: 2,
    categoryId: 'compliance',
    confidence: 99,
    timestamp: '2024-01-15T10:45:00Z',
    businessImpact: 'Ensures interoperability with healthcare systems',
    extractionType: 'direct_quote',
    regulatoryFlag: 'HIPAA'
  },
  {
    id: 'ext-5',
    text: 'processing time should not exceed 3 minutes per image',
    page: 3,
    categoryId: 'performance-metrics',
    confidence: 88,
    timestamp: '2024-01-15T10:50:00Z',
    businessImpact: 'Maintains clinical workflow efficiency',
    extractionType: 'inferred'
  },
  {
    id: 'ext-6',
    text: 'escalation to domain expert within 24 hours',
    page: 3,
    categoryId: 'workflow-steps',
    confidence: 94,
    timestamp: '2024-01-15T10:55:00Z',
    businessImpact: 'Prevents workflow bottlenecks and delays',
    extractionType: 'direct_quote'
  }
];

interface EnhancedTraceabilityInterfaceProps {
  guidelineId?: string;
}

export const EnhancedTraceabilityInterface: React.FC<EnhancedTraceabilityInterfaceProps> = ({
  guidelineId = 'GL_MED_001'
}) => {
  const [hoveredExtraction, setHoveredExtraction] = useState<string | null>(null);
  const [hoveredCategory, setHoveredCategory] = useState<string | null>(null);
  const [selectedExtraction, setSelectedExtraction] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);

  const totalPages = 5;

  // Process categories for display with stats
  const categoriesWithStats = mockCategories.map(category => ({
    ...category,
    extractionCount: mockExtractions.filter(ext => ext.categoryId === category.id).length,
    avgConfidence: Math.round(
      mockExtractions.filter(ext => ext.categoryId === category.id)
        .reduce((sum, ext) => sum + ext.confidence, 0) /
      Math.max(1, mockExtractions.filter(ext => ext.categoryId === category.id).length)
    ),
    isActive: hoveredCategory === category.id
  }));

  // Get extractions for current page
  const currentPageExtractions = mockExtractions.filter(ext => ext.page === currentPage);

  const handleExtractionClick = (extractionId: string) => {
    const extraction = mockExtractions.find(ext => ext.id === extractionId);
    if (extraction) {
      console.log(`Navigating to extraction ${extractionId} on page ${extraction.page}`);
      setSelectedExtraction(extractionId);
      setCurrentPage(extraction.page);
      const category = mockCategories.find(cat => cat.id === extraction.categoryId);

      console.log(`Extraction Located: Page ${extraction.page}: "${extraction.text.substring(0, 50)}..." • ${category?.name || 'Unknown'}`);

      // Scroll to top of PDF content after navigation
      setTimeout(() => {
        const pdfContent = document.querySelector('.flex-1.overflow-auto.bg-gray-100');
        if (pdfContent) {
          pdfContent.scrollTo({ top: 0, behavior: 'smooth' });
        }
      }, 100);
    }
  };

  // Clear selection when page changes via navigation buttons
  useEffect(() => {
    const currentPageHasSelection = mockExtractions.find(ext => ext.id === selectedExtraction)?.page === currentPage;
    if (selectedExtraction && !currentPageHasSelection) {
      setSelectedExtraction(null);
    }
  }, [currentPage, selectedExtraction]);

  const getCategoryColor = (categoryId: string) => {
    const category = mockCategories.find(cat => cat.id === categoryId);
    return category?.color || '#6366f1';
  };

  // Generate realistic guideline content
  const generatePageContent = (pageNum: number) => {
    const pageExtractions = mockExtractions.filter(ext => ext.page === pageNum);

    if (pageNum === 1) {
      return {
        title: "MEDICAL IMAGING ANNOTATION GUIDELINES",
        subtitle: "Pneumonia Detection Workflow Standards v2.1",
        content: `This document establishes comprehensive guidelines for medical imaging annotation workflows with emphasis on pneumonia detection. Our system must maintain accuracy threshold of 95% or higher for all diagnostic classifications. Critical findings require dual human review to ensure patient safety and diagnostic accuracy. The annotation workflow integrates both AI-assisted detection and expert medical validation.`
      };
    } else if (pageNum === 2) {
      return {
        title: "AI SYSTEM REQUIREMENTS AND HUMAN OVERSIGHT",
        subtitle: "Integration Standards for Human-AI Collaboration",
        content: `The AI system integration requires specific performance thresholds to ensure optimal human-machine collaboration. AI confidence scoring below 85% triggers human review to maintain diagnostic accuracy while optimizing workflow efficiency. All medical imaging workflows must maintain DICOM compliance for seamless integration with existing healthcare infrastructure and interoperability standards.`
      };
    } else if (pageNum === 3) {
      return {
        title: "PERFORMANCE STANDARDS AND WORKFLOW OPTIMIZATION",
        subtitle: "Operational Efficiency and Quality Metrics",
        content: `Performance optimization is critical for clinical deployment success. The processing time should not exceed 3 minutes per image to maintain clinical workflow efficiency and patient throughput. Any exceptions or unclear cases require escalation to domain expert within 24 hours to prevent diagnostic delays and ensure continuous patient care quality.`
      };
    } else {
      return {
        title: `TECHNICAL SPECIFICATIONS - SECTION ${pageNum}`,
        subtitle: "Implementation Guidelines and Standards",
        content: `This section contains detailed technical specifications for the medical imaging annotation platform. ${pageExtractions.length > 0 ?
          pageExtractions.map(ext => `The system incorporates ${ext.text} to achieve ${ext.businessImpact.toLowerCase()}.`).join(' ') :
          'Additional technical requirements and specifications are documented in this section to ensure comprehensive system implementation.'}`
      };
    }
  };

  const renderContentWithHighlights = (content: string) => {
    if (!currentPageExtractions.length) return content;

    let highlightedContent = content;

    currentPageExtractions.forEach(extraction => {
      const category = mockCategories.find(cat => cat.id === extraction.categoryId);
      const isHighlighted = hoveredCategory === extraction.categoryId ||
                          hoveredExtraction === extraction.id ||
                          selectedExtraction === extraction.id;

      const highlightSpan = `<span
        id="trace-${extraction.id}"
        class="inline-block transition-all duration-300 cursor-pointer px-2 py-1 rounded-md border-2 ${
          isHighlighted
            ? 'text-white font-semibold shadow-lg ring-2 ring-opacity-50 scale-[1.02] z-10 relative'
            : 'hover:bg-opacity-20 hover:shadow-md hover:scale-[1.01] border-transparent bg-opacity-10'
        }"
        style="background-color: ${isHighlighted ? category?.color || '#6366f1' : `${category?.color || '#6366f1'}20`};
               border-color: ${isHighlighted ? category?.color || '#6366f1' : `${category?.color || '#6366f1'}40`};
               box-shadow: ${isHighlighted ? `0 4px 12px ${category?.color || '#6366f1'}40` : 'none'};"
        data-extraction-id="${extraction.id}"
        title="${category?.name || 'Unknown category'} • ${extraction.confidence}% confidence • ${extraction.extractionType} • ${extraction.businessImpact}"
      >${extraction.text}</span>`;

      highlightedContent = highlightedContent.replace(extraction.text, highlightSpan);
    });

    return (
      <div
        dangerouslySetInnerHTML={{ __html: highlightedContent }}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          const extractionId = target.getAttribute('data-extraction-id');
          if (extractionId) {
            handleExtractionClick(extractionId);
          }
        }}
        onMouseEnter={(e) => {
          const target = e.target as HTMLElement;
          const extractionId = target.getAttribute('data-extraction-id');
          if (extractionId) {
            setHoveredExtraction(extractionId);
          }
        }}
        onMouseLeave={() => setHoveredExtraction(null)}
        className="leading-relaxed text-gray-800"
      />
    );
  };

  const currentPageData = generatePageContent(currentPage);

  return (
    <div className="h-full flex bg-background overflow-hidden rounded-lg border">
      {/* Left Panel - Categories */}
      <div className="w-80 bg-gray-50 border-r border-border flex flex-col">
        <div className="p-4 border-b border-border bg-white">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Guideline Traceability</h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">{mockExtractions.length}</div>
              <div className="text-gray-600">Total Extractions</div>
            </div>
            <div className="text-center p-3 bg-purple-50 rounded-lg">
              <div className="text-2xl font-bold text-purple-600">
                {Math.round(mockExtractions.reduce((sum, ext) => sum + ext.confidence, 0) / mockExtractions.length)}%
              </div>
              <div className="text-gray-600">Avg Confidence</div>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Extracted Requirements</h4>
            {mockExtractions.map((extraction) => {
              const category = mockCategories.find(cat => cat.id === extraction.categoryId);
              const isHighlighted = selectedExtraction === extraction.id || hoveredExtraction === extraction.id;

              return (
                <Card
                  key={extraction.id}
                  className={`p-3 cursor-pointer transition-all duration-300 hover:shadow-md ${
                    isHighlighted
                      ? 'ring-2 shadow-lg transform scale-[1.02]'
                      : 'hover:shadow-md hover:scale-[1.01]'
                  }`}
                  onClick={() => {
                    setCurrentPage(extraction.page);
                    setSelectedExtraction(extraction.id);
                    console.log(`Navigating to Extraction: Page ${extraction.page}: "${extraction.text.substring(0, 40)}..."`);
                  }}
                  onMouseEnter={() => setHoveredExtraction(extraction.id)}
                  onMouseLeave={() => setHoveredExtraction(null)}
                  style={{
                    borderLeftColor: category?.color || '#6366f1',
                    borderLeftWidth: '4px',
                    backgroundColor: isHighlighted ? `${category?.color || '#6366f1'}08` : undefined,
                    borderColor: isHighlighted ? `${category?.color || '#6366f1'}40` : undefined
                  }}
                >
                  <div className="space-y-2">
                    {/* Header with category and page info */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div
                          className="w-6 h-6 rounded flex items-center justify-center"
                          style={{
                            backgroundColor: `${category?.color || '#6366f1'}20`,
                            color: category?.color || '#6366f1'
                          }}
                        >
                          {category?.icon}
                        </div>
                        <Badge
                          variant="outline"
                          className="text-xs"
                          style={{
                            borderColor: category?.color || '#6366f1',
                            color: category?.color || '#6366f1'
                          }}
                        >
                          {category?.name}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>Page {extraction.page}</span>
                        <Badge variant="secondary" className="text-xs">
                          {extraction.confidence}%
                        </Badge>
                      </div>
                    </div>

                    {/* Extraction text */}
                    <div className="text-sm font-medium text-gray-900 leading-tight">
                      "{extraction.text}"
                    </div>

                    {/* Business impact */}
                    <div className="text-xs text-gray-600 bg-gray-50 rounded p-2">
                      <span className="font-medium">Impact:</span> {extraction.businessImpact}
                    </div>

                    {/* Type and regulatory info */}
                    <div className="flex items-center gap-2 text-xs">
                      <Badge variant="outline" className="capitalize">
                        {extraction.extractionType.replace('_', ' ')}
                      </Badge>
                      {extraction.regulatoryFlag && (
                        <Badge variant="secondary" className="text-purple-700 bg-purple-100">
                          {extraction.regulatoryFlag}
                        </Badge>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        </ScrollArea>
      </div>

      {/* Main Content Area - PDF Viewer */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="bg-white border-b border-border p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <span className="text-sm font-medium">Page {currentPage} of {totalPages}</span>

              <Button
                variant="secondary"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => setZoom(Math.max(50, zoom - 25))}>
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="text-sm min-w-[4rem] text-center font-mono">{zoom}%</span>
              <Button variant="secondary" size="sm" onClick={() => setZoom(Math.min(200, zoom + 25))}>
                <ZoomIn className="w-4 h-4" />
              </Button>
            </div>

            <Badge variant="default" className="bg-purple-100 text-purple-800">
              <Eye className="w-3 h-3 mr-1" />
              Enhanced Traceability
            </Badge>
          </div>
        </div>

        {/* PDF Content */}
        <div className="flex-1 overflow-auto bg-gray-100 p-6">
          <div className="mx-auto max-w-4xl">
            <div
              key={`page-${currentPage}`} // Force re-render when page changes
              className="bg-white shadow-2xl mx-auto relative border border-gray-200 transition-all duration-300"
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'center top',
                width: '8.5in',
                minHeight: '11in',
                padding: '1in'
              }}
            >
              {/* Document Header */}
              <div className="mb-8 border-b border-gray-200 pb-6">
                <h1 className="text-3xl font-bold mb-2 text-gray-900">{currentPageData.title}</h1>
                {currentPageData.subtitle && (
                  <p className="text-lg text-gray-600 font-medium">{currentPageData.subtitle}</p>
                )}
              </div>

              {/* Document Content with Embedded Extractions */}
              <div className="leading-relaxed text-justify">
                {renderContentWithHighlights(currentPageData.content)}
              </div>

              {/* Page Footer */}
              <div className="absolute bottom-6 right-6 text-sm text-gray-500 bg-white px-3 py-1 rounded border">
                Page {currentPage} • {currentPageExtractions.length} extractions found
              </div>

              {/* Watermark */}
              <div className="absolute bottom-6 left-6 text-xs text-gray-400">
                Guideline ID: {guidelineId}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
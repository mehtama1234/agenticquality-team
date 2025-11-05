import React, { useEffect, useState } from 'react';

import {
  Activity,
  AlertTriangle,
  BarChart3,
  Brain,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Database,
  DollarSign,
  Download,
  Eye,
  FileText,
  Info,
  Lock,
  Network,
  Search,
  Settings,
  Shield,
  Target,
  Upload,
  Users,
  Workflow,
  Zap,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Card } from '../../ui/card';
import { ScrollArea } from '../../ui/scroll-area';

interface QualityEnhancedTraceabilityProps {
  qualityResult: any;
}

export const QualityEnhancedTraceability: React.FC<QualityEnhancedTraceabilityProps> = ({
  qualityResult,
}) => {
  const [hoveredExtraction, setHoveredExtraction] = useState<string | null>(null);
  const [selectedExtraction, setSelectedExtraction] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [zoom, setZoom] = useState(100);

  const totalPages = 5;

  // Map backend category names to category IDs
  const mapCategoryNameToId = (categoryName: string): string => {
    const categoryMap: Record<string, string> = {
      'Quality Requirements': 'quality-requirements',
      Compliance: 'compliance',
      'Workflow Steps': 'workflow-steps',
      'Performance Requirements': 'performance-metrics',
      'AI Agent Requirements': 'ai-requirements',
      'Success Metrics': 'performance-metrics',
      'Domain Knowledge': 'compliance',
      'Edge Case Handling': 'workflow-steps',
      'Measurement Metrics': 'performance-metrics',
    };

    return categoryMap[categoryName] || 'quality-requirements';
  };

  // Convert quality result data into extractions format
  const extractionsFromQuality = [
    ...(qualityResult?.requirements || []).map((req: any, idx: number) => ({
      id: `req-${idx}`,
      text:
        req.description || req.requirement || req.text || 'Requirement description not available',
      page: Math.floor(idx / 2) + 1,
      categoryId: mapCategoryNameToId(req.category || 'Quality Requirements'),
      confidence: Math.round((req.confidence || 0.85) * 100),
      timestamp: new Date().toISOString(),
      businessImpact: req.businessImpact || 'Ensures quality standards are met',
      extractionType: req.sourceType || 'direct_quote',
      evidence: req.evidence,
    })),
    ...(qualityResult?.qualityRubric?.dimensions || []).map((dim: any, idx: number) => ({
      id: `dim-${idx}`,
      text: `${dim.name}: ${dim.description}`,
      page: 2,
      categoryId: 'performance-metrics',
      confidence: 95,
      timestamp: new Date().toISOString(),
      businessImpact: `Measures ${dim.name} using ${dim.measurementMethod}`,
      extractionType: 'inferred',
      measurementUnit: dim.unit,
    })),
    ...(qualityResult?.qualityRubric?.thresholds || []).map((thresh: any, idx: number) => ({
      id: `thresh-${idx}`,
      text: `${thresh.dimension} target: ${thresh.target}, minimum: ${thresh.minAcceptable}`,
      page: 3,
      categoryId: 'quality-requirements',
      confidence: 98,
      timestamp: new Date().toISOString(),
      businessImpact: `Sets quality threshold for ${thresh.dimension}`,
      extractionType: 'direct_quote',
      penaltyInfo: thresh.penaltyBelow,
    })),
  ];

  // Categories for quality-focused traceability
  const categories = [
    {
      id: 'quality-requirements',
      name: 'Quality Requirements',
      color: '#dc2626',
      priority: 'critical',
      icon: <Target className="w-4 h-4" />,
      description: 'Quality thresholds and acceptance criteria',
    },
    {
      id: 'workflow-steps',
      name: 'Workflow Steps',
      color: '#ea580c',
      priority: 'high',
      icon: <Workflow className="w-4 h-4" />,
      description: 'Sequential process steps and dependencies',
    },
    {
      id: 'ai-requirements',
      name: 'AI Agent Requirements',
      color: '#0ea5e9',
      priority: 'high',
      icon: <Brain className="w-4 h-4" />,
      description: 'AI processing capabilities and configurations',
    },
    {
      id: 'compliance',
      name: 'Compliance & Regulatory',
      color: '#7c3aed',
      priority: 'critical',
      icon: <Shield className="w-4 h-4" />,
      description: 'Legal and regulatory requirements',
    },
    {
      id: 'performance-metrics',
      name: 'Performance Metrics',
      color: '#0d9488',
      priority: 'medium',
      icon: <BarChart3 className="w-4 h-4" />,
      description: 'KPIs and measurement criteria',
    },
  ];

  // Get extractions for current page
  const currentPageExtractions = extractionsFromQuality.filter(
    (ext: any) => ext.page === currentPage
  );

  // Generate page content based on quality result
  const generatePageContent = (pageNum: number) => {
    const domain = qualityResult?.processingMetadata?.domain || 'Healthcare';
    const fileName = qualityResult?.processingMetadata?.fileName || 'guideline.txt';

    if (pageNum === 1) {
      return {
        title: `${domain.toUpperCase()} ANNOTATION GUIDELINES`,
        subtitle: `Quality-First Processing Standards - ${fileName}`,
        content: `This document establishes comprehensive guidelines for ${domain.toLowerCase()} annotation workflows with emphasis on quality requirements. ${extractionsFromQuality
          .filter((e: any) => e.page === 1)
          .map((e: any) => e.text)
          .join('. ')}`,
      };
    } else if (pageNum === 2) {
      return {
        title: 'QUALITY DIMENSIONS AND MEASUREMENT',
        subtitle: 'Measurement Methods and Standards',
        content: `Quality measurement is critical for maintaining standards. ${extractionsFromQuality
          .filter((e: any) => e.page === 2)
          .map((e: any) => e.text)
          .join('. ')}`,
      };
    } else if (pageNum === 3) {
      return {
        title: 'QUALITY THRESHOLDS AND TARGETS',
        subtitle: 'Performance Standards and Penalties',
        content: `Performance thresholds ensure quality compliance. ${extractionsFromQuality
          .filter((e: any) => e.page === 3)
          .map((e: any) => e.text)
          .join('. ')}`,
      };
    } else {
      return {
        title: `TECHNICAL SPECIFICATIONS - SECTION ${pageNum}`,
        subtitle: 'Additional Requirements and Standards',
        content: `This section contains additional specifications for the annotation platform.`,
      };
    }
  };

  const renderContentWithHighlights = (content: string) => {
    if (!currentPageExtractions.length) return content;

    let highlightedContent = content;

    currentPageExtractions.forEach((extraction: any) => {
      const category = categories.find((cat) => cat.id === extraction.categoryId);
      const isHighlighted =
        selectedExtraction === extraction.id || hoveredExtraction === extraction.id;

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
        title="${category?.name || 'Unknown category'} • ${extraction.confidence}% confidence"
      >${extraction.text}</span>`;

      if (highlightedContent.includes(extraction.text)) {
        highlightedContent = highlightedContent.replace(extraction.text, highlightSpan);
      }
    });

    return (
      <div
        dangerouslySetInnerHTML={{ __html: highlightedContent }}
        onClick={(e) => {
          const target = e.target as HTMLElement;
          const extractionId = target.getAttribute('data-extraction-id');
          if (extractionId) {
            setSelectedExtraction(extractionId);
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
      {/* Left Panel - Extractions */}
      <div className="w-80 bg-gray-50 border-r border-border flex flex-col">
        <div className="p-4 border-b border-border bg-white">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Quality Traceability</h3>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="text-center p-3 bg-blue-50 rounded-lg">
              <div className="text-2xl font-bold text-blue-600">
                {extractionsFromQuality.length}
              </div>
              <div className="text-gray-600">Total Extractions</div>
            </div>
            <div className="text-center p-3 bg-green-50 rounded-lg">
              <div className="text-2xl font-bold text-green-600">
                {Math.round(
                  extractionsFromQuality.reduce(
                    (sum: number, ext: any) => sum + ext.confidence,
                    0
                  ) / extractionsFromQuality.length
                )}
                %
              </div>
              <div className="text-gray-600">Avg Confidence</div>
            </div>
          </div>
        </div>

        <ScrollArea className="flex-1 p-4">
          <div className="space-y-4">
            <h4 className="text-sm font-semibold text-gray-700 mb-2">Extracted Requirements</h4>
            {extractionsFromQuality.map((extraction: any) => {
              const category = categories.find((cat) => cat.id === extraction.categoryId);
              const isHighlighted =
                selectedExtraction === extraction.id || hoveredExtraction === extraction.id;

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
                  }}
                  onMouseEnter={() => setHoveredExtraction(extraction.id)}
                  onMouseLeave={() => setHoveredExtraction(null)}
                  style={{
                    borderLeftColor: category?.color || '#6366f1',
                    borderLeftWidth: '4px',
                    backgroundColor: isHighlighted
                      ? `${category?.color || '#6366f1'}08`
                      : undefined,
                    borderColor: isHighlighted ? `${category?.color || '#6366f1'}40` : undefined,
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
                            color: category?.color || '#6366f1',
                          }}
                        >
                          {category?.icon}
                        </div>
                        <Badge
                          variant="outline"
                          className="text-xs"
                          style={{
                            borderColor: category?.color || '#6366f1',
                            color: category?.color || '#6366f1',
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

                    {/* Evidence if available */}
                    {extraction.evidence && (
                      <div className="text-xs text-gray-600 bg-gray-50 rounded p-2">
                        <span className="font-medium">Evidence:</span> {extraction.evidence}
                      </div>
                    )}

                    {/* Business impact */}
                    <div className="text-xs text-gray-600 bg-gray-50 rounded p-2">
                      <span className="font-medium">Impact:</span> {extraction.businessImpact}
                    </div>

                    {/* Type info */}
                    <div className="flex items-center gap-2 text-xs">
                      <Badge variant="outline" className="capitalize">
                        {extraction.extractionType.replace('_', ' ')}
                      </Badge>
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
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage <= 1}
              >
                <ChevronLeft className="w-4 h-4" />
              </Button>

              <span className="text-sm font-medium">
                Page {currentPage} of {totalPages}
              </span>

              <Button
                variant="outline"
                size="sm"
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage >= totalPages}
              >
                <ChevronRight className="w-4 h-4" />
              </Button>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setZoom(Math.max(50, zoom - 25))}>
                <ZoomOut className="w-4 h-4" />
              </Button>
              <span className="text-sm min-w-[4rem] text-center font-mono">{zoom}%</span>
              <Button variant="outline" size="sm" onClick={() => setZoom(Math.min(200, zoom + 25))}>
                <ZoomIn className="w-4 h-4" />
              </Button>
            </div>

            <Badge variant="default" className="bg-blue-100 text-blue-800">
              <Eye className="w-3 h-3 mr-1" />
              Quality Traceability
            </Badge>
          </div>
        </div>

        {/* PDF Content */}
        <div className="flex-1 overflow-auto bg-gray-100 p-6">
          <div className="mx-auto max-w-4xl">
            <div
              key={`page-${currentPage}`}
              className="bg-white shadow-2xl mx-auto relative border border-gray-200 transition-all duration-300"
              style={{
                transform: `scale(${zoom / 100})`,
                transformOrigin: 'center top',
                width: '8.5in',
                minHeight: '11in',
                padding: '1in',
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
                Quality Processing ID: {qualityResult?.processingId || 'QP-001'}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

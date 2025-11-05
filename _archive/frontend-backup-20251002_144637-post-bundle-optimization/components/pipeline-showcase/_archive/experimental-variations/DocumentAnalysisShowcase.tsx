import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  BarChart2,
  BookOpen,
  CheckCircle,
  ChevronDown,
  ChevronRight,
  Download,
  Edit2,
  Eye,
  FileImage,
  FileSearch,
  FileText,
  Grid,
  Image,
  Layers,
  Plus,
  Table,
  Trash2,
  Type,
} from 'lucide-react';

interface DocumentSection {
  id: string;
  title: string;
  pageStart: number;
  pageEnd: number;
  type: 'heading' | 'content' | 'table' | 'image' | 'appendix';
  confidence: number;
  hasIssues?: boolean;
  children?: DocumentSection[];
}

interface ExtractedElement {
  id: string;
  type: 'table' | 'image' | 'chart' | 'text-block';
  title: string;
  page: number;
  confidence: number;
  preview?: string;
}

const mockDocument = {
  name: 'Medical_Radiology_Guidelines_v2.1.pdf',
  totalPages: 47,
  sections: [
    {
      id: '1',
      title: '1. Introduction and Overview',
      pageStart: 1,
      pageEnd: 3,
      type: 'heading' as const,
      confidence: 0.98,
      children: [
        {
          id: '1.1',
          title: '1.1 Purpose',
          pageStart: 1,
          pageEnd: 2,
          type: 'content' as const,
          confidence: 0.95,
        },
        {
          id: '1.2',
          title: '1.2 Scope',
          pageStart: 2,
          pageEnd: 3,
          type: 'content' as const,
          confidence: 0.97,
        },
      ],
    },
    {
      id: '2',
      title: '2. Quality Requirements',
      pageStart: 4,
      pageEnd: 15,
      type: 'heading' as const,
      confidence: 0.99,
      children: [
        {
          id: '2.1',
          title: '2.1 Accuracy Standards',
          pageStart: 4,
          pageEnd: 7,
          type: 'content' as const,
          confidence: 0.96,
        },
        {
          id: '2.2',
          title: '2.2 Performance Metrics',
          pageStart: 8,
          pageEnd: 10,
          type: 'content' as const,
          confidence: 0.94,
        },
        {
          id: '2.3',
          title: '2.3 Quality Thresholds Table',
          pageStart: 11,
          pageEnd: 11,
          type: 'table' as const,
          confidence: 0.91,
        },
      ],
    },
    {
      id: '3',
      title: '3. Annotation Process',
      pageStart: 16,
      pageEnd: 28,
      type: 'heading' as const,
      confidence: 0.93,
      hasIssues: true,
      children: [
        {
          id: '3.1',
          title: '3.1 Workflow Diagram',
          pageStart: 16,
          pageEnd: 16,
          type: 'image' as const,
          confidence: 0.88,
        },
        {
          id: '3.2',
          title: '3.2 Step-by-Step Guide',
          pageStart: 17,
          pageEnd: 25,
          type: 'content' as const,
          confidence: 0.92,
        },
      ],
    },
  ],
  extractedElements: [
    {
      id: 'table-1',
      type: 'table' as const,
      title: 'Quality Thresholds Matrix',
      page: 11,
      confidence: 0.91,
    },
    {
      id: 'table-2',
      type: 'table' as const,
      title: 'Performance Benchmarks',
      page: 23,
      confidence: 0.89,
    },
    {
      id: 'img-1',
      type: 'image' as const,
      title: 'Annotation Workflow Diagram',
      page: 16,
      confidence: 0.88,
    },
    {
      id: 'chart-1',
      type: 'chart' as const,
      title: 'Accuracy Distribution Chart',
      page: 8,
      confidence: 0.92,
    },
  ],
};

export const DocumentAnalysisShowcase: React.FC = () => {
  const [sections, setSections] = useState<DocumentSection[]>(mockDocument.sections);
  const [selectedSection, setSelectedSection] = useState<DocumentSection | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [expandedSections, setExpandedSections] = useState<Set<string>>(new Set(['1', '2', '3']));
  const [showPdfPreview, setShowPdfPreview] = useState(true);

  const toggleSection = (sectionId: string) => {
    setExpandedSections((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(sectionId)) {
        newSet.delete(sectionId);
      } else {
        newSet.add(sectionId);
      }
      return newSet;
    });
  };

  const updateSection = (sectionId: string, updates: Partial<DocumentSection>) => {
    const updateRecursive = (items: DocumentSection[]): DocumentSection[] => {
      return items.map((item) => {
        if (item.id === sectionId) {
          return { ...item, ...updates };
        }
        if (item.children) {
          return { ...item, children: updateRecursive(item.children) };
        }
        return item;
      });
    };
    setSections(updateRecursive(sections));
  };

  const deleteSection = (sectionId: string) => {
    const deleteRecursive = (items: DocumentSection[]): DocumentSection[] => {
      return items
        .filter((item) => item.id !== sectionId)
        .map((item) => {
          if (item.children) {
            return { ...item, children: deleteRecursive(item.children) };
          }
          return item;
        });
    };
    setSections(deleteRecursive(sections));
  };

  const renderSection = (section: DocumentSection, depth: number = 0) => {
    const isExpanded = expandedSections.has(section.id);
    const isEditing = editingId === section.id;
    const hasChildren = section.children && section.children.length > 0;

    const getTypeIcon = (type: DocumentSection['type']) => {
      switch (type) {
        case 'table':
          return <Table className="w-4 h-4" />;
        case 'image':
          return <Image className="w-4 h-4" />;
        case 'appendix':
          return <FileText className="w-4 h-4" />;
        default:
          return <Type className="w-4 h-4" />;
      }
    };

    const getTypeColor = (type: DocumentSection['type']) => {
      switch (type) {
        case 'table':
          return 'text-purple-600 bg-purple-50';
        case 'image':
          return 'text-purple-600 bg-purple-50';
        case 'appendix':
          return 'text-gray-600 bg-gray-50';
        default:
          return 'text-purple-600 bg-purple-50';
      }
    };

    return (
      <motion.div
        key={section.id}
        initial={{ opacity: 0, x: -20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: depth * 0.05 }}
        className={`${depth > 0 ? 'ml-8' : ''}`}
      >
        <div
          className={`
          group flex items-center gap-3 p-3 rounded-lg hover:bg-gray-50 transition-colors
          ${selectedSection?.id === section.id ? 'bg-purple-50 border border-purple-300' : ''}
          ${section.hasIssues ? 'border-l-4 border-l-purple-500' : ''}
        `}
        >
          {/* Expand/Collapse */}
          {hasChildren && (
            <button
              onClick={() => toggleSection(section.id)}
              className="p-0.5 hover:bg-gray-200 rounded transition-colors"
            >
              {isExpanded ? (
                <ChevronDown className="w-4 h-4 text-gray-600" />
              ) : (
                <ChevronRight className="w-4 h-4 text-gray-600" />
              )}
            </button>
          )}
          {!hasChildren && <div className="w-5" />}

          {/* Type Icon */}
          <div className={`p-1.5 rounded ${getTypeColor(section.type)}`}>
            {getTypeIcon(section.type)}
          </div>

          {/* Title */}
          <div className="flex-1">
            {isEditing ? (
              <input
                type="text"
                defaultValue={section.title}
                autoFocus
                className="w-full px-2 py-1 border border-purple-500 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                onBlur={(e) => {
                  updateSection(section.id, { title: e.target.value });
                  setEditingId(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    updateSection(section.id, { title: e.currentTarget.value });
                    setEditingId(null);
                  }
                  if (e.key === 'Escape') {
                    setEditingId(null);
                  }
                }}
              />
            ) : (
              <div className="cursor-pointer" onClick={() => setSelectedSection(section)}>
                <h4 className="font-medium text-gray-900">{section.title}</h4>
              </div>
            )}
          </div>

          {/* Page Range */}
          <div className="text-sm text-gray-500">
            {section.pageStart === section.pageEnd
              ? `Page ${section.pageStart}`
              : `Pages ${section.pageStart}-${section.pageEnd}`}
          </div>

          {/* Confidence */}
          <div className="flex items-center gap-1">
            <div className="w-16 h-1.5 bg-gray-200 rounded-full overflow-hidden">
              <div
                className={`h-full ${
                  section.confidence > 0.9
                    ? 'bg-purple-500'
                    : section.confidence > 0.8
                      ? 'bg-purple-500'
                      : 'bg-purple-500'
                }`}
                style={{ width: `${section.confidence * 100}%` }}
              />
            </div>
            <span className="text-xs text-gray-600">{Math.round(section.confidence * 100)}%</span>
          </div>

          {/* Actions */}
          <div className="opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-opacity">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setEditingId(section.id);
              }}
              className="p-1 text-gray-500 hover:text-gray-700 hover:bg-gray-200 rounded"
            >
              <Edit2 className="w-4 h-4" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                deleteSection(section.id);
              }}
              className="p-1 text-gray-500 hover:text-purple-600 hover:bg-purple-50 rounded"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Issue Indicator */}
          {section.hasIssues && (
            <div className="text-purple-500">
              <AlertCircle className="w-5 h-5" />
            </div>
          )}
        </div>

        {/* Children */}
        {isExpanded && hasChildren && (
          <div className="mt-1">
            {section.children!.map((child) => renderSection(child, depth + 1))}
          </div>
        )}
      </motion.div>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h3 className="text-xl font-bold text-gray-900">{mockDocument.name}</h3>
            <p className="text-gray-600">
              {mockDocument.totalPages} pages • {sections.length} main sections
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowPdfPreview(!showPdfPreview)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                showPdfPreview ? 'bg-purple-100 text-purple-700' : 'bg-gray-100 text-gray-700'
              }`}
            >
              <Eye className="w-4 h-4" />
              {showPdfPreview ? 'Hide' : 'Show'} PDF
            </button>
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors">
              <Download className="w-4 h-4" />
              Export Structure
            </button>
          </div>
        </div>

        {/* Extraction Summary */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center p-4 bg-gray-50 rounded-lg">
            <Layers className="w-6 h-6 text-gray-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{sections.length}</p>
            <p className="text-sm text-gray-600">Sections</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <Grid className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {mockDocument.extractedElements.filter((e) => e.type === 'table').length}
            </p>
            <p className="text-sm text-gray-600">Tables</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <FileImage className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">
              {
                mockDocument.extractedElements.filter(
                  (e) => e.type === 'image' || e.type === 'chart'
                ).length
              }
            </p>
            <p className="text-sm text-gray-600">Images/Charts</p>
          </div>
          <div className="text-center p-4 bg-purple-50 rounded-lg">
            <CheckCircle className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">156</p>
            <p className="text-sm text-gray-600">Key Terms</p>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Document Structure */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h4 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Document Structure
            </h4>
            <button className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors">
              <Plus className="w-4 h-4" />
            </button>
          </div>

          <div className="space-y-1 max-h-[500px] overflow-y-auto">
            {sections.map((section) => renderSection(section))}
          </div>

          {/* Add Section Button */}
          <button className="mt-4 w-full py-2 border-2 border-dashed border-gray-300 hover:border-gray-400 rounded-lg text-gray-600 hover:text-gray-800 transition-colors">
            Add Missing Section
          </button>
        </div>

        {/* PDF Preview / Extracted Elements */}
        <div className="bg-white rounded-xl shadow-md p-6">
          {showPdfPreview ? (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <FileSearch className="w-5 h-5" />
                PDF Preview
              </h4>
              <div className="bg-gray-100 rounded-lg p-8 h-[500px] flex items-center justify-center">
                <div className="text-center">
                  <FileText className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600 mb-2">PDF Viewer</p>
                  <p className="text-sm text-gray-500">
                    {selectedSection
                      ? `Showing ${selectedSection.title} (Pages ${selectedSection.pageStart}-${selectedSection.pageEnd})`
                      : 'Click a section to preview'}
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
                <BarChart2 className="w-5 h-5" />
                Extracted Elements
              </h4>
              <div className="space-y-3 max-h-[500px] overflow-y-auto">
                {mockDocument.extractedElements.map((element) => {
                  const Icon =
                    element.type === 'table'
                      ? Table
                      : element.type === 'image'
                        ? Image
                        : element.type === 'chart'
                          ? BarChart2
                          : FileText;

                  return (
                    <div
                      key={element.id}
                      className="flex items-center gap-3 p-3 border border-gray-200 rounded-lg hover:border-purple-300 cursor-pointer transition-colors"
                    >
                      <div
                        className={`p-2 rounded-lg ${
                          element.type === 'table'
                            ? 'bg-purple-50 text-purple-600'
                            : element.type === 'image'
                              ? 'bg-purple-50 text-purple-600'
                              : element.type === 'chart'
                                ? 'bg-purple-50 text-purple-600'
                                : 'bg-gray-50 text-gray-600'
                        }`}
                      >
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1">
                        <h5 className="font-medium text-gray-900">{element.title}</h5>
                        <p className="text-sm text-gray-600">Page {element.page}</p>
                      </div>
                      <div className="text-sm text-gray-500">
                        {Math.round(element.confidence * 100)}% confidence
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Action Buttons */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-600">
            <span className="font-medium">Tip:</span> Click sections to preview, drag to reorder, or
            edit inline
          </div>
          <div className="flex items-center gap-3">
            <button className="px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors">
              Reset to Original
            </button>
            <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-2">
              <CheckCircle className="w-4 h-4" />
              Approve Structure
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

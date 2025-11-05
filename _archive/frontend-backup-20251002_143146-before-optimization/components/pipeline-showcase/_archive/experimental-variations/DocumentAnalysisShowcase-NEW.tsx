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
  EyeOff,
  FileImage,
  FileText,
  Grid,
  HelpCircle,
  Info,
  Plus,
  RotateCcw,
  Trash2,
  Type,
} from 'lucide-react';

interface DocumentSection {
  id: string;
  title: string;
  pageStart: number;
  pageEnd: number;
  type: 'heading' | 'content' | 'table' | 'image' | 'appendix';
  confidence: 'high' | 'medium' | 'low';
  hasIssues?: boolean;
  children?: DocumentSection[];
  isExpanded?: boolean;
  userEdited?: boolean;
}

interface DocumentStats {
  totalPages: number;
  sections: number;
  tables: number;
  images: number;
  keyTerms: number;
  processingTime: number; // seconds
}

const mockStats: DocumentStats = {
  totalPages: 47,
  sections: 12,
  tables: 8,
  images: 15,
  keyTerms: 45,
  processingTime: 28,
};

const mockSections: DocumentSection[] = [
  {
    id: '1',
    title: 'Introduction and Overview',
    pageStart: 1,
    pageEnd: 3,
    type: 'heading',
    confidence: 'high',
    isExpanded: true,
    children: [
      {
        id: '1.1',
        title: 'Purpose of Guidelines',
        pageStart: 1,
        pageEnd: 2,
        type: 'content',
        confidence: 'high',
      },
      {
        id: '1.2',
        title: 'Scope and Application',
        pageStart: 2,
        pageEnd: 3,
        type: 'content',
        confidence: 'high',
      },
    ],
  },
  {
    id: '2',
    title: 'Quality Standards and Requirements',
    pageStart: 4,
    pageEnd: 12,
    type: 'heading',
    confidence: 'high',
    isExpanded: false,
    children: [
      {
        id: '2.1',
        title: 'Accuracy Requirements',
        pageStart: 4,
        pageEnd: 6,
        type: 'content',
        confidence: 'high',
      },
      {
        id: '2.2',
        title: 'Performance Standards',
        pageStart: 7,
        pageEnd: 9,
        type: 'content',
        confidence: 'medium',
        hasIssues: true,
      },
      {
        id: '2.3',
        title: 'Quality Metrics Table',
        pageStart: 10,
        pageEnd: 12,
        type: 'table',
        confidence: 'high',
      },
    ],
  },
  {
    id: '3',
    title: 'Implementation Guidelines',
    pageStart: 13,
    pageEnd: 25,
    type: 'heading',
    confidence: 'medium',
    hasIssues: true,
    isExpanded: false,
  },
  {
    id: '4',
    title: 'Appendices and References',
    pageStart: 26,
    pageEnd: 47,
    type: 'appendix',
    confidence: 'low',
    isExpanded: false,
  },
];

const getConfidenceColor = (confidence: 'high' | 'medium' | 'low') => {
  switch (confidence) {
    case 'high':
      return 'text-purple-600 bg-purple-100';
    case 'medium':
      return 'text-purple-600 bg-purple-100';
    case 'low':
      return 'text-purple-600 bg-purple-100';
  }
};

const getConfidenceLabel = (confidence: 'high' | 'medium' | 'low') => {
  switch (confidence) {
    case 'high':
      return 'Very sure';
    case 'medium':
      return 'Pretty sure';
    case 'low':
      return 'Please check';
  }
};

const getTypeIcon = (type: string) => {
  switch (type) {
    case 'heading':
      return <BookOpen className="w-4 h-4" />;
    case 'content':
      return <FileText className="w-4 h-4" />;
    case 'table':
      return <Grid className="w-4 h-4" />;
    case 'image':
      return <FileImage className="w-4 h-4" />;
    case 'appendix':
      return <Type className="w-4 h-4" />;
    default:
      return <FileText className="w-4 h-4" />;
  }
};

export const DocumentAnalysisShowcaseNew: React.FC = () => {
  const [sections, setSections] = useState<DocumentSection[]>(mockSections);
  const [showPDF, setShowPDF] = useState(false);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);

  const toggleSection = (sectionId: string) => {
    setSections((prev) =>
      prev.map((section) =>
        section.id === sectionId ? { ...section, isExpanded: !section.isExpanded } : section
      )
    );
  };

  const updateSectionTitle = (sectionId: string, newTitle: string) => {
    setSections((prev) =>
      prev.map((section) =>
        section.id === sectionId ? { ...section, title: newTitle, userEdited: true } : section
      )
    );
    setEditingSection(null);
  };

  const removeSection = (sectionId: string) => {
    setSections((prev) => prev.filter((section) => section.id !== sectionId));
  };

  const addSection = () => {
    const newSection: DocumentSection = {
      id: `new-${Date.now()}`,
      title: 'New Section',
      pageStart: 1,
      pageEnd: 1,
      type: 'content',
      confidence: 'low',
      userEdited: true,
    };
    setSections((prev) => [...prev, newSection]);
    setEditingSection(newSection.id);
  };

  const sectionsWithIssues = sections.filter((s) => s.hasIssues).length;
  const userEditedSections = sections.filter((s) => s.userEdited).length;

  return (
    <div className="space-y-6">
      {/* Hero Section - What We Accomplished */}
      <div className="bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl p-6">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">📄 We Read Your Document</h2>
            <p className="text-lg text-gray-700 mb-4">
              Analyzed your{' '}
              <span className="font-semibold">{mockStats.totalPages}-page document</span> in{' '}
              <span className="font-semibold text-purple-700">
                {mockStats.processingTime} seconds
              </span>{' '}
              and organized it into{' '}
              <span className="font-semibold text-purple-700">
                {mockStats.sections} clear sections
              </span>
            </p>

            <div className="flex items-center gap-2 text-sm text-gray-600">
              <CheckCircle className="w-4 h-4 text-purple-600" />
              <span>Ready for next step</span>
              {sectionsWithIssues > 0 && (
                <>
                  <span>•</span>
                  <AlertCircle className="w-4 h-4 text-purple-500" />
                  <span>{sectionsWithIssues} sections need your review</span>
                </>
              )}
            </div>
          </div>

          <button
            onClick={() => setShowHelp(!showHelp)}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-white rounded-lg transition-colors"
            title="How this works"
          >
            <HelpCircle className="w-5 h-5" />
          </button>
        </div>

        {/* Help Panel */}
        <AnimatePresence>
          {showHelp && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="mt-4 p-4 bg-white rounded-lg border border-purple-200"
            >
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-purple-600 mt-0.5" />
                <div className="text-sm">
                  <h4 className="font-semibold text-purple-900 mb-2">What we did:</h4>
                  <ul className="space-y-1 text-purple-800">
                    <li>• Identified the main sections and topics</li>
                    <li>• Found tables, images, and key information</li>
                    <li>• Organized everything by page numbers</li>
                    <li>• Flagged anything that looked unclear</li>
                  </ul>
                  <p className="mt-2 text-purple-700">
                    <strong>Your turn:</strong> Check if we got the structure right. Fix anything
                    that looks wrong.
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Quick Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">What We Found</h3>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          <div className="text-center p-3 bg-gray-50 rounded-lg">
            <BookOpen className="w-6 h-6 text-gray-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.sections}</p>
            <p className="text-sm text-gray-600">Main Sections</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Grid className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.tables}</p>
            <p className="text-sm text-gray-600">Data Tables</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <FileImage className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.images}</p>
            <p className="text-sm text-gray-600">Images & Charts</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <Type className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.keyTerms}</p>
            <p className="text-sm text-gray-600">Key Terms</p>
          </div>
          <div className="text-center p-3 bg-purple-50 rounded-lg">
            <BarChart2 className="w-6 h-6 text-purple-600 mx-auto mb-2" />
            <p className="text-2xl font-bold text-gray-900">{mockStats.totalPages}</p>
            <p className="text-sm text-gray-600">Total Pages</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Document Structure */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">How We Organized Your Document</h3>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowPDF(!showPDF)}
                className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-1"
              >
                {showPDF ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                {showPDF ? 'Hide Preview' : 'Show Preview'}
              </button>
              <button
                onClick={addSection}
                className="px-3 py-1.5 text-sm bg-purple-600 hover:bg-purple-700 text-white rounded-lg transition-colors flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Add Section
              </button>
            </div>
          </div>

          {/* Helper Text */}
          <div className="mb-4 p-3 bg-purple-50 rounded-lg">
            <p className="text-sm text-purple-800">
              💡 <strong>Quick tip:</strong> Double-click any section title to edit it. Red sections
              need your attention. Green sections look good to go.
            </p>
          </div>

          {/* Document Sections */}
          <div className="space-y-2">
            {sections.map((section) => (
              <motion.div
                key={section.id}
                layout
                className={`border rounded-lg transition-all ${
                  section.hasIssues
                    ? 'border-purple-200 bg-purple-50'
                    : section.userEdited
                      ? 'border-purple-200 bg-purple-50'
                      : 'border-gray-200 bg-white hover:border-gray-300'
                }`}
              >
                <div className="p-4">
                  <div className="flex items-center justify-between">
                    {/* Section Info */}
                    <div className="flex items-center gap-3 flex-1">
                      {/* Expand/Collapse */}
                      {section.children && (
                        <button
                          onClick={() => toggleSection(section.id)}
                          className="p-1 text-gray-400 hover:text-gray-600"
                        >
                          {section.isExpanded ? (
                            <ChevronDown className="w-4 h-4" />
                          ) : (
                            <ChevronRight className="w-4 h-4" />
                          )}
                        </button>
                      )}

                      {/* Type Icon */}
                      <div className="text-gray-500">{getTypeIcon(section.type)}</div>

                      {/* Title */}
                      <div className="flex-1">
                        {editingSection === section.id ? (
                          <input
                            type="text"
                            defaultValue={section.title}
                            className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-purple-500"
                            onBlur={(e) => updateSectionTitle(section.id, e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                updateSectionTitle(section.id, e.currentTarget.value);
                              }
                            }}
                            autoFocus
                          />
                        ) : (
                          <h4
                            className={`font-medium cursor-pointer hover:text-purple-600 ${
                              section.userEdited ? 'text-purple-700' : 'text-gray-900'
                            }`}
                            onDoubleClick={() => setEditingSection(section.id)}
                          >
                            {section.title}
                            {section.userEdited && <span className="text-purple-500 ml-1">✏️</span>}
                          </h4>
                        )}
                        <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                          <span>
                            Pages {section.pageStart}-{section.pageEnd}
                          </span>
                          <span>•</span>
                          <span className="capitalize">{section.type}</span>
                        </div>
                      </div>
                    </div>

                    {/* Confidence & Actions */}
                    <div className="flex items-center gap-2">
                      {/* Confidence Badge */}
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${getConfidenceColor(section.confidence)}`}
                      >
                        {getConfidenceLabel(section.confidence)}
                      </span>

                      {/* Issue Warning */}
                      {section.hasIssues && (
                        <AlertCircle className="w-4 h-4 text-purple-500" title="Needs review" />
                      )}

                      {/* Actions */}
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => setEditingSection(section.id)}
                          className="p-1 text-gray-400 hover:text-purple-600"
                          title="Edit section"
                        >
                          <Edit2 className="w-3 h-3" />
                        </button>
                        <button
                          onClick={() => removeSection(section.id)}
                          className="p-1 text-gray-400 hover:text-purple-600"
                          title="Remove section"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Issue Description */}
                  {section.hasIssues && (
                    <div className="mt-3 p-2 bg-purple-100 rounded border border-purple-200">
                      <p className="text-sm text-purple-800">
                        <strong>Needs attention:</strong> This section has unclear structure or
                        missing information. Please review and edit if needed.
                      </p>
                    </div>
                  )}

                  {/* Subsections */}
                  <AnimatePresence>
                    {section.isExpanded && section.children && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="mt-3 ml-6 space-y-2"
                      >
                        {section.children.map((child) => (
                          <div
                            key={child.id}
                            className="flex items-center justify-between p-2 bg-gray-50 rounded"
                          >
                            <div className="flex items-center gap-2">
                              {getTypeIcon(child.type)}
                              <span className="text-sm font-medium text-gray-700">
                                {child.title}
                              </span>
                              <span className="text-xs text-gray-500">
                                Pages {child.pageStart}-{child.pageEnd}
                              </span>
                            </div>
                            <span
                              className={`px-2 py-0.5 rounded-full text-xs ${getConfidenceColor(child.confidence)}`}
                            >
                              {getConfidenceLabel(child.confidence)}
                            </span>
                          </div>
                        ))}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Actions */}
          <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-200">
            <div className="flex items-center gap-4 text-sm text-gray-600">
              {userEditedSections > 0 && (
                <span className="flex items-center gap-1">
                  <Edit2 className="w-4 h-4 text-purple-600" />
                  {userEditedSections} sections edited
                </span>
              )}
              {sectionsWithIssues > 0 && (
                <span className="flex items-center gap-1">
                  <AlertCircle className="w-4 h-4 text-purple-500" />
                  {sectionsWithIssues} need review
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setSections(mockSections)}
                className="px-3 py-1.5 text-sm border border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg transition-colors flex items-center gap-1"
              >
                <RotateCcw className="w-4 h-4" />
                Reset
              </button>
              <button className="px-3 py-1.5 text-sm bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors flex items-center gap-1">
                <Download className="w-4 h-4" />
                Download Structure
              </button>
            </div>
          </div>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* PDF Preview Toggle */}
          {showPDF && (
            <div className="bg-white rounded-xl shadow-md p-6">
              <h4 className="font-semibold text-gray-900 mb-3">Document Preview</h4>
              <div className="bg-gray-100 rounded-lg p-8 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600">PDF preview would appear here</p>
                <p className="text-sm text-gray-500 mt-1">Click sections to jump to pages</p>
              </div>
            </div>
          )}

          {/* Status Summary */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h4 className="font-semibold text-gray-900 mb-3">Structure Summary</h4>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Total sections</span>
                <span className="font-medium text-gray-900">{sections.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Ready to use</span>
                <span className="font-medium text-purple-600">
                  {sections.filter((s) => !s.hasIssues).length}
                </span>
              </div>
              {sectionsWithIssues > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Need review</span>
                  <span className="font-medium text-purple-600">{sectionsWithIssues}</span>
                </div>
              )}
              {userEditedSections > 0 && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">You edited</span>
                  <span className="font-medium text-purple-600">{userEditedSections}</span>
                </div>
              )}
            </div>

            {sectionsWithIssues === 0 ? (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 text-purple-700">
                  <CheckCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Looking good!</span>
                </div>
                <p className="text-sm text-purple-600 mt-1">
                  All sections are ready for the next step.
                </p>
              </div>
            ) : (
              <div className="mt-4 p-3 bg-purple-50 rounded-lg">
                <div className="flex items-center gap-2 text-purple-700">
                  <AlertCircle className="w-4 h-4" />
                  <span className="text-sm font-medium">Almost there!</span>
                </div>
                <p className="text-sm text-purple-600 mt-1">
                  {sectionsWithIssues} sections need your review before continuing.
                </p>
              </div>
            )}
          </div>

          {/* Next Steps */}
          <div className="bg-gradient-to-br from-purple-50 to-purple-50 rounded-xl p-6">
            <h4 className="font-semibold text-gray-900 mb-2">What's Next?</h4>
            <p className="text-sm text-gray-700 mb-3">
              We'll use this structure to find the important rules and requirements in your
              document.
            </p>
            <button className="w-full px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
              Continue to Find Rules →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DocumentAnalysisShowcaseNew;

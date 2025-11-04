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

// Import clarity components
import {
  ClarityAccordion,
  ClarityAlert,
  ClarityBadge,
  ClarityButton,
  ClarityCard,
  ClarityLoadingState,
  ClarityMetric,
  ClarityProgress,
  ClarityProgressiveDisclosure,
  ClaritySection,
  ClarityTooltip,
} from '../../ui/clarity';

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

export const DocumentAnalysisShowcaseCLARITY: React.FC = () => {
  const [sections, setSections] = useState<DocumentSection[]>(mockSections);
  const [showPDF, setShowPDF] = useState(false);
  const [editingSection, setEditingSection] = useState<string | null>(null);
  const [showHelp, setShowHelp] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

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

  // Convert sections to accordion items
  const sectionAccordionItems = sections.map((section) => ({
    id: section.id,
    title: section.title,
    icon: getTypeIcon(section.type),
    status: section.hasIssues ? 'incomplete' : ('complete' as const),
    badge: section.userEdited ? 'Edited' : undefined,
    content: (
      <div className="space-y-3">
        <div className="flex items-center gap-4 text-sm">
          <span className="text-gray-600">
            Pages {section.pageStart}-{section.pageEnd}
          </span>
          <ClarityBadge
            variant={
              section.confidence === 'high'
                ? 'success'
                : section.confidence === 'medium'
                  ? 'warning'
                  : 'error'
            }
            size="sm"
          >
            {getConfidenceLabel(section.confidence)}
          </ClarityBadge>
        </div>

        {section.hasIssues && (
          <ClarityAlert
            type="warning"
            title="Needs your attention"
            message="This section has unclear structure or missing information. Please review and edit if needed."
            showIcon
          />
        )}

        {section.children && (
          <div className="space-y-2 mt-4">
            <h5 className="text-sm font-semibold text-gray-700">Subsections:</h5>
            {section.children.map((child) => (
              <div
                key={child.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-3">
                  {getTypeIcon(child.type)}
                  <div>
                    <span className="font-medium text-gray-900">{child.title}</span>
                    <span className="text-sm text-gray-500 ml-2">
                      Pages {child.pageStart}-{child.pageEnd}
                    </span>
                  </div>
                </div>
                <ClarityBadge
                  variant={
                    child.confidence === 'high'
                      ? 'success'
                      : child.confidence === 'medium'
                        ? 'warning'
                        : 'error'
                  }
                  size="sm"
                >
                  {getConfidenceLabel(child.confidence)}
                </ClarityBadge>
              </div>
            ))}
          </div>
        )}

        <div className="flex gap-2 mt-4">
          <ClarityButton
            variant="secondary"
            size="sm"
            icon={<Edit2 className="w-4 h-4" />}
            onClick={() => setEditingSection(section.id)}
          >
            Edit Title
          </ClarityButton>
          <ClarityButton
            variant="ghost"
            size="sm"
            icon={<Trash2 className="w-4 h-4" />}
            onClick={() => removeSection(section.id)}
          >
            Remove
          </ClarityButton>
        </div>
      </div>
    ),
  }));

  return (
    <div className="space-y-6">
      {/* Hero Section with ClarityCard */}
      <ClarityCard
        title="We Read Your Document"
        description={`Analyzed your ${mockStats.totalPages}-page document in ${mockStats.processingTime} seconds`}
        icon={<FileText className="w-6 h-6 text-purple-600" />}
        status="complete"
        badge="Complete"
        helpText="We identified the main sections, found tables and images, and organized everything by page numbers."
      >
        <div className="space-y-4">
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

          {/* Progressive Disclosure for Understanding */}
          <ClarityProgressiveDisclosure
            title="How Document Analysis Works"
            description="Learn more about what we do with your documents"
            levels={[
              {
                id: 'basic',
                label: 'Simple Explanation',
                icon: <Info className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>We read through your entire document and organize it into clear sections.</p>
                    <p>This helps us find all the important rules and requirements more easily.</p>
                  </div>
                ),
              },
              {
                id: 'detailed',
                label: 'Detailed Process',
                icon: <BookOpen className="w-4 h-4 text-purple-600" />,
                content: (
                  <div className="space-y-3">
                    <p>Our analysis process includes:</p>
                    <ul className="list-disc list-inside space-y-1 ml-4">
                      <li>Text extraction from PDFs, Word docs, and other formats</li>
                      <li>Structure detection to identify headings and hierarchy</li>
                      <li>Table and image recognition with content extraction</li>
                      <li>Key term identification and indexing</li>
                      <li>Confidence scoring for each section</li>
                    </ul>
                  </div>
                ),
                requiredLevel: 'intermediate',
              },
            ]}
            defaultLevel={0}
            showLevelIndicator
            compact
          />
        </div>
      </ClarityCard>

      {/* Quick Stats with ClarityMetrics */}
      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        <ClarityMetric
          label="Main Sections"
          value={mockStats.sections}
          icon={<BookOpen className="w-5 h-5 text-gray-600" />}
          helpText="Major topics we found in your document"
        />
        <ClarityMetric
          label="Data Tables"
          value={mockStats.tables}
          icon={<Grid className="w-5 h-5 text-purple-600" />}
          helpText="Tables containing important data"
        />
        <ClarityMetric
          label="Images & Charts"
          value={mockStats.images}
          icon={<FileImage className="w-5 h-5 text-purple-600" />}
          helpText="Visual content we'll analyze"
        />
        <ClarityMetric
          label="Key Terms"
          value={mockStats.keyTerms}
          icon={<Type className="w-5 h-5 text-purple-600" />}
          helpText="Important words and phrases"
        />
        <ClarityMetric
          label="Total Pages"
          value={mockStats.totalPages}
          icon={<BarChart2 className="w-5 h-5 text-purple-600" />}
          emphasis
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Document Structure with ClaritySection */}
        <div className="lg:col-span-2">
          <ClaritySection
            title="How We Organized Your Document"
            description="Review and edit the document structure"
            icon={<FileText className="w-5 h-5 text-purple-600" />}
            action={
              <div className="flex gap-2">
                <ClarityButton
                  variant="secondary"
                  size="sm"
                  icon={showPDF ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  onClick={() => setShowPDF(!showPDF)}
                >
                  {showPDF ? 'Hide' : 'Show'} Preview
                </ClarityButton>
                <ClarityButton
                  variant="primary"
                  size="sm"
                  icon={<Plus className="w-4 h-4" />}
                  onClick={addSection}
                >
                  Add Section
                </ClarityButton>
              </div>
            }
          >
            <ClarityAlert
              type="info"
              title="Quick tip"
              message="Double-click any section title to edit it. Red sections need your attention. Green sections look good to go."
              showIcon
            />

            <div className="mt-4">
              <ClarityAccordion items={sectionAccordionItems} allowMultiple showStatusIndicators />
            </div>

            {/* Actions */}
            <div className="mt-6 flex items-center justify-between pt-4 border-t border-gray-200">
              <div className="flex items-center gap-4">
                {userEditedSections > 0 && (
                  <ClarityBadge variant="info" icon={<Edit2 className="w-3 h-3" />}>
                    {userEditedSections} sections edited
                  </ClarityBadge>
                )}
                {sectionsWithIssues > 0 && (
                  <ClarityBadge variant="warning" icon={<AlertCircle className="w-3 h-3" />}>
                    {sectionsWithIssues} need review
                  </ClarityBadge>
                )}
              </div>

              <div className="flex gap-2">
                <ClarityButton
                  variant="ghost"
                  size="sm"
                  icon={<RotateCcw className="w-4 h-4" />}
                  onClick={() => setSections(mockSections)}
                >
                  Reset
                </ClarityButton>
                <ClarityButton
                  variant="secondary"
                  size="sm"
                  icon={<Download className="w-4 h-4" />}
                  onClick={() => {
                    setIsProcessing(true);
                    setTimeout(() => setIsProcessing(false), 2000);
                  }}
                  loading={isProcessing}
                >
                  Download Structure
                </ClarityButton>
              </div>
            </div>
          </ClaritySection>
        </div>

        {/* Side Panel */}
        <div className="space-y-4">
          {/* PDF Preview */}
          {showPDF && (
            <ClarityCard
              title="Document Preview"
              icon={<FileText className="w-5 h-5 text-gray-600" />}
            >
              <div className="bg-gray-100 rounded-lg p-8 text-center">
                <FileText className="w-12 h-12 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-600">PDF preview would appear here</p>
                <p className="text-sm text-gray-500 mt-1">Click sections to jump to pages</p>
              </div>
            </ClarityCard>
          )}

          {/* Status Summary with Progress */}
          <ClarityCard
            title="Structure Summary"
            icon={<BarChart2 className="w-5 h-5 text-gray-600" />}
          >
            <ClarityProgress
              steps={[
                {
                  id: 'total',
                  label: `${sections.length} Total Sections`,
                  status: 'complete' as const,
                },
                {
                  id: 'ready',
                  label: `${sections.filter((s) => !s.hasIssues).length} Ready`,
                  status: sectionsWithIssues === 0 ? 'complete' : ('current' as const),
                },
                {
                  id: 'reviewed',
                  label: 'All Reviewed',
                  status: sectionsWithIssues === 0 ? 'complete' : ('pending' as const),
                },
              ]}
              orientation="vertical"
              showDescriptions={false}
              compact
            />

            {sectionsWithIssues === 0 ? (
              <ClarityAlert
                type="success"
                title="Looking good!"
                message="All sections are ready for the next step."
                showIcon
              />
            ) : (
              <ClarityAlert
                type="warning"
                title="Almost there!"
                message={`${sectionsWithIssues} sections need your review before continuing.`}
                showIcon
              />
            )}
          </ClarityCard>

          {/* Next Steps */}
          <ClarityCard
            title="What's Next?"
            icon={<ChevronRight className="w-5 h-5 text-purple-600" />}
            status="pending"
            highlight
          >
            <p className="text-sm text-gray-700 mb-4">
              We'll use this structure to find the important rules and requirements in your
              document.
            </p>
            <ClarityButton
              variant="primary"
              fullWidth
              icon={<ChevronRight className="w-4 h-4" />}
              iconPosition="right"
              disabled={sectionsWithIssues > 0}
              tooltip={
                sectionsWithIssues > 0 ? 'Please review sections with issues first' : undefined
              }
            >
              Continue to Find Rules
            </ClarityButton>
          </ClarityCard>
        </div>
      </div>
    </div>
  );
};

export default DocumentAnalysisShowcaseCLARITY;

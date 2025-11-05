import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  CheckCircle,
  ChevronDown,
  Clock,
  Copy,
  Database,
  Download,
  Edit2,
  Eye,
  EyeOff,
  FileText,
  Filter,
  GitBranch,
  MessageSquare,
  MoreVertical,
  Plus,
  Search,
  Shield,
  ThumbsDown,
  ThumbsUp,
  Trash2,
  X,
  Zap,
} from 'lucide-react';

interface Requirement {
  id: string;
  text: string;
  category: 'quality' | 'performance' | 'security' | 'compliance' | 'functional';
  confidence: number;
  source: {
    section: string;
    page: number;
    paragraph: number;
  };
  isImplicit: boolean;
  validated: boolean;
  relatedRequirements?: string[];
  businessContext?: string;
}

const mockRequirements: Requirement[] = [
  {
    id: 'req-1',
    text: 'Minimum annotation accuracy must be 95% or higher',
    category: 'quality',
    confidence: 0.98,
    source: { section: '2.1 Quality Standards', page: 4, paragraph: 3 },
    isImplicit: false,
    validated: true,
  },
  {
    id: 'req-2',
    text: 'Response time for each annotation should not exceed 2 seconds',
    category: 'performance',
    confidence: 0.92,
    source: { section: '3.2 Performance Requirements', page: 8, paragraph: 1 },
    isImplicit: false,
    validated: true,
  },
  {
    id: 'req-3',
    text: 'All patient data must be encrypted at rest and in transit',
    category: 'security',
    confidence: 0.99,
    source: { section: '4.1 Security Compliance', page: 12, paragraph: 2 },
    isImplicit: false,
    validated: true,
  },
  {
    id: 'req-4',
    text: 'System should support concurrent annotation by multiple users',
    category: 'functional',
    confidence: 0.85,
    source: { section: '2.3 Workflow Requirements', page: 6, paragraph: 5 },
    isImplicit: true,
    validated: false,
    businessContext: 'Inferred from "team-based annotation" mentions',
  },
  {
    id: 'req-5',
    text: 'HIPAA compliance for all medical data handling',
    category: 'compliance',
    confidence: 0.97,
    source: { section: '1.2 Regulatory Requirements', page: 2, paragraph: 1 },
    isImplicit: false,
    validated: true,
  },
];

const categoryConfig = {
  quality: { color: 'purple', icon: Shield, label: 'Quality' },
  performance: { color: 'purple', icon: Zap, label: 'Performance' },
  security: { color: 'purple', icon: Shield, label: 'Security' },
  compliance: { color: 'purple', icon: FileText, label: 'Compliance' },
  functional: { color: 'purple', icon: Database, label: 'Functional' },
};

export const RequirementsExtractionShowcase: React.FC = () => {
  const [requirements, setRequirements] = useState(mockRequirements);
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [showOnlyUnvalidated, setShowOnlyUnvalidated] = useState(false);
  const [selectedRequirement, setSelectedRequirement] = useState<Requirement | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [bulkSelectMode, setBulkSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const filteredRequirements = requirements.filter((req) => {
    if (selectedCategory && req.category !== selectedCategory) return false;
    if (searchQuery && !req.text.toLowerCase().includes(searchQuery.toLowerCase())) return false;
    if (showOnlyUnvalidated && req.validated) return false;
    return true;
  });

  const stats = {
    total: requirements.length,
    validated: requirements.filter((r) => r.validated).length,
    implicit: requirements.filter((r) => r.isImplicit).length,
    byCategory: Object.entries(categoryConfig).map(([key, config]) => ({
      category: key,
      count: requirements.filter((r) => r.category === key).length,
      ...config,
    })),
  };

  const handleValidate = (id: string, validated: boolean) => {
    setRequirements((prev) => prev.map((req) => (req.id === id ? { ...req, validated } : req)));
  };

  const handleCategoryChange = (id: string, category: Requirement['category']) => {
    setRequirements((prev) => prev.map((req) => (req.id === id ? { ...req, category } : req)));
  };

  const handleTextEdit = (id: string, text: string) => {
    setRequirements((prev) => prev.map((req) => (req.id === id ? { ...req, text } : req)));
    setEditingId(null);
  };

  const handleBulkAction = (action: 'validate' | 'delete' | 'export') => {
    switch (action) {
      case 'validate':
        setRequirements((prev) =>
          prev.map((req) => (selectedIds.has(req.id) ? { ...req, validated: true } : req))
        );
        break;
      case 'delete':
        setRequirements((prev) => prev.filter((req) => !selectedIds.has(req.id)));
        break;
      case 'export':
        console.log('Exporting:', Array.from(selectedIds));
        break;
    }
    setSelectedIds(new Set());
    setBulkSelectMode(false);
  };

  return (
    <div className="space-y-6">
      {/* Header Stats */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Requirements Extraction Results</h3>

        {/* Summary Cards */}
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-6">
          {stats.byCategory.map((stat) => (
            <motion.div
              key={stat.category}
              whileHover={{ scale: 1.02 }}
              onClick={() =>
                setSelectedCategory(selectedCategory === stat.category ? null : stat.category)
              }
              className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                selectedCategory === stat.category
                  ? `border-${stat.color}-500 bg-${stat.color}-50`
                  : 'border-gray-200 bg-gray-50'
              }`}
            >
              <div className="flex items-center justify-between mb-2">
                <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
                <span className="text-2xl font-bold text-gray-900">{stat.count}</span>
              </div>
              <p className="text-sm text-gray-600">{stat.label}</p>
            </motion.div>
          ))}
        </div>

        {/* Progress Bar */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-gray-600">Validation Progress</span>
            <span className="font-medium">
              {stats.validated}/{stats.total} validated
            </span>
          </div>
          <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(stats.validated / stats.total) * 100}%` }}
              className="h-full bg-purple-500"
            />
          </div>
          {stats.implicit > 0 && (
            <p className="text-sm text-purple-600 flex items-center gap-1">
              <AlertCircle className="w-4 h-4" />
              {stats.implicit} implicit requirements found (not explicitly stated)
            </p>
          )}
        </div>
      </div>

      {/* Toolbar */}
      <div className="bg-white rounded-xl shadow-md p-4">
        <div className="flex flex-wrap items-center gap-4">
          {/* Search */}
          <div className="flex-1 min-w-[300px]">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
              <input
                type="text"
                placeholder="Search requirements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
              />
            </div>
          </div>

          {/* Filters */}
          <button
            onClick={() => setShowOnlyUnvalidated(!showOnlyUnvalidated)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg border transition-colors ${
              showOnlyUnvalidated
                ? 'border-purple-500 bg-purple-50 text-purple-700'
                : 'border-gray-200 hover:bg-gray-50'
            }`}
          >
            <Filter className="w-4 h-4" />
            {showOnlyUnvalidated ? 'Showing unvalidated only' : 'Show all'}
          </button>

          {/* Bulk Actions */}
          <button
            onClick={() => setBulkSelectMode(!bulkSelectMode)}
            className={`px-4 py-2 rounded-lg border transition-colors ${
              bulkSelectMode
                ? 'border-purple-500 bg-purple-50 text-purple-700'
                : 'border-gray-200 hover:bg-gray-50'
            }`}
          >
            {bulkSelectMode ? 'Cancel bulk mode' : 'Bulk select'}
          </button>

          {bulkSelectMode && selectedIds.size > 0 && (
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">{selectedIds.size} selected</span>
              <button
                onClick={() => handleBulkAction('validate')}
                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleBulkAction('export')}
                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"
              >
                <Download className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleBulkAction('delete')}
                className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Requirements Grid */}
      <div className="space-y-3">
        <AnimatePresence>
          {filteredRequirements.map((req) => {
            const CategoryIcon = categoryConfig[req.category].icon;
            const isSelected = selectedIds.has(req.id);
            const isEditing = editingId === req.id;

            return (
              <motion.div
                key={req.id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className={`bg-white rounded-lg shadow-md p-5 border-2 transition-all ${
                  isSelected ? 'border-purple-500 bg-purple-50' : 'border-transparent'
                } ${!req.validated ? 'border-l-4 border-l-purple-500' : ''}`}
              >
                <div className="flex items-start gap-4">
                  {/* Selection Checkbox */}
                  {bulkSelectMode && (
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={(e) => {
                        const newSet = new Set(selectedIds);
                        if (e.target.checked) {
                          newSet.add(req.id);
                        } else {
                          newSet.delete(req.id);
                        }
                        setSelectedIds(newSet);
                      }}
                      className="mt-1 w-4 h-4 text-purple-600 rounded focus:ring-purple-500"
                    />
                  )}

                  {/* Category Icon */}
                  <div className={`p-2 rounded-lg bg-${categoryConfig[req.category].color}-100`}>
                    <CategoryIcon
                      className={`w-5 h-5 text-${categoryConfig[req.category].color}-600`}
                    />
                  </div>

                  {/* Main Content */}
                  <div className="flex-1">
                    {/* Requirement Text */}
                    {isEditing ? (
                      <div className="flex items-start gap-2">
                        <textarea
                          defaultValue={req.text}
                          autoFocus
                          className="flex-1 p-2 border border-purple-500 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-purple-500"
                          onBlur={(e) => handleTextEdit(req.id, e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              handleTextEdit(req.id, e.currentTarget.value);
                            }
                            if (e.key === 'Escape') {
                              setEditingId(null);
                            }
                          }}
                        />
                        <button
                          onClick={() => setEditingId(null)}
                          className="p-1 text-gray-500 hover:text-gray-700"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <h4 className="font-medium text-gray-900 mb-2">
                        {req.text}
                        {req.isImplicit && (
                          <span className="ml-2 text-xs bg-purple-100 text-purple-700 px-2 py-1 rounded-full">
                            Implicit
                          </span>
                        )}
                      </h4>
                    )}

                    {/* Metadata */}
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-600 mb-3">
                      <button
                        onClick={() => setSelectedRequirement(req)}
                        className="flex items-center gap-1 hover:text-purple-600 transition-colors"
                      >
                        <Eye className="w-4 h-4" />
                        {req.source.section} • Page {req.source.page}
                      </button>

                      <div className="flex items-center gap-1">
                        <div className="flex items-center">
                          <div className="w-20 h-1.5 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-full ${
                                req.confidence > 0.9
                                  ? 'bg-purple-500'
                                  : req.confidence > 0.7
                                    ? 'bg-purple-300'
                                    : 'bg-purple-500'
                              }`}
                              style={{ width: `${req.confidence * 100}%` }}
                            />
                          </div>
                        </div>
                        <span className="text-xs">{Math.round(req.confidence * 100)}%</span>
                      </div>

                      {/* Category Selector */}
                      <div className="relative group">
                        <button className="flex items-center gap-1 px-2 py-1 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors">
                          {categoryConfig[req.category].label}
                          <ChevronDown className="w-3 h-3" />
                        </button>
                        <div className="absolute z-10 hidden group-hover:block top-full left-0 mt-1 bg-white rounded-lg shadow-lg border border-gray-200 py-1 min-w-[150px]">
                          {Object.entries(categoryConfig).map(([key, config]) => (
                            <button
                              key={key}
                              onClick={() =>
                                handleCategoryChange(req.id, key as Requirement['category'])
                              }
                              className="w-full px-3 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2"
                            >
                              <config.icon className={`w-4 h-4 text-${config.color}-600`} />
                              {config.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {/* Business Context */}
                    {req.businessContext && (
                      <div className="mb-3 p-3 bg-purple-50 rounded-lg border border-purple-200">
                        <p className="text-sm text-purple-700 flex items-start gap-2">
                          <MessageSquare className="w-4 h-4 mt-0.5" />
                          {req.businessContext}
                        </p>
                      </div>
                    )}

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                      {!req.validated ? (
                        <>
                          <button
                            onClick={() => handleValidate(req.id, true)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg text-sm font-medium transition-colors"
                          >
                            <ThumbsUp className="w-4 h-4" />
                            Approve
                          </button>
                          <button
                            onClick={() => handleValidate(req.id, false)}
                            className="flex items-center gap-1 px-3 py-1.5 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-lg text-sm font-medium transition-colors"
                          >
                            <ThumbsDown className="w-4 h-4" />
                            Reject
                          </button>
                        </>
                      ) : (
                        <span className="flex items-center gap-1 text-purple-600 text-sm">
                          <CheckCircle className="w-4 h-4" />
                          Validated
                        </span>
                      )}

                      <button
                        onClick={() => setEditingId(req.id)}
                        className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                      >
                        <Edit2 className="w-4 h-4" />
                      </button>

                      <button className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                        <Copy className="w-4 h-4" />
                      </button>

                      <button className="p-1.5 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </div>

      {/* Source Detail Modal */}
      <AnimatePresence>
        {selectedRequirement && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50"
            onClick={() => setSelectedRequirement(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-auto"
            >
              <div className="p-6">
                <div className="flex items-start justify-between mb-4">
                  <h3 className="text-lg font-semibold text-gray-900">Source Document</h3>
                  <button
                    onClick={() => setSelectedRequirement(null)}
                    className="p-1 text-gray-500 hover:text-gray-700"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <p className="text-sm text-gray-600 mb-2">
                      {selectedRequirement.source.section} • Page {selectedRequirement.source.page}
                    </p>
                    <p className="text-gray-800 leading-relaxed">
                      "...The system must maintain a{' '}
                      <mark className="bg-purple-200">
                        minimum annotation accuracy of 95% or higher
                      </mark>
                      across all document types. This requirement is critical for maintaining
                      quality standards and ensuring reliable outputs for downstream processes..."
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
                      View in Document
                    </button>
                    <button className="px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg font-medium transition-colors">
                      Find Similar
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

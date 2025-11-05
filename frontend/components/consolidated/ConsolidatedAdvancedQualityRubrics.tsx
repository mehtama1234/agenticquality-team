import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardCheck,
  Settings,
  FileText,
  Users,
  Plus,
  Edit,
  Copy,
  Trash2,
  Star,
  CheckCircle,
  AlertCircle,
  Clock,
  Target,
  BarChart3,
  Eye,
  Download,
  Upload,
  Search,
  Filter,
  Save,
  Grid,
  List,
  TrendingUp
} from 'lucide-react';
import {
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell
} from 'recharts';

interface RubricCriterion {
  id: string;
  name: string;
  description: string;
  weight: number;
  levels: {
    level: number;
    name: string;
    description: string;
    points: number;
  }[];
}

interface Rubric {
  id: string;
  name: string;
  description: string;
  category: 'code-quality' | 'documentation' | 'testing' | 'design' | 'performance' | 'security';
  status: 'draft' | 'active' | 'archived';
  criteria: RubricCriterion[];
  createdBy: string;
  createdAt: string;
  lastModified: string;
  usageCount: number;
  averageScore: number;
}

interface Assessment {
  id: string;
  rubricId: string;
  assessedBy: string;
  targetId: string;
  targetType: 'code' | 'documentation' | 'design' | 'project';
  scores: { [criterionId: string]: number };
  totalScore: number;
  feedback: string;
  timestamp: string;
  status: 'completed' | 'in-progress' | 'pending-review';
}

const ConsolidatedAdvancedQualityRubrics: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('rubric-designer');
  const [selectedRubric, setSelectedRubric] = useState<Rubric | null>(null);
  const [editingCriterion, setEditingCriterion] = useState<RubricCriterion | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Mock rubric data
  const rubrics: Rubric[] = [
    {
      id: 'rubric-1',
      name: 'Code Quality Assessment',
      description: 'Comprehensive code quality evaluation framework',
      category: 'code-quality',
      status: 'active',
      criteria: [
        {
          id: 'criterion-1',
          name: 'Code Readability',
          description: 'How clear and understandable the code is',
          weight: 25,
          levels: [
            { level: 1, name: 'Poor', description: 'Code is hard to read and understand', points: 1 },
            { level: 2, name: 'Fair', description: 'Code is somewhat readable', points: 2 },
            { level: 3, name: 'Good', description: 'Code is clear and well-structured', points: 3 },
            { level: 4, name: 'Excellent', description: 'Code is exceptionally clear and elegant', points: 4 }
          ]
        },
        {
          id: 'criterion-2',
          name: 'Error Handling',
          description: 'Quality of error handling and edge case management',
          weight: 20,
          levels: [
            { level: 1, name: 'Poor', description: 'No error handling', points: 1 },
            { level: 2, name: 'Fair', description: 'Basic error handling', points: 2 },
            { level: 3, name: 'Good', description: 'Comprehensive error handling', points: 3 },
            { level: 4, name: 'Excellent', description: 'Robust error handling with graceful degradation', points: 4 }
          ]
        }
      ],
      createdBy: 'John Doe',
      createdAt: '2024-01-10T09:00:00Z',
      lastModified: '2024-01-15T11:30:00Z',
      usageCount: 245,
      averageScore: 3.2
    },
    {
      id: 'rubric-2',
      name: 'Documentation Quality',
      description: 'Assessment framework for technical documentation',
      category: 'documentation',
      status: 'active',
      criteria: [
        {
          id: 'criterion-3',
          name: 'Completeness',
          description: 'How complete and comprehensive the documentation is',
          weight: 30,
          levels: [
            { level: 1, name: 'Incomplete', description: 'Major sections missing', points: 1 },
            { level: 2, name: 'Partial', description: 'Some sections missing', points: 2 },
            { level: 3, name: 'Complete', description: 'All required sections present', points: 3 },
            { level: 4, name: 'Comprehensive', description: 'Exceeds requirements with additional valuable content', points: 4 }
          ]
        }
      ],
      createdBy: 'Jane Smith',
      createdAt: '2024-01-08T14:00:00Z',
      lastModified: '2024-01-12T16:45:00Z',
      usageCount: 156,
      averageScore: 3.7
    },
    {
      id: 'rubric-3',
      name: 'Security Assessment',
      description: 'Security-focused quality evaluation rubric',
      category: 'security',
      status: 'draft',
      criteria: [],
      createdBy: 'Bob Wilson',
      createdAt: '2024-01-14T10:30:00Z',
      lastModified: '2024-01-14T10:30:00Z',
      usageCount: 0,
      averageScore: 0
    }
  ];

  // Mock assessment data
  const assessments: Assessment[] = [
    {
      id: 'assessment-1',
      rubricId: 'rubric-1',
      assessedBy: 'Alice Brown',
      targetId: 'project-123',
      targetType: 'code',
      scores: { 'criterion-1': 3, 'criterion-2': 4 },
      totalScore: 3.4,
      feedback: 'Good overall code quality with excellent error handling.',
      timestamp: '2024-01-15T11:00:00Z',
      status: 'completed'
    }
  ];

  const getCategoryColor = (category: Rubric['category']) => {
    const colors = {
      'code-quality': 'bg-purple-100 text-purple-800',
      'documentation': 'bg-purple-100 text-purple-800',
      'testing': 'bg-purple-100 text-purple-800',
      'design': 'bg-purple-100 text-purple-800',
      'performance': 'bg-purple-100 text-purple-400',
      'security': 'bg-purple-100 text-purple-800'
    };
    return colors[category];
  };

  const getStatusColor = (status: Rubric['status']) => {
    const colors = {
      draft: 'text-gray-600 bg-gray-100',
      active: 'text-purple-600 bg-purple-100',
      archived: 'text-purple-400 bg-purple-100'
    };
    return colors[status];
  };

  const filteredRubrics = rubrics.filter(rubric => {
    const matchesSearch = rubric.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         rubric.description.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = categoryFilter === 'all' || rubric.category === categoryFilter;
    return matchesSearch && matchesCategory;
  });

  const renderRubricDesigner = () => (
    <div className="space-y-6">
      {/* Rubric Gallery */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-lg font-semibold text-gray-900">Rubric Gallery</h3>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode('grid')}
                className={`p-2 rounded ${viewMode === 'grid' ? 'bg-purple-100 text-purple-600' : 'text-gray-400'}`}
              >
                <Grid className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode('list')}
                className={`p-2 rounded ${viewMode === 'list' ? 'bg-purple-100 text-purple-600' : 'text-gray-400'}`}
              >
                <List className="w-4 h-4" />
              </button>
            </div>
            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              New Rubric
            </button>
          </div>
        </div>

        <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4' : 'space-y-4'}>
          {filteredRubrics.map(rubric => (
            <motion.div
              key={rubric.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="border border-gray-200 rounded-lg p-4 hover:border-purple-300 hover:shadow-md transition-all cursor-pointer"
              onClick={() => setSelectedRubric(rubric)}
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{rubric.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{rubric.description}</p>
                </div>
                <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(rubric.status)}`}>
                  {rubric.status}
                </span>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <span className={`px-2 py-1 rounded-full ${getCategoryColor(rubric.category)}`}>
                  {rubric.category.replace('-', ' ')}
                </span>
                <div className="flex items-center space-x-3">
                  <span>{rubric.criteria.length} criteria</span>
                  <span>{rubric.usageCount} uses</span>
                  <div className="flex items-center space-x-1">
                    <Star className="w-3 h-3 text-purple-400" />
                    <span>{rubric.averageScore.toFixed(1)}</span>
                  </div>
                </div>
              </div>

              <div className="mt-3 flex space-x-2">
                <button className="flex-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded flex items-center justify-center gap-1">
                  <Edit className="w-3 h-3" />
                  Edit
                </button>
                <button className="flex-1 text-xs bg-gray-100 hover:bg-gray-200 text-gray-700 px-3 py-1 rounded flex items-center justify-center gap-1">
                  <Copy className="w-3 h-3" />
                  Clone
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Rubric Editor */}
      <AnimatePresence>
        {selectedRubric && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="bg-white rounded-lg shadow-sm p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-semibold text-gray-900">Edit Rubric: {selectedRubric.name}</h3>
              <button
                onClick={() => setSelectedRubric(null)}
                className="text-gray-400 hover:text-gray-600"
              >
                ×
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Criteria List */}
              <div className="lg:col-span-2">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-medium text-gray-900">Assessment Criteria</h4>
                  <button className="bg-purple-600 text-white px-3 py-1 rounded text-sm flex items-center gap-1">
                    <Plus className="w-3 h-3" />
                    Add Criterion
                  </button>
                </div>

                <div className="space-y-4">
                  {selectedRubric.criteria.map(criterion => (
                    <div key={criterion.id} className="border border-gray-200 rounded-lg p-4">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <h5 className="font-medium text-gray-900">{criterion.name}</h5>
                          <p className="text-sm text-gray-600">{criterion.description}</p>
                          <p className="text-xs text-gray-500 mt-1">Weight: {criterion.weight}%</p>
                        </div>
                        <div className="flex space-x-2">
                          <button
                            onClick={() => setEditingCriterion(criterion)}
                            className="text-gray-400 hover:text-gray-600"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                          <button className="text-gray-400 hover:text-purple-600">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        {criterion.levels.map(level => (
                          <div key={level.level} className="bg-gray-50 rounded p-2">
                            <div className="flex items-center justify-between mb-1">
                              <span className="text-xs font-medium text-gray-700">{level.name}</span>
                              <span className="text-xs text-gray-500">{level.points} pts</span>
                            </div>
                            <p className="text-xs text-gray-600">{level.description}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rubric Properties */}
              <div>
                <h4 className="font-medium text-gray-900 mb-4">Rubric Properties</h4>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                    <input
                      type="text"
                      value={selectedRubric.name}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                    <textarea
                      value={selectedRubric.description}
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <select
                      value={selectedRubric.category}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="code-quality">Code Quality</option>
                      <option value="documentation">Documentation</option>
                      <option value="testing">Testing</option>
                      <option value="design">Design</option>
                      <option value="performance">Performance</option>
                      <option value="security">Security</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      value={selectedRubric.status}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="draft">Draft</option>
                      <option value="active">Active</option>
                      <option value="archived">Archived</option>
                    </select>
                  </div>

                  <div className="pt-4 space-y-2">
                    <button className="w-full bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700">
                      Save Changes
                    </button>
                    <button className="w-full border border-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-50">
                      Preview Rubric
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );

  const renderScoringMatrices = () => (
    <div className="space-y-6">
      {/* Scoring Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Total Assessments</p>
              <p className="text-2xl font-bold text-gray-900">1,247</p>
            </div>
            <ClipboardCheck className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Average Score</p>
              <p className="text-2xl font-bold text-purple-600">3.4/4.0</p>
            </div>
            <Star className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Active Rubrics</p>
              <p className="text-2xl font-bold text-purple-600">23</p>
            </div>
            <FileText className="w-8 h-8 text-purple-500" />
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600">Quality Trend</p>
              <p className="text-2xl font-bold text-purple-600">+12%</p>
            </div>
            <TrendingUp className="w-8 h-8 text-purple-500" />
          </div>
        </div>
      </div>

      {/* Score Distribution */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Score Distribution Analysis</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { category: 'Code Quality', excellent: 45, good: 35, fair: 15, poor: 5 },
              { category: 'Documentation', excellent: 30, good: 40, fair: 20, poor: 10 },
              { category: 'Testing', excellent: 25, good: 45, fair: 25, poor: 5 },
              { category: 'Security', excellent: 20, good: 30, fair: 35, poor: 15 }
            ]}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="category" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="excellent" stackId="a" fill="#10B981" name="Excellent" />
              <Bar dataKey="good" stackId="a" fill="#3B82F6" name="Good" />
              <Bar dataKey="fair" stackId="a" fill="#F59E0B" name="Fair" />
              <Bar dataKey="poor" stackId="a" fill="#EF4444" name="Poor" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderAssessmentTeams = () => (
    <div className="space-y-6">
      {/* Team Performance */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Assessment Team Performance</h3>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            { name: 'Alice Brown', role: 'Senior Reviewer', assessments: 89, avgScore: 3.4, consistency: 94 },
            { name: 'Bob Wilson', role: 'Quality Lead', assessments: 156, avgScore: 3.1, consistency: 91 },
            { name: 'Carol Davis', role: 'Code Reviewer', assessments: 67, avgScore: 3.6, consistency: 88 },
            { name: 'David Kim', role: 'Security Expert', assessments: 123, avgScore: 2.9, consistency: 96 },
            { name: 'Eva Martinez', role: 'Documentation Lead', assessments: 78, avgScore: 3.8, consistency: 89 },
            { name: 'Frank Johnson', role: 'Testing Expert', assessments: 145, avgScore: 3.3, consistency: 92 }
          ].map(member => (
            <div key={member.name} className="border border-gray-200 rounded-lg p-4">
              <div className="flex items-center space-x-3 mb-3">
                <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                  <Users className="w-5 h-5 text-purple-600" />
                </div>
                <div>
                  <h4 className="font-medium text-gray-900">{member.name}</h4>
                  <p className="text-sm text-gray-600">{member.role}</p>
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Assessments</span>
                  <span className="font-medium">{member.assessments}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Avg Score</span>
                  <span className="font-medium">{member.avgScore}/4.0</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Consistency</span>
                  <span className="font-medium">{member.consistency}%</span>
                </div>
              </div>

              <div className="mt-3 pt-3 border-t border-gray-200">
                <button className="w-full text-sm bg-purple-100 hover:bg-purple-200 text-purple-700 px-3 py-1 rounded">
                  View Details
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Calibration Sessions */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Calibration Sessions</h3>

        <div className="space-y-4">
          {[
            { id: 1, title: 'Code Quality Standards Alignment', date: '2024-01-20', participants: 8, status: 'scheduled' },
            { id: 2, title: 'Security Assessment Training', date: '2024-01-18', participants: 12, status: 'completed' },
            { id: 3, title: 'Documentation Rubric Review', date: '2024-01-15', participants: 6, status: 'completed' }
          ].map(session => (
            <div key={session.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{session.title}</h4>
                <p className="text-sm text-gray-600">{session.date} • {session.participants} participants</p>
              </div>
              <span className={`px-3 py-1 text-xs rounded-full ${
                session.status === 'completed' ? 'bg-purple-100 text-purple-800' : 'bg-purple-100 text-purple-800'
              }`}>
                {session.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const renderComplianceTracking = () => (
    <div className="space-y-6">
      {/* Compliance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Compliance Rate</h4>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">94.7%</div>
            <p className="text-sm text-gray-600">Quality standards met</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Audit Readiness</h4>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-600 mb-2">87%</div>
            <p className="text-sm text-gray-600">Ready for review</p>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm p-6">
          <h4 className="font-semibold text-gray-900 mb-4">Risk Level</h4>
          <div className="text-center">
            <div className="text-3xl font-bold text-purple-400 mb-2">Low</div>
            <p className="text-sm text-gray-600">Quality risk assessment</p>
          </div>
        </div>
      </div>

      {/* Standards Compliance */}
      <div className="bg-white rounded-lg shadow-sm p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Standards Compliance Dashboard</h3>

        <div className="space-y-4">
          {[
            { standard: 'ISO 9001', compliance: 96, lastAudit: '2024-01-10', nextAudit: '2024-04-10', status: 'compliant' },
            { standard: 'SOC 2', compliance: 89, lastAudit: '2024-01-05', nextAudit: '2024-03-05', status: 'compliant' },
            { standard: 'GDPR', compliance: 94, lastAudit: '2024-01-15', nextAudit: '2024-07-15', status: 'compliant' },
            { standard: 'HIPAA', compliance: 87, lastAudit: '2024-01-08', nextAudit: '2024-06-08', status: 'review-needed' }
          ].map(item => (
            <div key={item.standard} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg">
              <div className="flex-1">
                <h4 className="font-medium text-gray-900">{item.standard}</h4>
                <p className="text-sm text-gray-600">Last audit: {item.lastAudit} • Next: {item.nextAudit}</p>
              </div>
              <div className="flex items-center space-x-4">
                <div className="text-right">
                  <div className="font-medium text-gray-900">{item.compliance}%</div>
                  <div className="text-xs text-gray-500">Compliance</div>
                </div>
                <span className={`px-3 py-1 text-xs rounded-full ${
                  item.status === 'compliant' ? 'bg-purple-100 text-purple-800' : 'bg-purple-100 text-purple-400'
                }`}>
                  {item.status.replace('-', ' ')}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );

  const tabs = [
    { id: 'rubric-designer', label: 'Rubric Designer', icon: Settings },
    { id: 'scoring-matrices', label: 'Scoring Matrices', icon: BarChart3 },
    { id: 'assessment-teams', label: 'Assessment Teams', icon: Users },
    { id: 'compliance-tracking', label: 'Compliance Tracking', icon: CheckCircle }
  ];

  return (
    <div className="h-screen bg-gray-50 flex flex-col">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="bg-purple-100 p-2 rounded-lg">
              <ClipboardCheck className="w-6 h-6 text-purple-600" />
            </div>
            <div>
              <h1 className="text-xl font-semibold text-gray-900">
                Advanced Quality Rubrics
              </h1>
              <div className="flex items-center space-x-4 text-sm text-gray-600">
                <span className="bg-purple-100 text-purple-800 px-2 py-1 rounded-full font-medium">
                  CONSOLIDATED
                </span>
                <span>Advanced rubrics management and quality standardization</span>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-4">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
              <input
                type="text"
                placeholder="Search rubrics..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 focus:ring-2 focus:ring-purple-500"
            >
              <option value="all">All Categories</option>
              <option value="code-quality">Code Quality</option>
              <option value="documentation">Documentation</option>
              <option value="testing">Testing</option>
              <option value="design">Design</option>
              <option value="performance">Performance</option>
              <option value="security">Security</option>
            </select>

            <button className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center gap-2">
              <Download className="w-4 h-4" />
              Export
            </button>
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div className="bg-white border-b border-gray-200">
        <nav className="flex space-x-8 px-6">
          {tabs.map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-purple-500 text-purple-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 overflow-auto p-6">
        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'rubric-designer' && renderRubricDesigner()}
            {activeTab === 'scoring-matrices' && renderScoringMatrices()}
            {activeTab === 'assessment-teams' && renderAssessmentTeams()}
            {activeTab === 'compliance-tracking' && renderComplianceTracking()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ConsolidatedAdvancedQualityRubrics;
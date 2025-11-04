import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  AlertTriangle,
  Clock,
  Users,
  ArrowUp,
  CheckCircle,
  XCircle,
  MessageSquare,
  Bell,
  User,
  Calendar,
  Flag,
  Zap,
  Eye,
  FileText,
  Send,
  ChevronRight,
  ChevronDown,
  Filter,
  Search,
  MoreHorizontal,
  Edit,
  Archive,
  Star
} from 'lucide-react';

interface EscalationIssue {
  id: string;
  title: string;
  description: string;
  category: 'quality' | 'privacy' | 'performance' | 'security' | 'compliance';
  priority: 'critical' | 'high' | 'medium' | 'low';
  status: 'open' | 'in_progress' | 'escalated' | 'resolved' | 'closed';
  severity: 'blocker' | 'major' | 'minor' | 'trivial';
  assignee: {
    name: string;
    role: string;
    avatar: string;
  };
  reporter: {
    name: string;
    role: string;
    avatar: string;
  };
  escalationLevel: number;
  escalationPath: Array<{
    level: number;
    role: string;
    name: string;
    escalatedAt?: string;
    resolution?: string;
  }>;
  timeline: Array<{
    id: string;
    timestamp: string;
    actor: string;
    action: string;
    description: string;
    type: 'created' | 'assigned' | 'escalated' | 'commented' | 'status_changed' | 'resolved';
  }>;
  metrics: {
    timeToFirstResponse: string;
    timeToResolution?: string;
    escalationCount: number;
    reopenCount: number;
  };
  impact: {
    affected_videos: number;
    affected_users: number;
    business_impact: 'low' | 'medium' | 'high' | 'critical';
    customer_facing: boolean;
  };
  attachments: Array<{
    name: string;
    type: string;
    size: string;
    url: string;
  }>;
  createdAt: string;
  updatedAt: string;
  dueDate?: string;
}

interface EscalationIssuesManagementProps {
  issues?: EscalationIssue[];
  title?: string;
  subtitle?: string;
  className?: string;
  onIssueClick?: (issue: EscalationIssue) => void;
  onEscalate?: (issueId: string) => void;
  onAssign?: (issueId: string, assignee: string) => void;
  onComment?: (issueId: string, comment: string) => void;
}

const EscalationIssuesManagement: React.FC<EscalationIssuesManagementProps> = ({
  issues: propIssues,
  title = "Escalation & Issues Management",
  subtitle = "Quality issue tracking, escalation management, and resolution workflow",
  className = "",
  onIssueClick,
  onEscalate,
  onAssign,
  onComment
}) => {
  const [selectedIssue, setSelectedIssue] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [filterPriority, setFilterPriority] = useState<string>('all');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [newComment, setNewComment] = useState('');

  // Default escalation issues for security video domain
  const defaultIssues: EscalationIssue[] = [
    {
      id: 'ESC-001',
      title: 'Face Detection Accuracy Below Threshold',
      description: 'Face detection accuracy has dropped to 78% in low-light conditions, below the required 95% threshold',
      category: 'quality',
      priority: 'high',
      status: 'escalated',
      severity: 'major',
      assignee: {
        name: 'Mike Rodriguez',
        role: 'Senior Security Analyst',
        avatar: 'MR'
      },
      reporter: {
        name: 'QA-Agent-v3',
        role: 'Quality Assurance Agent',
        avatar: 'QA'
      },
      escalationLevel: 2,
      escalationPath: [
        { level: 1, role: 'Security Analyst', name: 'Lisa Park' },
        { level: 2, role: 'Senior Security Analyst', name: 'Mike Rodriguez', escalatedAt: '2024-01-18 14:30' },
        { level: 3, role: 'Technical Lead', name: 'David Thompson' },
        { level: 4, role: 'Engineering Manager', name: 'Sarah Johnson' }
      ],
      timeline: [
        {
          id: 'tl-001',
          timestamp: '2024-01-18 10:15',
          actor: 'QA-Agent-v3',
          action: 'created',
          description: 'Issue automatically detected by quality monitoring',
          type: 'created'
        },
        {
          id: 'tl-002',
          timestamp: '2024-01-18 10:30',
          actor: 'Lisa Park',
          action: 'assigned',
          description: 'Assigned to Lisa Park for initial investigation',
          type: 'assigned'
        },
        {
          id: 'tl-003',
          timestamp: '2024-01-18 14:30',
          actor: 'Lisa Park',
          action: 'escalated',
          description: 'Escalated to Level 2 - requires model retraining',
          type: 'escalated'
        }
      ],
      metrics: {
        timeToFirstResponse: '15 minutes',
        escalationCount: 1,
        reopenCount: 0
      },
      impact: {
        affected_videos: 234,
        affected_users: 15,
        business_impact: 'high',
        customer_facing: true
      },
      attachments: [
        { name: 'performance_logs.json', type: 'JSON', size: '2.3 MB', url: '/logs/performance_logs.json' },
        { name: 'detection_results.csv', type: 'CSV', size: '856 KB', url: '/data/detection_results.csv' }
      ],
      createdAt: '2024-01-18 10:15',
      updatedAt: '2024-01-18 14:30',
      dueDate: '2024-01-20 17:00'
    },
    {
      id: 'ESC-002',
      title: 'Privacy Data Retention Violation',
      description: 'System retained biometric data beyond the 30-day policy limit for 45 videos',
      category: 'privacy',
      priority: 'critical',
      status: 'in_progress',
      severity: 'blocker',
      assignee: {
        name: 'Dr. Sarah Kim',
        role: 'Privacy Compliance Officer',
        avatar: 'SK'
      },
      reporter: {
        name: 'Compliance-Agent',
        role: 'Compliance Monitoring Agent',
        avatar: 'CA'
      },
      escalationLevel: 3,
      escalationPath: [
        { level: 1, role: 'Privacy Analyst', name: 'Jennifer Wu', escalatedAt: '2024-01-17 09:00' },
        { level: 2, role: 'Privacy Officer', name: 'Dr. Sarah Kim', escalatedAt: '2024-01-17 11:30' },
        { level: 3, role: 'Legal Counsel', name: 'Robert Chen', escalatedAt: '2024-01-17 15:45' },
        { level: 4, role: 'Chief Compliance Officer', name: 'Maria Garcia' }
      ],
      timeline: [
        {
          id: 'tl-004',
          timestamp: '2024-01-17 08:45',
          actor: 'Compliance-Agent',
          action: 'created',
          description: 'Automated compliance scan detected retention policy violation',
          type: 'created'
        },
        {
          id: 'tl-005',
          timestamp: '2024-01-17 15:45',
          actor: 'Robert Chen',
          action: 'commented',
          description: 'Legal review confirms GDPR Article 5 violation - immediate remediation required',
          type: 'commented'
        }
      ],
      metrics: {
        timeToFirstResponse: '5 minutes',
        escalationCount: 2,
        reopenCount: 0
      },
      impact: {
        affected_videos: 45,
        affected_users: 128,
        business_impact: 'critical',
        customer_facing: true
      },
      attachments: [
        { name: 'compliance_audit.pdf', type: 'PDF', size: '1.2 MB', url: '/reports/compliance_audit.pdf' },
        { name: 'retention_violations.xlsx', type: 'Excel', size: '445 KB', url: '/data/retention_violations.xlsx' }
      ],
      createdAt: '2024-01-17 08:45',
      updatedAt: '2024-01-17 15:45',
      dueDate: '2024-01-18 12:00'
    },
    {
      id: 'ESC-003',
      title: 'System Performance Degradation',
      description: 'Processing latency increased to 180ms, exceeding the 100ms SLA requirement',
      category: 'performance',
      priority: 'medium',
      status: 'open',
      severity: 'minor',
      assignee: {
        name: 'Alex Thompson',
        role: 'DevOps Engineer',
        avatar: 'AT'
      },
      reporter: {
        name: 'Monitor-Agent',
        role: 'Performance Monitoring Agent',
        avatar: 'MA'
      },
      escalationLevel: 1,
      escalationPath: [
        { level: 1, role: 'DevOps Engineer', name: 'Alex Thompson' },
        { level: 2, role: 'Senior DevOps Engineer', name: 'Chris Martinez' },
        { level: 3, role: 'Infrastructure Lead', name: 'Kevin Lee' }
      ],
      timeline: [
        {
          id: 'tl-006',
          timestamp: '2024-01-19 16:20',
          actor: 'Monitor-Agent',
          action: 'created',
          description: 'Performance threshold breach detected during peak load',
          type: 'created'
        }
      ],
      metrics: {
        timeToFirstResponse: 'Pending',
        escalationCount: 0,
        reopenCount: 0
      },
      impact: {
        affected_videos: 89,
        affected_users: 12,
        business_impact: 'medium',
        customer_facing: false
      },
      attachments: [
        { name: 'performance_metrics.json', type: 'JSON', size: '890 KB', url: '/metrics/performance_metrics.json' }
      ],
      createdAt: '2024-01-19 16:20',
      updatedAt: '2024-01-19 16:20'
    },
    {
      id: 'ESC-004',
      title: 'Medical Terminology Validation Pending',
      description: 'Five healthcare facility videos require medical expert validation before processing completion',
      category: 'compliance',
      priority: 'medium',
      status: 'in_progress',
      severity: 'minor',
      assignee: {
        name: 'Dr. Sarah Kim',
        role: 'Medical Terminology Expert',
        avatar: 'SK'
      },
      reporter: {
        name: 'QA-Agent-v3',
        role: 'Quality Assurance Agent',
        avatar: 'QA'
      },
      escalationLevel: 1,
      escalationPath: [
        { level: 1, role: 'Medical Expert', name: 'Dr. Sarah Kim' },
        { level: 2, role: 'Medical Review Board', name: 'Dr. Michael Chang' },
        { level: 3, role: 'Compliance Officer', name: 'Jennifer Wu' }
      ],
      timeline: [
        {
          id: 'tl-007',
          timestamp: '2024-01-19 09:00',
          actor: 'QA-Agent-v3',
          action: 'created',
          description: 'Medical terminology validation required for healthcare videos',
          type: 'created'
        },
        {
          id: 'tl-008',
          timestamp: '2024-01-19 09:15',
          actor: 'Dr. Sarah Kim',
          action: 'commented',
          description: 'Starting medical terminology review process',
          type: 'commented'
        }
      ],
      metrics: {
        timeToFirstResponse: '15 minutes',
        escalationCount: 0,
        reopenCount: 0
      },
      impact: {
        affected_videos: 5,
        affected_users: 3,
        business_impact: 'low',
        customer_facing: false
      },
      attachments: [
        { name: 'medical_videos_list.csv', type: 'CSV', size: '12 KB', url: '/data/medical_videos_list.csv' }
      ],
      createdAt: '2024-01-19 09:00',
      updatedAt: '2024-01-19 09:15',
      dueDate: '2024-01-21 17:00'
    }
  ];

  const issues = propIssues || defaultIssues;

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'critical': return 'text-red-600 bg-red-100 border-red-200';
      case 'high': return 'text-orange-600 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-600 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-600 bg-green-100 border-green-200';
      default: return 'text-gray-600 bg-gray-100 border-gray-200';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'open': return 'text-blue-600 bg-blue-100';
      case 'in_progress': return 'text-purple-600 bg-purple-100';
      case 'escalated': return 'text-orange-600 bg-orange-100';
      case 'resolved': return 'text-green-600 bg-green-100';
      case 'closed': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'quality': return <Star className="w-4 h-4" />;
      case 'privacy': return <Eye className="w-4 h-4" />;
      case 'performance': return <Zap className="w-4 h-4" />;
      case 'security': return <AlertTriangle className="w-4 h-4" />;
      case 'compliance': return <FileText className="w-4 h-4" />;
      default: return <Flag className="w-4 h-4" />;
    }
  };

  const getImpactColor = (impact: string) => {
    switch (impact) {
      case 'critical': return 'text-red-600';
      case 'high': return 'text-orange-600';
      case 'medium': return 'text-yellow-600';
      case 'low': return 'text-green-600';
      default: return 'text-gray-600';
    }
  };

  const filteredIssues = issues.filter(issue => {
    const matchesStatus = filterStatus === 'all' || issue.status === filterStatus;
    const matchesPriority = filterPriority === 'all' || issue.priority === filterPriority;
    const matchesCategory = filterCategory === 'all' || issue.category === filterCategory;
    const matchesSearch = searchTerm === '' ||
      issue.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      issue.id.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesStatus && matchesPriority && matchesCategory && matchesSearch;
  });

  const handleEscalate = (issueId: string) => {
    if (onEscalate) {
      onEscalate(issueId);
    }
  };

  const handleAddComment = (issueId: string) => {
    if (newComment.trim() && onComment) {
      onComment(issueId, newComment);
      setNewComment('');
    }
  };

  const getTimelineIcon = (type: string) => {
    switch (type) {
      case 'created': return <Flag className="w-3 h-3 text-blue-600" />;
      case 'assigned': return <User className="w-3 h-3 text-purple-600" />;
      case 'escalated': return <ArrowUp className="w-3 h-3 text-orange-600" />;
      case 'commented': return <MessageSquare className="w-3 h-3 text-green-600" />;
      case 'status_changed': return <CheckCircle className="w-3 h-3 text-blue-600" />;
      case 'resolved': return <CheckCircle className="w-3 h-3 text-green-600" />;
      default: return <Clock className="w-3 h-3 text-gray-600" />;
    }
  };

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Header */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        <div className="p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center">
                <ArrowUp className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <h2 className="text-xl font-bold text-gray-900">{title}</h2>
                <p className="text-sm text-gray-600">{subtitle}</p>
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold text-orange-600">
                {issues.filter(i => i.status === 'escalated').length}
              </div>
              <div className="text-sm text-gray-600">Escalated Issues</div>
            </div>
          </div>
        </div>

        {/* Summary Stats */}
        <div className="p-6 bg-gradient-to-br from-purple-50 to-white">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {['open', 'in_progress', 'escalated', 'resolved', 'closed'].map(status => {
              const count = issues.filter(issue => issue.status === status).length;
              return (
                <div key={status} className="text-center">
                  <div className="text-xl font-bold text-gray-900">{count}</div>
                  <div className="text-xs text-gray-600 mb-1">{status.replace('_', ' ')}</div>
                  <div className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(status)}`}>
                    {status.replace('_', ' ')}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-6">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search issues..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
            />
          </div>

          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-gray-400" />
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm"
            >
              <option value="all">All Status</option>
              <option value="open">Open</option>
              <option value="in_progress">In Progress</option>
              <option value="escalated">Escalated</option>
              <option value="resolved">Resolved</option>
              <option value="closed">Closed</option>
            </select>
          </div>

          <select
            value={filterPriority}
            onChange={(e) => setFilterPriority(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-sm"
          >
            <option value="all">All Priority</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            value={filterCategory}
            onChange={(e) => setFilterCategory(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-sm"
          >
            <option value="all">All Categories</option>
            <option value="quality">Quality</option>
            <option value="privacy">Privacy</option>
            <option value="performance">Performance</option>
            <option value="security">Security</option>
            <option value="compliance">Compliance</option>
          </select>
        </div>
      </div>

      {/* Issues List */}
      <div className="space-y-4">
        {filteredIssues.map((issue) => (
          <motion.div
            key={issue.id}
            className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden hover:shadow-md transition-all duration-200"
            layout
          >
            <div
              className="p-6 cursor-pointer"
              onClick={() => {
                setSelectedIssue(selectedIssue === issue.id ? null : issue.id);
                if (onIssueClick) onIssueClick(issue);
              }}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-mono text-gray-500">{issue.id}</span>
                    <div className="flex items-center gap-1">
                      {getCategoryIcon(issue.category)}
                      <span className="text-xs text-gray-500 capitalize">{issue.category}</span>
                    </div>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium border ${getPriorityColor(issue.priority)}`}>
                      {issue.priority}
                    </span>
                    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${getStatusColor(issue.status)}`}>
                      {issue.status.replace('_', ' ')}
                    </span>
                    {issue.escalationLevel > 1 && (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-700">
                        <ArrowUp className="w-3 h-3" />
                        Level {issue.escalationLevel}
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-semibold text-gray-900 mb-2">{issue.title}</h3>
                  <p className="text-sm text-gray-600 mb-3">{issue.description}</p>

                  <div className="flex items-center gap-6 text-sm text-gray-600">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4" />
                      <span>{issue.assignee.name}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Calendar className="w-4 h-4" />
                      <span>Created {new Date(issue.createdAt).toLocaleDateString()}</span>
                    </div>
                    {issue.dueDate && (
                      <div className="flex items-center gap-2">
                        <Clock className="w-4 h-4" />
                        <span>Due {new Date(issue.dueDate).toLocaleDateString()}</span>
                      </div>
                    )}
                    <div className={`flex items-center gap-2 ${getImpactColor(issue.impact.business_impact)}`}>
                      <Flag className="w-4 h-4" />
                      <span>{issue.impact.business_impact} impact</span>
                    </div>
                  </div>
                </div>

                <ChevronRight className={`w-5 h-5 text-gray-400 transition-transform ${selectedIssue === issue.id ? 'rotate-90' : ''}`} />
              </div>
            </div>

            {/* Expanded Details */}
            <AnimatePresence>
              {selectedIssue === issue.id && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-t border-gray-200 bg-gray-50"
                >
                  <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                      {/* Left Column - Timeline */}
                      <div className="lg:col-span-1">
                        <h4 className="text-sm font-semibold text-gray-900 mb-4">Issue Timeline</h4>
                        <div className="space-y-3">
                          {issue.timeline.map((event) => (
                            <div key={event.id} className="flex items-start gap-3">
                              <div className="flex-shrink-0 w-6 h-6 rounded-full bg-white border-2 border-gray-200 flex items-center justify-center">
                                {getTimelineIcon(event.type)}
                              </div>
                              <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-gray-900">{event.action}</div>
                                <div className="text-xs text-gray-600">{event.description}</div>
                                <div className="text-xs text-gray-500">{new Date(event.timestamp).toLocaleString()}</div>
                              </div>
                            </div>
                          ))}
                        </div>

                        {/* Add Comment */}
                        <div className="mt-4 pt-4 border-t border-gray-200">
                          <div className="flex gap-2">
                            <input
                              type="text"
                              placeholder="Add comment..."
                              value={newComment}
                              onChange={(e) => setNewComment(e.target.value)}
                              className="flex-1 border border-gray-300 rounded px-3 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
                              onKeyPress={(e) => e.key === 'Enter' && handleAddComment(issue.id)}
                            />
                            <button
                              onClick={() => handleAddComment(issue.id)}
                              className="px-3 py-1 bg-purple-600 text-white rounded text-sm hover:bg-purple-700 transition-colors"
                            >
                              <Send className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Middle Column - Escalation Path & Metrics */}
                      <div className="lg:col-span-1">
                        <div className="space-y-6">
                          {/* Escalation Path */}
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-4">Escalation Path</h4>
                            <div className="space-y-2">
                              {issue.escalationPath.map((level) => (
                                <div
                                  key={level.level}
                                  className={`flex items-center gap-3 p-3 rounded-lg border ${
                                    level.level <= issue.escalationLevel
                                      ? 'bg-orange-50 border-orange-200'
                                      : 'bg-gray-50 border-gray-200'
                                  }`}
                                >
                                  <div className={`w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold ${
                                    level.level <= issue.escalationLevel
                                      ? 'bg-orange-600 text-white'
                                      : 'bg-gray-300 text-gray-600'
                                  }`}>
                                    {level.level}
                                  </div>
                                  <div className="flex-1">
                                    <div className="text-sm font-medium text-gray-900">{level.name}</div>
                                    <div className="text-xs text-gray-600">{level.role}</div>
                                    {level.escalatedAt && (
                                      <div className="text-xs text-orange-600">Escalated: {level.escalatedAt}</div>
                                    )}
                                  </div>
                                  {level.level <= issue.escalationLevel && (
                                    <CheckCircle className="w-4 h-4 text-orange-600" />
                                  )}
                                </div>
                              ))}
                            </div>

                            {issue.escalationLevel < issue.escalationPath.length && (
                              <button
                                onClick={() => handleEscalate(issue.id)}
                                className="mt-3 w-full px-4 py-2 bg-orange-600 text-white rounded-lg text-sm font-medium hover:bg-orange-700 transition-colors flex items-center justify-center gap-2"
                              >
                                <ArrowUp className="w-4 h-4" />
                                Escalate to Level {issue.escalationLevel + 1}
                              </button>
                            )}
                          </div>

                          {/* Metrics */}
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-4">Metrics</h4>
                            <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">First Response:</span>
                                <span className="font-medium">{issue.metrics.timeToFirstResponse}</span>
                              </div>
                              {issue.metrics.timeToResolution && (
                                <div className="flex justify-between text-sm">
                                  <span className="text-gray-600">Resolution Time:</span>
                                  <span className="font-medium">{issue.metrics.timeToResolution}</span>
                                </div>
                              )}
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Escalations:</span>
                                <span className="font-medium">{issue.metrics.escalationCount}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Reopens:</span>
                                <span className="font-medium">{issue.metrics.reopenCount}</span>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Right Column - Impact & Attachments */}
                      <div className="lg:col-span-1">
                        <div className="space-y-6">
                          {/* Impact Analysis */}
                          <div>
                            <h4 className="text-sm font-semibold text-gray-900 mb-4">Impact Analysis</h4>
                            <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-3">
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Affected Videos:</span>
                                <span className="font-medium">{issue.impact.affected_videos}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Affected Users:</span>
                                <span className="font-medium">{issue.impact.affected_users}</span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Business Impact:</span>
                                <span className={`font-medium ${getImpactColor(issue.impact.business_impact)}`}>
                                  {issue.impact.business_impact}
                                </span>
                              </div>
                              <div className="flex justify-between text-sm">
                                <span className="text-gray-600">Customer Facing:</span>
                                <span className="font-medium">
                                  {issue.impact.customer_facing ? 'Yes' : 'No'}
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Attachments */}
                          {issue.attachments.length > 0 && (
                            <div>
                              <h4 className="text-sm font-semibold text-gray-900 mb-4">Attachments</h4>
                              <div className="space-y-2">
                                {issue.attachments.map((attachment, idx) => (
                                  <div key={idx} className="flex items-center gap-3 p-3 bg-white rounded-lg border border-gray-200">
                                    <FileText className="w-4 h-4 text-gray-400" />
                                    <div className="flex-1">
                                      <div className="text-sm font-medium text-gray-900">{attachment.name}</div>
                                      <div className="text-xs text-gray-600">{attachment.type} • {attachment.size}</div>
                                    </div>
                                    <button className="text-purple-600 hover:text-purple-700 text-sm font-medium">
                                      Download
                                    </button>
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Action Buttons */}
                          <div className="space-y-2">
                            <button className="w-full px-4 py-2 bg-purple-600 text-white rounded-lg text-sm font-medium hover:bg-purple-700 transition-colors flex items-center justify-center gap-2">
                              <Edit className="w-4 h-4" />
                              Edit Issue
                            </button>
                            <button className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors flex items-center justify-center gap-2">
                              <Archive className="w-4 h-4" />
                              Archive
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {filteredIssues.length === 0 && (
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm p-12 text-center">
          <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Issues Found</h3>
          <p className="text-gray-600">No issues match your current filters. Try adjusting your search criteria.</p>
        </div>
      )}
    </div>
  );
};

export default EscalationIssuesManagement;
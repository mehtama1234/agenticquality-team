import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  Award,
  BarChart3,
  Brain,
  Briefcase,
  Calendar,
  CheckCircle,
  ChevronRight,
  Clock,
  Copy,
  Database,
  DollarSign,
  Eye,
  GitBranch,
  GraduationCap,
  Mail,
  MapPin,
  Minus,
  MoreVertical,
  Phone,
  Plus,
  Shield,
  Sparkles,
  Star,
  Target,
  TrendingUp,
  User,
  UserPlus,
  Users,
  XCircle,
  Zap,
} from 'lucide-react';

interface Skill {
  name: string;
  level: 'Expert' | 'Advanced' | 'Intermediate';
  icon: React.ElementType;
  importance: 'Critical' | 'Important' | 'Nice to Have';
}

interface RoleCard {
  id: string;
  icon: React.ElementType;
  title: string;
  level: string;
  count: number;
  experience: string;
  skills: Skill[];
  color: string;
  availability?: 'Immediate' | '1-2 weeks' | '2-4 weeks';
  costRange?: string;
  location?: string;
  certifications?: string[];
  performance?: {
    accuracy: number;
    speed: number;
    reliability: number;
  };
}

// Enhanced Team Member Card Component
const EnhancedTeamCard: React.FC<{
  role: RoleCard;
  isSelected: boolean;
  onSelect: () => void;
  onViewDetails: () => void;
  isExpanded: boolean;
}> = ({ role, isSelected, onSelect, onViewDetails, isExpanded }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const [count, setCount] = useState(role.count);

  const getSkillLevelColor = (level: string) => {
    switch (level) {
      case 'Expert':
        return 'bg-purple-100 text-purple-700 border-purple-300';
      case 'Advanced':
        return 'bg-purple-50 text-purple-600 border-purple-200';
      case 'Intermediate':
        return 'bg-gray-100 text-gray-700 border-gray-300';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-300';
    }
  };

  const getImportanceColor = (importance: string) => {
    switch (importance) {
      case 'Critical':
        return 'text-purple-600';
      case 'Important':
        return 'text-purple-500';
      case 'Nice to Have':
        return 'text-gray-600';
      default:
        return 'text-gray-600';
    }
  };

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'Immediate':
        return 'bg-purple-50 text-purple-700';
      case '1-2 weeks':
        return 'bg-gray-50 text-gray-700';
      case '2-4 weeks':
        return 'bg-gray-100 text-gray-600';
      default:
        return 'bg-gray-50 text-gray-700';
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -5, transition: { duration: 0.2 } }}
      className={`relative bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 overflow-hidden border ${
        isSelected ? 'border-purple-500 bg-purple-50/30' : 'border-gray-200'
      }`}
    >
      {/* Level Badge */}
      <div className="absolute top-4 right-4">
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium border ${getSkillLevelColor(role.level)}`}
        >
          {role.level}
        </span>
      </div>

      <div className="p-6">
        {/* Header */}
        <div className="flex items-start gap-4 mb-4">
          <div className="w-16 h-16 rounded-xl flex items-center justify-center bg-purple-100">
            <role.icon className="w-8 h-8 text-purple-600" />
          </div>
          <div className="flex-1">
            <h3 className="text-lg font-semibold text-gray-900 mb-1">{role.title}</h3>
            <div className="flex items-center gap-3 text-sm text-gray-600">
              <span className="flex items-center gap-1">
                <Clock className="w-3 h-3" />
                {role.experience}
              </span>
              {role.location && (
                <span className="flex items-center gap-1">
                  <MapPin className="w-3 h-3" />
                  {role.location}
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Count Control */}
        <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded-lg">
          <span className="text-sm font-medium text-gray-700">Team Size</span>
          <div className="flex items-center gap-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                setCount(Math.max(0, count - 1));
              }}
              className="p-1 hover:bg-white rounded transition-colors"
              disabled={count === 0}
            >
              <Minus className="w-4 h-4 text-gray-600" />
            </button>
            <span className="text-lg font-semibold w-8 text-center">{count}</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setCount(count + 1);
              }}
              className="p-1 hover:bg-white rounded transition-colors"
            >
              <Plus className="w-4 h-4 text-gray-600" />
            </button>
          </div>
        </div>

        {/* Skills Display */}
        <div className="mb-4">
          <h4 className="text-xs font-medium text-gray-700 mb-2">Required Skills</h4>
          <div className="space-y-2">
            {role.skills.slice(0, isExpanded ? undefined : 3).map((skill, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between p-2 bg-gray-50 rounded-lg"
              >
                <div className="flex items-center gap-2">
                  <skill.icon className={`w-4 h-4 ${getImportanceColor(skill.importance)}`} />
                  <span className="text-sm font-medium">{skill.name}</span>
                </div>
                <span
                  className={`text-xs px-2 py-0.5 rounded-full ${
                    skill.level === 'Expert'
                      ? 'bg-purple-100 text-purple-700'
                      : skill.level === 'Advanced'
                        ? 'bg-purple-50 text-purple-600'
                        : 'bg-gray-100 text-gray-700'
                  }`}
                >
                  {skill.level}
                </span>
              </div>
            ))}
            {!isExpanded && role.skills.length > 3 && (
              <button
                onClick={onViewDetails}
                className="text-sm text-purple-600 hover:text-purple-700 font-medium flex items-center gap-1"
              >
                +{role.skills.length - 3} more skills
                <ChevronRight className="w-3 h-3" />
              </button>
            )}
          </div>
        </div>

        {/* Performance Metrics (if available) */}
        {role.performance && (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <h4 className="text-xs font-medium text-gray-700 mb-2">Expected Performance</h4>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div className="text-center">
                <div className="font-semibold text-purple-600">{role.performance.accuracy}%</div>
                <div className="text-gray-600">Accuracy</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-purple-500">{role.performance.speed}/hr</div>
                <div className="text-gray-600">Speed</div>
              </div>
              <div className="text-center">
                <div className="font-semibold text-purple-700">{role.performance.reliability}%</div>
                <div className="text-gray-600">Reliability</div>
              </div>
            </div>
          </div>
        )}

        {/* Availability and Cost */}
        <div className="grid grid-cols-2 gap-3 mb-4">
          {role.availability && (
            <div
              className={`px-3 py-2 rounded-lg text-center ${getAvailabilityColor(role.availability)}`}
            >
              <Calendar className="w-4 h-4 mx-auto mb-1" />
              <span className="text-xs font-medium">{role.availability}</span>
            </div>
          )}
          {role.costRange && (
            <div className="px-3 py-2 rounded-lg bg-purple-50 text-purple-700 text-center">
              <DollarSign className="w-4 h-4 mx-auto mb-1" />
              <span className="text-xs font-medium">{role.costRange}</span>
            </div>
          )}
        </div>

        {/* Certifications */}
        {role.certifications && role.certifications.length > 0 && (
          <div className="mb-4">
            <h4 className="text-xs font-medium text-gray-700 mb-2">Certifications</h4>
            <div className="flex flex-wrap gap-1">
              {role.certifications.map((cert, idx) => (
                <span
                  key={idx}
                  className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-purple-100 text-purple-700"
                >
                  <Award className="w-3 h-3 mr-1" />
                  {cert}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={onViewDetails}
            className="flex-1 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2"
          >
            <Eye className="w-4 h-4" />
            View Details
          </button>
          <button className="px-4 py-2 border border-gray-300 hover:bg-gray-50 rounded-lg font-medium text-sm transition-colors flex items-center justify-center gap-2">
            <UserPlus className="w-4 h-4" />
            Add
          </button>
          <div className="relative">
            <button
              onClick={() => setShowDropdown(!showDropdown)}
              className="p-2 border border-gray-300 hover:bg-gray-50 rounded-lg transition-colors"
            >
              <MoreVertical className="w-4 h-4" />
            </button>
            {showDropdown && (
              <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1 z-10">
                <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2">
                  <Mail className="w-4 h-4" />
                  Contact
                </button>
                <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2">
                  <Copy className="w-4 h-4" />
                  Copy Requirements
                </button>
                <button className="w-full px-4 py-2 text-left text-sm hover:bg-gray-50 flex items-center gap-2">
                  <BarChart3 className="w-4 h-4" />
                  View Analytics
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Selection Checkbox */}
        <button
          onClick={onSelect}
          className={`absolute top-4 left-4 w-6 h-6 rounded-full border-2 transition-all ${
            isSelected
              ? 'bg-purple-600 border-purple-600'
              : 'bg-white border-gray-300 hover:border-purple-400'
          }`}
        >
          {isSelected && <CheckCircle className="w-3 h-3 text-white mx-auto" />}
        </button>
      </div>
    </motion.div>
  );
};

// Amazon marketplace team data using existing UI structure
const enhancedRoles: RoleCard[] = [
  {
    id: 'category-specialist',
    icon: Target,
    title: 'Product Category Specialist',
    level: 'Expert',
    count: 2,
    experience: '2+ years marketplace experience',
    color: 'purple',
    availability: 'Immediate',
    costRange: '$65-85/hr',
    location: 'Remote',
    certifications: ['Brand Registry Systems', 'E-commerce Categories'],
    performance: {
      accuracy: 96,
      speed: 180,
      reliability: 98,
    },
    skills: [
      { name: 'Product Taxonomy', icon: Activity, level: 'Expert', importance: 'Critical' },
      { name: 'Category Navigation', icon: Target, level: 'Expert', importance: 'Critical' },
      { name: 'Category Policy', icon: Shield, level: 'Expert', importance: 'Critical' },
      { name: '12K+ Categories', icon: Database, level: 'Advanced', importance: 'Important' },
      { name: 'Policy Updates', icon: Star, level: 'Advanced', importance: 'Important' },
    ],
  },
  {
    id: 'brand-compliance',
    icon: Shield,
    title: 'Brand Compliance Reviewer',
    level: 'Expert',
    count: 1,
    experience: '3+ years brand protection experience',
    color: 'blue',
    availability: '1-2 weeks',
    costRange: '$75-95/hr',
    location: 'Hybrid',
    certifications: ['Trademark Law', 'Brand Protection Systems'],
    performance: {
      accuracy: 99,
      speed: 85,
      reliability: 100,
    },
    skills: [
      { name: 'Trademark Law', icon: Shield, level: 'Expert', importance: 'Critical' },
      { name: 'Brand Registry', icon: Award, level: 'Expert', importance: 'Critical' },
      { name: 'IP Compliance', icon: Activity, level: 'Expert', importance: 'Critical' },
      { name: 'Legal Research', icon: Database, level: 'Advanced', importance: 'Important' },
    ],
  },
  {
    id: 'title-analyst',
    icon: User,
    title: 'Title Quality Analyst',
    level: 'Advanced',
    count: 3,
    experience: '1+ years content quality experience',
    color: 'green',
    availability: 'Immediate',
    costRange: '$35-55/hr',
    location: 'Remote',
    certifications: ['Content Moderation', 'SEO Best Practices'],
    performance: {
      accuracy: 94,
      speed: 120,
      reliability: 96,
    },
    skills: [
      { name: 'Content Review', icon: Activity, level: 'Advanced', importance: 'Critical' },
      { name: 'Search Optimization', icon: TrendingUp, level: 'Advanced', importance: 'Critical' },
      { name: 'Audit Process', icon: CheckCircle, level: 'Expert', importance: 'Critical' },
      { name: 'Risk Assessment', icon: AlertCircle, level: 'Advanced', importance: 'Important' },
      { name: 'Report Writing', icon: Database, level: 'Advanced', importance: 'Important' },
    ],
  },
  {
    id: 'image-specialist',
    icon: Activity,
    title: 'Image Quality Specialist',
    level: 'Intermediate',
    count: 1,
    experience: '1+ years image quality experience',
    color: 'orange',
    availability: 'Immediate',
    costRange: '$30-45/hr',
    location: 'Remote',
    certifications: ['Photography Standards', 'Content Moderation'],
    performance: {
      accuracy: 98,
      speed: 200,
      reliability: 95,
    },
    skills: [
      { name: 'Image Analysis', icon: Activity, level: 'Advanced', importance: 'Critical' },
      { name: 'Image Quality Standards', icon: Target, level: 'Advanced', importance: 'Critical' },
      {
        name: 'Background Detection',
        icon: CheckCircle,
        level: 'Intermediate',
        importance: 'Important',
      },
      { name: 'Resolution Validation', icon: Star, level: 'Intermediate', importance: 'Important' },
    ],
  },
  {
    id: 'data-validator',
    icon: Database,
    title: 'Data Accuracy Validator',
    level: 'Advanced',
    count: 2,
    experience: '2+ years product data experience',
    color: 'indigo',
    availability: '1-2 weeks',
    costRange: '$45-65/hr',
    location: 'Remote',
    certifications: ['Data Quality', 'Product Knowledge'],
    performance: {
      accuracy: 97,
      speed: 150,
      reliability: 98,
    },
    skills: [
      { name: 'Data Validation', icon: CheckCircle, level: 'Expert', importance: 'Critical' },
      { name: 'Catalog Structure', icon: Database, level: 'Advanced', importance: 'Critical' },
      { name: 'Variant Mapping', icon: GitBranch, level: 'Advanced', importance: 'Important' },
      { name: 'Quality Control', icon: Shield, level: 'Advanced', importance: 'Important' },
    ],
  },
  {
    id: 'team-coordinator',
    icon: Users,
    title: 'Team Lead & Coordinator',
    level: 'Expert',
    count: 1,
    experience: '5+ years quality management experience',
    color: 'red',
    availability: '2-4 weeks',
    costRange: '$75-100/hr',
    location: 'Remote',
    certifications: ['Team Management', 'Quality Management Systems'],
    performance: {
      accuracy: 95,
      speed: 100,
      reliability: 100,
    },
    skills: [
      { name: 'Team Management', icon: Users, level: 'Expert', importance: 'Critical' },
      { name: 'Quality Metrics', icon: BarChart3, level: 'Expert', importance: 'Critical' },
      {
        name: 'Process Optimization',
        icon: TrendingUp,
        level: 'Advanced',
        importance: 'Important',
      },
      { name: 'Stakeholder Comm', icon: Activity, level: 'Advanced', importance: 'Important' },
    ],
  },
];

// Role Details Panel Component
const RoleDetailsPanel: React.FC<{ role: RoleCard; onClose: () => void }> = ({ role, onClose }) => {
  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      <div className="absolute inset-0 bg-black/30" onClick={onClose} />
      <motion.div
        initial={{ x: '100%' }}
        animate={{ x: 0 }}
        exit={{ x: '100%' }}
        transition={{ type: 'spring', damping: 30, stiffness: 300 }}
        className="absolute right-0 top-0 h-full w-full max-w-2xl bg-white shadow-2xl"
      >
        <div className="flex h-full flex-col">
          {/* Header */}
          <div className="flex items-center justify-between border-b border-gray-200 p-6">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-xl flex items-center justify-center bg-purple-100">
                <role.icon className="w-8 h-8 text-purple-600" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">{role.title}</h2>
                <p className="text-sm text-gray-600">
                  {role.level} • {role.experience}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <XCircle className="w-6 h-6 text-gray-500" />
            </button>
          </div>

          {/* Scrollable Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-8">
              {/* Role Overview */}
              <div className="bg-purple-50 rounded-lg p-4">
                <h3 className="font-semibold text-purple-900 mb-2">Role Overview</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-purple-700 font-medium">Experience Level:</span>
                    <p className="text-purple-800">{role.level}</p>
                  </div>
                  <div>
                    <span className="text-purple-700 font-medium">Team Size:</span>
                    <p className="text-purple-800">{role.count} members</p>
                  </div>
                  <div>
                    <span className="text-purple-700 font-medium">Location:</span>
                    <p className="text-purple-800">{role.location || 'Not specified'}</p>
                  </div>
                  <div>
                    <span className="text-purple-700 font-medium">Availability:</span>
                    <p className="text-purple-800">{role.availability || 'To be determined'}</p>
                  </div>
                </div>
              </div>

              {/* Performance Metrics Grid */}
              {role.performance && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">Performance Metrics</h3>
                  <div className="grid grid-cols-3 gap-4">
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Accuracy</span>
                        <Target className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="text-2xl font-bold text-purple-600">
                        {role.performance.accuracy}%
                      </div>
                      <div className="text-xs text-gray-500 mt-1">Expected output accuracy</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Speed</span>
                        <Activity className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="text-2xl font-bold text-purple-500">
                        {role.performance.speed}/hr
                      </div>
                      <div className="text-xs text-gray-500 mt-1">Tasks per hour</div>
                    </div>
                    <div className="bg-gray-50 rounded-lg p-4">
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm text-gray-600">Reliability</span>
                        <Shield className="w-4 h-4 text-gray-400" />
                      </div>
                      <div className="text-2xl font-bold text-purple-700">
                        {role.performance.reliability}%
                      </div>
                      <div className="text-xs text-gray-500 mt-1">Consistency score</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Skills Breakdown */}
              <div>
                <h3 className="font-semibold text-gray-900 mb-4">Required Skills</h3>
                <div className="space-y-3">
                  {role.skills.map((skill, idx) => (
                    <div
                      key={idx}
                      className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex items-start gap-3">
                          <div className="w-10 h-10 rounded-lg bg-purple-100 flex items-center justify-center mt-0.5">
                            <skill.icon className="w-5 h-5 text-purple-600" />
                          </div>
                          <div className="flex-1">
                            <h4 className="font-medium text-gray-900">{skill.name}</h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {skill.importance} • {skill.level} level required
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <div
                            className={`text-xs px-2 py-0.5 rounded-full ${
                              skill.level === 'Expert'
                                ? 'bg-purple-100 text-purple-700'
                                : skill.level === 'Advanced'
                                  ? 'bg-purple-50 text-purple-600'
                                  : 'bg-gray-100 text-gray-700'
                            }`}
                          >
                            {skill.level}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Cost Information */}
              {role.costRange && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">Cost Information</h3>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600">Hourly Rate</span>
                      <DollarSign className="w-4 h-4 text-gray-400" />
                    </div>
                    <div className="text-2xl font-bold text-purple-600">{role.costRange}</div>
                    <div className="text-xs text-gray-500 mt-1">Per team member</div>
                  </div>
                </div>
              )}

              {/* Certifications */}
              {role.certifications && role.certifications.length > 0 && (
                <div>
                  <h3 className="font-semibold text-gray-900 mb-4">Certifications</h3>
                  <div className="grid grid-cols-1 gap-3">
                    {role.certifications.map((cert, idx) => (
                      <div key={idx} className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                        <Award className="w-5 h-5 text-purple-600" />
                        <span className="text-sm font-medium text-gray-900">{cert}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Action Footer */}
          <div className="border-t border-gray-200 p-6">
            <div className="flex gap-3">
              <button className="flex-1 px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                <UserPlus className="w-5 h-5" />
                Add to Team
              </button>
              <button className="px-6 py-3 border border-gray-300 hover:bg-gray-50 rounded-lg font-medium transition-colors flex items-center justify-center gap-2">
                <Mail className="w-5 h-5" />
                Contact
              </button>
              <button className="px-6 py-3 border border-gray-300 hover:bg-gray-50 rounded-lg font-medium transition-colors">
                <MoreVertical className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

const SkillsExtractionShowcaseEnhanced: React.FC = () => {
  const [selectedRoles, setSelectedRoles] = useState<Set<string>>(new Set());
  const [expandedRole, setExpandedRole] = useState<string | null>(null);
  const [detailRole, setDetailRole] = useState<RoleCard | null>(null);
  const [filterLevel, setFilterLevel] = useState<'all' | 'Expert' | 'Advanced' | 'Intermediate'>(
    'all'
  );
  const [sortBy, setSortBy] = useState<'title' | 'level' | 'cost'>('title');

  const filteredRoles = enhancedRoles
    .filter((role) => filterLevel === 'all' || role.level === filterLevel)
    .sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'level') return a.level.localeCompare(b.level);
      if (sortBy === 'cost') return (a.costRange || '').localeCompare(b.costRange || '');
      return 0;
    });

  const totalCount = filteredRoles.reduce((sum, role) => sum + role.count, 0);
  const totalCost = filteredRoles.reduce((sum, role) => {
    const cost = parseInt(role.costRange?.split('-')[1] || '0');
    return sum + cost * role.count;
  }, 0);

  const toggleRoleSelection = (roleId: string) => {
    const newSet = new Set(selectedRoles);
    if (newSet.has(roleId)) {
      newSet.delete(roleId);
    } else {
      newSet.add(roleId);
    }
    setSelectedRoles(newSet);
  };

  return (
    <div className="p-6">
      <div className="mb-8">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Team Composition & Skills</h2>
        <p className="text-gray-600">
          Build your perfect annotation team with the right mix of skills and experience
        </p>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <Users className="w-8 h-8 text-purple-600 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">{totalCount}</div>
          <div className="text-sm text-gray-600">Total Team Size</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <Briefcase className="w-8 h-8 text-purple-500 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">{enhancedRoles.length}</div>
          <div className="text-sm text-gray-600">Unique Roles</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <DollarSign className="w-8 h-8 text-purple-700 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">${totalCost}/hr</div>
          <div className="text-sm text-gray-600">Estimated Cost</div>
        </div>
        <div className="bg-white rounded-lg shadow p-4 text-center">
          <Sparkles className="w-8 h-8 text-purple-400 mx-auto mb-2" />
          <div className="text-2xl font-bold text-gray-900">96%</div>
          <div className="text-sm text-gray-600">Team Match Score</div>
        </div>
      </div>

      {/* Filters and Sort */}
      <div className="flex justify-between items-center mb-6">
        <div className="flex gap-2">
          <span className="text-sm text-gray-600 mr-2">Filter by level:</span>
          {(['all', 'Expert', 'Advanced', 'Intermediate'] as const).map((level) => (
            <button
              key={level}
              onClick={() => setFilterLevel(level)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                filterLevel === level
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {level}
            </button>
          ))}
        </div>
        <div className="flex gap-2 items-center">
          <span className="text-sm text-gray-600">Sort by:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-1.5 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-purple-500"
          >
            <option value="title">Role Title</option>
            <option value="level">Experience Level</option>
            <option value="cost">Cost Range</option>
          </select>
        </div>
      </div>

      {/* Selected Roles Summary */}
      {selectedRoles.size > 0 && (
        <div className="mb-4 p-3 bg-purple-50 rounded-lg flex items-center justify-between">
          <span className="text-sm font-medium text-purple-700">
            {selectedRoles.size} role{selectedRoles.size !== 1 ? 's' : ''} selected for team
            composition
          </span>
          <button
            onClick={() => setSelectedRoles(new Set())}
            className="text-sm text-purple-600 hover:text-purple-700 font-medium"
          >
            Clear selection
          </button>
        </div>
      )}

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredRoles.map((role) => (
          <EnhancedTeamCard
            key={role.id}
            role={role}
            isSelected={selectedRoles.has(role.id)}
            isExpanded={expandedRole === role.id}
            onSelect={() => toggleRoleSelection(role.id)}
            onViewDetails={() => setDetailRole(role)}
          />
        ))}
      </div>

      {/* Workflow Integration Preview */}
      <div className="mt-8 p-6 bg-gray-50 rounded-xl">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Team Workflow Integration
        </h3>

        <div className="relative">
          <div className="absolute left-0 right-0 top-6 h-0.5 bg-gray-300" />

          <div className="relative grid grid-cols-4 gap-4">
            {[
              { name: 'Data Prep', icon: Database, roles: ['Data Engineer'] },
              { name: 'Annotation', icon: Target, roles: ['Lead Annotator', '5 Annotators'] },
              { name: 'Quality Check', icon: Shield, roles: ['2 QA Reviewers'] },
              { name: 'Delivery', icon: CheckCircle, roles: ['Lead Annotator'] },
            ].map((stage, idx) => (
              <div key={stage.name} className="text-center">
                <motion.div
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  transition={{ delay: 0.5 + idx * 0.1 }}
                  className="w-12 h-12 rounded-full bg-white border-2 border-gray-300 flex items-center justify-center mx-auto mb-2"
                >
                  <stage.icon className="w-6 h-6 text-gray-600" />
                </motion.div>
                <div className="font-medium text-sm">{stage.name}</div>
                <div className="text-xs text-gray-500 mt-1">
                  {stage.roles.map((r) => (
                    <div key={r}>{r}</div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium text-sm transition-colors">
            Build This Team
          </button>
        </div>
      </div>

      {/* Role Details Panel */}
      <AnimatePresence>
        {detailRole && <RoleDetailsPanel role={detailRole} onClose={() => setDetailRole(null)} />}
      </AnimatePresence>
    </div>
  );
};

export default SkillsExtractionShowcaseEnhanced;

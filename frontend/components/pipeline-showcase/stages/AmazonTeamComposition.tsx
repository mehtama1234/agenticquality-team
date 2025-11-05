import React, { useState } from 'react';

import { motion, AnimatePresence } from 'framer-motion';
import * as Tooltip from '@radix-ui/react-tooltip';
import {
  Activity,
  AlertCircle,
  Award,
  BarChart3,
  BookOpen,
  Brain,
  ChevronDown,
  CheckCircle,
  Clock,
  Crown,
  Eye,
  Info,
  Settings,
  Shield,
  Star,
  Target,
  TrendingUp,
  User,
  Users,
  Zap,
} from 'lucide-react';

interface TeamRole {
  id: string;
  title: string;
  category: 'core' | 'specialist' | 'qa' | 'technical';
  description: string;
  skills: string[];
  automationLevel: number;
  demand: 'high' | 'medium' | 'low';
  experienceRequired: string;
  keyResponsibilities: string[];
  amazonSpecific: string[];
  estimatedHours: string;
  icon: React.ComponentType<any>;
}

// Real Amazon marketplace team roles based on backend analysis
const amazonTeamRoles: TeamRole[] = [
  {
    id: 'product-category-specialist',
    title: 'Product Category Specialist',
    category: 'core',
    description:
      "Expert in Amazon's 12,000+ category hierarchy for accurate product classification",
    skills: [
      'Product Taxonomy',
      'E-commerce Categories',
      'Browse Node Navigation',
      'Category Policy',
    ],
    automationLevel: 22, // 78% is automated, 22% needs human expertise
    demand: 'high',
    experienceRequired: '2+ years Amazon marketplace experience',
    keyResponsibilities: [
      'Review ML-flagged category assignments for ambiguous products',
      'Handle complex multi-category products',
      'Validate category-specific attribute requirements',
      'Escalate policy violations to compliance team',
    ],
    amazonSpecific: [
      'Navigate Amazon Browse Node hierarchy',
      'Understand category restrictions and approval requirements',
      'Apply seasonal category variations',
      'Handle private label vs brand name classifications',
    ],
    estimatedHours: '15-20 hours/week',
    icon: Target,
  },
  {
    id: 'brand-compliance-reviewer',
    title: 'Brand Compliance Reviewer',
    category: 'specialist',
    description: 'Ensures trademark compliance and brand registry adherence',
    skills: ['Trademark Law', 'Brand Registry', 'IP Compliance', 'Legal Research'],
    automationLevel: 35, // Higher human involvement for legal issues
    demand: 'high',
    experienceRequired: '3+ years IP/compliance experience',
    keyResponsibilities: [
      'Review potential trademark violations in product titles',
      'Validate brand authorization for listings',
      'Handle brand registry disputes',
      'Ensure compliance with brand gating requirements',
    ],
    amazonSpecific: [
      'Amazon Brand Registry navigation',
      "Understanding of Amazon's IP policy",
      'Gated category approval processes',
      'Brand relationship management',
    ],
    estimatedHours: '10-15 hours/week',
    icon: Shield,
  },
  {
    id: 'title-quality-analyst',
    title: 'Title Quality Analyst',
    category: 'qa',
    description: 'Validates product title accuracy and prevents keyword stuffing',
    skills: ['Content Review', 'SEO Best Practices', 'Policy Enforcement', 'Quality Assessment'],
    automationLevel: 15, // 85% automated detection
    demand: 'medium',
    experienceRequired: '1+ years content moderation',
    keyResponsibilities: [
      'Review AI-flagged misleading titles',
      'Ensure title accuracy and completeness',
      'Identify keyword stuffing and manipulation',
      'Maintain title quality standards',
    ],
    amazonSpecific: [
      'Amazon title policy guidelines',
      'Search algorithm optimization',
      'Category-specific title requirements',
      'A9 search ranking factors',
    ],
    estimatedHours: '20-25 hours/week',
    icon: Eye,
  },
  {
    id: 'image-quality-specialist',
    title: 'Image Quality Specialist',
    category: 'qa',
    description: "Validates product images meet Amazon's technical and content standards",
    skills: ['Image Analysis', 'Photography Standards', 'Content Moderation', 'Technical Specs'],
    automationLevel: 5, // 95% automated validation
    demand: 'low',
    experienceRequired: '1+ years image/content review',
    keyResponsibilities: [
      'Review computer vision flagged images',
      'Validate white background requirements',
      'Check resolution and quality standards',
      'Identify prohibited content or text overlays',
    ],
    amazonSpecific: [
      'Amazon image technical requirements',
      'Product photography best practices',
      'Prohibited content policies',
      'Main image vs additional image rules',
    ],
    estimatedHours: '5-10 hours/week',
    icon: Activity,
  },
  {
    id: 'data-accuracy-validator',
    title: 'Data Accuracy Validator',
    category: 'core',
    description:
      'Ensures product attributes and specifications are correctly extracted and formatted',
    skills: ['Data Validation', 'Product Knowledge', 'Attribute Mapping', 'Quality Control'],
    automationLevel: 30,
    demand: 'high',
    experienceRequired: '2+ years data quality experience',
    keyResponsibilities: [
      'Validate automated attribute extraction',
      'Ensure product variant relationships',
      'Check dimensional and weight accuracy',
      'Verify product feature mappings',
    ],
    amazonSpecific: [
      'Amazon product attribute standards',
      'Variation relationship logic',
      'Category-specific required attributes',
      'Product detail page optimization',
    ],
    estimatedHours: '25-30 hours/week',
    icon: CheckCircle,
  },
  {
    id: 'automation-engineer',
    title: 'Automation Engineer',
    category: 'technical',
    description: 'Maintains and optimizes AI models for product categorization and validation',
    skills: ['Machine Learning', 'Python', 'Model Training', 'Performance Optimization'],
    automationLevel: 0, // Pure technical role
    demand: 'medium',
    experienceRequired: '3+ years ML engineering',
    keyResponsibilities: [
      'Monitor model performance and accuracy',
      'Retrain models with new data',
      'Optimize processing pipeline efficiency',
      'Handle edge cases and model failures',
    ],
    amazonSpecific: [
      'Amazon product data structures',
      'Marketplace-specific ML challenges',
      'High-volume processing optimization',
      'Category hierarchy modeling',
    ],
    estimatedHours: '40 hours/week',
    icon: Brain,
  },
  {
    id: 'team-lead-coordinator',
    title: 'Team Lead & Coordinator',
    category: 'core',
    description: 'Coordinates workflow, manages quality metrics, and handles escalations',
    skills: [
      'Team Management',
      'Process Optimization',
      'Quality Metrics',
      'Stakeholder Communication',
    ],
    automationLevel: 60, // Automated reporting, manual decision-making
    demand: 'high',
    experienceRequired: '5+ years team leadership',
    keyResponsibilities: [
      'Monitor team performance and quality metrics',
      'Handle complex escalations and edge cases',
      'Coordinate with Amazon account managers',
      'Optimize workflow efficiency',
    ],
    amazonSpecific: [
      'Amazon seller performance standards',
      'Marketplace policy updates',
      'Quality threshold management',
      'Seller communication protocols',
    ],
    estimatedHours: '40 hours/week',
    icon: Crown,
  },
];

const AmazonTeamComposition: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [expandedRole, setExpandedRole] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<'overview' | 'details'>('overview');

  const [expandedRoles, setExpandedRoles] = useState<Set<string>>(new Set());

  const toggleRoleExpansion = (roleId: string) => {
    const newExpanded = new Set(expandedRoles);
    if (newExpanded.has(roleId)) {
      newExpanded.delete(roleId);
    } else {
      newExpanded.add(roleId);
    }
    setExpandedRoles(newExpanded);
  };

  const categories = [
    { id: 'all', name: 'All Roles', count: amazonTeamRoles.length, color: 'gray' },
    {
      id: 'core',
      name: 'Core Team',
      count: amazonTeamRoles.filter((r) => r.category === 'core').length,
      color: 'purple',
    },
    {
      id: 'specialist',
      name: 'Specialists',
      count: amazonTeamRoles.filter((r) => r.category === 'specialist').length,
      color: 'blue',
    },
    {
      id: 'qa',
      name: 'Quality Assurance',
      count: amazonTeamRoles.filter((r) => r.category === 'qa').length,
      color: 'green',
    },
    {
      id: 'technical',
      name: 'Technical',
      count: amazonTeamRoles.filter((r) => r.category === 'technical').length,
      color: 'orange',
    },
  ];

  const filteredRoles =
    selectedCategory === 'all'
      ? amazonTeamRoles
      : amazonTeamRoles.filter((role) => role.category === selectedCategory);

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'core':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'specialist':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'qa':
        return 'bg-purple-100 text-purple-800 border-purple-200';
      case 'technical':
        return 'bg-purple-100 text-purple-400 border-purple-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const getDemandColor = (demand: string) => {
    switch (demand) {
      case 'high':
        return 'text-purple-600 bg-purple-50';
      case 'medium':
        return 'text-purple-400 bg-purple-50';
      case 'low':
        return 'text-purple-600 bg-purple-50';
      default:
        return 'text-gray-600 bg-gray-50';
    }
  };

  const totalEstimatedHours = amazonTeamRoles.reduce((total, role) => {
    const hours = role.estimatedHours.split('-')[1] || role.estimatedHours.split(' ')[0];
    return total + parseInt(hours);
  }, 0);

  const averageAutomation = Math.round(
    amazonTeamRoles.reduce((sum, role) => sum + (100 - role.automationLevel), 0) /
      amazonTeamRoles.length
  );

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-purple-100 rounded-lg">
              <Users className="h-6 w-6 text-purple-600" />
            </div>
            <div>
              <h3 className="text-xl font-semibold text-gray-900">
                Amazon Marketplace Team Composition
              </h3>
              <p className="text-gray-600">
                Specialized roles for 96.8% accuracy product categorization
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode('overview')}
              className={`px-3 py-1 rounded text-sm ${viewMode === 'overview' ? 'bg-purple-600 text-white' : 'bg-white text-purple-600 border border-purple-600'}`}
            >
              Overview
            </button>
            <button
              onClick={() => setViewMode('details')}
              className={`px-3 py-1 rounded text-sm ${viewMode === 'details' ? 'bg-purple-600 text-white' : 'bg-white text-purple-600 border border-purple-600'}`}
            >
              Details
            </button>
          </div>
        </div>

        {/* Team Metrics */}
        <div className="grid grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{amazonTeamRoles.length}</div>
            <div className="text-sm text-gray-600">Specialized Roles</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{averageAutomation}%</div>
            <div className="text-sm text-gray-600">Avg Automation</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{totalEstimatedHours}</div>
            <div className="text-sm text-gray-600">Total Hours/Week</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-400">$45M</div>
            <div className="text-sm text-gray-600">Annual Savings</div>
          </div>
        </div>
      </div>

      {/* Category Filter */}
      <div className="flex items-center space-x-4 overflow-x-auto">
        {categories.map((category) => (
          <button
            key={category.id}
            onClick={() => setSelectedCategory(category.id)}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg border transition-colors whitespace-nowrap ${
              selectedCategory === category.id
                ? 'border-purple-500 bg-purple-50 text-purple-700'
                : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
            }`}
          >
            <span className="font-medium">{category.name}</span>
            <span className="px-2 py-0.5 bg-gray-100 text-gray-600 rounded-full text-xs">
              {category.count}
            </span>
          </button>
        ))}
      </div>

      {/* Team Roles */}
      <div className="space-y-4">
        {filteredRoles.map((role) => {
          const Icon = role.icon;
          const isExpanded = expandedRole === role.id;

          return (
            <div
              key={role.id}
              className="relative bg-white border border-gray-200 rounded-lg overflow-hidden cursor-pointer hover:shadow-md transition-shadow"
            >
              <div className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex items-start space-x-3 flex-1">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <Icon className="h-5 w-5 text-gray-600" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center space-x-2 mb-1">
                        <h4 className="font-semibold text-gray-900">{role.title}</h4>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full border ${getCategoryColor(role.category)}`}
                        >
                          {role.category}
                        </span>
                        <span
                          className={`px-2 py-1 text-xs font-medium rounded-full ${getDemandColor(role.demand)}`}
                        >
                          {role.demand} demand
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-2">{role.description}</p>

                      <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                        <span>Experience: {role.experienceRequired}</span>
                        <span>Hours: {role.estimatedHours}</span>
                        <span>Human Work: {role.automationLevel}%</span>
                      </div>

                      {/* Role Details Section */}
                      <div className="mb-3">
                        <button
                          onClick={() => toggleRoleExpansion(role.id)}
                          className="flex items-center gap-2 text-sm font-medium text-purple-600 hover:text-purple-700 transition-colors"
                        >
                          <Info className="w-4 h-4" />
                          Role Details
                          <motion.div
                            animate={{ rotate: expandedRoles.has(role.id) ? 180 : 0 }}
                            transition={{ duration: 0.2 }}
                          >
                            <ChevronDown className="w-4 h-4" />
                          </motion.div>
                        </button>

                        <AnimatePresence>
                          {expandedRoles.has(role.id) && (
                            <motion.div
                              initial={{ opacity: 0, height: 0 }}
                              animate={{ opacity: 1, height: 'auto' }}
                              exit={{ opacity: 0, height: 0 }}
                              transition={{ duration: 0.2 }}
                              className="mt-3 space-y-3 pl-6"
                            >
                              {/* Skills */}
                              <div className="bg-purple-50 rounded-lg p-3">
                                <h5 className="text-sm font-medium text-purple-900 mb-2 flex items-center gap-2">
                                  <Brain className="w-4 h-4" />
                                  Key Skills
                                </h5>
                                <div className="flex flex-wrap gap-1">
                                  {role.skills.map((skill, idx) => (
                                    <span
                                      key={idx}
                                      className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full"
                                    >
                                      {skill}
                                    </span>
                                  ))}
                                </div>
                              </div>

                              {/* Amazon Specific Requirements */}
                              <div className="bg-purple-50 rounded-lg p-3">
                                <h5 className="text-sm font-medium text-purple-900 mb-2 flex items-center gap-2">
                                  <Shield className="w-4 h-4" />
                                  Amazon Requirements
                                </h5>
                                <ul className="text-sm text-purple-800 space-y-1">
                                  {role.amazonSpecific.map((req, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <span className="text-purple-600 mt-0.5">•</span>
                                      {req}
                                    </li>
                                  ))}
                                </ul>
                              </div>

                              {/* Key Responsibilities */}
                              <div className="bg-gray-50 rounded-lg p-3">
                                <h5 className="text-sm font-medium text-gray-700 mb-2 flex items-center gap-2">
                                  <Target className="w-4 h-4" />
                                  Key Responsibilities
                                </h5>
                                <ul className="text-sm text-gray-600 space-y-1">
                                  {role.keyResponsibilities.map((resp, idx) => (
                                    <li key={idx} className="flex items-start gap-2">
                                      <span className="text-gray-500 mt-0.5">•</span>
                                      {resp}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => setExpandedRole(isExpanded ? null : role.id)}
                    className="ml-4 px-3 py-1 border border-gray-300 rounded text-sm hover:bg-gray-50 transition-colors"
                  >
                    {isExpanded ? 'Less' : 'More'}
                  </button>
                </div>

                {/* Expanded Details */}
                {isExpanded && viewMode === 'details' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t border-gray-200"
                  >
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      {/* Skills & Responsibilities */}
                      <div className="space-y-4">
                        <div>
                          <h5 className="font-medium text-gray-900 mb-2">Required Skills</h5>
                          <div className="flex flex-wrap gap-2">
                            {role.skills.map((skill, index) => (
                              <span
                                key={index}
                                className="px-2 py-1 bg-purple-100 text-purple-700 rounded text-xs"
                              >
                                {skill}
                              </span>
                            ))}
                          </div>
                        </div>

                        <div>
                          <h5 className="font-medium text-gray-900 mb-2">Key Responsibilities</h5>
                          <ul className="space-y-1">
                            {role.keyResponsibilities.map((responsibility, index) => (
                              <li key={index} className="text-sm text-gray-600 flex items-start">
                                <span className="w-1.5 h-1.5 bg-gray-400 rounded-full mt-2 mr-2 flex-shrink-0"></span>
                                {responsibility}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>

                      {/* Amazon-Specific Knowledge */}
                      <div>
                        <h5 className="font-medium text-gray-900 mb-2">
                          Amazon-Specific Expertise
                        </h5>
                        <ul className="space-y-1">
                          {role.amazonSpecific.map((item, index) => (
                            <li key={index} className="text-sm text-purple-400 flex items-start">
                              <Star className="w-3 h-3 mt-1 mr-2 flex-shrink-0" />
                              {item}
                            </li>
                          ))}
                        </ul>

                        {/* Automation Level Visualization */}
                        <div className="mt-4 p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center justify-between mb-2">
                            <span className="text-sm font-medium text-gray-700">
                              Automation Level
                            </span>
                            <span className="text-sm text-gray-600">
                              {100 - role.automationLevel}% automated
                            </span>
                          </div>
                          <div className="w-full bg-gray-200 rounded-full h-2">
                            <div
                              className="bg-purple-500 h-2 rounded-full"
                              style={{ width: `${100 - role.automationLevel}%` }}
                            />
                          </div>
                          <div className="text-xs text-gray-500 mt-1">
                            {role.automationLevel}% requires human expertise
                          </div>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                )}
              </div>

            </div>
          );
        })}
      </div>

      {/* Team Optimization Insights */}
      <div className="bg-purple-50 border border-purple-200 rounded-lg p-6">
        <h4 className="font-semibold text-purple-900 mb-3">
          Amazon Marketplace Optimization Insights
        </h4>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div>
            <h5 className="font-medium text-purple-800 mb-2">Efficiency Gains</h5>
            <ul className="space-y-1 text-purple-700">
              <li>• 78% automation reduces manual categorization from 12 hours to 2.6 hours</li>
              <li>• Specialized roles handle only complex edge cases and policy violations</li>
              <li>• ML models process 14K products/day vs 3.2K manually</li>
            </ul>
          </div>
          <div>
            <h5 className="font-medium text-purple-800 mb-2">Quality Assurance</h5>
            <ul className="space-y-1 text-purple-700">
              <li>• 96.8% accuracy maintained through human-AI collaboration</li>
              <li>• Brand compliance team prevents costly IP violations</li>
              <li>• Quality specialists ensure marketplace standards</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AmazonTeamComposition;

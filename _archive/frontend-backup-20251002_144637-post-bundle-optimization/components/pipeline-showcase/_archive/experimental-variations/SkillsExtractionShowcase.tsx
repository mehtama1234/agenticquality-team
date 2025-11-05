import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertTriangle,
  Award,
  Bot,
  Briefcase,
  CheckCircle,
  ChevronDown,
  ChevronUp,
  Clock,
  DollarSign,
  GraduationCap,
  Info,
  Target,
  TrendingUp,
  UserCheck,
  Users,
} from 'lucide-react';

import {
  ClarityBadge,
  ClarityCard,
  ClarityMetric,
  ClarityProgressiveDisclosure,
  ClaritySection,
} from '../../ui/clarity';

interface ExtractedRole {
  title: string;
  count: number;
  level: 'Expert' | 'Senior' | 'Mid' | 'Junior';
  skills: string[];
  certifications?: string[];
  experience: string;
  stage: string;
  confidence: 'high' | 'medium' | 'low';
  source: string;
}

interface SkillCategory {
  name: string;
  skills: {
    name: string;
    required: boolean;
    proficiency: 'Expert' | 'Advanced' | 'Intermediate' | 'Basic';
    rolesNeeding: string[];
  }[];
}

const SkillsExtractionShowcase: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [showInsights, setShowInsights] = useState(true);

  const extractedRoles: ExtractedRole[] = [
    {
      title: 'Lead Medical Annotator',
      count: 1,
      level: 'Expert',
      skills: [
        'Medical Terminology',
        'Radiology Expertise',
        'Team Leadership',
        'Quality Standards',
      ],
      certifications: ['Medical Annotation Certified', 'HIPAA Compliance'],
      experience: '7+ years',
      stage: 'Annotation Execution',
      confidence: 'high',
      source: 'Page 12: "Senior medical expertise required for complex cases"',
    },
    {
      title: 'Medical Annotator',
      count: 5,
      level: 'Mid',
      skills: ['Medical Knowledge', 'Annotation Tools', 'Attention to Detail'],
      experience: '3+ years',
      stage: 'Annotation Execution',
      confidence: 'high',
      source: 'Page 8: "Annotators must maintain 95% accuracy"',
    },
    {
      title: 'Quality Reviewer',
      count: 2,
      level: 'Senior',
      skills: ['Statistical Analysis', 'Quality Management', 'Audit Procedures'],
      certifications: ['Six Sigma Green Belt'],
      experience: '5+ years',
      stage: 'Quality Control',
      confidence: 'high',
      source: 'Page 15: "Quality validation requires Six Sigma methodology"',
    },
    {
      title: 'Data Engineer',
      count: 1,
      level: 'Mid',
      skills: ['DICOM Processing', 'Python', 'Data Validation', 'Format Conversion'],
      experience: '3+ years',
      stage: 'Data Preparation',
      confidence: 'medium',
      source: 'Inferred from DICOM format requirements',
    },
    {
      title: 'Compliance Officer',
      count: 1,
      level: 'Expert',
      skills: ['HIPAA Compliance', 'Regulatory Knowledge', 'Audit Management'],
      certifications: ['Certified Compliance Professional'],
      experience: '5+ years',
      stage: 'Review & Approval',
      confidence: 'high',
      source: 'Page 20: "HIPAA compliance officer must approve all data"',
    },
  ];

  const skillCategories: SkillCategory[] = [
    {
      name: 'Domain Expertise',
      skills: [
        {
          name: 'Medical Terminology',
          required: true,
          proficiency: 'Expert',
          rolesNeeding: ['Lead Annotator', 'Annotators'],
        },
        {
          name: 'Radiology Knowledge',
          required: true,
          proficiency: 'Advanced',
          rolesNeeding: ['Lead Annotator'],
        },
        {
          name: 'Clinical Documentation',
          required: false,
          proficiency: 'Intermediate',
          rolesNeeding: ['All roles'],
        },
      ],
    },
    {
      name: 'Technical Skills',
      skills: [
        {
          name: 'Annotation Software',
          required: true,
          proficiency: 'Advanced',
          rolesNeeding: ['All annotators'],
        },
        {
          name: 'DICOM Processing',
          required: true,
          proficiency: 'Expert',
          rolesNeeding: ['Data Engineer'],
        },
        {
          name: 'Statistical Analysis',
          required: true,
          proficiency: 'Advanced',
          rolesNeeding: ['Quality Reviewer'],
        },
      ],
    },
    {
      name: 'Compliance & Quality',
      skills: [
        {
          name: 'HIPAA Compliance',
          required: true,
          proficiency: 'Expert',
          rolesNeeding: ['Compliance Officer'],
        },
        {
          name: 'Quality Standards',
          required: true,
          proficiency: 'Advanced',
          rolesNeeding: ['Quality Reviewer', 'Lead'],
        },
        {
          name: 'Audit Procedures',
          required: false,
          proficiency: 'Intermediate',
          rolesNeeding: ['Compliance', 'Quality'],
        },
      ],
    },
  ];

  // Calculate metrics
  const totalHeadcount = extractedRoles.reduce((sum, role) => sum + role.count, 0);
  const uniqueSkills = new Set(extractedRoles.flatMap((role) => role.skills)).size;
  const requiredCertifications = new Set(
    extractedRoles.flatMap((role) => role.certifications || [])
  ).size;
  const avgExperience = Math.round(
    extractedRoles.reduce((sum, role) => {
      const years = parseInt(role.experience.match(/\d+/)?.[0] || '0');
      return sum + years * role.count;
    }, 0) / totalHeadcount
  );

  return (
    <ClaritySection
      title="Team Skills Extraction"
      description="Identifying the human expertise needed for your annotation project"
      icon={<Users />}
    >
      {/* What We Found */}
      {showInsights && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 p-6 bg-gradient-to-r from-purple-50 to-purple-100 rounded-xl"
        >
          <div className="flex items-start gap-4">
            <Info className="w-6 h-6 text-purple-600 mt-1" />
            <div className="flex-1">
              <h3 className="font-semibold text-lg mb-2">Team Requirements Identified</h3>
              <p className="text-gray-700 mb-3">
                Based on your quality standards and workflow, here's the team you'll need:
              </p>
              <ul className="space-y-2 text-gray-600">
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-500" />
                  <span>
                    <strong>{totalHeadcount} total team members</strong> across 5 specialized roles
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-500" />
                  <span>
                    <strong>{uniqueSkills} unique skills</strong> required for quality execution
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-purple-500" />
                  <span>
                    <strong>{requiredCertifications} certifications</strong> needed for compliance
                  </span>
                </li>
                <li className="flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 text-purple-500" />
                  <span>
                    <strong>Average {avgExperience}+ years experience</strong> indicates senior team
                    needed
                  </span>
                </li>
              </ul>
            </div>
            <button
              onClick={() => setShowInsights(false)}
              className="text-gray-400 hover:text-gray-600"
            >
              ×
            </button>
          </div>
        </motion.div>
      )}

      {/* Team Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <ClarityMetric
          label="Total Team Size"
          value={totalHeadcount.toString()}
          icon={<Users className="w-5 h-5" />}
        />
        <ClarityMetric
          label="Unique Roles"
          value={extractedRoles.length.toString()}
          icon={<Briefcase className="w-5 h-5" />}
        />
        <ClarityMetric
          label="Required Skills"
          value={uniqueSkills.toString()}
          icon={<Target className="w-5 h-5" />}
        />
        <ClarityMetric
          label="Avg Experience"
          value={`${avgExperience}+ yrs`}
          icon={<Award className="w-5 h-5" />}
        />
      </div>

      {/* Extracted Roles */}
      <div className="mb-8">
        <h3 className="font-semibold mb-4">Team Composition by Role</h3>
        <div className="space-y-4">
          {extractedRoles.map((role, index) => (
            <motion.div
              key={role.title}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.1 }}
            >
              <ClarityCard
                className="cursor-pointer"
                onClick={() => setSelectedRole(role.title === selectedRole ? null : role.title)}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    {/* Role Header */}
                    <div className="flex items-center gap-3 mb-2">
                      <h4 className="text-lg font-medium">{role.title}</h4>
                      <ClarityBadge
                        variant={
                          role.level === 'Expert'
                            ? 'accent'
                            : role.level === 'Senior'
                              ? 'warning'
                              : role.level === 'Mid'
                                ? 'info'
                                : 'secondary'
                        }
                        size="small"
                      >
                        {role.level}
                      </ClarityBadge>
                      <ClarityBadge
                        variant={
                          role.confidence === 'high'
                            ? 'success'
                            : role.confidence === 'medium'
                              ? 'warning'
                              : 'secondary'
                        }
                        size="small"
                      >
                        {role.confidence === 'high'
                          ? '✓ Confident'
                          : role.confidence === 'medium'
                            ? '? Check This'
                            : '! Review'}
                      </ClarityBadge>
                    </div>

                    {/* Basic Info */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-gray-500">Count:</span>
                        <span className="ml-2 font-medium">
                          {role.count} {role.count === 1 ? 'person' : 'people'}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">Experience:</span>
                        <span className="ml-2 font-medium">{role.experience}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Stage:</span>
                        <span className="ml-2 font-medium">{role.stage}</span>
                      </div>
                      <div>
                        <span className="text-gray-500">Skills:</span>
                        <span className="ml-2 font-medium">{role.skills.length} required</span>
                      </div>
                    </div>

                    {/* Expanded Details */}
                    <AnimatePresence>
                      {selectedRole === role.title && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="mt-4 pt-4 border-t space-y-3"
                        >
                          {/* Skills */}
                          <div>
                            <h5 className="font-medium mb-2 flex items-center gap-2">
                              <GraduationCap className="w-4 h-4" />
                              Required Skills
                            </h5>
                            <div className="flex flex-wrap gap-2">
                              {role.skills.map((skill) => (
                                <span
                                  key={skill}
                                  className="px-3 py-1 bg-gray-100 rounded-full text-sm"
                                >
                                  {skill}
                                </span>
                              ))}
                            </div>
                          </div>

                          {/* Certifications */}
                          {role.certifications && (
                            <div>
                              <h5 className="font-medium mb-2 flex items-center gap-2">
                                <Award className="w-4 h-4" />
                                Required Certifications
                              </h5>
                              <div className="flex flex-wrap gap-2">
                                {role.certifications.map((cert) => (
                                  <span
                                    key={cert}
                                    className="px-3 py-1 bg-purple-100 rounded-full text-sm"
                                  >
                                    {cert}
                                  </span>
                                ))}
                              </div>
                            </div>
                          )}

                          {/* Source */}
                          <div className="text-sm text-gray-600 italic">
                            <Info className="w-4 h-4 inline mr-1" />
                            Extracted from: {role.source}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Toggle Icon */}
                  <div className="ml-4">
                    {selectedRole === role.title ? (
                      <ChevronUp className="w-5 h-5 text-gray-400" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-gray-400" />
                    )}
                  </div>
                </div>
              </ClarityCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Skills Matrix */}
      <div className="mb-8">
        <h3 className="font-semibold mb-4">Skills Requirements Matrix</h3>
        <div className="space-y-6">
          {skillCategories.map((category, index) => (
            <motion.div
              key={category.name}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 + index * 0.1 }}
            >
              <ClarityCard>
                <h4 className="font-medium mb-3">{category.name}</h4>
                <div className="space-y-2">
                  {category.skills.map((skill) => (
                    <div
                      key={skill.name}
                      className="flex items-center justify-between py-2 border-b last:border-0"
                    >
                      <div className="flex items-center gap-3">
                        <span
                          className={`font-medium ${skill.required ? 'text-gray-900' : 'text-gray-600'}`}
                        >
                          {skill.name}
                        </span>
                        {skill.required && (
                          <ClarityBadge variant="error" size="small">
                            Required
                          </ClarityBadge>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        <ClarityBadge variant="secondary" size="small">
                          {skill.proficiency}
                        </ClarityBadge>
                        <span className="text-sm text-gray-500">
                          {skill.rolesNeeding.length} roles need this
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </ClarityCard>
            </motion.div>
          ))}
        </div>
      </div>

      {/* Resource Planning Insights */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Hiring Timeline */}
        <ClarityCard variant="highlighted">
          <div className="flex items-start gap-4">
            <Clock className="w-6 h-6 text-purple-600 mt-1" />
            <div>
              <h4 className="font-semibold mb-2">Estimated Hiring Timeline</h4>
              <p className="text-gray-600 mb-3">
                Based on skill requirements and market availability:
              </p>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• Expert roles: 8-12 weeks to fill</li>
                <li>• Senior roles: 6-8 weeks to fill</li>
                <li>• Mid-level roles: 4-6 weeks to fill</li>
                <li>• Total team assembly: ~3 months</li>
              </ul>
            </div>
          </div>
        </ClarityCard>

        {/* Cost Estimation */}
        <ClarityCard variant="highlighted">
          <div className="flex items-start gap-4">
            <DollarSign className="w-6 h-6 text-purple-600 mt-1" />
            <div>
              <h4 className="font-semibold mb-2">Team Cost Indicators</h4>
              <p className="text-gray-600 mb-3">
                High-skill requirements suggest premium compensation:
              </p>
              <ul className="space-y-1 text-sm text-gray-600">
                <li>• {requiredCertifications} certifications = +15-25% salary</li>
                <li>• Medical domain expertise = +20-30% premium</li>
                <li>• {avgExperience}+ years average = Senior pay scales</li>
                <li>• Consider remote talent for cost optimization</li>
              </ul>
            </div>
          </div>
        </ClarityCard>
      </div>
    </ClaritySection>
  );
};

export default SkillsExtractionShowcase;

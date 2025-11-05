// @ts-nocheck
import React, { useState } from 'react';

import { AnimatePresence, motion } from 'framer-motion';
import {
  Activity,
  AlertCircle,
  Award,
  Brain,
  Briefcase,
  CheckCircle,
  ChevronRight,
  Clock,
  Database,
  GraduationCap,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  User,
  Users,
  Zap,
} from 'lucide-react';

import { ClarityBadge, ClarityCard, ClaritySection } from '../../ui/clarity';

interface RoleVisual {
  icon: React.ElementType;
  title: string;
  level: string;
  count: number;
  experience: string;
  skills: { name: string; icon: React.ElementType }[];
  color: string;
}

const SkillsExtractionShowcaseVisual: React.FC = () => {
  const [selectedRole, setSelectedRole] = useState<number | null>(0);

  const roles: RoleVisual[] = [
    {
      icon: Brain,
      title: 'Lead Medical Annotator',
      level: 'Expert',
      count: 1,
      experience: '7+ years',
      skills: [
        { name: 'Medical Knowledge', icon: Activity },
        { name: 'Team Leadership', icon: Users },
        { name: 'Quality Standards', icon: Shield },
      ],
      color: 'text-purple-600',
    },
    {
      icon: User,
      title: 'Medical Annotator',
      level: 'Mid',
      count: 5,
      experience: '3+ years',
      skills: [
        { name: 'Annotation Tools', icon: Target },
        { name: 'Medical Terms', icon: Activity },
        { name: '95% Accuracy', icon: TrendingUp },
      ],
      color: 'text-purple-600',
    },
    {
      icon: Shield,
      title: 'Quality Reviewer',
      level: 'Senior',
      count: 2,
      experience: '5+ years',
      skills: [
        { name: 'Statistical Analysis', icon: TrendingUp },
        { name: 'Six Sigma', icon: Award },
        { name: 'Audit Process', icon: CheckCircle },
      ],
      color: 'text-purple-600',
    },
    {
      icon: Database,
      title: 'Data Engineer',
      level: 'Mid',
      count: 1,
      experience: '3+ years',
      skills: [
        { name: 'DICOM Processing', icon: Database },
        { name: 'Python', icon: Zap },
        { name: 'Validation', icon: CheckCircle },
      ],
      color: 'text-purple-600',
    },
  ];

  const totalCount = roles.reduce((sum, role) => sum + role.count, 0);
  const uniqueSkills = new Set(roles.flatMap((role) => role.skills.map((s) => s.name))).size;

  return (
    <ClaritySection
      title="Team Composition"
      description="Visual breakdown of roles and skills needed"
      icon={<Users className="w-5 h-5 text-gray-600" />}
    >
      {/* Clean Metrics Bar */}
      <div className="metrics-bar mb-8">
        <div className="flex items-center gap-8">
          <div className="metric-item">
            <div className="metric-icon">
              <Users className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{totalCount}</div>
              <div className="text-sm text-gray-500">Total Team</div>
            </div>
          </div>

          <div className="metric-item">
            <div className="metric-icon">
              <Briefcase className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{roles.length}</div>
              <div className="text-sm text-gray-500">Unique Roles</div>
            </div>
          </div>

          <div className="metric-item">
            <div className="metric-icon">
              <Sparkles className="w-5 h-5 text-gray-500" />
            </div>
            <div>
              <div className="text-2xl font-bold text-gray-900">{uniqueSkills}</div>
              <div className="text-sm text-gray-500">Skills Needed</div>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 text-sm text-gray-600">
          <AlertCircle className="w-4 h-4 text-gray-500" />
          Senior team required
        </div>
      </div>

      {/* Role Cards Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
        {roles.map((role, index) => (
          <motion.div
            key={role.title}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            onClick={() => setSelectedRole(selectedRole === index ? null : index)}
            className="cursor-pointer"
          >
            <ClarityCard
              className={`transition-all ${
                selectedRole === index ? 'card-active' : 'card-default card-hover'
              }`}
            >
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-4">
                  <div
                    className={`w-12 h-12 rounded-lg flex items-center justify-center ${
                      selectedRole === index ? 'bg-purple-100' : 'bg-gray-50'
                    }`}
                  >
                    <role.icon
                      className={`w-6 h-6 ${
                        selectedRole === index ? 'text-purple-700' : 'text-gray-600'
                      }`}
                    />
                  </div>
                  <div>
                    <h3
                      className={`text-lg font-medium ${
                        selectedRole === index ? 'text-purple-900' : 'text-gray-700'
                      }`}
                    >
                      {role.title}
                    </h3>
                    <div className="flex items-center gap-3 text-sm text-gray-500">
                      <span>
                        {role.count} {role.count === 1 ? 'person' : 'people'}
                      </span>
                      <span className="text-gray-300">•</span>
                      <span>{role.experience}</span>
                    </div>
                  </div>
                </div>
                <span
                  className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${
                    role.level === 'Expert'
                      ? 'bg-purple-100 text-purple-700'
                      : role.level === 'Senior'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-gray-50 text-gray-600'
                  }`}
                >
                  {role.level}
                </span>
              </div>

              {/* Skills Icons */}
              <div className="flex items-center gap-4">
                {role.skills.map((skill, idx) => (
                  <motion.div
                    key={skill.name}
                    initial={{ opacity: 0, scale: 0 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.2 + idx * 0.1 }}
                    className="group relative"
                  >
                    <div
                      className={`w-10 h-10 rounded-full border bg-white flex items-center justify-center transition-colors ${
                        selectedRole === index
                          ? 'border-purple-300 bg-purple-50'
                          : 'border-gray-200 group-hover:border-purple-300'
                      }`}
                    >
                      <skill.icon
                        className={`w-5 h-5 transition-colors ${
                          selectedRole === index
                            ? 'text-purple-600'
                            : 'text-gray-600 group-hover:text-purple-600'
                        }`}
                      />
                    </div>
                    {/* Tooltip */}
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                      <div className="bg-gray-900 text-white text-xs py-1 px-2 rounded whitespace-nowrap">
                        {skill.name}
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>

              {/* Expanded Details */}
              <AnimatePresence>
                {selectedRole === index && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="mt-4 pt-4 border-t overflow-hidden"
                  >
                    <div className="grid grid-cols-2 gap-4 text-sm">
                      <div>
                        <div className="flex items-center gap-2 text-gray-500 mb-1">
                          <Clock className="w-4 h-4" />
                          Experience Required
                        </div>
                        <div className="font-medium">{role.experience}</div>
                      </div>
                      <div>
                        <div className="flex items-center gap-2 text-gray-500 mb-1">
                          <Award className="w-4 h-4" />
                          Proficiency Level
                        </div>
                        <div className="font-medium">{role.level}</div>
                      </div>
                    </div>
                    <div className="mt-3">
                      <div className="flex items-center gap-2 text-gray-500 mb-2">
                        <GraduationCap className="w-4 h-4" />
                        Key Skills Required
                      </div>
                      <div className="space-y-1">
                        {role.skills.map((skill) => (
                          <div key={skill.name} className="flex items-center gap-2">
                            <skill.icon className="w-3 h-3 text-gray-400" />
                            <span className="text-sm">{skill.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </ClarityCard>
          </motion.div>
        ))}
      </div>

      {/* Visual Workflow Timeline */}
      <div className="bg-gray-50 rounded-xl p-6">
        <h3 className="font-semibold mb-4 flex items-center gap-2">
          <Activity className="w-5 h-5" />
          Where They Work in the Pipeline
        </h3>

        <div className="relative">
          {/* Timeline Line */}
          <div className="absolute left-0 right-0 top-6 h-0.5 bg-gray-300" />

          {/* Stages */}
          <div className="relative grid grid-cols-4 gap-4">
            {[
              { name: 'Data Prep', icon: Database, roles: ['Data Engineer'] },
              { name: 'Annotation', icon: Target, roles: ['Lead Annotator', '5 Annotators'] },
              { name: 'Quality Check', icon: Shield, roles: ['2 QA Reviewers'] },
              { name: 'Delivery', icon: CheckCircle, roles: ['Lead'] },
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
      </div>

      {/* Quick Actions */}
      <div className="mt-6 flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-gray-600">
          <Sparkles className="w-4 h-4" />
          Skills extracted from your quality requirements
        </div>
        <button className="flex items-center gap-2 text-purple-600 hover:text-purple-700 transition-colors">
          <span className="text-sm font-medium">View detailed skills matrix</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </ClaritySection>
  );
};

export default SkillsExtractionShowcaseVisual;

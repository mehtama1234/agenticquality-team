import React, { useEffect, useState } from 'react';

import { motion } from 'framer-motion';
import {
  Activity,
  Award,
  BarChart3,
  Brain,
  Briefcase,
  Code,
  FileCheck,
  Heart,
  Shield,
  Star,
  Users,
  Zap,
} from 'lucide-react';

interface SkillNode {
  id: string;
  name: string;
  icon: React.ElementType;
  x: number;
  y: number;
  category: 'medical' | 'technical' | 'quality' | 'compliance';
  requiredBy: string[];
  importance: 'critical' | 'important' | 'nice-to-have';
}

interface TeamMember {
  id: string;
  title: string;
  x: number;
  y: number;
  skills: string[];
  count: number;
}

const SkillsExtractionShowcaseConstellation: React.FC = () => {
  const [activeSkill, setActiveSkill] = useState<string | null>(null);
  const [activeMember, setActiveMember] = useState<string | null>(null);

  // Skills positioned in a constellation
  const skills: SkillNode[] = [
    {
      id: 'medical-knowledge',
      name: 'Medical Knowledge',
      icon: Heart,
      x: 50,
      y: 20,
      category: 'medical',
      requiredBy: ['lead', 'annotators'],
      importance: 'critical',
    },
    {
      id: 'radiology',
      name: 'Radiology Expertise',
      icon: Brain,
      x: 30,
      y: 30,
      category: 'medical',
      requiredBy: ['lead'],
      importance: 'critical',
    },
    {
      id: 'python',
      name: 'Python',
      icon: Code,
      x: 70,
      y: 30,
      category: 'technical',
      requiredBy: ['engineer'],
      importance: 'critical',
    },
    {
      id: 'dicom',
      name: 'DICOM Processing',
      icon: FileCheck,
      x: 80,
      y: 50,
      category: 'technical',
      requiredBy: ['engineer'],
      importance: 'critical',
    },
    {
      id: 'statistics',
      name: 'Statistical Analysis',
      icon: BarChart3,
      x: 60,
      y: 70,
      category: 'quality',
      requiredBy: ['qa'],
      importance: 'critical',
    },
    {
      id: 'six-sigma',
      name: 'Six Sigma',
      icon: Award,
      x: 40,
      y: 75,
      category: 'quality',
      requiredBy: ['qa'],
      importance: 'important',
    },
    {
      id: 'hipaa',
      name: 'HIPAA Compliance',
      icon: Shield,
      x: 20,
      y: 60,
      category: 'compliance',
      requiredBy: ['compliance', 'lead'],
      importance: 'critical',
    },
    {
      id: 'leadership',
      name: 'Team Leadership',
      icon: Users,
      x: 50,
      y: 45,
      category: 'quality',
      requiredBy: ['lead'],
      importance: 'important',
    },
  ];

  // Team members positioned around skills
  const teamMembers: TeamMember[] = [
    {
      id: 'lead',
      title: 'Lead Medical Annotator',
      x: 40,
      y: 10,
      skills: ['medical-knowledge', 'radiology', 'leadership', 'hipaa'],
      count: 1,
    },
    {
      id: 'annotators',
      title: 'Medical Annotators',
      x: 25,
      y: 45,
      skills: ['medical-knowledge'],
      count: 5,
    },
    {
      id: 'qa',
      title: 'Quality Reviewers',
      x: 50,
      y: 85,
      skills: ['statistics', 'six-sigma'],
      count: 2,
    },
    {
      id: 'engineer',
      title: 'Data Engineer',
      x: 85,
      y: 40,
      skills: ['python', 'dicom'],
      count: 1,
    },
    {
      id: 'compliance',
      title: 'Compliance Officer',
      x: 15,
      y: 70,
      skills: ['hipaa'],
      count: 1,
    },
  ];

  // Get connections between active elements
  const getConnections = () => {
    const connections: Array<{ from: { x: number; y: number }; to: { x: number; y: number } }> = [];

    if (activeSkill) {
      const skill = skills.find((s) => s.id === activeSkill);
      if (skill) {
        skill.requiredBy.forEach((memberId) => {
          const member = teamMembers.find((m) => m.id === memberId);
          if (member) {
            connections.push({
              from: { x: skill.x, y: skill.y },
              to: { x: member.x, y: member.y },
            });
          }
        });
      }
    }

    if (activeMember) {
      const member = teamMembers.find((m) => m.id === activeMember);
      if (member) {
        member.skills.forEach((skillId) => {
          const skill = skills.find((s) => s.id === skillId);
          if (skill) {
            connections.push({
              from: { x: member.x, y: member.y },
              to: { x: skill.x, y: skill.y },
            });
          }
        });
      }
    }

    return connections;
  };

  const categoryColors = {
    medical: 'text-purple-500 bg-purple-50',
    technical: 'text-purple-500 bg-purple-50',
    quality: 'text-purple-500 bg-purple-50',
    compliance: 'text-purple-500 bg-purple-50',
  };

  const importanceSize = {
    critical: 'w-14 h-14',
    important: 'w-12 h-12',
    'nice-to-have': 'w-10 h-10',
  };

  return (
    <div className="w-full max-w-6xl mx-auto space-y-8">
      {/* Header */}
      <div className="text-center">
        <h2 className="text-2xl font-light text-gray-900 mb-2">Skills Constellation</h2>
        <p className="text-gray-500">Hover over skills or team members to see connections</p>
      </div>

      {/* Main Constellation */}
      <div className="relative h-[600px] bg-gradient-to-br from-gray-50 to-white rounded-2xl border border-gray-100 overflow-hidden">
        {/* Connection Lines */}
        <svg className="absolute inset-0 pointer-events-none">
          {getConnections().map((conn, idx) => (
            <motion.line
              key={idx}
              x1={`${conn.from.x}%`}
              y1={`${conn.from.y}%`}
              x2={`${conn.to.x}%`}
              y2={`${conn.to.y}%`}
              stroke="currentColor"
              strokeWidth="2"
              strokeDasharray="5,5"
              className="text-gray-300"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: 1 }}
              transition={{ duration: 0.5, delay: idx * 0.1 }}
            />
          ))}
        </svg>

        {/* Skill Nodes */}
        {skills.map((skill, idx) => (
          <motion.div
            key={skill.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: idx * 0.05 }}
            className="absolute transform -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${skill.x}%`, top: `${skill.y}%` }}
            onMouseEnter={() => setActiveSkill(skill.id)}
            onMouseLeave={() => setActiveSkill(null)}
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              className={`
                ${importanceSize[skill.importance]} 
                ${categoryColors[skill.category]}
                rounded-full flex items-center justify-center cursor-pointer
                shadow-lg hover:shadow-xl transition-shadow
                ${activeSkill === skill.id ? 'ring-4 ring-offset-2 ring-gray-300' : ''}
              `}
            >
              <skill.icon className="w-6 h-6" />
            </motion.div>
            <div className="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
              <span className="text-xs font-medium text-gray-700">{skill.name}</span>
            </div>
          </motion.div>
        ))}

        {/* Team Member Nodes */}
        {teamMembers.map((member, idx) => (
          <motion.div
            key={member.id}
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.3 + idx * 0.05 }}
            className="absolute transform -translate-x-1/2 -translate-y-1/2"
            style={{ left: `${member.x}%`, top: `${member.y}%` }}
            onMouseEnter={() => setActiveMember(member.id)}
            onMouseLeave={() => setActiveMember(null)}
          >
            <motion.div
              whileHover={{ scale: 1.1 }}
              className={`
                bg-gray-900 text-white rounded-lg px-4 py-3 cursor-pointer
                shadow-lg hover:shadow-xl transition-shadow
                ${activeMember === member.id ? 'ring-4 ring-offset-2 ring-gray-300' : ''}
              `}
            >
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4" />
                <span className="font-medium">{member.count}</span>
              </div>
              <div className="text-xs mt-1 opacity-80">{member.title}</div>
            </motion.div>
          </motion.div>
        ))}

        {/* Legend */}
        <div className="absolute bottom-4 left-4 space-y-2 bg-white/90 backdrop-blur p-4 rounded-lg">
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Skill Categories
          </div>
          {Object.entries(categoryColors).map(([category, colorClass]) => (
            <div key={category} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full ${colorClass}`} />
              <span className="text-xs capitalize text-gray-600">{category}</span>
            </div>
          ))}
        </div>

        {/* Importance Legend */}
        <div className="absolute bottom-4 right-4 space-y-2 bg-white/90 backdrop-blur p-4 rounded-lg">
          <div className="text-xs font-medium text-gray-500 uppercase tracking-wide mb-2">
            Importance
          </div>
          {Object.entries(importanceSize).map(([importance, sizeClass]) => (
            <div key={importance} className="flex items-center gap-2">
              <div className={`${sizeClass.split(' ')[0]} h-3 bg-gray-300 rounded-full`} />
              <span className="text-xs capitalize text-gray-600">
                {importance.replace('-', ' ')}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-4 gap-4">
        <StatCard
          icon={<Users className="w-5 h-5" />}
          value="10"
          label="Total Team"
          subLabel="across 5 roles"
        />
        <StatCard
          icon={<Brain className="w-5 h-5" />}
          value="8"
          label="Unique Skills"
          subLabel="4 critical"
        />
        <StatCard
          icon={<Award className="w-5 h-5" />}
          value="3"
          label="Certifications"
          subLabel="required"
        />
        <StatCard
          icon={<Activity className="w-5 h-5" />}
          value="12"
          label="Connections"
          subLabel="skill-to-role"
        />
      </div>
    </div>
  );
};

const StatCard: React.FC<{
  icon: React.ReactNode;
  value: string;
  label: string;
  subLabel: string;
}> = ({ icon, value, label, subLabel }) => (
  <motion.div
    whileHover={{ y: -2 }}
    className="bg-white p-4 rounded-xl border border-gray-100 hover:shadow-md transition-all"
  >
    <div className="flex items-start justify-between mb-2">
      <div className="text-gray-400">{icon}</div>
      <span className="text-2xl font-light text-gray-900">{value}</span>
    </div>
    <div className="text-sm font-medium text-gray-700">{label}</div>
    <div className="text-xs text-gray-500">{subLabel}</div>
  </motion.div>
);

export default SkillsExtractionShowcaseConstellation;

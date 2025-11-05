import React, { useState } from 'react';

import { Award, BookOpen, CheckCircle, ChevronRight, Clock, Info, Users } from 'lucide-react';

interface TeamMember {
  role: string;
  count: number;
  level: 'senior' | 'mid' | 'junior';
  certifications: string[];
  availability: 'available' | 'partial' | 'needed';
}

interface Skill {
  name: string;
  required: number;
  available: number;
  gap: number;
}

const SkillsExtractionShowcaseMinimal: React.FC = () => {
  const [expandedRole, setExpandedRole] = useState<string | null>(null);
  const [showSkillGaps, setShowSkillGaps] = useState(false);

  const teamMembers: TeamMember[] = [
    {
      role: 'Medical Annotator',
      count: 4,
      level: 'senior',
      certifications: ['HIPAA Certified', 'Medical Terminology'],
      availability: 'available',
    },
    {
      role: 'Quality Reviewer',
      count: 2,
      level: 'senior',
      certifications: ['ISO 9001', 'Six Sigma'],
      availability: 'available',
    },
    {
      role: 'Domain Expert',
      count: 1,
      level: 'senior',
      certifications: ['Board Certified Radiologist'],
      availability: 'partial',
    },
    {
      role: 'Project Lead',
      count: 1,
      level: 'mid',
      certifications: ['PMP', 'Agile Certified'],
      availability: 'available',
    },
  ];

  const skills: Skill[] = [
    { name: 'Medical Image Analysis', required: 6, available: 5, gap: 1 },
    { name: 'Quality Assurance', required: 3, available: 3, gap: 0 },
    { name: 'HIPAA Compliance', required: 8, available: 7, gap: 1 },
    { name: 'Project Management', required: 2, available: 2, gap: 0 },
  ];

  const totalTeamSize = teamMembers.reduce((acc, m) => acc + m.count, 0);
  const seniorCount = teamMembers
    .filter((m) => m.level === 'senior')
    .reduce((acc, m) => acc + m.count, 0);
  const totalGap = skills.reduce((acc, s) => acc + s.gap, 0);

  const getAvailabilityColor = (availability: string) => {
    switch (availability) {
      case 'available':
        return 'text-purple-600';
      case 'partial':
        return 'text-gray-600';
      case 'needed':
        return 'text-gray-700';
      default:
        return 'text-gray-500';
    }
  };

  const getAvailabilityIcon = (availability: string) => {
    switch (availability) {
      case 'available':
        return <CheckCircle className="w-4 h-4" />;
      case 'partial':
        return <Clock className="w-4 h-4" />;
      case 'needed':
        return <Users className="w-4 h-4" />;
      default:
        return null;
    }
  };

  return (
    <div className="p-6">
      {/* Team Summary */}
      <div className="mb-6 grid grid-cols-4 gap-4">
        <div className="text-center p-4 bg-purple-50 rounded-lg">
          <Users className="w-6 h-6 text-purple-600 mx-auto mb-2" />
          <div className="text-2xl font-semibold text-purple-600">{totalTeamSize}</div>
          <div className="text-sm text-gray-600">Team Size</div>
        </div>
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <Award className="w-6 h-6 text-gray-600 mx-auto mb-2" />
          <div className="text-2xl font-semibold text-gray-900">{seniorCount}</div>
          <div className="text-sm text-gray-600">Senior Staff</div>
        </div>
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <BookOpen className="w-6 h-6 text-gray-600 mx-auto mb-2" />
          <div className="text-2xl font-semibold text-gray-900">12</div>
          <div className="text-sm text-gray-600">Certifications</div>
        </div>
        <div className="text-center p-4 bg-gray-50 rounded-lg">
          <Clock className="w-6 h-6 text-gray-600 mx-auto mb-2" />
          <div className="text-2xl font-semibold text-gray-900">6mo</div>
          <div className="text-sm text-gray-600">Avg Experience</div>
        </div>
      </div>

      {/* Team Roles */}
      <div className="mb-6">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Team Composition</h4>
        <div className="space-y-2">
          {teamMembers.map((member) => {
            const isExpanded = expandedRole === member.role;

            return (
              <div key={member.role} className="border border-gray-200 rounded">
                <button
                  onClick={() => setExpandedRole(isExpanded ? null : member.role)}
                  className="w-full px-4 py-3 flex items-center justify-between hover:bg-gray-50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex items-center gap-2 ${getAvailabilityColor(member.availability)}`}
                    >
                      {getAvailabilityIcon(member.availability)}
                    </div>
                    <span className="font-medium text-gray-900">{member.role}</span>
                    <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded capitalize">
                      {member.level}
                    </span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span className="text-sm font-medium text-gray-900">{member.count} people</span>
                    <ChevronRight
                      className={`w-4 h-4 text-gray-400 transition-transform ${
                        isExpanded ? 'rotate-90' : ''
                      }`}
                    />
                  </div>
                </button>

                {isExpanded && (
                  <div className="border-t border-gray-200 px-4 py-3">
                    <div className="space-y-2">
                      <div>
                        <span className="text-sm text-gray-600">Required Certifications:</span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {member.certifications.map((cert, idx) => (
                            <span
                              key={idx}
                              className="px-2 py-1 text-xs bg-purple-100 text-purple-700 rounded"
                            >
                              {cert}
                            </span>
                          ))}
                        </div>
                      </div>
                      {member.availability === 'partial' && (
                        <div className="text-sm text-gray-600">
                          Limited availability - 20 hours/week
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Skills Analysis */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-3">
          <h4 className="text-sm font-medium text-gray-700">Skills Analysis</h4>
          <button
            onClick={() => setShowSkillGaps(!showSkillGaps)}
            className="text-sm text-purple-600 hover:text-purple-700"
          >
            {showSkillGaps ? 'Hide' : 'Show'} Gaps
          </button>
        </div>

        <div className="space-y-2">
          {skills.map((skill) => {
            const coverage = Math.round((skill.available / skill.required) * 100);
            const hasGap = skill.gap > 0;

            return (
              <div key={skill.name} className="border border-gray-200 rounded p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-medium text-gray-900">{skill.name}</span>
                  <div className="flex items-center gap-3">
                    <span className="text-sm text-gray-600">
                      {skill.available}/{skill.required} people
                    </span>
                    {hasGap && showSkillGaps && (
                      <span className="px-2 py-0.5 text-xs bg-gray-100 text-gray-700 rounded">
                        Gap: {skill.gap}
                      </span>
                    )}
                  </div>
                </div>
                <div className="w-full bg-gray-200 rounded-full h-1.5">
                  <div
                    className={`h-1.5 rounded-full ${hasGap ? 'bg-gray-500' : 'bg-purple-600'}`}
                    style={{ width: `${Math.min(coverage, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Resource Summary */}
      <div className="p-4 bg-purple-50 border border-purple-200 rounded flex items-start gap-3">
        <Info className="w-5 h-5 text-purple-600 mt-0.5" />
        <div className="flex-1">
          <h4 className="text-sm font-medium text-purple-900 mb-1">Resource Assessment</h4>
          <ul className="text-sm text-purple-700 space-y-1">
            <li>• Team meets {100 - totalGap * 10}% of skill requirements</li>
            <li>• Strong senior leadership with required certifications</li>
            {totalGap > 0 && (
              <li>
                • Consider adding {totalGap} specialist{totalGap > 1 ? 's' : ''} for full coverage
              </li>
            )}
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SkillsExtractionShowcaseMinimal;

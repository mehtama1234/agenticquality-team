import React from 'react';
import { ProjectIntelligenceShowcase } from './ProjectIntelligenceShowcase';

/**
 * Demo component for testing ProjectIntelligence showcase
 * This component provides a full-screen demo of the ProjectIntelligence system
 */
export const ProjectIntelligenceDemo: React.FC = () => {
  return (
    <div className="w-full h-screen bg-gray-100">
      <ProjectIntelligenceShowcase />
    </div>
  );
};

export default ProjectIntelligenceDemo;
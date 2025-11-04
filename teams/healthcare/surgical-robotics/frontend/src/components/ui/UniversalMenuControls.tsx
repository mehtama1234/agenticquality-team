/**
 * Universal Menu Controls Component
 * =================================
 *
 * Data-driven menu controls component that works for any use case.
 * Takes configuration to determine content, styling, and behavior.
 */

import React from 'react';

interface MenuControlsConfig {
  title: string;
  items: {
    id: string;
    title: string;
    subtitle: string;
    color: string;
    bgColor: string;
    borderColor: string;
  }[];
}

interface UniversalMenuControlsProps {
  config?: MenuControlsConfig;
}

// Default surgical config for now - this will come from props
const defaultSurgicalConfig: MenuControlsConfig = {
  title: "Quick Access",
  items: [
    {
      id: "patient-monitoring",
      title: "Patient Monitoring",
      subtitle: "3 active procedures",
      color: "text-green-800",
      bgColor: "bg-green-50",
      borderColor: "border-green-200"
    },
    {
      id: "system-status",
      title: "System Status",
      subtitle: "All systems operational",
      color: "text-blue-800",
      bgColor: "bg-blue-50",
      borderColor: "border-blue-200"
    }
  ]
};

export const UniversalMenuControls: React.FC<UniversalMenuControlsProps> = ({
  config = defaultSurgicalConfig
}) => {
  return (
    <div className="w-64 bg-white border-l border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">{config.title}</h3>
      <div className="space-y-2">
        {config.items.map((item) => (
          <div key={item.id} className={`p-3 rounded-lg border ${item.bgColor} ${item.borderColor}`}>
            <div className={`text-sm font-medium ${item.color}`}>{item.title}</div>
            <div className={`text-xs ${item.color.replace('800', '600')}`}>{item.subtitle}</div>
          </div>
        ))}
      </div>
    </div>
  );
};
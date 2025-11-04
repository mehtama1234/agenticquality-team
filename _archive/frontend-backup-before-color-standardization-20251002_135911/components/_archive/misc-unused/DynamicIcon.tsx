/**
 * Dynamic Icon Component
 * Converts string icon names to Lucide React icons
 */
import React from 'react';

import {
  BookOpen,
  Calculator,
  Database,
  Eye,
  FileText,
  Globe,
  GraduationCap,
  Headphones,
  HelpCircle,
  Languages,
  MessageSquare,
  Scale,
  Settings,
  Shield,
  ShoppingCart,
  Stethoscope,
} from 'lucide-react';

interface DynamicIconProps {
  name: string;
  className?: string;
  size?: number;
}

const iconMap: Record<string, React.ComponentType<any>> = {
  FileText,
  Stethoscope,
  Calculator,
  ShoppingCart,
  Globe,
  Shield,
  Eye,
  Database,
  GraduationCap,
  Languages,
  BookOpen,
  Scale,
  MessageSquare,
  Settings,
  Headphones,
};

export const DynamicIcon: React.FC<DynamicIconProps> = ({ name, className = 'w-5 h-5', size }) => {
  // Handle legacy emoji icons by displaying as text
  if (
    name.length === 1 ||
    /[\u{1F600}-\u{1F64F}]|[\u{1F300}-\u{1F5FF}]|[\u{1F680}-\u{1F6FF}]|[\u{1F1E0}-\u{1F1FF}]/u.test(
      name
    )
  ) {
    return <span className={`text-lg ${className}`}>{name}</span>;
  }

  const IconComponent = iconMap[name] || HelpCircle;

  return <IconComponent className={className} size={size} />;
};

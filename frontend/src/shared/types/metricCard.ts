import React from 'react';

export interface MetricValue {
  label: string;
  value: string | number;
  unit?: string;
  format?: 'percentage' | 'number' | 'currency' | 'text';
}

export interface ProgressMetric {
  value: number;
  max?: number;
  color?: string;
  showValue?: boolean;
}

export interface StatusBadge {
  label: string;
  color: string;
  icon?: React.ReactNode;
}

export interface MetricCardProps {
  title: string;
  subtitle?: string;
  icon?: React.ReactNode;
  status?: StatusBadge;
  metrics?: MetricValue[];
  progress?: ProgressMetric;
  trending?: {
    direction: 'up' | 'down' | 'neutral';
    value?: string;
    label?: string;
  };
  onClick?: () => void;
  className?: string;
  variant?: 'default' | 'compact' | 'detailed';
}
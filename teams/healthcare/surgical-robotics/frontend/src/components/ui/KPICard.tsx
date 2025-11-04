import React from 'react';
import { cva, type VariantProps } from 'class-variance-authority';
import { cn } from '../../lib/utils';

const kpiCardVariants = cva(
  "rounded-lg shadow-md p-6 border-l-4 transition-all bg-white",
  {
    variants: {
      status: {
        primary: 'border-purple-500 bg-purple-50/50',
        success: 'border-green-500 bg-green-50/50',
        warning: 'border-purple-500 bg-purple-50/50',
        error: 'border-red-500 bg-red-50/50',
        neutral: 'border-gray-300 bg-white'
      }
    },
    defaultVariants: {
      status: 'neutral'
    }
  }
);

export interface KPICardProps extends VariantProps<typeof kpiCardVariants> {
  title: string;
  value: string | number;
  icon?: React.ReactNode;
  subtitle?: string;
  className?: string;
}

export const KPICard: React.FC<KPICardProps> = ({
  title,
  value,
  icon,
  subtitle,
  status,
  className
}) => {
  return (
    <div className={cn(kpiCardVariants({ status }), className)}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <h3 className="text-sm font-medium text-gray-600 mb-1">{title}</h3>
          <div className="text-2xl font-bold text-gray-900 mb-1">{value}</div>
          {subtitle && (
            <p className="text-xs text-gray-500">{subtitle}</p>
          )}
        </div>
        {icon && (
          <div className="ml-4 flex-shrink-0">
            <div className="w-8 h-8 flex items-center justify-center">
              {icon}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
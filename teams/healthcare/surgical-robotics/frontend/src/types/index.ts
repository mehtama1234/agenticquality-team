import { LucideIcon } from 'lucide-react';

export interface ProcessingStage {
  id: string;
  name: string;
  icon: LucideIcon;
  duration: string;
  description: string;
  details: string[];
  qualityControls: string[];
  automation: number;
  humanInvolvement: string;
  liveMetrics: Record<string, string>;
  showcaseFeatures?: Record<string, string>;
}
// Shared types for clarity components

export type ClarityLevel = 'beginner' | 'intermediate' | 'expert';

export type ClarityTheme = {
  primary: string;
  secondary: string;
  success: string;
  warning: string;
  error: string;
  info: string;
};

export interface ClarityComponentProps {
  clarityLevel?: ClarityLevel;
  showHelp?: boolean;
  animate?: boolean;
}

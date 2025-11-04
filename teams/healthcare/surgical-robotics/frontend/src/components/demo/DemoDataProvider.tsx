/**
 * Demo Data Provider Component
 * ============================
 *
 * Universal demo data provider that works with any use case.
 * This maintains the exact same interface as security-video but with surgical data.
 */

import React, { createContext, useContext, useState, ReactNode } from 'react';

interface DemoDataContextType {
  isDemoMode: boolean;
  setDemoMode: (enabled: boolean) => void;
  currentScenario: any | null;
  apiKeys?: {
    anthropicApiKey?: string;
    openaiApiKey?: string;
  };
}

const DemoDataContext = createContext<DemoDataContextType | undefined>(undefined);

interface DemoDataProviderProps {
  children: ReactNode;
  apiKeys?: {
    anthropicApiKey?: string;
    openaiApiKey?: string;
  };
}

export const DemoDataProvider: React.FC<DemoDataProviderProps> = ({
  children,
  apiKeys
}) => {
  const [isDemoMode, setDemoMode] = useState(true); // Default to demo mode
  const [currentScenario, setCurrentScenario] = useState(null);

  const value = {
    isDemoMode,
    setDemoMode,
    currentScenario,
    apiKeys
  };

  return (
    <DemoDataContext.Provider value={value}>
      {children}
    </DemoDataContext.Provider>
  );
};

export const useDemoData = () => {
  const context = useContext(DemoDataContext);
  if (context === undefined) {
    throw new Error('useDemoData must be used within a DemoDataProvider');
  }
  return context;
};
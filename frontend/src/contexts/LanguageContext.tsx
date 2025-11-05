/**
 * Language Context - Global Language State Management
 *
 * Provides language mode state and utilities throughout the application.
 * Supports simple/technical/everyday language modes with user preferences.
 */

import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import {
  LanguageMode,
  UserType,
  languageTokens,
  getLanguageForContext,
  getLanguageForUser,
  getIconForToken,
  getColorForToken,
  getExampleForToken,
  getDescriptionForToken
} from '../design-system/language-tokens';

// ====================================================================
// CONTEXT TYPES
// ====================================================================

interface LanguageContextType {
  // Current language mode
  mode: LanguageMode;
  userType: UserType;

  // Mode controls
  setMode: (mode: LanguageMode) => void;
  setUserType: (type: UserType) => void;
  toggleMode: () => void;

  // Text retrieval utilities
  getText: (category: keyof typeof languageTokens, key: string) => string;
  getTextForUser: (category: keyof typeof languageTokens, key: string, userType?: UserType) => string;

  // Additional utilities
  getIcon: (category: keyof typeof languageTokens, key: string) => React.ComponentType<any> | undefined;
  getColor: (category: keyof typeof languageTokens, key: string) => string;
  getExample: (category: keyof typeof languageTokens, key: string) => string;
  getDescription: (category: keyof typeof languageTokens, key: string) => string;

  // State utilities
  isSimpleMode: boolean;
  isTechnicalMode: boolean;
  isEverydayMode: boolean;
}

// ====================================================================
// CONTEXT CREATION
// ====================================================================

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

// ====================================================================
// LANGUAGE PROVIDER COMPONENT
// ====================================================================

interface LanguageProviderProps {
  children: React.ReactNode;
  defaultMode?: LanguageMode;
  defaultUserType?: UserType;
  persistPreferences?: boolean;
}

export const LanguageProvider: React.FC<LanguageProviderProps> = ({
  children,
  defaultMode = 'simple',
  defaultUserType = 'executive',
  persistPreferences = true
}) => {
  // Initialize state from localStorage or defaults
  const [mode, setModeState] = useState<LanguageMode>(() => {
    if (persistPreferences && typeof window !== 'undefined') {
      const saved = localStorage.getItem('language-mode');
      return (saved as LanguageMode) || defaultMode;
    }
    return defaultMode;
  });

  const [userType, setUserTypeState] = useState<UserType>(() => {
    if (persistPreferences && typeof window !== 'undefined') {
      const saved = localStorage.getItem('user-type');
      return (saved as UserType) || defaultUserType;
    }
    return defaultUserType;
  });

  // Persist preferences to localStorage
  useEffect(() => {
    if (persistPreferences && typeof window !== 'undefined') {
      localStorage.setItem('language-mode', mode);
    }
  }, [mode, persistPreferences]);

  useEffect(() => {
    if (persistPreferences && typeof window !== 'undefined') {
      localStorage.setItem('user-type', userType);
    }
  }, [userType, persistPreferences]);

  // Mode control functions
  const setMode = useCallback((newMode: LanguageMode) => {
    setModeState(newMode);
  }, []);

  const setUserType = useCallback((newUserType: UserType) => {
    setUserTypeState(newUserType);
  }, []);

  const toggleMode = useCallback(() => {
    const nextMode: Record<LanguageMode, LanguageMode> = {
      simple: 'technical',
      technical: 'everyday',
      everyday: 'simple'
    };
    setModeState(prev => nextMode[prev]);
  }, []);

  // Text retrieval utilities
  const getText = useCallback((
    category: keyof typeof languageTokens,
    key: string
  ): string => {
    return getLanguageForContext(category, key, mode);
  }, [mode]);

  const getTextForUser = useCallback((
    category: keyof typeof languageTokens,
    key: string,
    targetUserType?: UserType
  ): string => {
    return getLanguageForUser(category, key, targetUserType || userType);
  }, [userType]);

  // Additional utilities
  const getIcon = useCallback((
    category: keyof typeof languageTokens,
    key: string
  ) => {
    return getIconForToken(category, key);
  }, []);

  const getColor = useCallback((
    category: keyof typeof languageTokens,
    key: string
  ): string => {
    return getColorForToken(category, key);
  }, []);

  const getExample = useCallback((
    category: keyof typeof languageTokens,
    key: string
  ): string => {
    return getExampleForToken(category, key);
  }, []);

  const getDescription = useCallback((
    category: keyof typeof languageTokens,
    key: string
  ): string => {
    return getDescriptionForToken(category, key);
  }, []);

  // State utilities
  const isSimpleMode = mode === 'simple';
  const isTechnicalMode = mode === 'technical';
  const isEverydayMode = mode === 'everyday';

  const contextValue: LanguageContextType = {
    mode,
    userType,
    setMode,
    setUserType,
    toggleMode,
    getText,
    getTextForUser,
    getIcon,
    getColor,
    getExample,
    getDescription,
    isSimpleMode,
    isTechnicalMode,
    isEverydayMode
  };

  return (
    <LanguageContext.Provider value={contextValue}>
      {children}
    </LanguageContext.Provider>
  );
};

// ====================================================================
// LANGUAGE HOOK
// ====================================================================

export const useLanguage = (): LanguageContextType => {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
};

// ====================================================================
// LANGUAGE-AWARE UTILITIES
// ====================================================================

/**
 * Hook for getting text with automatic language mode detection
 */
export const useLanguageText = () => {
  const { getText, getTextForUser, mode } = useLanguage();

  return {
    getText,
    getTextForUser,
    mode,
    // Convenience function for common pattern
    getSystemName: (key: keyof typeof languageTokens.systemNames) =>
      getText('systemNames', key),
    getStrategyName: (key: keyof typeof languageTokens.strategies) =>
      getText('strategies', key),
    getMetricName: (key: keyof typeof languageTokens.metrics) =>
      getText('metrics', key)
  };
};

/**
 * Hook for language-aware component configuration
 */
export const useLanguageConfig = () => {
  const { getIcon, getColor, getExample, getDescription, mode } = useLanguage();

  return {
    getIcon,
    getColor,
    getExample,
    getDescription,
    mode,
    // Helper for getting complete token config
    getTokenConfig: (category: keyof typeof languageTokens, key: string) => ({
      icon: getIcon(category, key),
      color: getColor(category, key),
      example: getExample(category, key),
      description: getDescription(category, key)
    })
  };
};

export default LanguageContext;
/**
 * Language Toggle Component
 *
 * Allows users to switch between simple, technical, and everyday language modes.
 * Integrates with the global language system and persists user preferences.
 */

import React from 'react';
import { Button } from '../../../../components/ui/buttons/Button';
import { useLanguage } from '../../../contexts/LanguageContext';
import {
  User,
  Code2,
  Heart,
  ChevronDown
} from 'lucide-react';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';
import { motion } from 'framer-motion';

// ====================================================================
// LANGUAGE TOGGLE COMPONENT
// ====================================================================

export const LanguageToggle: React.FC = () => {
  const { mode, setMode, isSimpleMode, isTechnicalMode, isEverydayMode } = useLanguage();

  const modeConfig = {
    simple: {
      label: 'Simple',
      description: 'Clean, professional language',
      icon: User,
      color: 'text-blue-600',
      bgColor: 'bg-blue-50'
    },
    technical: {
      label: 'Technical',
      description: 'Precise technical terms',
      icon: Code2,
      color: 'text-purple-600',
      bgColor: 'bg-purple-50'
    },
    everyday: {
      label: 'Everyday',
      description: 'Plain, conversational language',
      icon: Heart,
      color: 'text-green-600',
      bgColor: 'bg-green-50'
    }
  };

  const currentConfig = modeConfig[mode];
  const CurrentIcon = currentConfig.icon;

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className={`flex items-center gap-2 ${currentConfig.bgColor} ${currentConfig.color} hover:${currentConfig.bgColor}`}
          aria-label={`Current language mode: ${currentConfig.label}. Click to change language complexity.`}
        >
          <CurrentIcon className="w-4 h-4" />
          <span className="text-sm font-medium">{currentConfig.label}</span>
          <ChevronDown className="w-3 h-3 opacity-60" />
        </Button>
      </DropdownMenu.Trigger>

      <DropdownMenu.Portal>
        <DropdownMenu.Content
          className="min-w-[220px] bg-white rounded-lg border border-gray-200 shadow-lg p-1 z-50"
          sideOffset={5}
          align="end"
        >
          {Object.entries(modeConfig).map(([modeKey, config]) => {
            const Icon = config.icon;
            const isActive = mode === modeKey;

            return (
              <DropdownMenu.Item
                key={modeKey}
                className="relative flex items-center gap-3 px-3 py-2 text-sm rounded-md cursor-pointer hover:bg-gray-50 focus:bg-gray-50 focus:outline-none"
                onSelect={() => setMode(modeKey as any)}
              >
                {isActive && (
                  <motion.div
                    layoutId="language-mode-indicator"
                    className={`absolute inset-0 ${config.bgColor} rounded-md`}
                    initial={false}
                    transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                  />
                )}

                <div className="relative flex items-center gap-3 w-full">
                  <Icon className={`w-4 h-4 ${config.color}`} />
                  <div className="flex-1">
                    <div className={`font-medium ${isActive ? config.color : 'text-gray-900'}`}>
                      {config.label}
                    </div>
                    <div className={`text-xs ${isActive ? config.color : 'text-gray-500'} opacity-80`}>
                      {config.description}
                    </div>
                  </div>
                  {isActive && (
                    <div className={`w-2 h-2 rounded-full ${config.color.replace('text-', 'bg-')}`} />
                  )}
                </div>
              </DropdownMenu.Item>
            );
          })}

          <DropdownMenu.Separator className="h-px bg-gray-200 my-1" />

          <div className="px-3 py-2 text-xs text-gray-500">
            Language preference is automatically saved
          </div>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
};

// ====================================================================
// SIMPLE TOGGLE VARIANT
// ====================================================================

export const SimpleLanguageToggle: React.FC = () => {
  const { mode, toggleMode, isSimpleMode } = useLanguage();

  return (
    <Button
      onClick={toggleMode}
      variant="ghost"
      size="sm"
      className={`flex items-center gap-2 transition-colors ${
        isSimpleMode
          ? 'bg-blue-50 text-blue-700 hover:bg-blue-100'
          : 'bg-purple-50 text-purple-700 hover:bg-purple-100'
      }`}
      aria-label={`Switch to ${isSimpleMode ? 'technical' : 'simple'} language`}
    >
      {isSimpleMode ? (
        <>
          <User className="w-4 h-4" />
          <span className="text-sm">Simple</span>
        </>
      ) : (
        <>
          <Code2 className="w-4 h-4" />
          <span className="text-sm">Technical</span>
        </>
      )}
    </Button>
  );
};

export default LanguageToggle;
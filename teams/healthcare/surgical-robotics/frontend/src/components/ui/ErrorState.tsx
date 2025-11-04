import React from 'react';
import { AlertTriangle } from 'lucide-react';

export interface ErrorStateProps {
  error: string | Error;
}

export const ErrorState: React.FC<ErrorStateProps> = ({ error }) => {
  const errorMessage = typeof error === 'string' ? error : error.message;

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center">
        <AlertTriangle size={48} className="text-red-500 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Something went wrong</h2>
        <p className="text-gray-600 max-w-md">{errorMessage}</p>
      </div>
    </div>
  );
};
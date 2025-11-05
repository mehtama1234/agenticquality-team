import React from 'react';

export const TestComponent: React.FC = () => {
  return (
    <div className="flex items-center justify-center h-full">
      <div className="text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-4">
          Test Component Loading Successfully
        </h2>
        <p className="text-gray-600">
          This confirms the routing and component loading system is working.
        </p>
      </div>
    </div>
  );
};

export default TestComponent;
import React from 'react';
import { ReactFlowProvider } from 'reactflow';

import { WorkflowCanvas } from './WorkflowCanvas';

export function WorkflowCanvasProvider() {
  return (
    <ReactFlowProvider>
      <div className="h-full workflow-builder-container">
        <WorkflowCanvas />
      </div>
    </ReactFlowProvider>
  );
}

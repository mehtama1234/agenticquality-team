import React from 'react';
import 'reactflow/dist/style.css';

import { WorkflowCanvasProvider } from '../../workflow-builder/WorkflowCanvas';

// Mock quality result data for the workflow execution
const mockQualityResult = {
  qualityRubric: {
    dimensions: [
      {
        name: 'Accuracy',
        measurementMethod: 'Statistical analysis comparing annotations against ground truth',
        importance: 'critical',
        expectedRange: '95-99%',
      },
      {
        name: 'Completeness',
        measurementMethod: 'Field coverage analysis ensuring all required fields are annotated',
        importance: 'critical',
        expectedRange: '98-100%',
      },
      {
        name: 'Consistency',
        measurementMethod: "Inter-annotator agreement using Cohen's Kappa",
        importance: 'high',
        expectedRange: '85-95%',
      },
      {
        name: 'Timeliness',
        measurementMethod: 'Processing speed benchmarks against SLA requirements',
        importance: 'medium',
        expectedRange: '80-90%',
      },
      {
        name: 'Compliance',
        measurementMethod: 'Regulatory requirement validation (HIPAA, PCI, etc.)',
        importance: 'critical',
        expectedRange: '100%',
      },
    ],
    thresholds: [
      {
        dimension: 'Accuracy',
        target: 97,
        minAcceptable: 95,
        critical: true,
      },
      {
        dimension: 'Completeness',
        target: 99,
        minAcceptable: 98,
        critical: true,
      },
      {
        dimension: 'Consistency',
        target: 90,
        minAcceptable: 85,
        critical: false,
      },
      {
        dimension: 'Timeliness',
        target: 85,
        minAcceptable: 75,
        critical: false,
      },
      {
        dimension: 'Compliance',
        target: 100,
        minAcceptable: 100,
        critical: true,
      },
    ],
  },
  qualityGates: [
    {
      name: 'Initial Quality Assessment',
      type: 'automated',
      threshold: 95,
      blocksOnFailure: true,
    },
    {
      name: 'Accuracy Validation',
      type: 'automated',
      threshold: 97,
      blocksOnFailure: true,
    },
    {
      name: 'Human Expert Review',
      type: 'manual',
      threshold: null,
      blocksOnFailure: false,
    },
    {
      name: 'Final Certification',
      type: 'automated',
      threshold: 99,
      blocksOnFailure: true,
    },
  ],
};

interface QualityWorkflowExecutionWrapperProps {
  title?: string;
}

export const QualityWorkflowExecutionWrapper: React.FC<QualityWorkflowExecutionWrapperProps> = ({
  title = 'Advanced Workflow Builder',
}) => {
  return (
    <div
      className="w-full"
      style={{
        height: 'calc(100vh - 100px)',
        isolation: 'isolate',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      <div style={{ width: '100%', height: '100%' }}>
        <WorkflowCanvasProvider />
      </div>
    </div>
  );
};

export default QualityWorkflowExecutionWrapper;

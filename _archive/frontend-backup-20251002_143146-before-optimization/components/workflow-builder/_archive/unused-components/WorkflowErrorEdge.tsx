import { BaseEdge, EdgeLabelRenderer, EdgeProps, getBezierPath } from 'reactflow';

import { AlertTriangle } from 'lucide-react';

interface ErrorEdgeData {
  hasError?: boolean;
  errorType?: 'broken' | 'timeout' | 'validation';
  errorMessage?: string;
}

export default function WorkflowErrorEdge({
  id,
  sourceX,
  sourceY,
  targetX,
  targetY,
  sourcePosition,
  targetPosition,
  style = {},
  data,
  markerEnd,
}: EdgeProps<ErrorEdgeData>) {
  const [edgePath, labelX, labelY] = getBezierPath({
    sourceX,
    sourceY,
    sourcePosition,
    targetX,
    targetY,
    targetPosition,
  });

  const hasError = data?.hasError;

  // Error styling
  const errorStyle = hasError
    ? {
        stroke: 'var(--destructive)',
        strokeWidth: 3,
        strokeDasharray: '8 4',
        opacity: 0.8,
        filter: 'drop-shadow(0 0 4px var(--destructive))',
      }
    : {};

  const edgeStyle = {
    ...style,
    ...errorStyle,
  };

  return (
    <>
      <BaseEdge path={edgePath} markerEnd={markerEnd} style={edgeStyle} />

      {hasError && data?.errorMessage && (
        <EdgeLabelRenderer>
          <div
            style={{
              position: 'absolute',
              transform: `translate(-50%, -50%) translate(${labelX}px,${labelY}px)`,
              fontSize: 12,
              pointerEvents: 'all',
            }}
            className="nodrag nopan"
          >
            <div className="glass-morphism-card p-2 flex items-center gap-2 max-w-48">
              <AlertTriangle className="w-4 h-4 text-destructive flex-shrink-0" />
              <span className="text-2xs text-destructive truncate">{data.errorMessage}</span>
            </div>
          </div>
        </EdgeLabelRenderer>
      )}
    </>
  );
}

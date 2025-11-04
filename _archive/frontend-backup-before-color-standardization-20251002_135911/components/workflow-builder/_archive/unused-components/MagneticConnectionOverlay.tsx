import React from 'react';
import { animated, useSpring } from 'react-spring';

interface MagneticConnectionOverlayProps {
  isDrawing: boolean;
  startPosition?: { x: number; y: number };
  endPosition?: { x: number; y: number };
}

export function MagneticConnectionOverlay({
  isDrawing,
  startPosition,
  endPosition,
}: MagneticConnectionOverlayProps) {
  const spring = useSpring({
    opacity: isDrawing ? 1 : 0,
    config: { tension: 300, friction: 20 },
  });

  if (!isDrawing || !startPosition || !endPosition) {
    return null;
  }

  const pathData = `M ${startPosition.x} ${startPosition.y} L ${endPosition.x} ${endPosition.y}`;

  return (
    <animated.div
      className="absolute inset-0 pointer-events-none"
      style={{
        opacity: spring.opacity,
        zIndex: 1000,
      }}
    >
      <svg className="w-full h-full">
        <path d={pathData} className="connection-preview" fill="none" />
      </svg>
    </animated.div>
  );
}

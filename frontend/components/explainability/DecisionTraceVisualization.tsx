import React, { useState } from 'react';

import {
  AlertTriangle,
  ArrowRight,
  Bot,
  CheckCircle,
  Clock,
  GitBranch,
  Info,
  User,
} from 'lucide-react';

export interface DecisionStep {
  id: string;
  timestamp: string;
  agent: string;
  agentType: 'ai' | 'human';
  decision: string;
  reasoning: string;
  confidence: number;
  input: any;
  output: any;
  assumptions: string[];
  alternativesConsidered: string[];
}

export interface DecisionTrace {
  id: string;
  processName: string;
  startTime: string;
  endTime: string;
  totalSteps: number;
  steps: DecisionStep[];
  finalOutcome: string;
  overallConfidence: number;
}

interface DecisionTraceVisualizationProps {
  trace: DecisionTrace;
  className?: string;
}

export const DecisionTraceVisualization: React.FC<DecisionTraceVisualizationProps> = ({
  trace,
  className = '',
}) => {
  const [selectedStep, setSelectedStep] = useState<DecisionStep | null>(null);
  const [expandedSteps, setExpandedSteps] = useState<Set<string>>(new Set());

  const toggleStepExpansion = (stepId: string) => {
    const newExpanded = new Set(expandedSteps);
    if (newExpanded.has(stepId)) {
      newExpanded.delete(stepId);
    } else {
      newExpanded.add(stepId);
    }
    setExpandedSteps(newExpanded);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-purple-600';
    if (confidence >= 0.6) return 'text-purple-400';
    return 'text-purple-600';
  };

  const getConfidenceBg = (confidence: number) => {
    if (confidence >= 0.8) return 'bg-purple-50 border-purple-200';
    if (confidence >= 0.6) return 'bg-purple-50 border-purple-200';
    return 'bg-purple-50 border-purple-200';
  };

  return (
    <div
      className={`decision-trace-visualization bg-white border border-gray-200 rounded-lg ${className}`}
    >
      {/* Header */}
      <div className="border-b border-gray-200 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <GitBranch className="h-5 w-5 text-purple-600" />
            <div>
              <h3 className="text-lg font-medium text-gray-900">{trace.processName}</h3>
              <p className="text-sm text-gray-500">
                {trace.totalSteps} steps • {new Date(trace.startTime).toLocaleString()}
              </p>
            </div>
          </div>
          <div
            className={`px-3 py-1 rounded-full text-sm font-medium ${getConfidenceBg(trace.overallConfidence)}`}
          >
            {Math.round(trace.overallConfidence * 100)}% confidence
          </div>
        </div>
      </div>

      {/* Timeline */}
      <div className="p-4">
        <div className="space-y-4">
          {trace.steps.map((step, index) => (
            <div key={step.id} className="relative">
              {/* Timeline line */}
              {index < trace.steps.length - 1 && (
                <div className="absolute left-6 top-12 bottom-0 w-0.5 bg-gray-200" />
              )}

              {/* Step container */}
              <div className="flex space-x-4">
                {/* Agent indicator */}
                <div
                  className={`flex-shrink-0 w-12 h-12 rounded-full border-2 flex items-center justify-center ${
                    step.agentType === 'ai'
                      ? 'bg-purple-50 border-purple-200'
                      : 'bg-purple-50 border-purple-200'
                  }`}
                >
                  {step.agentType === 'ai' ? (
                    <Bot className="h-5 w-5 text-purple-600" />
                  ) : (
                    <User className="h-5 w-5 text-purple-600" />
                  )}
                </div>

                {/* Step content */}
                <div className="flex-1 min-w-0">
                  <div
                    className="bg-gray-50 border border-gray-200 rounded-lg p-4 cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => toggleStepExpansion(step.id)}
                  >
                    {/* Step header */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <span className="font-medium text-gray-900">{step.agent}</span>
                        <span className="text-xs text-gray-500 bg-white px-2 py-1 rounded">
                          Step {index + 1}
                        </span>
                        <div className="flex items-center space-x-1">
                          <Clock className="h-3 w-3 text-gray-400" />
                          <span className="text-xs text-gray-500">
                            {new Date(step.timestamp).toLocaleTimeString()}
                          </span>
                        </div>
                      </div>
                      <div className={`text-sm font-medium ${getConfidenceColor(step.confidence)}`}>
                        {Math.round(step.confidence * 100)}%
                      </div>
                    </div>

                    {/* Decision summary */}
                    <div className="mt-2">
                      <p className="text-sm text-gray-700">{step.decision}</p>
                    </div>

                    {/* Expanded details */}
                    {expandedSteps.has(step.id) && (
                      <div className="mt-4 space-y-3 border-t border-gray-200 pt-3">
                        {/* Reasoning */}
                        <div>
                          <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                            Reasoning
                          </h4>
                          <p className="mt-1 text-sm text-gray-700">{step.reasoning}</p>
                        </div>

                        {/* Assumptions */}
                        {step.assumptions.length > 0 && (
                          <div>
                            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide flex items-center">
                              <AlertTriangle className="h-3 w-3 mr-1" />
                              Assumptions
                            </h4>
                            <ul className="mt-1 space-y-1">
                              {step.assumptions.map((assumption, idx) => (
                                <li key={idx} className="text-sm text-gray-600">
                                  • {assumption}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Alternatives considered */}
                        {step.alternativesConsidered.length > 0 && (
                          <div>
                            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide flex items-center">
                              <Info className="h-3 w-3 mr-1" />
                              Alternatives Considered
                            </h4>
                            <ul className="mt-1 space-y-1">
                              {step.alternativesConsidered.map((alternative, idx) => (
                                <li key={idx} className="text-sm text-gray-600">
                                  • {alternative}
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {/* Input/Output data preview */}
                        <div className="grid grid-cols-2 gap-4">
                          <div>
                            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                              Input
                            </h4>
                            <div className="mt-1 p-2 bg-white border border-gray-200 rounded text-xs text-gray-600 font-mono max-h-20 overflow-y-auto">
                              {JSON.stringify(step.input, null, 2)}
                            </div>
                          </div>
                          <div>
                            <h4 className="text-xs font-medium text-gray-500 uppercase tracking-wide">
                              Output
                            </h4>
                            <div className="mt-1 p-2 bg-white border border-gray-200 rounded text-xs text-gray-600 font-mono max-h-20 overflow-y-auto">
                              {JSON.stringify(step.output, null, 2)}
                            </div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Final outcome */}
        <div className="mt-6 border-t border-gray-200 pt-4">
          <div className="flex items-center space-x-3">
            <CheckCircle className="h-5 w-5 text-purple-600" />
            <div>
              <h4 className="font-medium text-gray-900">Final Outcome</h4>
              <p className="text-sm text-gray-600">{trace.finalOutcome}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DecisionTraceVisualization;

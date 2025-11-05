/**
 * Quality Live Operations Component
 *
 * Borrowed and adapted from existing Intelligence components
 * Shows real-time quality operations, workflow execution, and error handling
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Activity,
  Workflow,
  Zap,
  CheckCircle2,
  XCircle,
  AlertTriangle,
  Clock,
  Users,
  Bot,
  Target,
  TrendingUp,
  PlayCircle,
  Settings,
  Eye
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Button } from '../ui/buttons/Button';

interface WorkflowStep {
  id: string;
  name: string;
  status: 'pending' | 'active' | 'completed' | 'error';
  duration: number;
  errorCount: number;
  qualityScore: number;
}

interface QualityOperation {
  id: string;
  type: string;
  status: 'running' | 'completed' | 'failed';
  startTime: Date;
  progress: number;
  qualityAgent: string;
  itemsProcessed: number;
  errorsDetected: number;
}

interface ErrorPattern {
  id: string;
  pattern: string;
  frequency: number;
  severity: 'low' | 'medium' | 'high' | 'critical';
  autoCorrection: boolean;
  humanReview: boolean;
}

export const QualityLiveOperations: React.FC = () => {
  const [operations, setOperations] = useState<QualityOperation[]>([]);
  const [workflows, setWorkflows] = useState<WorkflowStep[]>([]);
  const [errorPatterns, setErrorPatterns] = useState<ErrorPattern[]>([]);
  const [isLiveMode, setIsLiveMode] = useState(true);

  // Mock data initialization
  useEffect(() => {
    setOperations([
      {
        id: 'op-001',
        type: 'Grammar Quality Check',
        status: 'running',
        startTime: new Date(Date.now() - 15 * 60000),
        progress: 78,
        qualityAgent: 'Grammar Agent v2.1',
        itemsProcessed: 1547,
        errorsDetected: 23
      },
      {
        id: 'op-002',
        type: 'Fact Verification',
        status: 'running',
        startTime: new Date(Date.now() - 8 * 60000),
        progress: 45,
        qualityAgent: 'Fact Check Agent v1.8',
        itemsProcessed: 892,
        errorsDetected: 7
      },
      {
        id: 'op-003',
        type: 'Format Validation',
        status: 'completed',
        startTime: new Date(Date.now() - 25 * 60000),
        progress: 100,
        qualityAgent: 'Format Agent v3.2',
        itemsProcessed: 2156,
        errorsDetected: 12
      }
    ]);

    setWorkflows([
      {
        id: 'step-1',
        name: 'Content Ingestion',
        status: 'completed',
        duration: 45,
        errorCount: 0,
        qualityScore: 98.5
      },
      {
        id: 'step-2',
        name: 'Quality Analysis',
        status: 'active',
        duration: 127,
        errorCount: 3,
        qualityScore: 94.2
      },
      {
        id: 'step-3',
        name: 'Error Correction',
        status: 'pending',
        duration: 0,
        errorCount: 0,
        qualityScore: 0
      },
      {
        id: 'step-4',
        name: 'Final Validation',
        status: 'pending',
        duration: 0,
        errorCount: 0,
        qualityScore: 0
      }
    ]);

    setErrorPatterns([
      {
        id: 'pattern-1',
        pattern: 'Inconsistent date formats',
        frequency: 47,
        severity: 'medium',
        autoCorrection: true,
        humanReview: false
      },
      {
        id: 'pattern-2',
        pattern: 'Missing citations in research content',
        frequency: 23,
        severity: 'high',
        autoCorrection: false,
        humanReview: true
      },
      {
        id: 'pattern-3',
        pattern: 'Grammatical errors in titles',
        frequency: 156,
        severity: 'low',
        autoCorrection: true,
        humanReview: false
      },
      {
        id: 'pattern-4',
        pattern: 'Factual inconsistencies',
        frequency: 8,
        severity: 'critical',
        autoCorrection: false,
        humanReview: true
      }
    ]);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'running':
      case 'active': return 'text-blue-600 bg-blue-100';
      case 'completed': return 'text-green-600 bg-green-100';
      case 'failed':
      case 'error': return 'text-red-600 bg-red-100';
      case 'pending': return 'text-gray-600 bg-gray-100';
      default: return 'text-gray-600 bg-gray-100';
    }
  };

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case 'critical': return 'text-red-700 bg-red-100 border-red-200';
      case 'high': return 'text-orange-700 bg-orange-100 border-orange-200';
      case 'medium': return 'text-yellow-700 bg-yellow-100 border-yellow-200';
      case 'low': return 'text-green-700 bg-green-100 border-green-200';
      default: return 'text-gray-700 bg-gray-100 border-gray-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Live Operations Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 flex items-center">
            <Activity className="w-6 h-6 mr-3 text-purple-600" />
            Quality Live Operations
          </h2>
          <p className="text-gray-600 mt-1">Real-time quality workflow execution and monitoring</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse mr-2"></div>
            <span className="text-sm text-gray-600">Live</span>
          </div>
          <Button
            variant={isLiveMode ? 'default' : 'outline'}
            size="sm"
            onClick={() => setIsLiveMode(!isLiveMode)}
            className="bg-purple-600 hover:bg-purple-700"
          >
            {isLiveMode ? <PlayCircle className="w-4 h-4 mr-2" /> : <Settings className="w-4 h-4 mr-2" />}
            {isLiveMode ? 'Live Mode' : 'Paused'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Active Operations */}
        <Card className="lg:col-span-2 bg-white border border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
              <Zap className="w-5 h-5 mr-2 text-purple-600" />
              Active Quality Operations
              <span className="ml-auto text-sm font-normal text-gray-500">
                {operations.filter(op => op.status === 'running').length} running
              </span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {operations.map((operation, index) => (
                <motion.div
                  key={operation.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="p-4 bg-gray-50 rounded-lg border border-gray-100"
                >
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <h4 className="text-sm font-medium text-gray-900">{operation.type}</h4>
                      <p className="text-xs text-gray-500">{operation.qualityAgent}</p>
                    </div>
                    <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(operation.status)}`}>
                      {operation.status}
                    </span>
                  </div>

                  {operation.status === 'running' && (
                    <div className="mb-3">
                      <div className="flex justify-between text-xs text-gray-600 mb-1">
                        <span>Progress</span>
                        <span>{operation.progress}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <motion.div
                          className="bg-purple-600 h-2 rounded-full"
                          initial={{ width: 0 }}
                          animate={{ width: `${operation.progress}%` }}
                          transition={{ duration: 0.5 }}
                        />
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-lg font-bold text-blue-600">{operation.itemsProcessed.toLocaleString()}</div>
                      <div className="text-xs text-gray-600">Items Processed</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-orange-600">{operation.errorsDetected}</div>
                      <div className="text-xs text-gray-600">Errors Found</div>
                    </div>
                    <div>
                      <div className="text-lg font-bold text-green-600">
                        {Math.round((Date.now() - operation.startTime.getTime()) / 60000)}m
                      </div>
                      <div className="text-xs text-gray-600">Runtime</div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Quality Workflow Timeline */}
        <Card className="bg-white border border-gray-200 shadow-sm">
          <CardHeader className="pb-3">
            <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
              <Workflow className="w-5 h-5 mr-2 text-purple-600" />
              Workflow Timeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {workflows.map((step, index) => (
                <motion.div
                  key={step.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="flex items-start"
                >
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center mr-3 mt-1 ${
                    step.status === 'completed' ? 'bg-green-100 text-green-600' :
                    step.status === 'active' ? 'bg-blue-100 text-blue-600' :
                    step.status === 'error' ? 'bg-red-100 text-red-600' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                    {step.status === 'completed' ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : step.status === 'active' ? (
                      <Activity className="w-4 h-4" />
                    ) : step.status === 'error' ? (
                      <XCircle className="w-4 h-4" />
                    ) : (
                      <Clock className="w-4 h-4" />
                    )}
                  </div>

                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-gray-900">{step.name}</h4>
                    <div className="flex items-center gap-4 mt-1 text-xs text-gray-500">
                      <span>{step.duration}s</span>
                      {step.errorCount > 0 && (
                        <span className="text-orange-600">{step.errorCount} errors</span>
                      )}
                      {step.qualityScore > 0 && (
                        <span className="text-purple-600">{step.qualityScore}% quality</span>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Error Patterns & Corrections */}
      <Card className="bg-white border border-gray-200 shadow-sm">
        <CardHeader className="pb-3">
          <CardTitle className="text-lg font-semibold text-gray-900 flex items-center">
            <Target className="w-5 h-5 mr-2 text-purple-600" />
            Error Patterns & Quality Corrections
            <span className="ml-auto text-sm font-normal text-gray-500">
              {errorPatterns.filter(p => p.autoCorrection).length} auto-corrected
            </span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {errorPatterns.map((pattern, index) => (
              <motion.div
                key={pattern.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`p-4 rounded-lg border ${getSeverityColor(pattern.severity)}`}
              >
                <div className="flex items-start justify-between mb-2">
                  <h4 className="text-sm font-medium">{pattern.pattern}</h4>
                  <div className="flex items-center gap-2">
                    {pattern.autoCorrection && (
                      <Bot className="w-4 h-4 text-green-600" title="Auto-corrected" />
                    )}
                    {pattern.humanReview && (
                      <Users className="w-4 h-4 text-blue-600" title="Requires human review" />
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs">
                  <span>Frequency: {pattern.frequency} occurrences</span>
                  <span className={`px-2 py-1 rounded-full ${getSeverityColor(pattern.severity)}`}>
                    {pattern.severity}
                  </span>
                </div>

                <div className="mt-2 text-xs">
                  {pattern.autoCorrection ? (
                    <span className="text-green-700">✓ Automatically corrected by quality agents</span>
                  ) : (
                    <span className="text-orange-700">⚠ Requires human quality manager review</span>
                  )}
                </div>
              </motion.div>
            ))}
          </div>

          <div className="mt-6 flex justify-center gap-4">
            <Button variant="outline" size="sm">
              <Eye className="w-4 h-4 mr-2" />
              View All Patterns
            </Button>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Configure Auto-Correction
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default QualityLiveOperations;
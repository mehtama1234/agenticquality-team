import React from 'react';

import {
  AlertTriangle,
  BarChart3,
  Bot,
  CheckCircle2,
  Clock,
  Eye,
  FileText,
  Shield,
  Target,
  TrendingUp,
  Users,
  Zap,
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Progress } from '../ui/progress';
import { Separator } from '../ui/separator';

interface QualityDetailsPanelProps {
  selectedNode: any;
  onClose?: () => void;
}

export function QualityDetailsPanel({ selectedNode, onClose }: QualityDetailsPanelProps) {
  if (!selectedNode) {
    return (
      <div className="p-4 text-center text-gray-500">
        <Shield className="w-12 h-12 mx-auto mb-4 text-gray-300" />
        <h3 className="text-lg font-semibold mb-2">Quality Analysis</h3>
        <p className="text-sm">Select a workflow step to view quality metrics and criteria</p>
      </div>
    );
  }

  // Get quality criteria based on node category
  const getQualityCriteria = () => {
    if (selectedNode.data.qualityCriteria) return selectedNode.data.qualityCriteria;

    const baseContexts = {
      input: [
        { name: 'Data Completeness', score: 98, status: 'pass' },
        { name: 'Format Validation', score: 95, status: 'pass' },
        { name: 'Source Integrity', score: 92, status: 'pass' },
      ],
      ai: [
        { name: 'Model Accuracy', score: selectedNode.data.accuracy || 94, status: 'pass' },
        {
          name: 'Prediction Confidence',
          score: selectedNode.data.confidence || 96,
          status: 'pass',
        },
        { name: 'Bias Detection', score: 89, status: 'warning' },
      ],
      process: [
        { name: 'Workflow Compliance', score: 97, status: 'pass' },
        { name: 'Time Efficiency', score: 85, status: 'warning' },
        { name: 'Error Rate', score: 93, status: 'pass' },
      ],
      quality: [
        { name: 'Validation Rules', score: 99, status: 'pass' },
        {
          name: 'Threshold Compliance',
          score: selectedNode.data.qualityThreshold || 95,
          status: 'pass',
        },
        { name: 'Audit Trail', score: 100, status: 'pass' },
      ],
      output: [
        { name: 'Result Accuracy', score: 96, status: 'pass' },
        { name: 'Format Compliance', score: 98, status: 'pass' },
        { name: 'Delivery Success', score: 94, status: 'pass' },
      ],
    };

    return (
      baseContexts[selectedNode.data.category] || [
        { name: 'Quality Standards', score: 90, status: 'pass' },
        { name: 'Performance Metrics', score: 85, status: 'warning' },
        { name: 'Compliance Check', score: 95, status: 'pass' },
      ]
    );
  };

  const getQualityIcon = () => {
    if (selectedNode.data.category === 'quality') return <Shield className="w-5 h-5" />;
    if (selectedNode.data.qualityThreshold >= 95) return <Target className="w-5 h-5" />;
    if (selectedNode.data.confidence >= 90) return <CheckCircle2 className="w-5 h-5" />;
    if (selectedNode.data.confidence < 75) return <AlertTriangle className="w-5 h-5" />;
    return <Target className="w-5 h-5" />;
  };

  const getCriteriaColor = (score: number) => {
    if (score >= 95) return 'text-purple-600';
    if (score >= 85) return 'text-purple-400';
    return 'text-purple-600';
  };

  const getCriteriaIcon = (status: string) => {
    switch (status) {
      case 'pass':
        return <CheckCircle2 className="w-4 h-4 text-purple-500" />;
      case 'warning':
        return <AlertTriangle className="w-4 h-4 text-purple-400" />;
      case 'fail':
        return <AlertTriangle className="w-4 h-4 text-purple-500" />;
      default:
        return <Target className="w-4 h-4 text-gray-500" />;
    }
  };

  const qualityCriteria = getQualityCriteria();
  const averageScore = Math.round(
    qualityCriteria.reduce((sum, criteria) => sum + criteria.score, 0) / qualityCriteria.length
  );

  return (
    <div className="h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center gap-2">
          {getQualityIcon()}
          <CardTitle className="text-lg">{selectedNode.data.label}</CardTitle>
        </div>
        <p className="text-sm text-gray-600">{selectedNode.data.description}</p>
      </CardHeader>

      <CardContent className="flex-1 overflow-y-auto space-y-6">
        {/* Overall Quality Score */}
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-semibold">Overall Quality Score</span>
              <Badge
                variant={
                  averageScore >= 95 ? 'default' : averageScore >= 85 ? 'secondary' : 'destructive'
                }
              >
                {averageScore}%
              </Badge>
            </div>
            <Progress value={averageScore} className="h-2" />
          </CardContent>
        </Card>

        {/* Quality Metrics */}
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <BarChart3 className="w-4 h-4" />
            Quality Metrics
          </h3>
          <div className="space-y-3">
            {selectedNode.data.confidence !== undefined && (
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span className="text-sm text-gray-600">Confidence</span>
                <div className="flex items-center gap-2">
                  <Progress value={selectedNode.data.confidence} className="w-16 h-1.5" />
                  <span
                    className={`text-sm font-bold ${getCriteriaColor(selectedNode.data.confidence)}`}
                  >
                    {selectedNode.data.confidence}%
                  </span>
                </div>
              </div>
            )}

            {selectedNode.data.accuracy !== undefined && (
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span className="text-sm text-gray-600">Accuracy</span>
                <div className="flex items-center gap-2">
                  <Progress value={selectedNode.data.accuracy} className="w-16 h-1.5" />
                  <span
                    className={`text-sm font-bold ${getCriteriaColor(selectedNode.data.accuracy)}`}
                  >
                    {selectedNode.data.accuracy}%
                  </span>
                </div>
              </div>
            )}

            {selectedNode.data.estimatedTime && (
              <div className="flex items-center justify-between p-2 bg-gray-50 rounded">
                <span className="text-sm text-gray-600">Processing Time</span>
                <div className="flex items-center gap-1">
                  <Clock className="w-3 h-3 text-gray-500" />
                  <span className="text-sm font-medium">{selectedNode.data.estimatedTime}</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Quality Criteria */}
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Target className="w-4 h-4" />
            Quality Criteria
          </h3>
          <div className="space-y-2">
            {qualityCriteria.map((criteria, index) => (
              <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex items-center gap-3">
                  {getCriteriaIcon(criteria.status)}
                  <span className="text-sm font-medium">{criteria.name}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Progress value={criteria.score} className="w-12 h-1.5" />
                  <span className={`text-sm font-bold ${getCriteriaColor(criteria.score)}`}>
                    {criteria.score}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quality Actors */}
        <div>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <Users className="w-4 h-4" />
            Quality Actors
          </h3>
          <div className="flex gap-2 flex-wrap">
            {selectedNode.data.aiAgent && (
              <Badge variant="secondary" className="text-xs">
                <Bot className="w-3 h-3 mr-1" />
                AI Agent
              </Badge>
            )}
            {selectedNode.data.humanRole && (
              <Badge variant="secondary" className="text-xs">
                <Users className="w-3 h-3 mr-1" />
                Human Expert
              </Badge>
            )}
            {selectedNode.data.category === 'quality' && (
              <Badge
                variant="outline"
                className="text-xs border-purple-200 bg-purple-50 text-purple-700"
              >
                <Target className="w-3 h-3 mr-1" />
                Quality Gate
              </Badge>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <Separator />
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="text-xs">
            <Eye className="w-3 h-3 mr-1" />
            Inspect Details
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            <FileText className="w-3 h-3 mr-1" />
            Quality Report
          </Button>
          <Button variant="outline" size="sm" className="text-xs">
            <TrendingUp className="w-3 h-3 mr-1" />
            Historical Trends
          </Button>
        </div>
      </CardContent>
    </div>
  );
}

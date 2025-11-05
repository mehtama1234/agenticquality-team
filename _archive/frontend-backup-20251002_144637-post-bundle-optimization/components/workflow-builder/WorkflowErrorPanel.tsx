import { useState } from 'react';

import {
  AlertTriangle,
  BarChart3,
  Bug,
  CheckCircle,
  Clock,
  Copy,
  ExternalLink,
  Lightbulb,
  RefreshCw,
  Settings,
  TrendingDown,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '../ui/dialog';
import { Progress } from '../ui/progress';
import { Separator } from '../ui/separator';

export interface WorkflowError {
  id: string;
  nodeId: string;
  type: 'connection' | 'validation' | 'execution' | 'timeout' | 'dependency';
  severity: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  plainEnglishExplanation: string;
  failureRate: {
    current: number;
    total: number;
    percentage: number;
  };
  frequency: {
    last24h: number;
    trend: 'increasing' | 'decreasing' | 'stable';
  };
  suggestedFixes: {
    id: string;
    action: string;
    description: string;
    difficulty: 'easy' | 'medium' | 'hard';
    estimatedTime: string;
    autoFixAvailable?: boolean;
  }[];
  stackTrace?: string;
  affectedDownstreamNodes?: string[];
  lastOccurrence: string;
  firstOccurrence: string;
}

interface WorkflowErrorPanelProps {
  error: WorkflowError | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onApplyFix?: (errorId: string, fixId: string) => void;
  onRetryNode?: (nodeId: string) => void;
  onIgnoreError?: (errorId: string) => void;
}

export function WorkflowErrorPanel({
  error,
  open,
  onOpenChange,
  onApplyFix,
  onRetryNode,
  onIgnoreError,
}: WorkflowErrorPanelProps) {
  const [applyingFix, setApplyingFix] = useState<string | null>(null);

  if (!error) return null;

  const getSeverityConfig = (severity: string) => {
    switch (severity) {
      case 'critical':
        return {
          color: 'text-destructive',
          bg: 'bg-destructive-subtle',
          icon: XCircle,
          label: 'Critical',
        };
      case 'high':
        return {
          color: 'text-confidence-low',
          bg: 'bg-confidence-low-subtle',
          icon: AlertTriangle,
          label: 'High',
        };
      case 'medium':
        return {
          color: 'text-warning',
          bg: 'bg-warning-subtle',
          icon: AlertTriangle,
          label: 'Medium',
        };
      case 'low':
        return {
          color: 'text-info',
          bg: 'bg-info-subtle',
          icon: AlertTriangle,
          label: 'Low',
        };
      default:
        return {
          color: 'text-muted-foreground',
          bg: 'bg-muted',
          icon: AlertTriangle,
          label: 'Unknown',
        };
    }
  };

  const getTypeConfig = (type: string) => {
    switch (type) {
      case 'connection':
        return { label: 'Connection Error', icon: ExternalLink };
      case 'validation':
        return { label: 'Validation Error', icon: CheckCircle };
      case 'execution':
        return { label: 'Execution Error', icon: Bug };
      case 'timeout':
        return { label: 'Timeout Error', icon: Clock };
      case 'dependency':
        return { label: 'Dependency Error', icon: ExternalLink };
      default:
        return { label: 'Unknown Error', icon: AlertTriangle };
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'easy':
        return 'text-confidence-high';
      case 'medium':
        return 'text-warning';
      case 'hard':
        return 'text-confidence-low';
      default:
        return 'text-muted-foreground';
    }
  };

  const handleApplyFix = async (fixId: string) => {
    setApplyingFix(fixId);
    try {
      await new Promise((resolve) => setTimeout(resolve, 1500)); // Simulate fix application
      if (onApplyFix) {
        onApplyFix(error.id, fixId);
      }
      toast.success('Fix applied successfully');
    } catch (err) {
      toast.error('Failed to apply fix');
    } finally {
      setApplyingFix(null);
    }
  };

  const handleRetry = () => {
    if (onRetryNode) {
      onRetryNode(error.nodeId);
      toast.success('Retrying node execution...');
    }
  };

  const handleIgnore = () => {
    if (onIgnoreError) {
      onIgnoreError(error.id);
      toast.success('Error ignored for this session');
      onOpenChange(false);
    }
  };

  const severityConfig = getSeverityConfig(error.severity);
  const typeConfig = getTypeConfig(error.type);
  const SeverityIcon = severityConfig.icon;
  const TypeIcon = typeConfig.icon;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-morphism-enhanced max-w-4xl max-h-[90vh] overflow-y-auto enhanced-scroll">
        <DialogHeader className="space-y-4">
          <div className="flex items-start gap-4">
            <div className={`icon-container icon-container-md ${severityConfig.bg}`}>
              <SeverityIcon className={`w-6 h-6 ${severityConfig.color}`} />
            </div>
            <div className="flex-1">
              <DialogTitle className="text-heading-section flex items-center gap-3">
                {error.title}
                <Badge className={`${severityConfig.bg} ${severityConfig.color}`}>
                  {severityConfig.label} Priority
                </Badge>
              </DialogTitle>
              <div className="flex items-center gap-2 mt-2">
                <Badge variant="outline" className="text-xs">
                  <TypeIcon className="w-3 h-3 mr-1" />
                  {typeConfig.label}
                </Badge>
                <Badge variant="outline" className="text-xs">
                  Node: {error.nodeId}
                </Badge>
              </div>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Error Overview */}
          <Card className="glass-morphism-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Lightbulb className="w-4 h-4 text-insight" />
                What Went Wrong
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-subtle-neutral p-4 rounded-lg">
                <p className="text-body-small leading-relaxed">{error.plainEnglishExplanation}</p>
              </div>

              <div className="text-sm text-muted-foreground">
                <strong>Technical Details:</strong> {error.description}
              </div>

              {error.stackTrace && (
                <details className="text-xs">
                  <summary className="cursor-pointer text-muted-foreground hover:text-foreground">
                    View Stack Trace
                  </summary>
                  <pre className="mt-2 p-3 bg-muted rounded-lg overflow-x-auto text-xs">
                    {error.stackTrace}
                  </pre>
                </details>
              )}
            </CardContent>
          </Card>

          {/* Failure Statistics */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="glass-morphism-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <BarChart3 className="w-4 h-4 text-chart-1" />
                  Failure Rate
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Success Rate</span>
                    <span className="font-medium">
                      {(
                        ((error.failureRate.total - error.failureRate.current) /
                          error.failureRate.total) *
                        100
                      ).toFixed(1)}
                      %
                    </span>
                  </div>
                  <Progress
                    value={
                      ((error.failureRate.total - error.failureRate.current) /
                        error.failureRate.total) *
                      100
                    }
                    className="h-2"
                  />
                  <div className="text-xs text-muted-foreground">
                    {error.failureRate.current} failures out of {error.failureRate.total} executions
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="glass-morphism-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base">
                  <TrendingDown className="w-4 h-4 text-warning" />
                  Recent Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Last 24 Hours</span>
                    <span className="font-medium">{error.frequency.last24h} failures</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge
                      className={`text-xs ${
                        error.frequency.trend === 'increasing'
                          ? 'bg-confidence-low-subtle text-confidence-low'
                          : error.frequency.trend === 'decreasing'
                            ? 'bg-confidence-high-subtle text-confidence-high'
                            : 'bg-info-subtle text-info'
                      }`}
                    >
                      {error.frequency.trend}
                    </Badge>
                  </div>
                  <div className="text-xs text-muted-foreground">
                    First seen: {error.firstOccurrence}
                    <br />
                    Last seen: {error.lastOccurrence}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Downstream Impact */}
          {error.affectedDownstreamNodes && error.affectedDownstreamNodes.length > 0 && (
            <Card className="glass-morphism-card border-warning">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-base text-warning">
                  <AlertTriangle className="w-4 h-4" />
                  Cascade Impact
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-sm text-muted-foreground mb-3">
                  This error is affecting {error.affectedDownstreamNodes.length} downstream nodes:
                </div>
                <div className="flex flex-wrap gap-2">
                  {error.affectedDownstreamNodes.map((nodeId) => (
                    <Badge key={nodeId} variant="outline" className="text-xs">
                      {nodeId}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Suggested Fixes */}
          <Card className="glass-morphism-card">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Settings className="w-4 h-4 text-confidence-high" />
                Suggested Fixes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {error.suggestedFixes.map((fix) => (
                  <div
                    key={fix.id}
                    className="border border-border-subtle rounded-lg p-4 hover-sophisticated"
                  >
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1">
                        <div className="font-medium">{fix.action}</div>
                        <div className="text-sm text-muted-foreground mt-1">{fix.description}</div>
                      </div>
                      <div className="flex items-center gap-2 ml-4">
                        <Badge
                          variant="outline"
                          className={`text-xs ${getDifficultyColor(fix.difficulty)}`}
                        >
                          {fix.difficulty}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          {fix.estimatedTime}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-2">
                      {fix.autoFixAvailable && (
                        <Button
                          size="sm"
                          onClick={() => handleApplyFix(fix.id)}
                          disabled={applyingFix === fix.id}
                          className="button-primary-sophisticated"
                        >
                          {applyingFix === fix.id ? (
                            <>
                              <RefreshCw className="w-3 h-3 mr-2 animate-spin" />
                              Applying...
                            </>
                          ) : (
                            <>
                              <CheckCircle className="w-3 h-3 mr-2" />
                              Auto-Fix
                            </>
                          )}
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => {
                          navigator.clipboard.writeText(fix.description);
                          toast.success('Fix instructions copied');
                        }}
                      >
                        <Copy className="w-3 h-3 mr-2" />
                        Copy Instructions
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          <Separator />

          {/* Action Buttons */}
          <div className="flex items-center justify-between">
            <div className="flex gap-2">
              <Button onClick={handleRetry} className="button-primary-sophisticated">
                <RefreshCw className="w-4 h-4 mr-2" />
                Retry Node
              </Button>
              <Button variant="outline" onClick={handleIgnore} className="hover-sophisticated">
                Ignore for Session
              </Button>
            </div>

            <Button variant="ghost" onClick={() => onOpenChange(false)}>
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

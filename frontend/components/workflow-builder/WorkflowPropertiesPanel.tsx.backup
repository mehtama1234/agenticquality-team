import React, { useState } from 'react';

import {
  AlertCircle,
  CheckCircle,
  Copy,
  Eye,
  EyeOff,
  Info,
  Pause,
  Play,
  RotateCcw,
  Settings,
  Trash2,
} from 'lucide-react';

import { Badge } from '../ui/badge';
import { Button } from '../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Separator } from '../ui/separator';
import { Slider } from '../ui/slider';
import { Switch } from '../ui/switch';
import { Textarea } from '../ui/textarea';

interface WorkflowPropertiesPanelProps {
  selectedNode: any;
  onUpdateNode: (nodeId: string, updates: any) => void;
  onDeleteNode: (nodeId: string) => void;
  onDuplicateNode: (nodeId: string) => void;
}

export function WorkflowPropertiesPanel({
  selectedNode,
  onUpdateNode,
  onDeleteNode,
  onDuplicateNode,
}: WorkflowPropertiesPanelProps) {
  const [localValues, setLocalValues] = useState({
    label: selectedNode?.data?.label || '',
    description: selectedNode?.data?.description || '',
    threshold: selectedNode?.data?.threshold || 90,
    enabled: selectedNode?.data?.enabled !== false,
    priority: selectedNode?.data?.priority || 'medium',
    timeout: selectedNode?.data?.timeout || 30,
    retries: selectedNode?.data?.retries || 3,
  });

  const handleUpdate = (field: string, value: any) => {
    setLocalValues((prev) => ({ ...prev, [field]: value }));
    if (selectedNode) {
      onUpdateNode(selectedNode.id, { [field]: value });
    }
  };

  if (!selectedNode) {
    return (
      <Card className="h-full glass-morphism-card">
        <CardHeader>
          <CardTitle className="text-heading-subsection text-primary">Properties</CardTitle>
        </CardHeader>
        <CardContent className="flex-1 flex items-center justify-center">
          <div className="text-center text-muted-foreground">
            <Settings className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p className="text-body-small">Select a block to view its properties</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  const { data } = selectedNode;
  const isQualityBlock = data.category === 'quality';
  const isAIBlock = data.category === 'ai';

  return (
    <Card className="h-full glass-morphism-card">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between">
          <CardTitle className="text-heading-subsection text-primary">Properties</CardTitle>
          <Badge
            className="text-2xs"
            style={{
              background: getCategoryColor(data.category).bg,
              color: getCategoryColor(data.category).color,
              border: `1px solid ${getCategoryColor(data.category).color}`,
            }}
          >
            {data.category.toUpperCase()}
          </Badge>
        </div>
        <p className="text-caption">Configure block settings and behavior</p>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Basic Properties */}
        <div className="space-y-4">
          <div>
            <Label htmlFor="label" className="text-label">
              Block Name
            </Label>
            <Input
              id="label"
              value={localValues.label}
              onChange={(e) => handleUpdate('label', e.target.value)}
              placeholder="Enter block name"
              className="mt-1"
            />
          </div>

          <div>
            <Label htmlFor="description" className="text-label">
              Description
            </Label>
            <Textarea
              id="description"
              value={localValues.description}
              onChange={(e) => handleUpdate('description', e.target.value)}
              placeholder="Enter block description"
              className="mt-1"
              rows={3}
            />
          </div>

          <div className="flex items-center justify-between">
            <Label htmlFor="enabled" className="text-label">
              Enabled
            </Label>
            <Switch
              id="enabled"
              checked={localValues.enabled}
              onCheckedChange={(checked) => handleUpdate('enabled', checked)}
            />
          </div>
        </div>

        <Separator />

        {/* Quality-specific Settings */}
        {isQualityBlock && (
          <div className="space-y-4">
            <h4 className="text-label text-confidence-high">Quality Settings</h4>

            <div>
              <Label className="text-label">Confidence Threshold: {localValues.threshold}%</Label>
              <Slider
                value={[localValues.threshold]}
                onValueChange={([value]) => handleUpdate('threshold', value)}
                max={100}
                min={0}
                step={1}
                className="mt-2"
              />
              <div className="flex justify-between text-2xs text-muted-foreground mt-1">
                <span>Low (0%)</span>
                <span>High (100%)</span>
              </div>
            </div>

            <div className="glass-morphism-subtle p-3 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <CheckCircle className="w-4 h-4 text-confidence-high" />
                <span className="text-label">Quality Metrics</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-body-small">
                  <span>Current Accuracy:</span>
                  <span className="font-weight-medium">{data.accuracy || 95}%</span>
                </div>
                <div className="flex justify-between text-body-small">
                  <span>Confidence Score:</span>
                  <span className="font-weight-medium">{data.confidence || 92}%</span>
                </div>
                <div className="flex justify-between text-body-small">
                  <span>Status:</span>
                  <Badge className="status-automated">Active</Badge>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* AI-specific Settings */}
        {isAIBlock && (
          <div className="space-y-4">
            <h4 className="text-label" style={{ color: 'var(--primary)' }}>
              AI Settings
            </h4>

            <div>
              <Label className="text-label">Processing Timeout: {localValues.timeout}s</Label>
              <Slider
                value={[localValues.timeout]}
                onValueChange={([value]) => handleUpdate('timeout', value)}
                max={300}
                min={5}
                step={5}
                className="mt-2"
              />
            </div>

            <div>
              <Label className="text-label">Retry Attempts: {localValues.retries}</Label>
              <Slider
                value={[localValues.retries]}
                onValueChange={([value]) => handleUpdate('retries', value)}
                max={10}
                min={0}
                step={1}
                className="mt-2"
              />
            </div>

            <div className="glass-morphism-subtle p-3 rounded-lg">
              <div className="flex items-center gap-2 mb-2">
                <Info className="w-4 h-4 text-primary" />
                <span className="text-label">AI Performance</span>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-body-small">
                  <span>Model Accuracy:</span>
                  <span className="font-weight-medium">{data.accuracy || 94}%</span>
                </div>
                <div className="flex justify-between text-body-small">
                  <span>Avg Processing Time:</span>
                  <span className="font-weight-medium">2.3s</span>
                </div>
                <div className="flex justify-between text-body-small">
                  <span>Success Rate:</span>
                  <span className="font-weight-medium">98.7%</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Advanced Settings */}
        <div className="space-y-4">
          <h4 className="text-label">Advanced Settings</h4>

          <div>
            <Label className="text-label">Priority Level</Label>
            <div className="flex gap-2 mt-1">
              {['low', 'medium', 'high', 'critical'].map((priority) => (
                <Button
                  key={priority}
                  size="sm"
                  variant={localValues.priority === priority ? 'default' : 'ghost'}
                  onClick={() => handleUpdate('priority', priority)}
                  className="text-2xs capitalize"
                >
                  {priority}
                </Button>
              ))}
            </div>
          </div>

          <div className="glass-morphism-subtle p-3 rounded-lg">
            <div className="flex items-center gap-2 mb-2">
              <AlertCircle className="w-4 h-4 text-warning" />
              <span className="text-label">Monitoring</span>
            </div>
            <div className="space-y-2">
              <div className="flex justify-between text-body-small">
                <span>Error Rate:</span>
                <span className="font-weight-medium text-confidence-high">0.3%</span>
              </div>
              <div className="flex justify-between text-body-small">
                <span>Avg Execution:</span>
                <span className="font-weight-medium">1.8s</span>
              </div>
              <div className="flex justify-between text-body-small">
                <span>Last Executed:</span>
                <span className="font-weight-medium">2m ago</span>
              </div>
            </div>
          </div>
        </div>

        <Separator />

        {/* Actions */}
        <div className="space-y-3">
          <h4 className="text-label">Actions</h4>

          <div className="grid grid-cols-2 gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() => onDuplicateNode(selectedNode.id)}
              className="instant-feedback"
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy
            </Button>

            <Button
              size="sm"
              variant="outline"
              onClick={() => handleUpdate('enabled', !localValues.enabled)}
              className="instant-feedback"
            >
              {localValues.enabled ? (
                <>
                  <EyeOff className="w-4 h-4 mr-2" />
                  Hide
                </>
              ) : (
                <>
                  <Eye className="w-4 h-4 mr-2" />
                  Show
                </>
              )}
            </Button>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Button size="sm" variant="outline" className="instant-feedback">
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>

            <Button
              size="sm"
              variant="destructive"
              onClick={() => onDeleteNode(selectedNode.id)}
              className="instant-feedback"
            >
              <Trash2 className="w-4 h-4 mr-2" />
              Delete
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function getCategoryColor(category: string) {
  const colors = {
    quality: {
      color: 'var(--confidence-high)',
      bg: 'var(--confidence-high-subtle)',
    },
    ai: {
      color: 'var(--primary)',
      bg: 'var(--primary-subtle)',
    },
    input: {
      color: 'var(--info)',
      bg: 'var(--info-subtle)',
    },
    process: {
      color: 'var(--secondary)',
      bg: 'var(--background-elevated)',
    },
    output: {
      color: 'var(--success)',
      bg: 'var(--success-subtle)',
    },
  };

  return colors[category as keyof typeof colors] || colors.process;
}

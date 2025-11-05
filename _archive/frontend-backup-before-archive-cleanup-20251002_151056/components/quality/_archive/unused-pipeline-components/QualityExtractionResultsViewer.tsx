import React, { useState } from 'react';

import {
  AlertCircle,
  AlertTriangle,
  BarChart3,
  Bot,
  Brain,
  CheckCircle2,
  ChevronRight,
  DollarSign,
  FileText,
  Filter,
  GraduationCap,
  HelpCircle,
  Info,
  Lock,
  PenTool,
  RefreshCw,
  Search,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Users,
  Workflow,
} from 'lucide-react';

import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Progress } from '../../ui/progress';
import { ScrollArea } from '../../ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';

interface QualityExtractionResultsViewerProps {
  qualityResult: any;
}

export const QualityExtractionResultsViewer: React.FC<QualityExtractionResultsViewerProps> = ({
  qualityResult,
}) => {
  const [filter, setFilter] = useState<'all' | 'explicit' | 'inferred' | 'assumed'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('requirements');

  // Extract requirements from quality result
  const requirements = qualityResult?.requirements || [];
  const assumptions = qualityResult?.assumptions || [];
  const qualityDimensions = qualityResult?.qualityRubric?.dimensions || [];
  const thresholds = qualityResult?.qualityRubric?.thresholds || [];
  const agentContracts = qualityResult?.agentContracts || [];

  // Calculate statistics
  const statistics = {
    total: requirements.length + qualityDimensions.length + thresholds.length,
    explicit: requirements.filter((r: any) => r.sourceType === 'explicit').length,
    inferred: requirements.filter((r: any) => r.sourceType === 'inferred').length,
    assumed: requirements.filter((r: any) => r.sourceType === 'assumed').length,
  };

  // Filter requirements based on current filters
  const filteredRequirements = requirements.filter((req: any) => {
    const matchesSource = filter === 'all' || req.sourceType === filter;
    const matchesSearch =
      searchQuery === '' ||
      (req.description || req.requirement || req.text || '')
        ?.toLowerCase()
        .includes(searchQuery.toLowerCase()) ||
      req.evidence?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesSource && matchesSearch;
  });

  const getSourceTypeColor = (type: string) => {
    switch (type) {
      case 'explicit':
        return 'bg-green-50 border-green-200 text-green-800';
      case 'inferred':
        return 'bg-blue-50 border-blue-200 text-blue-800';
      case 'assumed':
        return 'bg-amber-50 border-amber-200 text-amber-800';
      case 'unknown':
        return 'bg-red-50 border-red-200 text-red-800';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getConfidenceIndicator = (confidence: number) => {
    if (confidence >= 0.9) return { symbol: '●●●●●', color: 'text-green-600' };
    if (confidence >= 0.8) return { symbol: '●●●●○', color: 'text-blue-600' };
    if (confidence >= 0.7) return { symbol: '●●●○○', color: 'text-amber-600' };
    if (confidence >= 0.6) return { symbol: '●●○○○', color: 'text-orange-600' };
    return { symbol: '●○○○○', color: 'text-red-600' };
  };

  return (
    <div className="space-y-6">
      {/* Summary Statistics */}
      <div className="grid grid-cols-5 gap-3">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-gray-50 rounded">
                <FileText className="w-4 h-4 text-gray-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Total Elements</p>
                <p className="text-lg font-medium text-gray-900">{statistics?.total || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-green-50 border-green-200">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-green-100 rounded">
                <CheckCircle2 className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-green-700">Explicit</p>
                <p className="text-lg font-medium text-green-800">{statistics?.explicit || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-blue-50 border-blue-200">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-blue-100 rounded">
                <Brain className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-blue-700">Inferred</p>
                <p className="text-lg font-medium text-blue-800">{statistics?.inferred || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-amber-50 border-amber-200">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-amber-100 rounded">
                <Target className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-amber-700">Quality Dimensions</p>
                <p className="text-lg font-medium text-amber-800">
                  {qualityDimensions.length || 0}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-purple-50 border-purple-200">
          <CardContent className="p-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-purple-100 rounded">
                <Bot className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-purple-700">AI Agents</p>
                <p className="text-lg font-medium text-purple-800">{agentContracts.length || 0}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex gap-4 items-center">
            <div className="flex gap-2 flex-1">
              <Badge
                variant={filter === 'all' ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => setFilter('all')}
              >
                All ({requirements.length})
              </Badge>
              <Badge
                variant={filter === 'explicit' ? 'default' : 'outline'}
                className="cursor-pointer bg-green-100 text-green-800 border-green-300"
                onClick={() => setFilter('explicit')}
              >
                Explicit ({statistics?.explicit || 0})
              </Badge>
              <Badge
                variant={filter === 'inferred' ? 'default' : 'outline'}
                className="cursor-pointer bg-blue-100 text-blue-800 border-blue-300"
                onClick={() => setFilter('inferred')}
              >
                Inferred ({statistics?.inferred || 0})
              </Badge>
              <Badge
                variant={filter === 'assumed' ? 'default' : 'outline'}
                className="cursor-pointer bg-amber-100 text-amber-800 border-amber-300"
                onClick={() => setFilter('assumed')}
              >
                Assumed ({statistics?.assumed || 0})
              </Badge>
            </div>

            <div className="flex gap-2 items-center">
              <Search className="w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search requirements..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="requirements">
            <FileText className="w-4 h-4 mr-2" />
            Requirements ({filteredRequirements.length})
          </TabsTrigger>
          <TabsTrigger value="quality">
            <Target className="w-4 h-4 mr-2" />
            Quality Metrics ({qualityDimensions.length})
          </TabsTrigger>
          <TabsTrigger value="agents">
            <Sparkles className="w-4 h-4 mr-2" />
            Agent Contracts ({agentContracts.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="requirements" className="mt-4">
          <div className="space-y-3">
            {filteredRequirements.map((req: any, index: number) => (
              <RequirementCard key={index} requirement={req} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="quality" className="mt-4">
          <div className="grid grid-cols-2 gap-4">
            {qualityDimensions.map((dimension: any, index: number) => (
              <QualityDimensionCard key={index} dimension={dimension} thresholds={thresholds} />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="agents" className="mt-4">
          <div className="grid grid-cols-2 gap-4">
            {agentContracts.map((agent: any, index: number) => (
              <AgentContractCard key={index} agent={agent} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// Requirement Card Component
const RequirementCard: React.FC<{ requirement: any }> = ({ requirement }) => {
  const getSourceTypeColor = (type: string) => {
    switch (type) {
      case 'explicit':
        return 'bg-green-50 border-green-200';
      case 'inferred':
        return 'bg-blue-50 border-blue-200';
      case 'assumed':
        return 'bg-amber-50 border-amber-200';
      case 'unknown':
        return 'bg-red-50 border-red-200';
      default:
        return 'bg-gray-50 border-gray-200';
    }
  };

  const getConfidenceIndicator = (confidence: number) => {
    if (confidence >= 0.9) return { symbol: '●●●●●', color: 'text-green-600' };
    if (confidence >= 0.8) return { symbol: '●●●●○', color: 'text-blue-600' };
    if (confidence >= 0.7) return { symbol: '●●●○○', color: 'text-amber-600' };
    if (confidence >= 0.6) return { symbol: '●●○○○', color: 'text-orange-600' };
    return { symbol: '●○○○○', color: 'text-red-600' };
  };

  const confidence = getConfidenceIndicator(requirement.confidence || 0.85);

  return (
    <Card
      className={`${getSourceTypeColor(requirement.sourceType || 'explicit')} border hover:shadow-md transition-shadow`}
    >
      <CardContent className="p-4">
        <div className="flex justify-between items-start mb-2">
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="capitalize">
              {requirement.sourceType || 'explicit'}
            </Badge>
            {requirement.category && <Badge variant="secondary">{requirement.category}</Badge>}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Confidence:</span>
            <span className={`font-mono text-sm ${confidence.color}`}>{confidence.symbol}</span>
          </div>
        </div>

        <p className="font-medium text-gray-900 mb-2">
          {requirement.description ||
            requirement.requirement ||
            requirement.text ||
            'Requirement description not available'}
        </p>

        {requirement.evidence && (
          <div className="text-sm text-gray-600 mb-2 bg-white/50 p-2 rounded">
            <span className="font-medium">Evidence: </span>"{requirement.evidence}"
          </div>
        )}

        {requirement.reasoning && (
          <div className="text-sm text-gray-600 mb-2 bg-white/50 p-2 rounded">
            <span className="font-medium">Reasoning: </span>
            {requirement.reasoning}
          </div>
        )}

        <div className="flex gap-2 mt-3">
          <Button size="sm" variant="outline">
            <ChevronRight className="w-4 h-4 mr-1" />
            View Impact
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Quality Dimension Card Component
const QualityDimensionCard: React.FC<{ dimension: any; thresholds: any[] }> = ({
  dimension,
  thresholds,
}) => {
  const threshold = thresholds.find((t: any) => t.dimension === dimension.name);

  return (
    <Card className="bg-purple-50 border-purple-200 hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-2 mb-2">
          <Target className="w-5 h-5 text-purple-600 mt-0.5" />
          <div className="flex-1">
            <p className="font-medium text-gray-900 mb-2">{dimension.name}</p>
            <div className="space-y-1 text-sm">
              <div className="bg-white/50 p-2 rounded">
                <span className="font-medium text-gray-700">Description:</span>{' '}
                {dimension.description}
              </div>
              <div className="bg-white/50 p-2 rounded">
                <span className="font-medium text-gray-700">Measurement:</span>{' '}
                {dimension.measurementMethod}
              </div>
              {threshold && (
                <div className="bg-green-50 p-2 rounded border border-green-200">
                  <span className="font-medium text-gray-700">Target:</span> {threshold.target}{' '}
                  {dimension.unit}
                  <span className="text-gray-600 ml-2">(Min: {threshold.minAcceptable})</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

// Agent Contract Card Component
const AgentContractCard: React.FC<{ agent: any }> = ({ agent }) => {
  const automationLevel = agent.automationPotential || 0;
  const automationColor =
    automationLevel >= 0.8
      ? 'text-green-600'
      : automationLevel >= 0.6
        ? 'text-yellow-600'
        : 'text-red-600';

  return (
    <Card className="bg-indigo-50 border-indigo-200 hover:shadow-md transition-shadow">
      <CardContent className="p-4">
        <div className="flex items-start gap-2">
          <Sparkles className="w-5 h-5 text-indigo-600 mt-0.5" />
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-2">
              <p className="font-medium text-gray-900">{agent.agentName}</p>
              <Badge className="bg-indigo-100 text-indigo-800" variant="secondary">
                {agent.agentId}
              </Badge>
            </div>
            <div className="space-y-1 text-sm">
              <div className="bg-white/50 p-2 rounded">
                <span className="font-medium text-gray-700">Accuracy:</span>{' '}
                {agent.qualityCommitments?.accuracy?.min}% -{' '}
                {agent.qualityCommitments?.accuracy?.target}%
              </div>
              <div className="bg-white/50 p-2 rounded">
                <span className="font-medium text-gray-700">Speed:</span>{' '}
                {agent.qualityCommitments?.speed?.target} {agent.qualityCommitments?.speed?.unit}
              </div>
              <div className="flex items-center gap-2 mt-2">
                <span className="font-medium text-gray-700">Automation:</span>
                <Progress value={automationLevel * 100} className="w-24 h-2" />
                <span className={`text-sm font-medium ${automationColor}`}>
                  {Math.round(automationLevel * 100)}%
                </span>
              </div>
              {agent.pricingModel && (
                <div className="bg-green-50 p-2 rounded border border-green-200">
                  <span className="font-medium text-gray-700">Rate:</span> $
                  {agent.pricingModel.baseRatePerUnit}/unit
                </div>
              )}
            </div>
            <Button size="sm" variant="outline" className="mt-3">
              <DollarSign className="w-4 h-4 mr-1" />
              View Contract
            </Button>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

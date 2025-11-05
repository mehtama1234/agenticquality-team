import React, { useState } from 'react';

import {
  Activity,
  Bot,
  Brain,
  CheckCircle2,
  ChevronRight,
  Clock,
  DollarSign,
  Eye,
  Filter,
  Gauge,
  Link,
  Search,
  Shield,
  Sparkles,
  Target,
  TrendingUp,
  Zap,
} from 'lucide-react';

import { AnimatedMetricCounter } from '../../ui/AnimatedMetricCounter';
import { Badge } from '../../ui/badge';
import { Button } from '../../ui/buttons/Button';
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';
import { Progress } from '../../ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../../ui/tabs';

interface QualityAgentDefinitionsProps {
  qualityResult: any;
}

export const QualityAgentDefinitions: React.FC<QualityAgentDefinitionsProps> = ({
  qualityResult,
}) => {
  const [selectedAgent, setSelectedAgent] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('ai-agents');

  // Extract agent data from quality result
  const aiAgents = qualityResult?.agentContracts || [];
  const qualityDimensions = qualityResult?.qualityRubric?.dimensions || [];
  const thresholds = qualityResult?.qualityRubric?.thresholds || [];

  // Create quality agents from dimensions
  const qualityAgents = qualityDimensions.map((dim: any, idx: number) => ({
    id: `qa-${idx}`,
    name: `${dim.name} Validator`,
    capability: `Validates ${dim.name.toLowerCase()} measurements`,
    function: dim.measurementMethod,
    threshold: thresholds.find((t: any) => t.dimension === dim.name),
    automationLevel: 0.75,
    type: 'quality',
  }));

  // Calculate statistics
  const avgAutomation = Math.round(
    (aiAgents.reduce((sum: number, agent: any) => sum + (agent.automationPotential || 0), 0) /
      Math.max(aiAgents.length, 1)) *
      100
  );

  const filterAgents = (agents: any[]) => {
    if (!searchQuery) return agents;
    return agents.filter(
      (agent) =>
        agent.agentName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        agent.capability?.toLowerCase().includes(searchQuery.toLowerCase())
    );
  };

  return (
    <div className="space-y-6">
      {/* Summary Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded">
                <Bot className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">AI Agents</p>
                <p className="text-lg font-medium text-gray-900">{aiAgents.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded">
                <CheckCircle2 className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Quality Agents</p>
                <p className="text-lg font-medium text-gray-900">{qualityAgents.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded">
                <Shield className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Quality Rubrics</p>
                <p className="text-lg font-medium text-gray-900">{thresholds.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded">
                <Zap className="w-4 h-4 text-purple-400" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Avg Automation</p>
                <p className="text-lg font-medium text-gray-900">{avgAutomation}%</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Search Bar */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-gray-500" />
            <Input
              placeholder="Search agents by name or capability..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1"
            />
          </div>
        </CardContent>
      </Card>

      {/* Agent Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="ai-agents">
            <Bot className="w-4 h-4 mr-2" />
            AI Agents ({aiAgents.length})
          </TabsTrigger>
          <TabsTrigger value="quality-agents">
            <CheckCircle2 className="w-4 h-4 mr-2" />
            Quality Agents ({qualityAgents.length})
          </TabsTrigger>
          <TabsTrigger value="contracts">
            <Shield className="w-4 h-4 mr-2" />
            Agent Contracts ({aiAgents.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="ai-agents" className="mt-6">
          <div className="grid grid-cols-2 gap-4">
            {filterAgents(aiAgents).map((agent: any, idx: number) => (
              <AIAgentCard
                key={agent.agentId || idx}
                agent={agent}
                onSelect={() => setSelectedAgent(agent)}
                isSelected={selectedAgent?.agentId === agent.agentId}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="quality-agents" className="mt-6">
          <div className="grid grid-cols-2 gap-4">
            {filterAgents(qualityAgents).map((agent: any) => (
              <QualityAgentCard
                key={agent.id}
                agent={agent}
                onSelect={() => setSelectedAgent(agent)}
                isSelected={selectedAgent?.id === agent.id}
              />
            ))}
          </div>
        </TabsContent>

        <TabsContent value="contracts" className="mt-6">
          <div className="space-y-4">
            {filterAgents(aiAgents).map((agent: any, idx: number) => (
              <AgentContractCard key={agent.agentId || idx} agent={agent} />
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
};

// AI Agent Card Component
const AIAgentCard: React.FC<{ agent: any; onSelect: () => void; isSelected: boolean }> = ({
  agent,
  onSelect,
  isSelected,
}) => {
  const automationLevel = agent.automationPotential || 0;
  const automationColor =
    automationLevel >= 0.8
      ? 'text-purple-600'
      : automationLevel >= 0.6
        ? 'text-purple-400'
        : 'text-purple-600';

  return (
    <Card
      className={`cursor-pointer transition-all ${isSelected ? 'ring-2 ring-purple-500 shadow-lg' : 'hover:shadow-md'}`}
      onClick={onSelect}
    >
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2">
            <Bot className="w-5 h-5 text-purple-600" />
            <CardTitle className="text-lg">{agent.agentName}</CardTitle>
          </div>
          <Badge className="bg-purple-100 text-purple-800">{agent.agentId}</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="text-sm text-gray-600">
            <span className="font-medium">Capabilities:</span>
            <div className="mt-1 space-y-1">
              {agent.qualityCommitments && (
                <>
                  <div className="flex items-center gap-2">
                    <Target className="w-4 h-4 text-purple-600" />
                    <span>
                      Accuracy: {agent.qualityCommitments.accuracy?.min}% -{' '}
                      {agent.qualityCommitments.accuracy?.target}%
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4 text-purple-400" />
                    <span>
                      Speed: {agent.qualityCommitments.speed?.target}{' '}
                      {agent.qualityCommitments.speed?.unit}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-purple-600" />
                    <span>Consistency: {agent.qualityCommitments.consistency?.min}%</span>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-gray-600">Automation Potential</span>
            <span className={`font-medium ${automationColor}`}>
              {Math.round(automationLevel * 100)}%
            </span>
          </div>
          <Progress value={automationLevel * 100} className="h-2" />
        </div>

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2 text-sm">
            <DollarSign className="w-4 h-4 text-gray-500" />
            <span className="text-gray-600">${agent.pricingModel?.baseRatePerUnit || 0}/unit</span>
          </div>
          <Button size="sm" variant="outline">
            View Details
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Quality Agent Card Component
const QualityAgentCard: React.FC<{ agent: any; onSelect: () => void; isSelected: boolean }> = ({
  agent,
  onSelect,
  isSelected,
}) => {
  return (
    <Card
      className={`cursor-pointer transition-all ${isSelected ? 'ring-2 ring-purple-500 shadow-lg' : 'hover:shadow-md'}`}
      onClick={onSelect}
    >
      <CardHeader className="pb-4">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-2">
            <Shield className="w-5 h-5 text-purple-600" />
            <CardTitle className="text-lg">{agent.name}</CardTitle>
          </div>
          <Badge className="bg-purple-100 text-purple-800">Quality</Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-sm text-gray-600">
          <p className="mb-2">{agent.capability}</p>
          <p className="font-medium">
            Method: <span className="font-normal">{agent.function}</span>
          </p>
        </div>

        {agent.threshold && (
          <div className="bg-gray-50 p-3 rounded-lg space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Target</span>
              <span className="font-medium text-purple-600">{agent.threshold.target}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Minimum</span>
              <span className="font-medium text-purple-400">{agent.threshold.minAcceptable}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-gray-600">Critical</span>
              <span className="font-medium text-purple-600">{agent.threshold.critical}</span>
            </div>
          </div>
        )}

        <div className="flex items-center justify-between pt-2">
          <div className="flex items-center gap-2 text-sm">
            <Gauge className="w-4 h-4 text-gray-500" />
            <span className="text-gray-600">
              {Math.round(agent.automationLevel * 100)}% automated
            </span>
          </div>
          <Button size="sm" variant="outline">
            Configure
            <ChevronRight className="w-4 h-4 ml-1" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

// Agent Contract Card Component
const AgentContractCard: React.FC<{ agent: any }> = ({ agent }) => {
  return (
    <Card>
      <CardContent className="p-6">
        <div className="grid grid-cols-3 gap-6">
          {/* Agent Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Bot className="w-8 h-8 text-purple-600" />
              <div>
                <h3 className="font-semibold text-lg">{agent.agentName}</h3>
                <p className="text-sm text-gray-600">{agent.agentId}</p>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-purple-600" />
                <span>Automation: {Math.round((agent.automationPotential || 0) * 100)}%</span>
              </div>
              <div className="flex items-center gap-2">
                <DollarSign className="w-4 h-4 text-purple-600" />
                <span>Base rate: ${agent.pricingModel?.baseRatePerUnit || 0}/unit</span>
              </div>
            </div>
          </div>

          {/* Quality Commitments */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm text-gray-700">Quality Commitments</h4>
            {agent.qualityCommitments && (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Accuracy</span>
                  <span className="font-medium">
                    {agent.qualityCommitments.accuracy?.target}% (SLA:{' '}
                    {agent.qualityCommitments.accuracy?.sla}%)
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Speed</span>
                  <span className="font-medium">
                    {agent.qualityCommitments.speed?.target} {agent.qualityCommitments.speed?.unit}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Consistency</span>
                  <span className="font-medium">
                    {agent.qualityCommitments.consistency?.target}%
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Availability</span>
                  <span className="font-medium">{agent.qualityCommitments.availability?.sla}%</span>
                </div>
              </div>
            )}
          </div>

          {/* Pricing Structure */}
          <div className="space-y-3">
            <h4 className="font-medium text-sm text-gray-700">Pricing Structure</h4>
            {agent.pricingModel && (
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-gray-600">Quality multiplier</span>
                  <span className="font-medium">{agent.pricingModel.qualityMultiplier}x</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Penalty rate</span>
                  <span className="font-medium text-purple-600">
                    {agent.pricingModel.penaltyRate}%
                  </span>
                </div>
                {agent.pricingModel.bonusStructure && (
                  <>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Accuracy bonus</span>
                      <span className="font-medium text-purple-600">
                        +{agent.pricingModel.bonusStructure.accuracyBonus}%
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Speed bonus</span>
                      <span className="font-medium text-purple-600">
                        +{agent.pricingModel.bonusStructure.speedBonus}%
                      </span>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

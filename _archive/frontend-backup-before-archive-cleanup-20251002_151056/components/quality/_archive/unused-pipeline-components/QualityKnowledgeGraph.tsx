import React, { useEffect, useRef, useState } from 'react';

import {
  Activity,
  AlertTriangle,
  Bot,
  ChevronRight,
  Download,
  Eye,
  FileText,
  Filter,
  GitBranch,
  GraduationCap,
  Link,
  Maximize2,
  Search,
  Shield,
  Sparkles,
  Target,
  Users,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';

import { Badge } from '../../ui/badge';
import { Button } from '../../ui/button';
// import ForceGraph2D from 'react-force-graph-2d'; // Temporarily disabled to prevent crashes
import { Card, CardContent, CardHeader, CardTitle } from '../../ui/card';
import { Input } from '../../ui/input';

interface QualityKnowledgeGraphProps {
  qualityResult: any;
}

const nodeColors = {
  Guideline: '#3b82f6',
  Requirement: '#10b981',
  QualityDimension: '#f59e0b',
  Threshold: '#ec4899',
  AgentContract: '#8b5cf6',
  Compliance: '#f43f5e',
  Assumption: '#84cc16',
  BusinessImpact: '#06b6d4',
};

const relationshipColors = {
  MEASURES: '#10b981',
  VALIDATES: '#f59e0b',
  ENFORCES: '#ec4899',
  IMPLEMENTS: '#8b5cf6',
  REQUIRES: '#3b82f6',
  IMPACTS: '#f43f5e',
  ASSUMES: '#84cc16',
};

export const QualityKnowledgeGraph: React.FC<QualityKnowledgeGraphProps> = ({ qualityResult }) => {
  // Early return with fallback if no quality result to prevent crashes
  if (!qualityResult) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="text-center">
          <GitBranch className="w-16 h-16 mx-auto text-gray-400 mb-4" />
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Quality Data</h3>
          <p className="text-gray-600">
            Quality results are needed to generate the knowledge graph.
          </p>
        </div>
      </div>
    );
  }

  const graphRef = useRef<any>();
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [graphData, setGraphData] = useState<any>({ nodes: [], links: [] });
  const [highlightNodes, setHighlightNodes] = useState(new Set());
  const [highlightLinks, setHighlightLinks] = useState(new Set());
  const [hoverNode, setHoverNode] = useState<any>(null);

  // Generate graph data from quality result with error handling
  useEffect(() => {
    try {
      if (qualityResult) {
        const nodes = [];
        const links = [];
        let nodeId = 0;

        // Add guideline as root node
        const guidelineNode = {
          id: nodeId++,
          name: qualityResult.processingMetadata?.fileName || 'Quality Guideline',
          type: 'Guideline',
          properties: {
            domain: qualityResult.processingMetadata?.domain,
            extractionTime: qualityResult.processingMetadata?.extractionTime,
          },
          color: nodeColors.Guideline,
          val: 20,
        };
        nodes.push(guidelineNode);

        // Add requirements
        qualityResult?.requirements?.forEach((req: any, idx: number) => {
          const reqNode = {
            id: nodeId++,
            name: `Requirement ${idx + 1}`,
            type: 'Requirement',
            properties: {
              requirement: req.requirement,
              sourceType: req.sourceType,
              confidence: req.confidence,
            },
            color: nodeColors.Requirement,
            val: 10,
          };
          nodes.push(reqNode);

          links.push({
            source: guidelineNode.id,
            target: reqNode.id,
            type: 'CONTAINS',
            color: relationshipColors.REQUIRES,
          });
        });

        // Add quality dimensions
        qualityResult?.qualityRubric?.dimensions?.forEach((dim: any, idx: number) => {
          const dimNode = {
            id: nodeId++,
            name: dim.name,
            type: 'QualityDimension',
            properties: {
              description: dim.description,
              measurementMethod: dim.measurementMethod,
              unit: dim.unit,
            },
            color: nodeColors.QualityDimension,
            val: 12,
          };
          nodes.push(dimNode);

          links.push({
            source: guidelineNode.id,
            target: dimNode.id,
            type: 'MEASURES',
            color: relationshipColors.MEASURES,
          });

          // Link to threshold if exists
          const threshold = qualityResult?.qualityRubric?.thresholds?.find(
            (t: any) => t.dimension === dim.name
          );
          if (threshold) {
            const threshNode = {
              id: nodeId++,
              name: `${dim.name} Threshold`,
              type: 'Threshold',
              properties: {
                target: threshold.target,
                minAcceptable: threshold.minAcceptable,
                critical: threshold.critical,
                penalty: threshold.penaltyBelow,
              },
              color: nodeColors.Threshold,
              val: 8,
            };
            nodes.push(threshNode);

            links.push({
              source: dimNode.id,
              target: threshNode.id,
              type: 'ENFORCES',
              color: relationshipColors.ENFORCES,
            });
          }
        });

        // Add agent contracts
        qualityResult?.agentContracts?.forEach((agent: any, idx: number) => {
          const agentNode = {
            id: nodeId++,
            name: agent.agentName,
            type: 'AgentContract',
            properties: {
              agentId: agent.agentId,
              accuracy: agent.qualityCommitments?.accuracy,
              speed: agent.qualityCommitments?.speed,
              automation: agent.automationPotential,
            },
            color: nodeColors.AgentContract,
            val: 10,
          };
          nodes.push(agentNode);

          links.push({
            source: guidelineNode.id,
            target: agentNode.id,
            type: 'IMPLEMENTS',
            color: relationshipColors.IMPLEMENTS,
          });

          // Link agents to quality dimensions they validate
          if (idx < nodes.filter((n) => n.type === 'QualityDimension').length) {
            const dimNode = nodes.find((n, i) => n.type === 'QualityDimension' && i === idx);
            if (dimNode) {
              links.push({
                source: agentNode.id,
                target: dimNode.id,
                type: 'VALIDATES',
                color: relationshipColors.VALIDATES,
              });
            }
          }
        });

        // Add assumptions
        qualityResult?.assumptions?.forEach((assumption: any, idx: number) => {
          const assumptionNode = {
            id: nodeId++,
            name: `Assumption ${idx + 1}`,
            type: 'Assumption',
            properties: {
              assumption: assumption.assumption,
              reasoning: assumption.reasoning,
              confidenceScore: assumption.confidenceScore,
            },
            color: nodeColors.Assumption,
            val: 8,
          };
          nodes.push(assumptionNode);

          links.push({
            source: guidelineNode.id,
            target: assumptionNode.id,
            type: 'ASSUMES',
            color: relationshipColors.ASSUMES,
          });
        });

        setGraphData({ nodes, links });
      }
    } catch (error) {
      console.error('Error generating knowledge graph data:', error);
      // Set safe fallback data to prevent crashes
      setGraphData({ nodes: [], links: [] });
    }
  }, [qualityResult]);

  const handleNodeHover = (node: any) => {
    if (node) {
      const neighbors = new Set();
      const links = new Set();

      graphData.links.forEach((link: any) => {
        if (link.source.id === node.id || link.source === node.id) {
          neighbors.add(typeof link.target === 'object' ? link.target.id : link.target);
          links.add(link);
        } else if (link.target.id === node.id || link.target === node.id) {
          neighbors.add(typeof link.source === 'object' ? link.source.id : link.source);
          links.add(link);
        }
      });

      setHighlightNodes(neighbors);
      setHighlightLinks(links);
      setHoverNode(node);
    } else {
      setHighlightNodes(new Set());
      setHighlightLinks(new Set());
      setHoverNode(null);
    }
  };

  const handleNodeClick = (node: any) => {
    setSelectedNode(node);
  };

  const handleZoomIn = () => {
    if (graphRef.current) {
      graphRef.current.zoom(1.5, 1000);
    }
  };

  const handleZoomOut = () => {
    if (graphRef.current) {
      graphRef.current.zoom(0.75, 1000);
    }
  };

  const handleFitView = () => {
    if (graphRef.current) {
      graphRef.current.zoomToFit(1000, 50);
    }
  };

  // Calculate statistics
  const statistics = {
    totalNodes: graphData.nodes.length,
    totalRelationships: graphData.links.length,
    nodeTypes: [...new Set(graphData.nodes.map((n: any) => n.type))].length,
    avgConnections:
      graphData.nodes.length > 0
        ? Math.round(((graphData.links.length * 2) / graphData.nodes.length) * 10) / 10
        : 0,
  };

  return (
    <div className="space-y-6">
      {/* Statistics Cards */}
      <div className="grid grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded">
                <GitBranch className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Total Nodes</p>
                <p className="text-lg font-medium text-gray-900">{statistics.totalNodes}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-50 rounded">
                <Link className="w-4 h-4 text-green-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Relationships</p>
                <p className="text-lg font-medium text-gray-900">{statistics.totalRelationships}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-50 rounded">
                <Activity className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Node Types</p>
                <p className="text-lg font-medium text-gray-900">{statistics.nodeTypes}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-amber-50 rounded">
                <Target className="w-4 h-4 text-amber-600" />
              </div>
              <div>
                <p className="text-xs text-gray-600">Avg Connections</p>
                <p className="text-lg font-medium text-gray-900">
                  {statistics.avgConnections.toFixed(1)}
                </p>
              </div>
              <Eye className="w-6 h-6 text-amber-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Graph Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Search className="w-4 h-4 text-gray-500" />
              <Input
                placeholder="Search nodes..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-64"
              />
            </div>

            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleZoomIn}>
                <ZoomIn className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleZoomOut}>
                <ZoomOut className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" onClick={handleFitView}>
                <Maximize2 className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Knowledge Graph */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <GitBranch className="w-5 h-5" />
            Quality Knowledge Graph
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="h-[600px] border rounded-lg overflow-hidden bg-gray-50">
            {/* Crash-Safe Knowledge Graph Display */}
            <div className="flex items-center justify-center h-full">
              <div className="text-center max-w-md">
                <GitBranch className="w-16 h-16 mx-auto text-blue-400 mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 mb-2">Knowledge Graph</h3>
                <p className="text-gray-600 mb-4">
                  Interactive visualization showing relationships between{' '}
                  {graphData?.nodes?.length || 0} nodes and {graphData?.links?.length || 0}{' '}
                  connections.
                </p>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-white rounded p-3 border">
                    <div className="font-medium text-gray-900">{graphData?.nodes?.length || 0}</div>
                    <div className="text-gray-600">Nodes</div>
                  </div>
                  <div className="bg-white rounded p-3 border">
                    <div className="font-medium text-gray-900">{graphData?.links?.length || 0}</div>
                    <div className="text-gray-600">Links</div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-4">
                  Advanced visualization temporarily disabled for stability
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Selected Node Details */}
      {selectedNode && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Badge
                style={{ backgroundColor: nodeColors[selectedNode.type] || '#94a3b8' }}
                className="text-white"
              >
                {selectedNode.type}
              </Badge>
              {selectedNode.name}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {selectedNode.properties &&
                Object.entries(selectedNode.properties).map(([key, value]) => (
                  <div key={key} className="flex justify-between items-start">
                    <span className="text-sm text-gray-600 capitalize">
                      {key.replace(/([A-Z])/g, ' $1').trim()}:
                    </span>
                    <span className="text-sm font-medium text-right max-w-md">
                      {typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)}
                    </span>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

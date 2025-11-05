// Stub pipeline API service for knowledge graph functionality
export class PipelineAPIService {
  static async getKnowledgeGraph(guidelineId: string) {
    // Mock data for demonstration
    return {
      nodes: [
        { id: '1', name: 'Quality Rules', type: 'category', x: 0, y: 0 },
        { id: '2', name: 'Accuracy Threshold', type: 'rule', x: 100, y: 50 },
        { id: '3', name: 'Consistency Check', type: 'rule', x: 200, y: 100 },
        { id: '4', name: 'Agent Validation', type: 'process', x: 150, y: 200 },
      ],
      links: [
        { source: '1', target: '2' },
        { source: '1', target: '3' },
        { source: '2', target: '4' },
        { source: '3', target: '4' },
      ],
    };
  }

  static async getGuidelineMetrics(guidelineId: string) {
    return {
      totalRules: 45,
      activeAgents: 12,
      processingTime: 2.3,
      accuracyScore: 0.94,
    };
  }
}

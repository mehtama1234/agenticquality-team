# Backend-MoE Agent Data API Specification

## Overview
Systematic API endpoints to expose all backend-moe agent data, designed to replace frontend static JSON files with live data integration.

## Core Agent Data Endpoints

### 1. Agents List & Details
```
GET /api/v1/agents
GET /api/v1/agents/{agent_id}
GET /api/v1/agents/search?capability={capability}&domain={domain}&status={status}
```

**Response Format (matching frontend Agent interface):**
```json
{
  "agents": [
    {
      "id": "accuracy_analysis",
      "name": "Accuracy Analysis Expert",
      "category": "quality",  // Mapped from ExpertType
      "description": "Analyzes annotation accuracy against ground truth",
      "status": "active",     // Based on registry status
      "accuracy": 94.2,      // From historical_accuracy
      "throughput": 847,     // From typical_latency_ms conversion
      "lastUsed": "2 min ago",
      "icon": "Target",      // Mapped from capabilities
      "capabilities": [
        "Multi-class classification metrics",
        "Boundary quality assessment",
        "Confidence-weighted accuracy"
      ],
      "contract": {
        "inputTypes": ["annotation_data", "ground_truth"],
        "outputFormat": "Accuracy metrics with confidence scores",
        "sla": {
          "maxLatency": "150ms",
          "minAccuracy": 90,
          "uptime": 99.9
        }
      },
      "performance": {
        "currentLoad": 72,    // From active_tasks
        "responseTime": 145,  // From typical_latency_ms
        "errorRate": 2.1,     // From failure_rate
        "trend": "up",        // From performance trends
        "alertCount": 0,
        "processedToday": 1847
      }
    }
  ]
}
```

### 2. Quality Agents Specific
```
GET /api/v1/quality-agents
GET /api/v1/quality-agents/{agent_id}/metrics
GET /api/v1/quality-agents/{agent_id}/performance-history
```

### 3. Agent Categories & Statistics
```
GET /api/v1/agents/categories
GET /api/v1/agents/statistics
GET /api/v1/agents/health-status
```

### 4. Worker Management Integration
```
GET /api/v1/human-agents
GET /api/v1/human-agents/{worker_id}/profile
GET /api/v1/human-agents/skills-matrix
```

## Data Transformation Layer

### Backend → Frontend Mapping

| Backend Field | Frontend Field | Transformation |
|---------------|----------------|----------------|
| `expert_id` | `id` | Direct mapping |
| `ExpertType.QUALITY_ANALYSIS` | `category: "quality"` | Enum translation |
| `historical_accuracy` | `accuracy` | Float to percentage |
| `typical_latency_ms` | `throughput` | Inverted: 1000/latency |
| `capabilities[]` | `capabilities[]` | Description formatting |
| `peer_trust_score` | `performance.trend` | Score to trend conversion |

### Category Translation Map
```python
EXPERT_TYPE_TO_CATEGORY = {
    "QUALITY_ANALYSIS": "quality",
    "GUIDELINE_INTELLIGENCE": "workflow",
    "VALIDATION": "safety",
    "CONTENT_PROCESSING": "nlp",
    "ORCHESTRATION": "workflow"
}
```

### Icon Assignment Logic
```python
CAPABILITY_TO_ICON = {
    "ACCURACY_ANALYSIS": "Target",
    "BEHAVIORAL_ANALYSIS": "Brain",
    "DRIFT_DETECTION": "TrendingDown",
    "VALIDATION": "Shield",
    "CONTENT_PROCESSING": "FileText"
}
```

## Implementation Strategy

### Phase 1: API Router Creation
1. Create `backend-moe/api/routers/agents.py`
2. Implement all agent data endpoints
3. Add data transformation utilities
4. Integrate with existing MoE system

### Phase 2: Live Data Integration
1. Replace frontend `loadAgents()` function
2. Update `agentDataLoader.ts` to call API endpoints
3. Add caching and error handling
4. Maintain backwards compatibility

### Phase 3: Real-time Updates
1. WebSocket endpoints for live agent status
2. Performance metrics streaming
3. Agent health monitoring dashboard

## API Response Examples

### Agent List Response
```json
{
  "agents": [...],
  "total": 85,
  "categories": {
    "quality": 12,
    "workflow": 15,
    "safety": 8,
    "nlp": 25,
    "vision": 10
  },
  "metadata": {
    "last_updated": "2025-01-04T18:30:00Z",
    "data_source": "expert_registry",
    "version": "1.0.0"
  }
}
```

### Quality System Data
```json
{
  "qualityRules": [...],
  "qualityAgents": [...],
  "performanceMetrics": {
    "totalTasksProcessed": 15847,
    "averageAccuracy": 94.2,
    "activeAgents": 42,
    "systemUptime": 99.97
  }
}
```

## Future Integration Path

1. **Static JSON Replacement**: API endpoints return same format as current JSON files
2. **Gradual Migration**: Frontend switches from static files to API calls
3. **Enhanced Features**: Real-time data, performance monitoring, live updates
4. **Full Integration**: Dynamic agent discovery, auto-scaling, intelligent routing

This design ensures the backend-moe system can systematically provide all agent data the frontend needs while maintaining the same interface contracts for seamless future integration.
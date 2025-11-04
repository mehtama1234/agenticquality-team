"""
MOE System API Package
======================

FastAPI-based REST API for the Mixture of Experts system.
Provides comprehensive endpoints for all MOE capabilities.

## API Structure

### Core Endpoints
- `/` - API root with system information
- `/health` - System health check
- `/api/v1/system/info` - Detailed system information
- `/api/v1/capabilities` - System capabilities overview

### Expert Agents (`/api/v1/experts`)
- `GET /` - List all available expert agents
- `GET /{agent_id}` - Get expert agent details
- `POST /{agent_id}/process` - Process data with specific expert
- `GET /{agent_id}/metrics` - Get expert performance metrics
- `POST /{agent_id}/feedback` - Submit expert feedback
- `POST /{agent_id}/validate` - Validate input for expert
- `GET /{agent_id}/schema` - Get expert input/output schema

### Orchestration (`/api/v1/orchestration`)
- `POST /` - Execute orchestration with master orchestrator
- `POST /guideline` - Execute guideline-specific orchestration
- `POST /route` - Route request to optimal expert cluster
- `GET /capabilities` - Get orchestration capabilities
- `GET /metrics` - Get orchestration performance metrics
- `POST /simulate` - Simulate orchestration execution plan
- `GET /status` - Get orchestration component status

### Agent Generation (`/api/v1/generation`)
- `POST /` - Generate new contract-compliant agent
- `GET /templates` - Get available generation templates
- `POST /quick` - Quick agent generation with minimal params

### Administration (`/api/v1/admin`)
- `POST /action` - Execute administrative actions
- `GET /system/info` - Get system information for admin
- `GET /logs` - Get system logs

### Analytics (`/api/v1/analytics`)
- `POST /query` - Query analytics data
- `GET /dashboard` - Get analytics dashboard
- `GET /metrics/{metric_type}` - Get specific metrics
- `GET /trends` - Get analytics trends

## Features

- **Contract Compliance**: All agents follow AgentContract interface
- **Memory Integration**: Persistent memory and learning capabilities
- **Meta-Reasoning**: Self-reflection and improvement mechanisms
- **Cross-Project Intelligence**: Learning from project experiences
- **Real-time Analytics**: Performance monitoring and insights
- **Automatic Generation**: LLM-powered agent creation
- **Domain Specialization**: Expert agents for specific domains
- **Intelligent Orchestration**: Multi-expert coordination
- **Quality Assurance**: Continuous quality monitoring
- **Security**: API key authentication and rate limiting

## Authentication

Include API key in requests:
```
X-API-Key: your-api-key
```

## Rate Limiting

Default: 100 requests per minute per client IP

## Response Format

All responses follow consistent format:
```json
{
  "success": true,
  "result": {...},
  "error": null,
  "metadata": {...}
}
```

## Error Handling

- 400: Bad Request (validation errors)
- 401: Unauthorized (invalid API key)
- 404: Not Found (resource not found)
- 429: Too Many Requests (rate limit exceeded)
- 500: Internal Server Error (system errors)
- 503: Service Unavailable (system unhealthy)
"""

from .main import app
from .models import *
from .dependencies import *

__all__ = ['app']
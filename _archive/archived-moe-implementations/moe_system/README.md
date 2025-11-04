# MoE System - Mixture of Experts Framework

A production-ready Mixture of Experts system implementing the WHO/HOW/DID IT WORK framework for intelligent task processing.

## 🚀 Quick Start

### For Development Teams (Simple API)

```python
from moe_system import SimpleMoEClient

# Create client
client = SimpleMoEClient()

# Process any task
result = await client.process("Analyze this document", {"content": "..."})

# Domain-specific processing
medical_result = await client.process_medical("Analyze symptoms", patient_data)
legal_result = await client.process_legal("Review contract", contract_data)
```

### For Production Deployment

```bash
# Start the API server
docker-compose up -d

# Test the API
curl -X POST "http://localhost:8000/api/v1/tasks" \
  -H "Content-Type: application/json" \
  -d '{"description": "Analyze text", "data": {"content": "Hello world"}}'
```

## 🏗️ Architecture

### Core Framework: WHO/HOW/DID IT WORK

1. **WHO** - Expert routing and selection
   - Multi-factor routing (stakes, novelty, speed, trust)
   - Domain-aware expert selection
   - Load balancing and performance optimization

2. **HOW** - Result aggregation and synthesis
   - Weighted consensus aggregation
   - Domain-specific combination rules
   - Quality-aware result synthesis

3. **DID IT WORK** - Evaluation and learning
   - Golden dataset validation
   - Simulation-based evaluation
   - Continuous learning loops

### Domain Progression

The system implements progressive automation scaling:

- **Low Stakes** (Entertainment): 85% automation target
- **Medium Stakes** (Business): 70% automation target
- **High Stakes** (Legal): 55% automation target
- **Critical Stakes** (Medical): 40% automation target

## 📝 Adding Your Own Experts

### Simple Function-Based Expert

```python
# Define your expert function
def my_document_analyzer(data):
    content = data.get("content", "")
    analysis = perform_analysis(content)  # Your logic here

    return {
        "analysis": analysis,
        "confidence": 0.9,
        "metadata": {"words": len(content.split())}
    }

# Register with the system
client.add_expert(
    name="document_analyzer_v2",
    function=my_document_analyzer,
    capabilities=["document_parsing", "text_analysis"],
    domains=["legal", "business"]
)
```

### Class-Based Expert

```python
from moe_system import Expert, ExpertCapability

class MyCustomExpert(Expert):
    def __init__(self):
        super().__init__(
            id="custom_expert_v1",
            name="Custom Analysis Expert",
            capabilities=[ExpertCapability.TEXT_ANALYSIS],
            supported_domains=["medical", "legal"]
        )

    async def _execute_task(self, task):
        # Your expert logic here
        result = await self.analyze_data(task.data)

        return {
            "output": result,
            "confidence": 0.95,
            "processing_time_ms": 1200
        }

# Register the expert
expert = MyCustomExpert()
moe_system.register_expert(expert)
```

## 🌐 REST API

### Core Endpoints

- `POST /api/v1/tasks` - Execute any task
- `POST /api/v1/tasks/medical` - Medical tasks (high safety)
- `POST /api/v1/tasks/legal` - Legal tasks (compliance focus)
- `POST /api/v1/tasks/entertainment` - Creative tasks
- `POST /api/v1/tasks/financial` - Financial tasks (speed + accuracy)

### Expert Management

- `POST /api/v1/experts/register` - Register new expert
- `GET /api/v1/experts` - List available experts

### System Monitoring

- `GET /api/v1/status` - System status and metrics
- `GET /api/v1/health` - Health check
- `GET /api/v1/domains` - Supported domains

## 🔧 Configuration

### Environment Variables

```bash
# API Configuration
API_HOST=0.0.0.0
API_PORT=8000
LOG_LEVEL=info

# Database
DATABASE_URL=postgresql://user:pass@localhost/moe_system

# Cache
REDIS_URL=redis://localhost:6379

# Domain Configuration
MEDICAL_AUTOMATION_RATE=0.40
LEGAL_AUTOMATION_RATE=0.55
ENTERTAINMENT_AUTOMATION_RATE=0.85
```

### Custom Domain Configuration

```python
from moe_system import DomainProgressionSystem, DomainStakes

progression = DomainProgressionSystem()

# Register custom domain
progression.register_domain(
    name="manufacturing",
    stakes=DomainStakes.HIGH,
    custom_config={
        "target_automation_rate": 0.60,
        "min_confidence_threshold": 0.88,
        "quality_threshold": 0.82
    }
)
```

## 📊 Monitoring and Metrics

### Built-in Metrics

- Task success rates by domain
- Expert performance tracking
- Response time monitoring
- Quality score trends
- Human review rates

### Custom Metrics

```python
# Access system metrics
status = client.get_status()
print(f"Success rate: {status['metrics']['recent_success_rate']}")
print(f"Avg confidence: {status['metrics']['average_confidence']}")
```

## 🚀 Deployment

### Docker Deployment

```bash
# Build and start
docker-compose up -d

# View logs
docker-compose logs -f moe-api

# Scale experts
docker-compose up -d --scale moe-api=3
```

### Kubernetes Deployment

```yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: moe-system
spec:
  replicas: 3
  selector:
    matchLabels:
      app: moe-system
  template:
    metadata:
      labels:
        app: moe-system
    spec:
      containers:
      - name: moe-api
        image: moe-system:latest
        ports:
        - containerPort: 8000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: moe-secrets
              key: database-url
```

## 🧪 Testing

### Run Tests

```bash
# Run all tests
pytest

# Run specific test category
pytest tests/test_routing.py
pytest tests/test_aggregation.py
pytest tests/test_evaluation.py

# Run with coverage
pytest --cov=moe_system
```

### Example Tests

```python
import pytest
from moe_system import SimpleMoEClient

@pytest.mark.asyncio
async def test_simple_task():
    client = SimpleMoEClient()

    result = await client.process(
        "Test task",
        {"test": True, "data": "sample"}
    )

    assert result["success"] == True
    assert result["confidence"] > 0.0
```

## 📚 Advanced Usage

### Custom Routing Strategy

```python
from moe_system.core import WHORouter, RoutingStrategy

# Create custom router with specific strategy
config = MoEConfig()
config.default_routing_strategy = RoutingStrategy.CONSENSUS

moe = MoESystem(config)
```

### Custom Aggregation

```python
from moe_system.core import HOWAggregator, AggregationStrategy

# Use quality-weighted aggregation
config = MoEConfig()
config.default_aggregation_strategy = AggregationStrategy.QUALITY_WEIGHTED

moe = MoESystem(config)
```

### Learning Configuration

```python
# Enable/disable learning
config = MoEConfig()
config.learning_enabled = True
config.default_evaluation_strategy = EvaluationStrategy.COMPREHENSIVE

moe = MoESystem(config)
```

## 🔗 Integration Examples

### With Existing Systems

```python
# Wrap existing expert classes
from moe_system import LegacyExpertWrapper

legacy_expert = YourExistingExpert()
wrapped = LegacyExpertWrapper(
    id="legacy_analyzer",
    name="Legacy Document Analyzer",
    capabilities=[ExpertCapability.DOCUMENT_PARSING],
    legacy_expert=legacy_expert,
    method_name="analyze"  # Method to call
)

moe_system.register_expert(wrapped)
```

### With Microservices

```python
# Remote expert via HTTP
import httpx

async def remote_expert_function(data):
    async with httpx.AsyncClient() as client:
        response = await client.post(
            "http://expert-service:8080/analyze",
            json=data
        )
        return response.json()

client.add_expert(
    "remote_analyzer",
    remote_expert_function,
    ["text_analysis"]
)
```

## 🛠️ Development

### Project Structure

```
src/moe_system/
├── core/                 # Core MoE framework
│   ├── moe_system.py    # Main system
│   ├── who_router.py    # Expert routing
│   ├── how_aggregator.py # Result aggregation
│   └── did_it_work_evaluator.py # Evaluation
├── domains/             # Domain management
│   ├── domain_progression.py
│   └── domain_registry.py
├── deployment/          # Production deployment
│   ├── fastapi_server.py
│   ├── Dockerfile
│   └── docker_compose.yml
└── utils/              # Utilities
    ├── simple_client.py
    └── metrics.py
```

### Contributing

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Ensure all tests pass
5. Submit a pull request

## 📖 Documentation

- [API Reference](docs/api.md)
- [Expert Development Guide](docs/experts.md)
- [Domain Configuration](docs/domains.md)
- [Deployment Guide](docs/deployment.md)

## 🤝 Support

- [GitHub Issues](https://github.com/yourorg/moe-system/issues)
- [Documentation](https://docs.moe-system.com)
- [Community Discord](https://discord.gg/moe-system)

## 📄 License

MIT License - see LICENSE file for details.
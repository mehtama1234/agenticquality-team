# Unified MoE System

A production-ready Mixture of Experts (MoE) system that consolidates multiple specialized agent implementations into a single, scalable, and maintainable platform.

## 🎯 Overview

This unified MoE system provides:

- **Multi-domain expert support** - Trading, annotation, content analysis, and more
- **Intelligent routing** - Semantic and rule-based task routing to appropriate experts
- **Scalable architecture** - Asynchronous processing with load balancing
- **Comprehensive monitoring** - Metrics, health checks, and performance tracking
- **Production-ready deployment** - Docker containerization with monitoring stack
- **Extensible design** - Easy integration of new experts and domains

## 🚀 Quick Start

### Prerequisites

- Docker and Docker Compose
- Python 3.11+ (for development)
- 8GB+ RAM recommended

### 1. Clone and Deploy

```bash
cd backend-moe

# Deploy with Docker Compose
./deployment/scripts/deploy.sh
```

### 2. Access Services

- **API**: http://localhost (API documentation at /docs)
- **Grafana**: http://localhost:3000 (admin/admin123)
- **Prometheus**: http://localhost:9090

### 3. Test the System

```bash
# Health check
curl http://localhost/health

# List available experts
curl http://localhost/experts

# Process a task
curl -X POST http://localhost/tasks/process \
  -H "Content-Type: application/json" \
  -d '{
    "type": "sentiment_analysis",
    "content": "This is a great system!"
  }'
```

## 📚 Usage Examples

### Trading Analysis

```python
from backend_moe.core.system import MoESystem
from examples.trading_example import setup_trading_moe_system

# Initialize trading-focused MoE system
moe_system = await setup_trading_moe_system()

# Analyze market conditions
result = await moe_system.process_task({
    "type": "technical_analysis",
    "symbol": "BTC/USD",
    "timeframe": "1h"
})

print(f"Analysis: {result['recommendation']}")
```

### Content Annotation

```python
from examples.annotation_example import AnnotationPipeline

# Initialize annotation pipeline
pipeline = AnnotationPipeline()
await pipeline.initialize()

# Analyze content
result = await pipeline.annotate_content("""
    Machine learning is transforming business operations
    across industries with unprecedented efficiency.
""")

print(f"Quality Score: {result['summary']['overall_quality']}")
```

## 🔧 Development

### Local Development Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Run tests
python -m pytest tests/ -v

# Start development server
python -m uvicorn backend_moe.api.endpoints:app --reload
```

### Adding New Experts

1. **Create Expert Class**:

```python
from backend_moe.experts.base import BaseExpert

class MyCustomExpert(BaseExpert):
    def __init__(self):
        super().__init__(
            expert_id="my_expert",
            name="My Custom Expert",
            description="Expert for custom tasks",
            specializations=["custom_task", "specialized_analysis"]
        )

    async def process(self, task):
        # Implement your expert logic
        return {"result": "processed", "expert_id": self.expert_id}
```

2. **Register Expert**:

```python
await moe_system.register_expert(MyCustomExpert())
```

## 📦 Deployment

### Production Deployment

```bash
# Set environment
export ENVIRONMENT=production

# Deploy with monitoring
./deployment/scripts/deploy.sh

# Scale workers
docker-compose -p moe-system up -d --scale moe-worker=4
```

---

**Built with ❤️ for scalable AI systems**

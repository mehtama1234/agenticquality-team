# Simple MoE - Archive Information

## 📅 Archive Details
- **Archived From**: `/backend/src/simple_moe/`
- **Archive Date**: October 2, 2024
- **Reason**: Consolidated into unified backend-moe system

## 🎯 Original Purpose
"Dead simple" Mixture of Experts system for teams to start using in 5 minutes. No complex setup, no over-engineering, just working MoE implementing WHO/HOW/DID IT WORK.

## 🔧 Key Features (Archived)
- Decorator-based expert registration (`@moe.expert("name")`)
- 5-minute quick start
- HTTP server with FastAPI
- Built-in monitoring and stats (`moe.get_stats()`)
- State save/load functionality
- Automatic expert routing and result aggregation
- Simple configuration system
- Integration patterns for existing functions and external APIs

## 📂 Archived Components
- `core.py` - Main simple MoE implementation
- `decorators.py` - Expert registration decorators
- `server.py` - FastAPI HTTP server
- `examples.py` - Usage examples
- `quickstart.py` - Quick start template

## 🔄 Migration Status
✅ **Core MoE logic** migrated to `backend-moe/core/system.py`
✅ **HTTP server patterns** adopted in `backend-moe/api/endpoints.py`
✅ **Monitoring concepts** enhanced in `backend-moe/monitoring/`
❌ **Decorator registration** needs implementation for developer experience
❌ **State save/load** needs migration
⚠️ **Simple configuration** partially migrated

## 🚀 Use Unified System Instead
```python
# Instead of this archived system:
# from simple_moe import MoE
# @moe.expert("analyzer")
# def analyze(data): ...

# Use the unified system:
from backend_moe.core.system import MoESystem
from backend_moe.experts.base import BaseExpert

class AnalyzerExpert(BaseExpert):
    async def process(self, task): ...
```

## 💡 Developer Experience Note
The decorator pattern from this system was highly valued for quick prototyping. Consider implementing similar patterns in the unified system for improved developer experience.

## 📚 Reference
- **Unified Implementation**: `/backend-moe/`
- **Quick Start Guide**: `/backend-moe/README.md`
- **Examples**: `/backend-moe/examples/`
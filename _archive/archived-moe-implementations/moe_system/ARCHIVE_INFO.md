# MoE System - Archive Information

## 📅 Archive Details
- **Archived From**: `/backend/src/moe_system/`
- **Archive Date**: October 2, 2024
- **Reason**: Consolidated into unified backend-moe system

## 🎯 Original Purpose
Production-ready Mixture of Experts system implementing the WHO/HOW/DID IT WORK framework for intelligent task processing with domain-specific automation rates.

## 🔧 Key Features (Archived)
- Domain progression system (medical: 40%, legal: 55%, entertainment: 85%)
- Multi-domain API endpoints
- REST API with domain-specific routes (`/api/v1/tasks/medical`, `/api/v1/tasks/legal`)
- Kubernetes deployment support
- Legacy expert wrapper functionality
- Simple and class-based expert registration
- Custom domain configuration

## 📂 Archived Components
- `core/moe_system.py` - Main system implementation
- `core/who_router.py` - Expert routing logic
- `core/how_aggregator.py` - Result aggregation
- `core/did_it_work_evaluator.py` - Evaluation framework
- `domains/domain_progression.py` - Domain-specific automation
- `deployment/fastapi_server.py` - Production API server
- `utils/simple_client.py` - Client interface

## 🔄 Migration Status
✅ **Core MoE system** migrated to `backend-moe/core/system.py`
✅ **REST API patterns** adopted in `backend-moe/api/endpoints.py`
✅ **Docker deployment** enhanced in `backend-moe/deployment/`
❌ **Domain progression system** needs implementation
❌ **Legacy expert wrapper** needs migration
⚠️ **Kubernetes manifests** partially migrated

## 🚀 Use Unified System Instead
```python
# Instead of this archived system:
# from moe_system import SimpleMoEClient, Expert

# Use the unified system:
from backend_moe.core.system import MoESystem
from backend_moe.api.endpoints import create_moe_app
```

## 📚 Reference
- **Unified Implementation**: `/backend-moe/`
- **API Documentation**: `/backend-moe/README.md`
- **Deployment Guide**: `/backend-moe/deployment/`
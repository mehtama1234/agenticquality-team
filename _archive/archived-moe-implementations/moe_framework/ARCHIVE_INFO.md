# MoE Framework - Archive Information

## 📅 Archive Details
- **Archived From**: `/backend/src/moe_framework/`
- **Archive Date**: October 2, 2024
- **Reason**: Consolidated into unified backend-moe system

## 🎯 Original Purpose
Sophisticated Mixture of Experts implementing the full WHO/HOW/DID IT WORK framework from MoEVision.pdf, designed for simple deployment without complex infrastructure.

## 🔧 Key Features (Archived)
- Multi-factor expert routing (stakes, novelty, speed, trust)
- Domain-specific aggregation strategies
- Progressive automation scaling (85% → 40%)
- Continuous learning and adaptation
- Golden dataset evaluation
- Business impact tracking
- Simple deployment (Docker Compose, not Kubernetes)

## 📂 Archived Components
- `core/system.py` - Main MoE system implementation
- `core/routing.py` - WHO framework routing logic
- `core/aggregation.py` - HOW framework aggregation
- `core/evaluation.py` - DID IT WORK evaluation

## 🔄 Migration Status
✅ **Core functionality** migrated to `backend-moe/core/system.py`
⚠️ **Multi-factor routing** needs implementation in unified system
⚠️ **Progressive automation scaling** needs migration
⚠️ **Golden dataset evaluation** needs enhancement

## 🚀 Use Unified System Instead
```python
# Instead of this archived system:
# from moe_framework import MoESystem

# Use the unified system:
from backend_moe.core.system import MoESystem
from backend_moe.experts.base import BaseExpert
```

## 📚 Reference
- **Unified Implementation**: `/backend-moe/`
- **Migration Guide**: `/archived-moe-implementations/MIGRATION_NOTES.md`
- **Audit Report**: `/MoE_Consolidation_Audit_Report.md`
# Migration Notes for Archived MoE Implementations

## 🔄 Import References That Need Updates

### Critical Import in Production Code
**File**: `/backend/src/orchestration/master_orchestrator.py`
**Line 25**:
```python
# OLD (archived)
from ..agents.moe_experts.guideline_intelligence_orchestrator import GuidelineIntelligenceOrchestratorForComprehensiveAnalysis

# NEW (recommended migration to unified system)
from backend_moe.experts.guideline_intelligence import GuidelineIntelligenceOrchestrator
```

**Action Required**: This import needs to be updated when the guideline intelligence orchestrator is migrated to the unified backend-moe system.

## 📦 Archived Components

### 1. MoE Framework
- **Archived From**: `/backend/src/moe_framework/`
- **Status**: ✅ Fully archived
- **Migration**: Core functionality consolidated in `backend-moe/core/`

### 2. MoE System
- **Archived From**: `/backend/src/moe_system/`
- **Status**: ✅ Fully archived
- **Migration**: API and deployment patterns adopted in `backend-moe/`

### 3. Simple MoE
- **Archived From**: `/backend/src/simple_moe/`
- **Status**: ✅ Fully archived
- **Migration**: Decorator patterns available in unified system

### 4. Agents MoE Experts
- **Archived From**: `/backend/src/agents/moe_experts/`
- **Status**: ⚠️ **Needs migration** - Still referenced by master_orchestrator.py
- **Migration**: Port to `backend-moe/experts/domain_specific/`

### 5. Interface Experts
- **Archived From**: `/backend/src/experts/`
- **Status**: ✅ Fully archived
- **Migration**: Pattern detection consolidated in unified system

## ⚠️ Post-Archive Actions Required

1. **Update master_orchestrator.py import** (Line 25)
2. **Migrate guideline intelligence orchestrator** to unified system
3. **Test all imports** after cleanup
4. **Update documentation** to reference new paths

## 🚀 Recommended Migration Path

```python
# Instead of using archived implementations, use:
from backend_moe.core.system import MoESystem
from backend_moe.experts.base import BaseExpert

# For specialized domain experts, migrate to:
from backend_moe.experts.domain_specific import GuidelineIntelligenceExpert
```

## 📞 Support

If you encounter issues with archived imports:
1. Check this migration guide
2. Reference the main audit report: `MoE_Consolidation_Audit_Report.md`
3. Use the unified backend-moe system for all new development

---
**Last Updated**: October 2, 2024
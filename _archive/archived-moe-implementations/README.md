# Archived MoE Implementations

This directory contains the original MoE implementations that have been consolidated into the unified `backend-moe` system.

## 📅 Archive Date
**Archived**: October 2, 2024

## 🎯 Purpose
These implementations have been preserved for:
- Historical reference
- Feature comparison
- Migration validation
- Research and analysis

## 📂 Archived Systems

### 1. **moe_framework/**
- **Original Path**: `/backend/src/moe_framework/`
- **Description**: Sophisticated MoE with WHO/HOW/DID IT WORK framework
- **Key Features**: Multi-factor routing, domain-specific aggregation, progressive automation scaling

### 2. **moe_system/**
- **Original Path**: `/backend/src/moe_system/`
- **Description**: Production-ready MoE implementing WHO/HOW/DID IT WORK
- **Key Features**: Domain progression system, REST API, Kubernetes deployment

### 3. **simple_moe/**
- **Original Path**: `/backend/src/simple_moe/`
- **Description**: "Dead simple" MoE for quick adoption
- **Key Features**: Decorator-based expert registration, 5-minute quick start

### 4. **agents_moe_experts/**
- **Original Path**: `/backend/src/agents/moe_experts/`
- **Description**: Specialized expert agents for guideline intelligence
- **Key Features**: 7 domain-specific expert agents, quality validation

### 5. **interface_experts/**
- **Original Path**: `/backend/src/experts/`
- **Description**: Pattern detection and interface specification experts
- **Key Features**: Validation and behavioral pattern experts

## 🔄 Consolidation Status

All functionality from these systems has been analyzed and consolidated into the unified **backend-moe** system:

- ✅ **Core Architecture**: Unified in `backend-moe/core/`
- ✅ **Expert Interface**: Standardized in `backend-moe/experts/`
- ✅ **API Layer**: Consolidated in `backend-moe/api/`
- ✅ **Deployment**: Enhanced in `backend-moe/deployment/`
- ⚠️ **Domain Logic**: Some specialized features require migration

See [MoE_Consolidation_Audit_Report.md](../MoE_Consolidation_Audit_Report.md) for detailed analysis.

## 🚀 Migration to Unified System

To use the consolidated system instead of these archived implementations:

```python
# Old way (archived)
from moe_framework import MoESystem as OldMoE
from simple_moe import MoE as SimpleMoE

# New way (unified)
from backend_moe.core.system import MoESystem
from backend_moe.experts.base import BaseExpert
```

## 📚 Reference

- **Unified System**: `/backend-moe/`
- **Documentation**: `/backend-moe/README.md`
- **Examples**: `/backend-moe/examples/`
- **Tests**: `/backend-moe/tests/`

## ⚠️ Important Notes

1. **Do not modify** files in this archive - they are for reference only
2. **All new development** should use the unified `backend-moe` system
3. **Bug fixes and features** should be implemented in the unified system
4. **Migration questions** should reference the audit report

---

**Archive maintained for historical reference and migration validation**
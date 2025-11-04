# Agents MoE Experts - Archive Information

## 📅 Archive Details
- **Archived From**: `/backend/src/agents/moe_experts/`
- **Archive Date**: October 2, 2024
- **Reason**: Consolidated into unified backend-moe system

## 🎯 Original Purpose
Collection of specialized experts that work together to form the Mixture of Experts (MOE) guideline intelligence system. Each agent is an expert in one specific capability with real project learnings.

## 🔧 Key Experts (Archived)

### Extraction Layer Experts
- **QA Manager Persona Expert** - Quality requirements extraction
- **Domain Expert Persona** - Technical requirements extraction

### Data Processing Experts
- **JSON Structure Validator** - Format error prevention (60% impact)
- **Entity Resolution Agent** - Character-actor mapping (40% impact)

### Quality Control Experts
- **Intent Preservation Agent** - Content rewrite quality (25% impact)
- **Rubric Extraction Agent** - Quality criteria automation

### Orchestration Experts
- **Guideline Intelligence Orchestrator** - MOE coordination
- **Compliance Validation Agent** - Contract-compliant validation

## 📂 Archived Components
- `qa_manager_persona_expert.py` - Quality requirements extraction
- `domain_expert_persona.py` - Technical requirements extraction
- `json_structure_validator.py` - Format validation (high impact)
- `entity_resolution_agent.py` - Character-actor mapping
- `intent_preservation_agent.py` - Content quality preservation
- `rubric_extraction_agent.py` - Quality criteria automation
- `guideline_intelligence_orchestrator.py` - MOE coordination
- `compliance_validation_agent.py` - Validation expert

## 🔄 Migration Status
⚠️ **HIGH PRIORITY**: These experts contain critical business logic
❌ **Domain experts** need migration to `backend-moe/experts/domain_specific/`
❌ **Guideline orchestrator** still referenced by `master_orchestrator.py`
❌ **Quality validation logic** needs preservation
❌ **Business impact metrics** need migration

## ⚠️ Critical Dependencies
**BREAKING**: `master_orchestrator.py` still imports:
```python
from ..agents.moe_experts.guideline_intelligence_orchestrator import GuidelineIntelligenceOrchestratorForComprehensiveAnalysis
```
This import has been temporarily disabled and needs migration.

## 🚀 Migration Path
```python
# Target unified system structure:
from backend_moe.experts.domain_specific import (
    QualityExtractionExpert,
    TechnicalRequirementsExpert,
    JSONValidationExpert,
    EntityResolutionExpert,
    IntentPreservationExpert,
    RubricExtractionExpert,
    GuidelineIntelligenceOrchestrator
)
```

## 📊 Business Impact (Preserve in Migration)
- **JSON Structure Validation**: 60% error reduction
- **Entity Resolution**: 40% accuracy improvement
- **Intent Preservation**: 25% quality improvement

## 📚 Reference
- **Migration Notes**: `/archived-moe-implementations/MIGRATION_NOTES.md`
- **Target Location**: `/backend-moe/experts/domain_specific/`
- **Unified Examples**: `/backend-moe/examples/annotation_example.py`
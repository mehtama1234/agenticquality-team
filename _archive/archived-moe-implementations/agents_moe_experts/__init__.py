"""
MOE Experts Package
==================

Collection of specialized experts that work together to form
the Mixture of Experts (MOE) guideline intelligence system.

Architecture follows true MOE pattern with individual specialist agents:
- Each agent is an expert in one specific capability
- Orchestrators coordinate multiple experts for complex tasks
- Router directs requests to appropriate expert clusters
- Memory system enables cross-expert learning

Enhanced with real project learnings from projectanalysis-moe.

## 🎯 **Current Expert Agents:**

### **Extraction Layer Experts:**
✅ QA Manager Persona Expert - Quality requirements extraction
✅ Domain Expert Persona - Technical requirements extraction

### **Data Processing Experts:**
✅ JSON Structure Validator - Format error prevention (60% impact)
✅ Entity Resolution Agent - Character-actor mapping (40% impact)

### **Quality Control Experts:**
✅ Intent Preservation Agent - Content rewrite quality (25% impact)
✅ Rubric Extraction Agent - Quality criteria automation

### **Orchestration Experts:**
✅ Guideline Intelligence Orchestrator - MOE coordination
✅ ValidationAccuracyAgent - Contract-compliant validation

## 🔄 **Next Experts to Build:**
- Compliance Validation Agent
- Quality Gate Enforcement Agent
- Domain Classification Agent
- Quality Prediction Engine
"""

from .qa_manager_persona_expert import QAManagerPersonaExpertForGuidelineQualityExtraction
from .domain_expert_persona import DomainExpertPersonaForTechnicalRequirementsExtraction
from .guideline_intelligence_orchestrator import GuidelineIntelligenceOrchestratorForComprehensiveAnalysis
from .json_structure_validator import JsonStructureValidatorForFormatErrorPrevention
from .entity_resolution_agent import EntityResolutionAgentForCharacterActorMappingInEntertainment
from .intent_preservation_agent import IntentPreservationAgentForContentRewriteQuality
from .rubric_extraction_agent import RubricExtractionAgentForQualityAutomation

__all__ = [
    'QAManagerPersonaExpertForGuidelineQualityExtraction',
    'DomainExpertPersonaForTechnicalRequirementsExtraction',
    'GuidelineIntelligenceOrchestratorForComprehensiveAnalysis',
    'JsonStructureValidatorForFormatErrorPrevention',
    'EntityResolutionAgentForCharacterActorMappingInEntertainment',
    'IntentPreservationAgentForContentRewriteQuality',
    'RubricExtractionAgentForQualityAutomation'
]
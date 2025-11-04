# Backend-MoE Developer Guide: Multi-Domain Multi-Modality Architecture

## Overview

The enhanced Backend-MoE system supports clean separation of concerns, allowing individual developers to focus on specific domain-modality combinations while the system handles coordination automatically.

## Architecture Principles

### 1. **Clean Separation by Domain × Modality Matrix**

```
                 │ Text  │ Video │ Audio │ Image │ Document │
─────────────────┼───────┼───────┼───────┼───────┼──────────┤
Medical          │   ✓   │   ✓   │   ✓   │   ✓   │    ✓     │
Legal            │   ✓   │   ✗   │   ✗   │   ✗   │    ✓     │
Annotation       │   ✓   │   ✓   │   ✓   │   ✓   │    ✗     │
Finance          │   ✓   │   ✗   │   ✗   │   ✗   │    ✓     │
Education        │   ✓   │   ✓   │   ✓   │   ✓   │    ✓     │
Content Mod      │   ✓   │   ✓   │   ✓   │   ✓   │    ✗     │
```

### 2. **Developer Focus Areas**

Each developer/team owns one or more cells in the matrix:
- **Annotation Team**: All annotation domain combinations
- **Medical Team**: Medical × Text, Medical × Image
- **Legal Team**: Legal × Text, Legal × Document
- **Video Specialist**: Video modality across all domains

## How to Implement a New Domain-Modality Combination

### Step 1: Create Domain Processor

```python
# domains/medical/medical_domain.py
from ..base.domain import BaseDomainProcessor, DomainProfile, DomainType

class MedicalDomainProcessor(BaseDomainProcessor):
    def assess_domain_factors(self, task: Task) -> RoutingFactors:
        # Medical-specific routing logic
        patient_data = task.data.get("patient_data", {})
        severity = patient_data.get("severity", "normal")

        # High stakes for critical medical decisions
        stakes = 0.9 if severity == "critical" else 0.7

        # Medical requires high trust
        trust = 0.95

        return RoutingFactors(
            stakes=stakes,
            novelty=0.3,
            speed=0.6 if severity == "critical" else 0.3,
            trust=trust,
            complexity=self._assess_medical_complexity(task),
            cost_sensitivity=0.2  # Cost less important than accuracy
        )

    def validate_expert_selection(self, routing_result: RoutingResult, task: Task) -> bool:
        # Ensure medical experts have required certifications
        for expert in routing_result.selected_experts:
            if not expert.metadata.get("medical_certification"):
                return False
        return True
```

### Step 2: Create Modality Processor

```python
# modalities/text/medical_text_processor.py
from ..base.modality import BaseModalityProcessor

class MedicalTextProcessor(BaseModalityProcessor):
    async def preprocess_input(self, task: Task) -> Dict[str, Any]:
        text = task.data.get("text", "")

        # Medical text preprocessing
        return {
            "text_length": len(text),
            "medical_terminology_density": self._detect_medical_terms(text),
            "privacy_sensitive": self._detect_phi(text),
            "complexity_score": self._assess_text_complexity(text)
        }

    def get_required_expert_capabilities(self, task: Task, preprocessed_data: Dict[str, Any]) -> List[str]:
        capabilities = ["medical_text_analysis", "hipaa_compliance"]

        if preprocessed_data.get("privacy_sensitive"):
            capabilities.append("phi_handling")

        if preprocessed_data.get("medical_terminology_density", 0) > 0.7:
            capabilities.append("specialized_medical_knowledge")

        return capabilities
```

### Step 3: Create Integration

```python
# integrations/medical_text/medical_text_integration.py
from ..base.integration import DomainModalityIntegration, IntegrationProfile

class MedicalTextIntegration(DomainModalityIntegration):
    def __init__(self):
        integration_profile = IntegrationProfile(
            domain_type=DomainType.MEDICAL,
            modality_type=ModalityType.TEXT,
            name="Medical Text Analysis",
            description="HIPAA-compliant medical text processing",
            specialized_capabilities=[
                "medical_nlp",
                "phi_detection",
                "clinical_decision_support",
                "icd_coding"
            ],
            quality_requirements={
                "accuracy": 0.98,
                "privacy_compliance": 1.0,
                "response_time_ms": 5000
            },
            safety_critical=True
        )

        # Initialize with medical-specific processors
        domain_processor = MedicalDomainProcessor(medical_profile)
        modality_processor = MedicalTextProcessor(text_profile)

        super().__init__(domain_processor, modality_processor, integration_profile)

    async def process_medical_text_analysis(self, task: Task) -> Dict[str, Any]:
        # Custom processing pipeline for medical text
        # 1. Privacy screening
        # 2. Medical entity extraction
        # 3. Clinical decision support
        # 4. Compliance validation
        pass
```

### Step 4: Register Integration

```python
# Register in integration_registry.py
def register_medical_text_integration():
    IntegrationRegistry.register_integration(
        domain_type=DomainType.MEDICAL,
        modality_type=ModalityType.TEXT,
        integration_class=MedicalTextIntegration,
        name="Medical Text Analysis",
        description="HIPAA-compliant medical text processing",
        supported_task_types=["diagnosis_assistance", "medical_coding", "clinical_notes"],
        maintainer="medical_team",
        version="1.0.0",
        status="active"
    )
```

## Development Workflow

### For New Developers

1. **Choose Your Focus**: Pick a domain-modality combination from the matrix
2. **Study Existing Examples**: Look at `annotation_video` integration as reference
3. **Implement Your Components**: Follow the 4-step process above
4. **Test Integration**: Use the testing framework to validate
5. **Register and Deploy**: Add to registry and deploy

### Testing Your Integration

```python
# Test your integration
async def test_medical_text_integration():
    # Create test task
    task = Task(
        task_id="test_medical_001",
        task_type=TaskType.ANALYSIS,
        data={
            "text": "Patient presents with chest pain...",
            "patient_data": {"severity": "critical"}
        },
        metadata={"domain": "medical", "modality": "text"}
    )

    # Process with enhanced system
    enhanced_system = EnhancedMoESystem()
    result = await enhanced_system.process_task_enhanced(task)

    # Validate result
    assert result.success
    assert result.metadata["domain"] == "medical"
    assert result.metadata["integration_name"] == "Medical Text Analysis"
```

## Integration Best Practices

### 1. **Domain Expertise**

- **Understand the domain deeply**: Medical requires HIPAA, Legal requires compliance
- **Implement domain-specific validation**: Check certifications, regulatory requirements
- **Use appropriate quality thresholds**: Medical = 99%+, Annotation = 85%+

### 2. **Modality Optimization**

- **Leverage modality characteristics**: Video needs temporal consistency, Text needs NLP
- **Implement efficient preprocessing**: Cache expensive operations
- **Handle modality-specific errors**: Video corruption, audio noise, text encoding

### 3. **Performance Optimization**

```python
# Good: Cache expensive preprocessing
class VideoProcessor:
    def __init__(self):
        self._preprocessing_cache = {}

    async def preprocess_input(self, task: Task) -> Dict[str, Any]:
        video_hash = self._compute_video_hash(task.data["video_path"])

        if video_hash in self._preprocessing_cache:
            return self._preprocessing_cache[video_hash]

        result = await self._expensive_video_analysis(task)
        self._preprocessing_cache[video_hash] = result
        return result
```

### 4. **Quality Assurance**

```python
# Implement comprehensive validation
def validate_medical_result(self, result: TaskResult) -> Dict[str, Any]:
    validation = {"valid": True, "issues": []}

    # Domain-specific checks
    if not self._check_hipaa_compliance(result):
        validation["valid"] = False
        validation["issues"].append("HIPAA compliance violation")

    # Modality-specific checks
    if not self._check_text_quality(result):
        validation["valid"] = False
        validation["issues"].append("Text quality below threshold")

    return validation
```

## Debugging and Monitoring

### 1. **Integration Metrics**

Monitor your integration performance:

```python
# Get integration-specific metrics
enhanced_system = EnhancedMoESystem()
status = enhanced_system.get_enhanced_system_status()

medical_text_stats = status["integration_performance"]["Medical Text Analysis"]
print(f"Success rate: {medical_text_stats['success_rate']:.2%}")
print(f"Avg processing time: {medical_text_stats['avg_processing_time_ms']:.0f}ms")
```

### 2. **Error Handling**

```python
# Robust error handling
def handle_processing_errors(self, task: Task, error: Exception) -> Dict[str, Any]:
    if "hipaa" in str(error).lower():
        return {
            "error_type": "compliance_violation",
            "recovery_suggestions": [
                "Remove PHI from input",
                "Enable privacy protection mode",
                "Route to certified medical expert"
            ]
        }

    return super().handle_processing_errors(task, error)
```

## Advanced Patterns

### 1. **Cross-Domain Learning**

```python
# Share learnings across related domains
class HealthcareDomainProcessor(BaseDomainProcessor):
    def __init__(self):
        super().__init__()
        self.shared_medical_knowledge = MedicalKnowledgeBase()

    def assess_domain_factors(self, task: Task) -> RoutingFactors:
        # Use shared knowledge to improve routing
        similar_cases = self.shared_medical_knowledge.find_similar(task)
        complexity = self._estimate_complexity_from_similar_cases(similar_cases)

        return RoutingFactors(complexity=complexity, ...)
```

### 2. **Multi-Modal Coordination**

```python
# Coordinate across modalities for complex tasks
class MultiModalMedicalIntegration(DomainModalityIntegration):
    async def process_comprehensive_diagnosis(self, task: Task) -> Dict[str, Any]:
        # Process text notes
        text_result = await self.process_medical_text(task)

        # Process medical images
        image_result = await self.process_medical_images(task)

        # Combine insights
        combined_diagnosis = self._combine_multimodal_insights(
            text_result, image_result
        )

        return combined_diagnosis
```

### 3. **Incremental Learning**

```python
# Update integration based on performance
class AdaptiveMedicalIntegration(MedicalTextIntegration):
    async def update_from_feedback(self, task: Task, result: TaskResult, feedback: Dict[str, Any]):
        # Adjust routing thresholds based on feedback
        if feedback.get("accuracy_too_low"):
            self.domain_processor.increase_expert_requirements()

        # Update preprocessing based on new medical terminology
        if feedback.get("new_terminology"):
            self.modality_processor.update_medical_dictionary(feedback["terms"])
```

## Quick Start Template

Use this template to rapidly create new integrations:

```python
# domains/{your_domain}/{your_domain}_processor.py
class YourDomainProcessor(BaseDomainProcessor):
    def assess_domain_factors(self, task: Task) -> RoutingFactors:
        # TODO: Implement domain-specific routing logic
        return RoutingFactors(stakes=0.8, novelty=0.3, speed=0.5, trust=0.9, complexity=0.6, cost_sensitivity=0.4)

    def validate_expert_selection(self, routing_result: RoutingResult, task: Task) -> bool:
        # TODO: Implement domain-specific expert validation
        return True

# modalities/{your_modality}/{your_modality}_processor.py
class YourModalityProcessor(BaseModalityProcessor):
    async def preprocess_input(self, task: Task) -> Dict[str, Any]:
        # TODO: Implement modality-specific preprocessing
        return {"complexity_score": 0.5}

    def get_required_expert_capabilities(self, task: Task, preprocessed_data: Dict[str, Any]) -> List[str]:
        # TODO: Return required capabilities
        return ["your_capability"]

# integrations/{domain}_{modality}/integration.py
class YourIntegration(DomainModalityIntegration):
    def __init__(self):
        # TODO: Configure your integration profile
        integration_profile = IntegrationProfile(
            domain_type=DomainType.YOUR_DOMAIN,
            modality_type=ModalityType.YOUR_MODALITY,
            name="Your Integration Name",
            # ... other config
        )

        super().__init__(domain_processor, modality_processor, integration_profile)
```

## FAQ

**Q: How do I handle domain-specific regulations?**
A: Implement validation in your domain processor's `validate_expert_selection` and `validate_aggregated_result` methods.

**Q: What if my modality requires special hardware?**
A: Specify hardware requirements in your modality profile's `specialized_tools` field and check availability in preprocessing.

**Q: How do I optimize for my specific use case?**
A: Override the integration's `process_task` method with your specialized pipeline while maintaining the base interface.

**Q: Can I reuse components across integrations?**
A: Yes! Create shared base classes in the domain/modality directories and inherit from them.

**Q: How do I handle edge cases specific to my domain-modality combination?**
A: Implement custom error handling in your integration's `handle_processing_errors` method.

## Next Steps

1. Review the annotation_video integration as a complete example
2. Choose your domain-modality focus area
3. Implement following the 4-step process
4. Test thoroughly with domain-specific test cases
5. Monitor performance and iterate based on metrics
6. Share learnings with the team for cross-integration improvements

This architecture ensures that you can focus deeply on your domain expertise while the system handles all the coordination, routing, and aggregation automatically.
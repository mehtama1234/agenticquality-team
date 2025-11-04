# Backend-MoE Folder Structure Organization

## Current Folder Structure with Router/Aggregator/Evaluation Integration

```
backend-moe/
├── core/                                    # Core MoE system components
│   ├── system.py                           # UnifiedMoESystem (base)
│   ├── enhanced_moe_system.py              # Enhanced with domain-modality support
│   ├── integration_registry.py             # Central registry for integrations
│   ├── task.py                             # Task and TaskResult definitions
│   ├── expert.py                           # Expert abstractions
│   ├── config.py                           # MoE configuration
│   └── evaluation_config.py                # Evaluation configuration
│
├── routing/                                 # WHO - Router Components
│   ├── strategies.py                       # Base routing strategies
│   ├── factors.py                          # Routing factors calculation
│   ├── guideline_driven_router.py          # Guideline-driven routing
│   ├── meta_learning_router.py             # Meta-learning router
│   └── enhanced/                           # NEW: Enhanced routing
│       ├── domain_aware_router.py          # Domain-enhanced routing
│       ├── modality_aware_router.py        # Modality-enhanced routing
│       └── integration_router.py           # Full integration routing
│
├── aggregation/                            # HOW - Aggregator Components
│   ├── strategies.py                       # Base aggregation strategies
│   ├── dimension_aware_strategies.py       # Multi-dimensional aggregation
│   └── enhanced/                           # NEW: Enhanced aggregation
│       ├── domain_aware_aggregator.py      # Domain-enhanced aggregation
│       ├── modality_aware_aggregator.py    # Modality-enhanced aggregation
│       └── integration_aggregator.py       # Full integration aggregation
│
├── evaluation/                             # DID IT WORK - Evaluation Components
│   ├── evaluators.py                       # Base evaluators
│   └── enhanced/                           # NEW: Enhanced evaluation
│       ├── domain_aware_evaluator.py       # Domain-enhanced evaluation
│       ├── modality_aware_evaluator.py     # Modality-enhanced evaluation
│       └── integration_evaluator.py        # Full integration evaluation
│
├── domains/                                # Domain-specific logic
│   ├── base/
│   │   └── domain.py                       # BaseDomainProcessor
│   ├── annotation/
│   │   ├── video_annotation_domain.py      # Video annotation domain logic
│   │   ├── text_annotation_domain.py       # Text annotation domain logic
│   │   └── audio_annotation_domain.py      # Audio annotation domain logic
│   ├── medical/
│   │   ├── medical_domain.py               # Medical domain logic
│   │   ├── hipaa_compliance.py             # HIPAA-specific routing/evaluation
│   │   └── clinical_validation.py          # Clinical validation rules
│   ├── legal/
│   │   ├── legal_domain.py                 # Legal domain logic
│   │   ├── compliance_routing.py           # Compliance-based routing
│   │   └── regulatory_evaluation.py        # Regulatory evaluation
│   └── finance/
│       ├── finance_domain.py               # Finance domain logic
│       └── risk_assessment.py              # Risk-based routing/evaluation
│
├── modalities/                             # Modality-specific logic
│   ├── base/
│   │   └── modality.py                     # BaseModalityProcessor
│   ├── video/
│   │   ├── video_processor.py              # Video modality processor
│   │   ├── scene_analysis.py               # Video complexity assessment
│   │   └── quality_metrics.py              # Video quality evaluation
│   ├── text/
│   │   ├── text_processor.py               # Text modality processor
│   │   ├── nlp_analysis.py                 # Text complexity assessment
│   │   └── text_quality.py                 # Text quality evaluation
│   ├── audio/
│   │   ├── audio_processor.py              # Audio modality processor
│   │   ├── audio_analysis.py               # Audio complexity assessment
│   │   └── audio_quality.py                # Audio quality evaluation
│   ├── image/
│   │   ├── image_processor.py              # Image modality processor
│   │   └── image_quality.py                # Image quality evaluation
│   └── document/
│       ├── document_processor.py           # Document modality processor
│       └── document_analysis.py            # Document complexity assessment
│
├── integrations/                           # Domain × Modality combinations
│   ├── base/
│   │   └── integration.py                  # DomainModalityIntegration base
│   ├── annotation_video/
│   │   ├── annotation_video_integration.py # Complete video annotation pipeline
│   │   ├── routing_config.py               # Video annotation routing rules
│   │   ├── aggregation_config.py           # Video annotation aggregation rules
│   │   └── evaluation_config.py            # Video annotation evaluation rules
│   ├── medical_text/
│   │   ├── medical_text_integration.py     # Medical text processing pipeline
│   │   ├── hipaa_routing.py                # HIPAA-compliant routing
│   │   ├── clinical_aggregation.py         # Clinical consensus aggregation
│   │   └── safety_evaluation.py            # Medical safety evaluation
│   ├── legal_document/
│   │   ├── legal_document_integration.py   # Legal document processing
│   │   ├── compliance_routing.py           # Compliance-based routing
│   │   ├── regulatory_aggregation.py       # Regulatory aggregation
│   │   └── risk_evaluation.py              # Legal risk evaluation
│   └── finance_text/
│       ├── finance_text_integration.py     # Financial text analysis
│       ├── risk_routing.py                 # Risk-based routing
│       ├── portfolio_aggregation.py        # Portfolio aggregation
│       └── performance_evaluation.py       # Financial performance evaluation
│
├── examples/                               # Usage examples
│   ├── annotation_video_example.py         # Video annotation example
│   ├── medical_text_example.py             # Medical text example
│   └── integration_examples/               # Integration-specific examples
│
├── tests/                                  # Test organization
│   ├── unit/
│   │   ├── test_routing/                   # Router tests
│   │   ├── test_aggregation/               # Aggregator tests
│   │   ├── test_evaluation/                # Evaluator tests
│   │   ├── test_domains/                   # Domain processor tests
│   │   ├── test_modalities/                # Modality processor tests
│   │   └── test_integrations/              # Integration tests
│   └── integration/
│       ├── test_annotation_video.py        # End-to-end video annotation tests
│       ├── test_medical_text.py            # End-to-end medical text tests
│       └── test_cross_domain.py            # Cross-domain integration tests
│
├── api/                                    # API layer
│   ├── routers/
│   │   ├── integration_router.py           # Integration-specific endpoints
│   │   ├── routing_router.py               # Router management endpoints
│   │   ├── aggregation_router.py           # Aggregator management endpoints
│   │   └── evaluation_router.py            # Evaluation management endpoints
│   └── main.py                             # FastAPI app with integration support
│
└── monitoring/                             # Monitoring and metrics
    ├── integration_metrics.py              # Integration-specific metrics
    ├── routing_metrics.py                  # Router performance metrics
    ├── aggregation_metrics.py              # Aggregator performance metrics
    └── evaluation_metrics.py               # Evaluator performance metrics
```

## Component Organization Details

### 1. Router Organization (WHO)

**Base Components** (existing):
```
routing/
├── strategies.py              # BaseRoutingStrategy, FactorBasedRouting, etc.
├── factors.py                 # RoutingFactors, RoutingFactorsCalculator
├── guideline_driven_router.py # Guideline-based routing
└── meta_learning_router.py    # Learning-based routing
```

**Enhanced Components** (new):
```
routing/enhanced/
├── domain_aware_router.py     # Adds domain-specific routing logic
├── modality_aware_router.py   # Adds modality-specific complexity assessment
└── integration_router.py      # Combines base + domain + modality routing
```

**Domain-Specific Router Config**:
```
domains/medical/
├── medical_domain.py          # assess_domain_factors(), customize_routing_strategy()
└── hipaa_compliance.py        # HIPAA-specific routing requirements

domains/annotation/
└── video_annotation_domain.py # Video annotation routing (crowd scenes, behavior)
```

**Modality-Specific Router Config**:
```
modalities/video/
├── video_processor.py         # assess_processing_complexity()
└── scene_analysis.py          # Video complexity factors

modalities/text/
└── nlp_analysis.py            # Text complexity assessment
```

### 2. Aggregator Organization (HOW)

**Base Components** (existing):
```
aggregation/
├── strategies.py              # BaseAggregationStrategy, WeightedVoting, etc.
└── dimension_aware_strategies.py # Multi-dimensional aggregation
```

**Enhanced Components** (new):
```
aggregation/enhanced/
├── domain_aware_aggregator.py # Domain-specific aggregation rules
├── modality_aware_aggregator.py # Modality-specific combination logic
└── integration_aggregator.py  # Full integration aggregation
```

**Domain-Specific Aggregation Config**:
```
domains/annotation/
└── video_annotation_domain.py # customize_aggregation_strategy() - IoU, temporal consistency

domains/medical/
└── medical_domain.py          # Medical consensus requirements, unanimous for critical
```

**Modality-Specific Aggregation Logic**:
```
modalities/video/
└── video_processor.py         # aggregate_multimodal_results() - bbox matching, tracking

modalities/text/
└── text_processor.py          # Text-specific aggregation - sentiment, entity combination
```

**Integration-Specific Aggregation**:
```
integrations/annotation_video/
└── aggregation_config.py      # Video annotation aggregation rules
   # - IoU thresholds: 0.85
   # - Temporal consistency: 0.95
   # - Behavior voting: weighted by accuracy
```

### 3. Evaluation Organization (DID IT WORK)

**Base Components** (existing):
```
evaluation/
└── evaluators.py              # MoEEvaluator, base evaluation logic
```

**Enhanced Components** (new):
```
evaluation/enhanced/
├── domain_aware_evaluator.py  # Domain-specific validation
├── modality_aware_evaluator.py # Modality-specific quality metrics
└── integration_evaluator.py   # Full integration evaluation
```

**Domain-Specific Evaluation**:
```
domains/medical/
├── medical_domain.py          # validate_aggregated_result() - HIPAA compliance
└── clinical_validation.py     # Medical-specific quality checks

domains/annotation/
└── video_annotation_domain.py # get_domain_specific_metrics() - annotation quality
```

**Modality-Specific Evaluation**:
```
modalities/video/
├── video_processor.py         # calculate_quality_metrics() - bbox precision, tracking
└── quality_metrics.py         # Video-specific quality assessment

modalities/text/
└── text_quality.py            # Text quality metrics - coherence, completeness
```

**Integration-Specific Evaluation**:
```
integrations/annotation_video/
└── evaluation_config.py       # Video annotation evaluation rules
   # - bbox_iou: 0.85
   # - temporal_consistency: 0.95
   # - behavior_accuracy: 0.90
   # - client_acceptance_rate: 0.96
```

## Integration Flow in Code

### Example: Video Annotation Processing

```python
# 1. Task arrives
task = Task(data={"video_path": "security.mp4"}, task_type=TaskType.VIDEO_ANNOTATION)

# 2. Integration Registry routes to appropriate integration
integration = IntegrationRegistry.route_task_to_integration(task)
# → Returns AnnotationVideoIntegration

# 3. Enhanced Router (WHO)
from routing.enhanced.integration_router import IntegrationRouter
router = IntegrationRouter()
routing_result = await router.route_with_integration(task, integration)
# Uses: base routing + annotation domain factors + video modality complexity

# 4. Task Execution
expert_results = await execute_with_experts(routing_result.selected_experts, task)

# 5. Enhanced Aggregator (HOW)
from aggregation.enhanced.integration_aggregator import IntegrationAggregator
aggregator = IntegrationAggregator()
aggregated_result = await aggregator.aggregate_with_integration(
    task, expert_results, integration
)
# Uses: base aggregation + annotation domain rules + video modality logic

# 6. Enhanced Evaluator (DID IT WORK)
from evaluation.enhanced.integration_evaluator import IntegrationEvaluator
evaluator = IntegrationEvaluator()
evaluation_result = await evaluator.evaluate_with_integration(
    task, aggregated_result, integration
)
# Uses: base evaluation + annotation domain validation + video modality metrics
```

## File Dependencies

### Router Dependencies
```
routing/enhanced/integration_router.py
├── imports routing/strategies.py          # Base routing strategies
├── imports domains/*/domain.py            # Domain-specific routing factors
├── imports modalities/*/processor.py      # Modality complexity assessment
└── imports integrations/*/integration.py  # Integration-specific routing
```

### Aggregator Dependencies
```
aggregation/enhanced/integration_aggregator.py
├── imports aggregation/strategies.py      # Base aggregation strategies
├── imports domains/*/domain.py            # Domain aggregation rules
├── imports modalities/*/processor.py      # Modality combination logic
└── imports integrations/*/integration.py  # Integration-specific aggregation
```

### Evaluator Dependencies
```
evaluation/enhanced/integration_evaluator.py
├── imports evaluation/evaluators.py       # Base evaluation
├── imports domains/*/domain.py            # Domain validation
├── imports modalities/*/processor.py      # Modality quality metrics
└── imports integrations/*/integration.py  # Integration validation
```

## Developer Workflow

### Adding a New Integration

1. **Create domain processor** in `domains/your_domain/`
2. **Create modality processor** in `modalities/your_modality/`
3. **Create integration** in `integrations/your_domain_your_modality/`
4. **Register integration** in `core/integration_registry.py`
5. **Enhanced components automatically pick up** domain + modality logic

### Modifying Router/Aggregator/Evaluator

1. **Base changes**: Edit `routing/strategies.py`, `aggregation/strategies.py`, `evaluation/evaluators.py`
2. **Domain-specific changes**: Edit `domains/your_domain/domain.py`
3. **Modality-specific changes**: Edit `modalities/your_modality/processor.py`
4. **Integration-specific changes**: Edit `integrations/your_combination/integration.py`

This organization ensures clean separation while maintaining the sophisticated router/aggregator/evaluator logic that makes your system powerful.
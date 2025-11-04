# Router, Aggregator, and Evaluation Integration with Domain-Modality Architecture

## Overview

The existing Router, Aggregator, and Evaluation components become **enhanced and specialized** through domain-modality combinations, while maintaining the core WHO/HOW/DID IT WORK framework.

## Architecture Flow

```
Task Input
    ↓
[Integration Registry] ← Determines domain+modality
    ↓
[Enhanced Router] ← Domain factors + Modality complexity
    ↓
[Expert Selection] ← Domain validation + Modality capabilities
    ↓
[Task Execution] ← Multiple experts work in parallel
    ↓
[Enhanced Aggregator] ← Domain rules + Modality-specific combination
    ↓
[Enhanced Evaluator] ← Domain validation + Modality quality metrics
    ↓
Final Result + Learning Updates
```

## 1. Enhanced Router (WHO gets more sophisticated)

### Base Router + Domain Enhancement + Modality Enhancement

```python
class EnhancedRouter:
    def __init__(self):
        self.base_router = UnifiedRouter()  # Your existing router
        self.domain_enhancers = {}  # Domain-specific enhancements
        self.modality_enhancers = {}  # Modality-specific enhancements

    async def route_task(self, task: Task) -> RoutingResult:
        # 1. Base routing analysis
        base_factors = self.base_router.assess_routing_factors(task)

        # 2. Get domain-modality integration
        integration = IntegrationRegistry.route_task_to_integration(task)

        if integration:
            # 3. Enhance with domain factors
            domain_factors = integration.domain_processor.assess_domain_factors(task)

            # 4. Enhance with modality complexity
            preprocessed_data = await integration.modality_processor.preprocess_input(task)
            modality_complexity = integration.modality_processor.assess_processing_complexity(
                task, preprocessed_data
            )

            # 5. Combine all factors
            enhanced_factors = self._combine_routing_factors(
                base_factors, domain_factors, modality_complexity
            )

            # 6. Get enhanced expert requirements
            base_capabilities = self.base_router.get_required_capabilities(task)
            domain_capabilities = integration.domain_processor.get_domain_capabilities(task)
            modality_capabilities = integration.modality_processor.get_required_expert_capabilities(
                task, preprocessed_data
            )

            all_capabilities = base_capabilities + domain_capabilities + modality_capabilities

            # 7. Route with enhanced criteria
            routing_result = await self.base_router.route_with_enhanced_criteria(
                task, enhanced_factors, all_capabilities
            )

            # 8. Domain validation of expert selection
            if not integration.domain_processor.validate_expert_selection(routing_result, task):
                # Re-route with stricter criteria
                routing_result = await self._reroute_with_stricter_criteria(task, integration)

            # 9. Customize routing strategy
            domain_customizations = integration.domain_processor.customize_routing_strategy(
                routing_result.strategy_used.value, task, routing_result.selected_experts
            )

            # 10. Apply customizations
            final_routing_result = integration.customize_routing_for_integration(
                routing_result, task, preprocessed_data
            )

            return final_routing_result

        else:
            # Fallback to base router
            return await self.base_router.route_task(task)
```

### Concrete Example: Video Annotation Routing

```python
# Video annotation task
task = Task(
    data={
        "video_path": "security_footage.mp4",
        "person_count": 7,  # Crowded scene
        "occlusion_level": 0.6,  # Heavy occlusion
        "behavior_clarity": "ambiguous"
    }
)

# Router enhancement flow:

# 1. Base router factors:
base_factors = RoutingFactors(
    stakes=0.7,      # Medium stakes
    complexity=0.5,  # Base complexity
    trust=0.8        # Standard trust
)

# 2. Domain enhancement (Annotation):
domain_factors = annotation_domain.assess_domain_factors(task)
# → stakes=0.8 (higher for annotation accuracy)
# → trust=0.9 (high trust for quality)
# → complexity=0.7 (crowded scene increases complexity)

# 3. Modality enhancement (Video):
video_complexity = video_processor.assess_processing_complexity(task, preprocessed)
# → complexity=0.8 (heavy occlusion + ambiguous behavior)

# 4. Combined factors:
enhanced_factors = RoutingFactors(
    stakes=0.8,      # From domain
    complexity=0.8,  # Max of domain + modality
    trust=0.9        # From domain
)

# 5. Enhanced capabilities required:
base_caps = ["data_annotation"]
domain_caps = ["video_annotation", "behavior_classification"]
modality_caps = ["crowded_scene_handling", "occlusion_analysis"]
# → total: ["data_annotation", "video_annotation", "behavior_classification",
#           "crowded_scene_handling", "occlusion_analysis"]

# 6. Expert selection:
# → Routes to senior video annotators with crowded scene specialization
# → Requires behavior analysis expertise
# → AI agent confidence threshold raised due to ambiguous behavior
```

## 2. Enhanced Aggregator (HOW gets more sophisticated)

### Base Aggregator + Domain Rules + Modality-Specific Combination

```python
class EnhancedAggregator:
    def __init__(self):
        self.base_aggregator = UnifiedAggregator()  # Your existing aggregator

    async def aggregate_results(self, task: Task, expert_results: List[TaskResult]) -> AggregationResult:
        # 1. Base aggregation
        base_result = await self.base_aggregator.aggregate_expert_results(expert_results)

        # 2. Get domain-modality integration
        integration = IntegrationRegistry.route_task_to_integration(task)

        if integration:
            # 3. Apply domain-specific aggregation rules
            domain_customizations = integration.domain_processor.customize_aggregation_strategy(
                base_result.strategy_used, task, expert_results
            )

            # 4. Apply modality-specific aggregation
            modality_aggregation = integration.modality_processor.aggregate_multimodal_results(
                task, expert_results
            )

            # 5. Combine domain + modality + base aggregation
            enhanced_result = integration.aggregate_results_for_integration(
                task, expert_results, base_result
            )

            return enhanced_result

        else:
            return base_result
```

### Concrete Example: Video Annotation Aggregation

```python
# Multiple expert results for video annotation
expert_results = [
    # Expert 1: Senior annotator
    TaskResult(result={
        "bboxes": [{"x": 100, "y": 100, "width": 50, "height": 100, "confidence": 0.95}],
        "behavior": "suspicious_looking"
    }),

    # Expert 2: AI agent
    TaskResult(result={
        "bboxes": [{"x": 102, "y": 98, "width": 48, "height": 102, "confidence": 0.87}],
        "behavior": "normal"
    }),

    # Expert 3: Junior annotator
    TaskResult(result={
        "bboxes": [{"x": 99, "y": 101, "width": 51, "height": 99, "confidence": 0.82}],
        "behavior": "unclear"
    })
]

# Aggregation enhancement flow:

# 1. Base aggregation:
base_result = weighted_voting(expert_results, expert_weights)

# 2. Domain enhancement (Annotation):
domain_rules = {
    "bbox_aggregation": {
        "method": "weighted_iou_average",
        "iou_threshold": 0.7,  # From annotation system
        "temporal_consistency_required": True
    },
    "behavior_aggregation": {
        "method": "weighted_voting",
        "escalate_on_disagreement": True,  # Ambiguous behavior → escalate
        "confidence_threshold": 0.85
    }
}

# 3. Modality enhancement (Video):
modality_rules = {
    "bbox_matching": "iou_based",  # Match bboxes across experts using IoU
    "temporal_consistency": "enforce",  # Ensure tracking consistency
    "coordinate_averaging": "weighted_by_confidence"
}

# 4. Combined aggregation:
# → Bbox coordinates: Weighted average based on IoU matching
# → Final bbox: x=100.2, y=99.8, width=49.7, height=100.3
# → Behavior: Escalated to senior expert due to disagreement
# → Temporal tracking: Enforced across frames
```

## 3. Enhanced Evaluator (DID IT WORK gets more sophisticated)

### Base Evaluator + Domain Validation + Modality Quality Metrics

```python
class EnhancedEvaluator:
    def __init__(self):
        self.base_evaluator = UnifiedEvaluator()  # Your existing evaluator

    async def evaluate_result(self, task: Task, final_result: TaskResult,
                            aggregation_result: AggregationResult) -> EvaluationResult:
        # 1. Base evaluation
        base_evaluation = await self.base_evaluator.evaluate_task_result(
            task, final_result, aggregation_result
        )

        # 2. Get domain-modality integration
        integration = IntegrationRegistry.route_task_to_integration(task)

        if integration:
            # 3. Domain-specific validation
            domain_validation = integration.domain_processor.validate_aggregated_result(
                aggregation_result, task
            )

            # 4. Modality-specific quality metrics
            modality_validation = await integration.modality_processor.validate_expert_output(
                task, final_result
            )
            modality_metrics = integration.modality_processor.calculate_quality_metrics(
                task, final_result
            )

            # 5. Integration-specific comprehensive validation
            integration_validation = await integration.validate_integration_result(
                task, final_result, aggregation_result
            )

            # 6. Combine all evaluations
            enhanced_evaluation = EvaluationResult(
                overall_success=all([
                    base_evaluation.success,
                    domain_validation.get("valid", False),
                    modality_validation.get("valid", False),
                    integration_validation.get("validation_passed", False)
                ]),
                quality_score=integration_validation["quality_metrics"]["overall"],
                domain_metrics=domain_validation.get("quality_scores", {}),
                modality_metrics=modality_metrics,
                base_metrics=base_evaluation.metrics,
                recommendations=integration_validation.get("recommendations", []),
                learning_updates=self._generate_learning_updates(
                    task, final_result, integration_validation
                )
            )

            return enhanced_evaluation

        else:
            return base_evaluation
```

### Concrete Example: Video Annotation Evaluation

```python
# Final aggregated result
final_result = TaskResult(result={
    "bboxes": [{"x": 100.2, "y": 99.8, "width": 49.7, "height": 100.3, "confidence": 0.91}],
    "person_tracks": [{"id": "person_1", "frames": [...], "consistency": 0.94}],
    "behaviors": [{"person_id": "person_1", "behavior": "suspicious_looking", "confidence": 0.88}]
})

# Evaluation enhancement flow:

# 1. Base evaluation:
base_metrics = {
    "confidence": 0.91,
    "processing_time": 25000,
    "expert_agreement": 0.67
}

# 2. Domain evaluation (Annotation):
domain_validation = {
    "bbox_quality": 0.89,      # IoU with ground truth
    "temporal_consistency": 0.94,  # Tracking consistency
    "behavior_accuracy": 0.88,     # Behavior classification quality
    "annotation_completeness": 0.96
}

# 3. Modality evaluation (Video):
modality_metrics = {
    "bbox_precision": 0.91,
    "frame_coverage": 0.95,
    "tracking_accuracy": 0.94,
    "video_quality_score": 0.87
}

# 4. Integration evaluation:
integration_validation = {
    "validation_passed": True,
    "quality_metrics": {
        "overall": 0.91,
        "client_acceptance_predicted": 0.94,
        "first_time_right_rate": 0.84
    },
    "recommendations": [
        "Behavior classification confidence could be improved",
        "Consider additional training for ambiguous scenarios"
    ]
}

# 5. Learning updates:
learning_updates = {
    "expert_weight_updates": {
        "senior_annotator_001": +0.02,  # Performed well
        "ai_agent_video": -0.01,        # Lower confidence than expected
        "junior_annotator_003": +0.01   # Consistent performance
    },
    "routing_threshold_updates": {
        "ambiguous_behavior_threshold": "tighten",  # Route more to experts
        "crowded_scene_confidence": "maintain"
    },
    "quality_threshold_updates": {
        "behavior_confidence_minimum": 0.90  # Raise from 0.85
    }
}
```

## Integration Points

### 1. **Router → Aggregator**
```python
# Router passes enhanced routing context to aggregator
routing_result = enhanced_router.route_task(task)
aggregation_result = enhanced_aggregator.aggregate_results(
    task,
    expert_results,
    routing_context=routing_result.execution_plan
)
```

### 2. **Aggregator → Evaluator**
```python
# Aggregator passes aggregation metadata to evaluator
aggregation_result = enhanced_aggregator.aggregate_results(task, expert_results)
evaluation_result = enhanced_evaluator.evaluate_result(
    task,
    final_result,
    aggregation_result  # Contains aggregation strategy, confidence, weights used
)
```

### 3. **Evaluator → Router (Learning Loop)**
```python
# Evaluator feedback updates router thresholds
evaluation_result = enhanced_evaluator.evaluate_result(...)

# Update router based on evaluation
for update in evaluation_result.learning_updates["routing_threshold_updates"]:
    enhanced_router.update_threshold(update.threshold, update.direction)

# Update aggregator based on evaluation
for update in evaluation_result.learning_updates["aggregation_weight_updates"]:
    enhanced_aggregator.update_expert_weight(update.expert_id, update.delta)
```

## Key Benefits of This Integration

### 1. **Specialized Excellence**
- **Router**: Becomes domain-aware (medical stakes vs annotation stakes) and modality-aware (video complexity vs text complexity)
- **Aggregator**: Uses domain rules (medical consensus vs annotation IoU) and modality logic (temporal consistency for video)
- **Evaluator**: Applies domain validation (HIPAA compliance) and modality metrics (bbox precision)

### 2. **Maintained Generality**
- **Core framework** (WHO/HOW/DID IT WORK) stays the same
- **Base components** still work for non-integrated use cases
- **Fallback logic** ensures system always works

### 3. **Continuous Learning**
- **Domain-specific learning**: Medical routing improves separately from legal routing
- **Modality-specific learning**: Video processing optimizes independently of text
- **Cross-integration learning**: Insights from medical-video inform legal-video

### 4. **Developer Productivity**
- **Domain experts** enhance routing without understanding video processing
- **Modality experts** optimize aggregation without understanding medical workflows
- **Integration developers** combine both without rebuilding core components

## Summary

Your existing Router, Aggregator, and Evaluator become **supercharged** through domain-modality combinations:

- **Router**: Base factors + Domain factors + Modality complexity → Sophisticated expert selection
- **Aggregator**: Base strategies + Domain rules + Modality logic → Sophisticated result combination
- **Evaluator**: Base metrics + Domain validation + Modality quality → Sophisticated quality assessment

The beauty is that each component becomes specialized for each use case while maintaining the clean WHO/HOW/DID IT WORK abstraction that makes the system understandable and maintainable.
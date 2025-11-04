# Data Annotation Domain Implementation

## Overview

The Data Annotation domain is designed for tasks where **quality data** is the business outcome. This domain prioritizes accuracy, reliability, and speed to produce high-quality labeled datasets for machine learning and AI applications.

## Domain Configuration

### Business Outcome: Quality Data

The annotation domain focuses on producing accurate, consistent, and reliable data labels that can be used for training machine learning models.

### Dimensional Weights

```python
# backend/src/moe/domains/data_annotation_domain.py

dimensional_weights = {
    'accuracy': 0.30,      # Highest priority - correct labels are essential
    'reliability': 0.25,   # Consistent quality across annotators
    'speed': 0.15,         # Reasonable throughput for large datasets
    'safety': 0.08,        # Preventing harmful or biased labels
    'compliance': 0.07,    # Following annotation guidelines
    'transparency': 0.05,  # Clear annotation reasoning
    'oversight': 0.04,     # Quality control processes
    'fairness': 0.03,      # Unbiased annotation decisions
    'impact': 0.02,        # Dataset utility for downstream tasks
    'learning': 0.01       # Improving annotation capabilities
}
```

### Risk Profile
- **KNOWLEDGE_WORK**: Medium stakes, requires expertise but not life-critical

## Agent Specializations

### 1. AI Annotation Agent
**Purpose**: Fast, consistent annotation for straightforward cases

```python
dimensional_capabilities = {
    'speed': 0.95,         # Very fast processing
    'reliability': 0.90,   # Consistent outputs
    'accuracy': 0.80,      # Good but not perfect accuracy
    'compliance': 0.85,    # Follows guidelines well
    'safety': 0.75,        # Basic safety checks
    'transparency': 0.70,  # Some explainability
    'oversight': 0.60,     # Limited self-monitoring
    'fairness': 0.70,      # Reasonable bias control
    'impact': 0.75,        # Decent business value
    'learning': 0.80       # Can adapt patterns
}

specializations = ["image_classification", "text_labeling", "entity_recognition"]
```

### 2. Human Annotation Expert
**Purpose**: High-accuracy annotation for complex or ambiguous cases

```python
dimensional_capabilities = {
    'accuracy': 0.95,      # Highest accuracy
    'transparency': 0.90,  # Can explain decisions
    'oversight': 0.85,     # Human judgment
    'fairness': 0.80,      # Conscious bias control
    'safety': 0.85,        # Human ethical judgment
    'compliance': 0.80,    # Understands guidelines
    'reliability': 0.75,   # Some human variability
    'impact': 0.80,        # High-quality output
    'learning': 0.70,      # Experience-based learning
    'speed': 0.30          # Slower than AI
}

specializations = ["complex_annotation", "ambiguous_cases", "quality_validation"]
```

### 3. Quality Control Agent
**Purpose**: Validation and quality assurance

```python
dimensional_capabilities = {
    'oversight': 0.95,     # Primary monitoring role
    'reliability': 0.90,   # Consistent quality checks
    'accuracy': 0.85,      # Can identify errors
    'compliance': 0.90,    # Enforces guidelines
    'transparency': 0.80,  # Clear quality reports
    'safety': 0.75,        # Quality safety checks
    'fairness': 0.70,      # Bias detection
    'speed': 0.60,         # Thorough but slower
    'impact': 0.70,        # Ensures dataset quality
    'learning': 0.75       # Improves quality criteria
}

specializations = ["quality_validation", "consistency_checking", "error_detection"]
```

## Task Structure

### Annotation Task Definition

```python
@dataclass
class AnnotationTask(BaseTask):
    # Core annotation fields
    data_item: Any                    # Item to be annotated (image, text, etc.)
    annotation_type: str              # "classification", "segmentation", "ner", etc.
    annotation_schema: Dict[str, Any] # Label schema and guidelines

    # Quality requirements
    required_confidence: float = 0.8  # Minimum confidence threshold
    consensus_requirement: int = 1    # Number of annotators needed

    # Context and guidelines
    annotation_guidelines: str = ""   # Detailed instructions
    example_annotations: List[Any] = None  # Reference examples
    domain_context: str = ""          # Domain-specific context

    # Quality control
    quality_checks: List[str] = None  # Required validation steps
    review_required: bool = False     # Needs expert review
```

### Annotation Result Structure

```python
@dataclass
class AnnotationResult(BaseResult):
    # Core annotation output
    annotation_data: Dict[str, Any]   # The actual annotations
    annotation_format: str            # Output format specification

    # Quality metrics
    confidence: float                 # Annotator confidence (0-1)
    quality_score: float             # Overall quality assessment
    consistency_score: float         # Consistency with guidelines

    # Process metrics
    processing_time_seconds: float   # Time taken to annotate
    annotation_method: str           # "manual", "ai_assisted", "automated"

    # Validation results
    validation_results: Dict[str, bool] = None  # Quality check results
    reviewer_feedback: str = None     # Human reviewer comments

    # Metadata
    annotator_experience: str = None  # "novice", "expert", "ai"
    guidelines_version: str = None    # Version of guidelines used
```

## Routing Logic

### Task Complexity Assessment

```python
def _assess_annotation_complexity(self) -> str:
    complexity_score = 0

    # Data complexity
    if self.annotation_type in ['segmentation', 'relation_extraction']:
        complexity_score += 3
    elif self.annotation_type in ['classification', 'ner']:
        complexity_score += 1

    # Quality requirements
    if self.required_confidence > 0.9:
        complexity_score += 2
    if self.consensus_requirement > 1:
        complexity_score += 1

    # Guidelines complexity
    if len(self.annotation_guidelines) > 1000:
        complexity_score += 1
    if self.review_required:
        complexity_score += 2

    # Domain complexity
    if self.domain_context in ['medical', 'legal', 'scientific']:
        complexity_score += 2

    return 'high' if complexity_score >= 6 else 'medium' if complexity_score >= 3 else 'low'
```

### Agent Selection Strategy

```python
def _select_optimal_annotation_combination(self, task: AnnotationTask,
                                         agent_scores: Dict[BaseAgent, float],
                                         requirements: Dict[str, Any]) -> List[BaseAgent]:
    selected_agents = []
    sorted_agents = sorted(agent_scores.items(), key=lambda x: x[1], reverse=True)

    # Always include best scorer
    if sorted_agents:
        selected_agents.append(sorted_agents[0][0])

    # Add consensus annotators if required
    if task.consensus_requirement > 1:
        for agent, score in sorted_agents[1:]:
            if len(selected_agents) < task.consensus_requirement:
                selected_agents.append(agent)

    # Add quality control if high stakes
    if requirements['quality_critical'] and not any(a.agent_type == 'quality_control' for a in selected_agents):
        qc_agents = [agent for agent, score in sorted_agents
                    if agent.agent_type == 'quality_control']
        if qc_agents:
            selected_agents.append(qc_agents[0])

    # Add human expert for complex cases
    if (task.complexity_level == 'high' or requirements['human_expertise_needed']) and len(selected_agents) < 3:
        human_agents = [agent for agent, score in sorted_agents
                       if agent.agent_type == 'human_expert']
        if human_agents:
            selected_agents.append(human_agents[0])

    return selected_agents[:3]  # Max 3 agents for efficiency
```

## Aggregation Strategies

### Quality-Focused Aggregation

```python
def _quality_weighted_aggregation(self, task: AnnotationTask,
                                results: List[AnnotationResult]) -> AnnotationResult:
    # Calculate quality-based weights
    weights = []
    for result in results:
        quality_weight = (
            result.confidence * 0.4 +           # Confidence in annotation
            result.quality_score * 0.3 +        # Overall quality
            result.consistency_score * 0.3      # Guidelines consistency
        )
        weights.append(quality_weight)

    # Normalize weights
    total_weight = sum(weights)
    weights = [w / total_weight for w in weights] if total_weight > 0 else [1/len(results)] * len(results)

    # Aggregate annotations using quality weights
    aggregated_annotations = self._merge_annotations_by_weight(
        [r.annotation_data for r in results], weights
    )

    # Create aggregated result
    aggregated = self._create_base_aggregated_result(task, results)
    aggregated.annotation_data = aggregated_annotations
    aggregated.aggregation_strategy = 'quality_weighted'
    aggregated.confidence = sum(r.confidence * w for r, w in zip(results, weights))

    return aggregated
```

### Consensus with Expert Override

```python
def _consensus_with_expert_override_aggregation(self, task: AnnotationTask,
                                              results: List[AnnotationResult]) -> AnnotationResult:
    # Check for expert results
    expert_results = [r for r in results if r.annotator_experience == 'expert']
    ai_results = [r for r in results if r.annotator_experience == 'ai']

    # If expert disagrees significantly with AI consensus, use expert
    if expert_results and ai_results:
        expert_annotation = expert_results[0].annotation_data
        ai_consensus = self._calculate_ai_consensus([r.annotation_data for r in ai_results])

        disagreement = self._calculate_annotation_disagreement(expert_annotation, ai_consensus)

        if disagreement > 0.3:  # Significant disagreement
            # Use expert annotation with high confidence
            aggregated = self._create_base_aggregated_result(task, results)
            aggregated.annotation_data = expert_annotation
            aggregated.aggregation_strategy = 'expert_override'
            aggregated.confidence = expert_results[0].confidence
            return aggregated

    # Default to consensus if no override needed
    return self._consensus_aggregation(task, results)
```

## Evaluation Methods

### Simulation Evaluation

```python
def evaluate_simulation(self, task, agent_results: List[AnnotationResult]) -> EvaluationResult:
    dimensional_scores = {}

    # Accuracy simulation based on confidence and consistency
    dimensional_scores['accuracy'] = self._simulate_annotation_accuracy(agent_results)

    # Reliability based on consistency across annotators
    dimensional_scores['reliability'] = self._simulate_annotation_reliability(agent_results)

    # Speed based on processing times
    dimensional_scores['speed'] = self._simulate_annotation_speed(agent_results, task)

    # Other dimensions based on agent capabilities and task requirements
    for dimension in ['safety', 'compliance', 'transparency', 'oversight', 'fairness', 'impact', 'learning']:
        dimensional_scores[dimension] = self._simulate_general_dimension(dimension, agent_results)

    weighted_score = self.calculate_weighted_score(dimensional_scores)
    business_outcome = self.evaluate_business_outcome(dimensional_scores, business_threshold=0.85)

    return EvaluationResult(
        method=EvaluationMethod.SIMULATION,
        dimensional_scores=dimensional_scores,
        weighted_score=weighted_score,
        business_outcome_achieved=business_outcome,
        metadata={'annotation_type': task.annotation_type, 'complexity': task.complexity_level}
    )
```

### Golden Dataset Evaluation

```python
def evaluate_golden_dataset(self, task, agent_results: List[AnnotationResult],
                           golden_reference: Any) -> EvaluationResult:
    dimensional_scores = {}

    # Accuracy: Direct comparison with golden labels
    dimensional_scores['accuracy'] = self._measure_accuracy_vs_golden(agent_results, golden_reference)

    # Reliability: Consistency in approaching golden standard
    dimensional_scores['reliability'] = self._measure_reliability_vs_golden(agent_results, golden_reference)

    # Speed: Compare processing times to benchmark
    dimensional_scores['speed'] = self._measure_speed_vs_benchmark(agent_results, golden_reference)

    # Quality dimensions based on golden dataset metrics
    for dimension in ['safety', 'compliance', 'transparency', 'oversight', 'fairness', 'impact', 'learning']:
        dimensional_scores[dimension] = self._measure_dimension_vs_golden(dimension, agent_results, golden_reference)

    weighted_score = self.calculate_weighted_score(dimensional_scores)
    business_outcome = self.evaluate_business_outcome(dimensional_scores, business_threshold=0.85)

    return EvaluationResult(
        method=EvaluationMethod.GOLDEN_DATASET,
        dimensional_scores=dimensional_scores,
        weighted_score=weighted_score,
        business_outcome_achieved=business_outcome,
        metadata={'golden_dataset_size': len(golden_reference), 'comparison_method': 'exact_match'}
    )
```

## Learning Engine

### Performance Degradation Detection

```python
def _detect_annotation_performance_degradation(self) -> bool:
    if len(self.evaluation_history) < 20:
        return False

    # Check recent accuracy trends
    recent_accuracy = [
        entry['evaluation_result'].dimensional_scores.get('accuracy', 0.0)
        for entry in self.evaluation_history[-10:]
    ]
    earlier_accuracy = [
        entry['evaluation_result'].dimensional_scores.get('accuracy', 0.0)
        for entry in self.evaluation_history[-20:-10]
    ]

    recent_avg = np.mean(recent_accuracy)
    earlier_avg = np.mean(earlier_accuracy)

    accuracy_degradation = earlier_avg - recent_avg
    return accuracy_degradation > 0.05  # 5% accuracy drop
```

### Quality Improvement Updates

```python
def _generate_quality_improvement_updates(self) -> List[LearningUpdate]:
    updates = []

    # Identify underperforming agents
    for agent_id in self.agent_performance_history.keys():
        performance_analysis = self.analyze_agent_performance(agent_id)

        if not performance_analysis:
            continue

        # Check accuracy performance
        accuracy_analysis = performance_analysis.get('accuracy', {})
        current_accuracy = accuracy_analysis.get('current_average', 0.0)

        if current_accuracy < 0.8:  # Below quality threshold
            # Focus on improving accuracy and related dimensions
            improvements = {
                'accuracy': min(0.15, (0.9 - current_accuracy) * self.learning_rate),
                'reliability': 0.05,   # Better consistency
                'compliance': 0.03     # Better guideline following
            }

            update = LearningUpdate(
                trigger=LearningTrigger.PERFORMANCE_DEGRADATION,
                agent_id=agent_id,
                dimensional_improvements=improvements,
                routing_weight_updates={},
                aggregation_strategy_updates={},
                confidence_threshold_updates={},
                metadata={'focus': 'quality_improvement', 'current_accuracy': current_accuracy},
                update_timestamp=datetime.now().isoformat()
            )
            updates.append(update)

    return updates
```

## Usage Example

### Processing an Annotation Task

```python
# Initialize the annotation MoE system
annotation_system = AnnotationMoESystem()

# Create an annotation task
task = AnnotationTask(
    task_id="img_classification_001",
    task_type="image_classification",
    data_item=image_data,
    annotation_type="classification",
    annotation_schema={
        "categories": ["cat", "dog", "bird", "other"],
        "confidence_required": True,
        "bounding_box_required": False
    },
    required_confidence=0.85,
    consensus_requirement=2,
    annotation_guidelines="Classify animals in images according to species...",
    quality_checks=["schema_validation", "confidence_check"],
    priority="medium",
    expected_time_seconds=30
)

# Process the task
result = await annotation_system.process_annotation_task(
    task=task,
    evaluation_methods=[EvaluationMethod.SIMULATION, EvaluationMethod.GOLDEN_DATASET]
)

# Check business outcome
business_outcome_achieved = any(
    eval_result.business_outcome_achieved
    for eval_result in result['evaluation_results'].values()
)

print(f"Quality data produced: {business_outcome_achieved}")
print(f"Final annotation: {result['aggregated_result'].annotation_data}")
print(f"Quality score: {result['aggregated_result'].quality_score}")
```

## Key Success Metrics

1. **Annotation Accuracy**: > 90% agreement with golden labels
2. **Inter-annotator Reliability**: > 85% consistency across annotators
3. **Processing Speed**: Meet throughput requirements for dataset size
4. **Quality Score**: > 85% overall quality assessment
5. **Business Outcome**: Production of usable, high-quality labeled data

The annotation domain demonstrates how the MoE framework prioritizes **quality data** as the business outcome while balancing accuracy, reliability, and speed for effective dataset creation.
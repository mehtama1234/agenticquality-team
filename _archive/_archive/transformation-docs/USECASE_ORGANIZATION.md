# Use Case-Based Organization: A Cleaner Approach

## Why Use Case Organization is Better

### Current Matrix Approach Problems:
❌ **Scattered logic**: Video annotation logic spread across 3 files
❌ **Complex dependencies**: Domain + Modality + Integration coordination
❌ **Developer confusion**: Where do I put new video annotation features?
❌ **Testing complexity**: Need to test across multiple components
❌ **Deployment complexity**: Changes require coordination across folders

### Use Case Approach Benefits:
✅ **Self-contained**: Everything for video annotation in one place
✅ **Easy onboarding**: New developer finds all video annotation code together
✅ **Simple testing**: Test entire use case in isolation
✅ **Independent deployment**: Deploy video annotation without affecting medical
✅ **Clear ownership**: One team owns the entire video annotation use case

## Proposed Use Case Organization

```
backend-moe/
├── core/                                    # Shared infrastructure
│   ├── system.py                           # Base MoE system
│   ├── router.py                           # Base router (WHO)
│   ├── aggregator.py                       # Base aggregator (HOW)
│   ├── evaluator.py                        # Base evaluator (DID IT WORK)
│   ├── task.py                             # Task definitions
│   └── expert.py                           # Expert abstractions
│
├── usecases/                               # 🆕 All use cases here
│   ├── video_annotation/                   # Complete video annotation use case
│   │   ├── __init__.py
│   │   ├── video_annotation_usecase.py     # Main use case class
│   │   ├── router.py                       # Video annotation routing (WHO)
│   │   ├── aggregator.py                   # Video annotation aggregation (HOW)
│   │   ├── evaluator.py                    # Video annotation evaluation (DID IT WORK)
│   │   ├── processors.py                   # Video + annotation processing logic
│   │   ├── config.py                       # Video annotation configuration
│   │   ├── metrics.py                      # Video annotation metrics
│   │   ├── tests/                          # Use case-specific tests
│   │   │   ├── test_video_annotation.py
│   │   │   ├── test_router.py
│   │   │   ├── test_aggregator.py
│   │   │   └── test_evaluator.py
│   │   └── examples/                       # Use case examples
│   │       └── security_footage_example.py
│   │
│   ├── medical_text_analysis/              # Complete medical text use case
│   │   ├── medical_text_usecase.py
│   │   ├── router.py                       # Medical text routing
│   │   ├── aggregator.py                   # Medical text aggregation
│   │   ├── evaluator.py                    # Medical text evaluation
│   │   ├── processors.py                   # Medical + text processing
│   │   ├── hipaa_compliance.py             # HIPAA-specific logic
│   │   ├── config.py
│   │   └── tests/
│   │
│   ├── legal_document_review/              # Complete legal document use case
│   │   ├── legal_document_usecase.py
│   │   ├── router.py                       # Legal document routing
│   │   ├── aggregator.py                   # Legal document aggregation
│   │   ├── evaluator.py                    # Legal document evaluation
│   │   ├── processors.py                   # Legal + document processing
│   │   ├── compliance_rules.py             # Regulatory compliance
│   │   ├── config.py
│   │   └── tests/
│   │
│   ├── audio_transcription/                # Complete audio transcription use case
│   │   ├── audio_transcription_usecase.py
│   │   ├── router.py                       # Audio transcription routing
│   │   ├── aggregator.py                   # Audio transcription aggregation
│   │   ├── evaluator.py                    # Audio transcription evaluation
│   │   ├── processors.py                   # Audio processing + transcription
│   │   ├── config.py
│   │   └── tests/
│   │
│   └── image_classification/               # Complete image classification use case
│       ├── image_classification_usecase.py
│       ├── router.py                       # Image classification routing
│       ├── aggregator.py                   # Image classification aggregation
│       ├── evaluator.py                    # Image classification evaluation
│       ├── processors.py                   # Image processing + classification
│       ├── config.py
│       └── tests/
│
├── shared/                                 # Shared utilities across use cases
│   ├── video_utils.py                      # Video processing utilities
│   ├── text_utils.py                       # Text processing utilities
│   ├── audio_utils.py                      # Audio processing utilities
│   ├── quality_metrics.py                  # Common quality metrics
│   └── validation.py                       # Common validation logic
│
├── registry/                               # Use case registry and discovery
│   ├── usecase_registry.py                 # Register and discover use cases
│   └── routing.py                          # Route tasks to use cases
│
├── api/                                    # API layer
│   ├── main.py                             # FastAPI app
│   └── routers/
│       ├── video_annotation.py             # Video annotation endpoints
│       ├── medical_text.py                 # Medical text endpoints
│       └── legal_document.py               # Legal document endpoints
│
├── monitoring/                             # System monitoring
│   ├── usecase_metrics.py                  # Per-use-case metrics
│   └── performance_tracking.py             # Performance across use cases
│
└── examples/                               # System-wide examples
    ├── multi_usecase_example.py           # Using multiple use cases
    └── custom_usecase_example.py           # Creating custom use cases
```

## Example: Video Annotation Use Case (Self-Contained)

### Main Use Case Class
```python
# usecases/video_annotation/video_annotation_usecase.py
from ..core.base_usecase import BaseUseCase

class VideoAnnotationUseCase(BaseUseCase):
    """Complete video annotation use case with all specialized logic"""

    def __init__(self):
        super().__init__(
            usecase_id="video_annotation",
            name="Video Annotation Pipeline",
            description="Security footage annotation with behavior detection"
        )

        # Use case-specific components
        self.router = VideoAnnotationRouter()
        self.aggregator = VideoAnnotationAggregator()
        self.evaluator = VideoAnnotationEvaluator()
        self.processor = VideoAnnotationProcessor()

    async def process(self, task: Task) -> TaskResult:
        """Complete video annotation pipeline"""

        # 1. Video preprocessing and complexity assessment
        processed_video = await self.processor.preprocess_video(task)

        # 2. Intelligent routing based on video characteristics
        routing_result = await self.router.route_video_annotation_task(
            task, processed_video
        )

        # 3. Multi-pass annotation execution
        annotation_results = await self._execute_multi_pass_annotation(
            task, routing_result
        )

        # 4. Sophisticated result aggregation
        aggregated_result = await self.aggregator.aggregate_video_annotations(
            task, annotation_results
        )

        # 5. Comprehensive quality validation
        validation_result = await self.evaluator.validate_video_annotation(
            task, aggregated_result
        )

        # 6. Learning loop updates
        await self._update_performance_weights(task, validation_result)

        return TaskResult(
            task_id=task.task_id,
            success=validation_result["passed"],
            result=aggregated_result,
            confidence=validation_result["quality_score"],
            metadata={
                "usecase": "video_annotation",
                "automation_rate": routing_result["automation_rate"],
                "quality_metrics": validation_result["metrics"]
            }
        )
```

### Specialized Router
```python
# usecases/video_annotation/router.py
class VideoAnnotationRouter:
    """Specialized router for video annotation tasks"""

    def __init__(self):
        self.complexity_thresholds = {
            "simple": 0.3,
            "moderate": 0.6,
            "complex": 0.8
        }

    async def route_video_annotation_task(self, task: Task, processed_video: Dict) -> RoutingResult:
        """Route based on video annotation complexity"""

        # Assess video annotation complexity
        complexity = self._assess_video_annotation_complexity(processed_video)

        # Route based on complexity and specializations
        if complexity < self.complexity_thresholds["simple"]:
            return self._route_to_ai_agents(task)
        elif complexity < self.complexity_thresholds["moderate"]:
            return self._route_to_junior_annotators(task)
        else:
            return self._route_to_senior_annotators(task)

    def _assess_video_annotation_complexity(self, processed_video: Dict) -> float:
        """Video annotation specific complexity assessment"""
        person_count = processed_video.get("person_count", 1)
        occlusion_level = processed_video.get("occlusion_level", 0.0)
        behavior_clarity = processed_video.get("behavior_clarity", "clear")

        complexity = 0.0

        # Person count factor
        if person_count > 5:
            complexity += 0.4  # Crowded scene
        elif person_count > 2:
            complexity += 0.2

        # Occlusion factor
        complexity += occlusion_level * 0.3

        # Behavior clarity factor
        if behavior_clarity == "ambiguous":
            complexity += 0.3
        elif behavior_clarity == "unclear":
            complexity += 0.1

        return min(1.0, complexity)
```

### Specialized Aggregator
```python
# usecases/video_annotation/aggregator.py
class VideoAnnotationAggregator:
    """Specialized aggregator for video annotation results"""

    def __init__(self):
        self.bbox_iou_threshold = 0.85
        self.temporal_consistency_threshold = 0.95

    async def aggregate_video_annotations(self, task: Task, annotation_results: List[TaskResult]) -> Dict:
        """Aggregate video annotation results with specialized logic"""

        # Extract results by annotation pass
        bbox_results = self._extract_bbox_results(annotation_results)
        tracking_results = self._extract_tracking_results(annotation_results)
        behavior_results = self._extract_behavior_results(annotation_results)

        # Specialized aggregation for each component
        aggregated_bboxes = self._aggregate_bboxes_with_iou(bbox_results)
        aggregated_tracks = self._aggregate_tracks_with_temporal_consistency(tracking_results)
        aggregated_behaviors = self._aggregate_behaviors_with_weighted_voting(behavior_results)

        return {
            "bboxes": aggregated_bboxes,
            "person_tracks": aggregated_tracks,
            "behaviors": aggregated_behaviors,
            "aggregation_metadata": {
                "bbox_iou_threshold": self.bbox_iou_threshold,
                "temporal_consistency": self._calculate_temporal_consistency(aggregated_tracks),
                "behavior_confidence": self._calculate_behavior_confidence(aggregated_behaviors)
            }
        }
```

### Specialized Evaluator
```python
# usecases/video_annotation/evaluator.py
class VideoAnnotationEvaluator:
    """Specialized evaluator for video annotation quality"""

    async def validate_video_annotation(self, task: Task, aggregated_result: Dict) -> Dict:
        """Comprehensive video annotation quality validation"""

        validation_result = {
            "passed": True,
            "quality_score": 0.0,
            "metrics": {},
            "issues": [],
            "recommendations": []
        }

        # Validate bounding boxes
        bbox_validation = self._validate_bboxes(aggregated_result.get("bboxes", []))
        validation_result["metrics"]["bbox_quality"] = bbox_validation["score"]

        # Validate temporal tracking
        tracking_validation = self._validate_temporal_tracking(aggregated_result.get("person_tracks", []))
        validation_result["metrics"]["tracking_quality"] = tracking_validation["score"]

        # Validate behavior classifications
        behavior_validation = self._validate_behaviors(aggregated_result.get("behaviors", []))
        validation_result["metrics"]["behavior_quality"] = behavior_validation["score"]

        # Calculate overall quality
        quality_scores = [
            bbox_validation["score"],
            tracking_validation["score"],
            behavior_validation["score"]
        ]
        validation_result["quality_score"] = sum(quality_scores) / len(quality_scores)

        # Check if validation passed
        validation_result["passed"] = validation_result["quality_score"] >= 0.90

        # Generate recommendations
        if not validation_result["passed"]:
            validation_result["recommendations"] = self._generate_improvement_recommendations(
                bbox_validation, tracking_validation, behavior_validation
            )

        return validation_result
```

## Benefits of Use Case Organization

### 1. **Developer Productivity**
```python
# Everything for video annotation in one place
from usecases.video_annotation import VideoAnnotationUseCase

usecase = VideoAnnotationUseCase()
result = await usecase.process(video_task)
```

### 2. **Easy Testing**
```python
# Test entire video annotation use case
class TestVideoAnnotation:
    def test_simple_video_annotation(self):
        # Test complete pipeline

    def test_complex_crowded_scene(self):
        # Test complex scenarios

    def test_behavior_detection(self):
        # Test behavior classification
```

### 3. **Independent Deployment**
```python
# Deploy only video annotation use case
docker build -t video-annotation usecases/video_annotation/
kubectl apply -f video-annotation-deployment.yaml
```

### 4. **Clear Team Ownership**
- **Video Annotation Team** owns `usecases/video_annotation/`
- **Medical Text Team** owns `usecases/medical_text_analysis/`
- **Legal Team** owns `usecases/legal_document_review/`

### 5. **Simple Use Case Registry**
```python
# registry/usecase_registry.py
class UseCaseRegistry:
    _usecases = {
        "video_annotation": VideoAnnotationUseCase,
        "medical_text": MedicalTextUseCase,
        "legal_document": LegalDocumentUseCase
    }

    @classmethod
    def get_usecase(cls, task: Task) -> BaseUseCase:
        # Simple routing to appropriate use case
        if "video" in task.data and "annotation" in task.task_type:
            return cls._usecases["video_annotation"]()
        elif "medical" in task.metadata:
            return cls._usecases["medical_text"]()
        # etc.
```

## Migration from Current Structure

### Easy Migration Path:
1. **Create use case folder** (e.g., `usecases/video_annotation/`)
2. **Move existing code**:
   - `domains/annotation/video_annotation_domain.py` → `usecases/video_annotation/router.py` (parts)
   - `modalities/video/video_processor.py` → `usecases/video_annotation/processors.py` (parts)
   - `integrations/annotation_video/annotation_video_integration.py` → `usecases/video_annotation/video_annotation_usecase.py`
3. **Refactor into specialized components** (router, aggregator, evaluator)
4. **Update imports and registry**

### Backward Compatibility:
```python
# Keep existing structure working during migration
class LegacyIntegrationAdapter:
    def route_to_usecase(self, task: Task):
        # Route legacy integration calls to new use case structure
        if task matches video_annotation:
            return VideoAnnotationUseCase().process(task)
```

## Conclusion: Use Case Organization is Much Better

✅ **Simpler**: Everything for video annotation in one folder
✅ **Clearer**: One team owns one use case completely
✅ **Faster development**: No cross-folder coordination needed
✅ **Easier testing**: Test complete use case in isolation
✅ **Better deployment**: Deploy use cases independently
✅ **Cleaner code**: No complex domain+modality matrix

**Recommendation**: Organize by use case, with shared utilities for common functionality (video processing, text analysis, etc.). This is much more practical and maintainable than the domain×modality matrix approach.
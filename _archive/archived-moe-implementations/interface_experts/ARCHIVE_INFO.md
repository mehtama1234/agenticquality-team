# Interface Experts - Archive Information

## 📅 Archive Details
- **Archived From**: `/backend/src/experts/`
- **Archive Date**: October 2, 2024
- **Reason**: Consolidated into unified backend-moe system

## 🎯 Original Purpose
Pattern detection and interface specification experts for guideline analysis and annotation projects.

## 🔧 Key Experts (Archived)

### Pattern Detection Experts
- **ValidationPatternExpert** - Validation pattern recognition
- **BehavioralPatternExpert** - Behavioral pattern analysis
- **TrainingPatternExpert** - Training pattern identification
- **ImplicitPatternExpert** - Implicit pattern detection

### Interface Specification Experts
- **DataCollectionExpertForGuidelineAnalysis** - Guideline data collection
- **DataCollectionRequirementsForAnnotationProjects** - Annotation requirements

## 📂 Archived Components
- `pattern_detection/` - Pattern detection expert implementations
- `interface_specification/` - Interface specification experts
  - `annotation_interface_expert.py`
  - `data_collection_expert.py`
  - `data_output_expert.py`
  - `data_preparation_expert.py`
  - `data_ingestion_expert.py`

## 🔄 Migration Status
✅ **Pattern detection concepts** migrated to `backend-moe/experts/base.py`
✅ **Interface patterns** adopted in unified expert interface
⚠️ **Specific pattern algorithms** may need selective migration
⚠️ **Data collection logic** partially migrated to examples

## 🚀 Use Unified System Instead
```python
# Instead of archived experts:
# from experts.pattern_detection import ValidationPatternExpert

# Use the unified system:
from backend_moe.experts.base import BaseExpert
from backend_moe.examples.annotation_example import (
    ContentClassificationExpert,
    QualityAssessmentExpert
)
```

## 🔄 Consolidated Functionality
The core concepts from these experts have been consolidated into:
- **Content Classification** in annotation examples
- **Quality Assessment** in evaluation framework
- **Pattern Recognition** in semantic routing
- **Data Collection** in storage repositories

## 📚 Reference
- **Unified Implementation**: `/backend-moe/`
- **Pattern Recognition**: `/backend-moe/routing/routers.py`
- **Quality Assessment**: `/backend-moe/evaluation/evaluators.py`
- **Examples**: `/backend-moe/examples/annotation_example.py`
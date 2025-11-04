# Development Workflow - Team Implementation Guide

## 🎯 Day-by-Day Implementation Plan

This guide walks your team through implementing a new use case from start to finish.

### **Day 1: Setup & Planning**

#### **Morning: Environment Setup**
```bash
# 1. Clone and setup
git clone <your-repo>
cd backend-moe

# 2. Create your domain
cd use-cases/
cp -r template/ your-domain-name/
cd your-domain-name/

# 3. Configure your domain
vim config.py  # Update domain settings
vim README.md  # Update domain description
```

#### **Afternoon: Domain Configuration**
1. **Update `config.py`**:
   - Change `DOMAIN_NAME` from "template"
   - Set `DOMAIN_STAKES` (low/medium/high/critical)
   - Configure quality thresholds
   - Set performance targets

2. **Define Domain Requirements**:
   - What types of tasks will you handle?
   - What quality standards matter?
   - What are your performance goals?

3. **Plan Your Components**:
   - What workers do you need?
   - What quality checks are important?
   - How will you package results?

### **Day 2: Core Implementation**

#### **Morning: Implement Work Router**
File: `02-route_work/domain_person_finder.py`

```python
# Key areas to customize:
async def _analyze_job_requirements(self, job_description):
    # YOUR DOMAIN LOGIC HERE
    pass

def _assess_job_complexity(self, job_description):
    # Define what makes jobs complex in your domain
    pass

def _extract_required_skills(self, job_description):
    # What skills are needed for your domain tasks?
    pass
```

**Test your router**:
```bash
cd 02-route_work/
python domain_person_finder.py  # Run the test at bottom of file
```

#### **Afternoon: Implement Main Worker**
File: `03-do_work/domain_specialist.py`

```python
# Key areas to customize:
async def _process_domain_task(self, data, context):
    # YOUR CORE PROCESSING LOGIC HERE
    pass

def _validate_domain_input(self, data):
    # What inputs are valid for your domain?
    pass

async def _assess_domain_confidence(self, data, output):
    # How confident are you in your results?
    pass
```

**Test your worker**:
```bash
cd 03-do_work/
python domain_specialist.py  # Run the test at bottom of file
```

### **Day 3: Quality & Testing**

#### **Morning: Implement Quality Checker**
File: `04-check_quality/domain_work_quality_checker.py`

```python
# Key areas to customize:
async def _check_domain_specific_quality(self, work_result, original_request):
    # What quality dimensions matter for your domain?
    pass

async def _validate_domain_accuracy(self, work_result, original_request):
    # How do you check if results are accurate?
    pass

async def _check_domain_specific_pass_criteria(self, overall_score, quality_dimensions):
    # What must pass for your domain to accept results?
    pass
```

#### **IMPORTANT: Set Up Validation Loops**
🎯 **Essential for Production**: Set up validation loops using the 3-tier architecture:

**Step 1: Copy Validation Templates**
```bash
# Copy validation templates to your domain
cp -r template/07-validation_loops/ your-domain/07-validation_loops/

# Rename to your domain
cd your-domain/07-validation_loops/
mv domain_golden_dataset_template.py your_domain_golden_dataset_manager.py
```

**Step 2: Import Shared Infrastructure**
```python
# Use shared system metrics (all domains use this)
from backend_moe.validation_loops.system_performance_metrics import SystemPerformanceMetrics, SystemMetric

# Use shared base contracts (ensures consistency)
from backend_moe.validation_loops.validation_base_contracts import BaseGoldenDatasetManager
```

**Step 3: Implement Domain-Specific Logic**
```python
# In your_domain_golden_dataset_manager.py
class YourDomainGoldenDatasetManager(BaseGoldenDatasetManager):
    def __init__(self):
        super().__init__(domain_name="your-domain")

    def get_domain_specific_difficulty_categories(self) -> List[str]:
        # Define what makes tasks difficult in YOUR domain
        return ["simple", "complex", "expert"]  # Customize for your domain

    def _calculate_domain_accuracy(self, worker_result, expected_output) -> float:
        # Implement accuracy calculation specific to your domain
        pass
```

**Step 4: Create Domain Orchestrator**
```python
# In your_domain_validation_orchestrator.py
from backend_moe.validation_loops.validation_base_contracts import ValidationLoopOrchestrator

class YourDomainValidationOrchestrator:
    def __init__(self):
        self.orchestrator = ValidationLoopOrchestrator("your-domain")
        # Register your domain-specific components
```

See `template/07-validation_loops/validation_integration_guide.md` for complete setup instructions.

#### **Afternoon: End-to-End Testing**
Create `tests/test_integration.py`:

```python
import asyncio
from ..config import get_domain_config
from ..02-route_work.domain_person_finder import DomainPersonFinder
from ..03-do_work.domain_specialist import DomainSpecialist
from ..04-check_quality.domain_work_quality_checker import DomainWorkQualityChecker

async def test_full_workflow():
    # Test complete workflow: route -> process -> validate
    pass

if __name__ == "__main__":
    asyncio.run(test_full_workflow())
```

### **Day 4: Integration & Polish**

#### **Morning: Result Packaging**
File: `06-package_results/domain_result_packager.py`

```python
class DomainResultPackager:
    def package_for_client(self, results, client_requirements):
        # How do you format results for your clients?
        pass
```

#### **Afternoon: API Integration**
File: `01-get_requests/domain_request_handler.py`

```python
from fastapi import APIRouter
router = APIRouter(prefix=f"/api/{DOMAIN_NAME}")

@router.post("/process")
async def process_domain_request(request_data):
    # Handle incoming client requests
    pass
```

### **Day 5: Documentation & Deployment**

#### **Morning: Documentation**
1. Update `README.md` with your domain specifics
2. Document each component's README files
3. Create usage examples
4. Update API documentation

#### **Afternoon: Integration Testing**
```bash
# Test with shared system
cd ../../
python -m pytest use-cases/your-domain/tests/

# Test API endpoints
curl -X POST "http://localhost:8000/api/your-domain/process" \
     -H "Content-Type: application/json" \
     -d '{"task_type": "test", "data": "sample"}'
```

## 🔧 Key Implementation Patterns

### **Pattern 1: Inherit from Base Classes**
```python
# Always inherit from crystal clear base classes
from backend_moe.src.routing.person_finder import PersonFinder
from backend_moe.src.quality.work_quality_checker import WorkQualityChecker
from agents.contracts.base_contract import AgentContract

class YourRouter(PersonFinder):  # ✅ Good
class YourQualityChecker(WorkQualityChecker):  # ✅ Good
class YourWorker(AgentContract):  # ✅ Good
```

### **Pattern 2: Use Domain Configuration**
```python
# Always use your domain config
from ..config import get_domain_config, get_quality_thresholds

class YourComponent:
    def __init__(self):
        self.domain_config = get_domain_config()
        self.quality_thresholds = get_quality_thresholds()
```

### **Pattern 3: Handle Errors Gracefully**
```python
# Always return structured results
try:
    result = await self.process_something(data)
    return ProcessingResult(success=True, output=result, confidence=0.9)
except Exception as e:
    return ProcessingResult(
        success=False,
        output={"error": str(e)},
        confidence=0.0,
        requires_human_review=True
    )
```

### **Pattern 4: Implement Required Methods**
Each base class has required methods you must implement:

**PersonFinder**:
- `find_best_person_for_job()`
- `_analyze_job_requirements()`

**WorkQualityChecker**:
- `check_if_work_is_good_enough()`
- `_evaluate_quality_dimensions()`

**AgentContract**:
- `process_request()`
- `validate_input()`

## 🧪 Testing Strategy

### **Unit Tests** (test individual components)
```bash
# Test your router
python 02-route_work/domain_person_finder.py

# Test your worker
python 03-do_work/domain_specialist.py

# Test your quality checker
python 04-check_quality/domain_work_quality_checker.py
```

### **Integration Tests** (test component interaction)
```bash
# Test domain workflow
python tests/test_integration.py

# Test with shared system
python -m pytest tests/
```

### **End-to-End Tests** (test complete system)
```bash
# Test API endpoints
curl -X POST "http://localhost:8000/api/your-domain/health"

# Test full workflow
python test_complete_workflow.py
```

## 🚨 Common Issues & Solutions

### **Issue 1: Import Errors**
```
ModuleNotFoundError: No module named 'backend_moe'
```
**Solution**: Install in development mode:
```bash
cd ../../
pip install -e .
```

### **Issue 2: Configuration Warnings**
```
Configuration Warnings: Please change DOMAIN_NAME from 'template'
```
**Solution**: Update your `config.py`:
```python
DOMAIN_NAME = "your-actual-domain"  # Not "template"
TEAM_LEAD = "your-name"  # Not "team-lead-name"
```

### **Issue 3: Quality Checks Failing**
```
QualityError: Work does not meet quality standards
```
**Solution**: Check your quality thresholds in `config.py`:
```python
QUALITY_CONFIG = {
    "min_confidence": 0.70,  # Lower if too strict
    "human_review_threshold": 0.60
}
```

### **Issue 4: Worker Not Found**
```
RoutingError: No workers available for domain
```
**Solution**: Register your worker:
```python
# In your worker's metadata
@property
def metadata(self):
    return {
        "domains": [self.domain_name, "general"],  # Include "general"
        "capabilities": ["your_capability"]
    }
```

## 🤝 Team Collaboration

### **Code Reviews**
- Focus on domain-specific logic quality
- Ensure error handling is robust
- Verify configuration is complete
- Check test coverage

### **Integration Points**
- Coordinate API endpoint paths
- Align quality standards across domains
- Share common utilities
- Document cross-domain dependencies

### **Deployment Coordination**
- Test domain independently first
- Then test with shared system
- Deploy to staging environment
- Monitor metrics and performance

## 📊 Success Metrics

### **Day 1 Success**: ✅ Configuration Complete
- [ ] Domain name and settings configured
- [ ] README updated with domain description
- [ ] Team setup and oriented

### **Day 2 Success**: ✅ Core Components Working
- [ ] Router successfully routes test jobs
- [ ] Worker processes test data successfully
- [ ] Basic error handling working

### **Day 3 Success**: ✅ Quality & Testing Complete
- [ ] Quality checker validates results
- [ ] Integration tests passing
- [ ] Error cases handled gracefully

### **Day 4 Success**: ✅ Full Integration
- [ ] API endpoints responding
- [ ] Results properly packaged
- [ ] Performance meets targets

### **Day 5 Success**: ✅ Production Ready
- [ ] Documentation complete
- [ ] All tests passing
- [ ] Monitoring and logging working
- [ ] Team confident in system

## 🎯 Next Steps After Implementation

1. **Monitor Performance**: Track metrics and optimize
2. **Gather Feedback**: Get user feedback and iterate
3. **Scale Workers**: Add more specialized workers as needed
4. **Improve Quality**: Refine quality standards based on results
5. **Share Learnings**: Document patterns for other teams

---

**Remember**: Start simple, test early, and iterate based on real usage!
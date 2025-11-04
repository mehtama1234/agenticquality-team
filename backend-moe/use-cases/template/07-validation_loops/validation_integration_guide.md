# 🔄 Validation Loops Integration Guide

## 🎯 How to Integrate Validation Loops into Your Domain

This guide shows you exactly how to add validation loops to your domain implementation. Follow these steps during **Day 3 of your 5-day implementation**.

## 📋 Prerequisites

Before adding validation loops, ensure you have:
- ✅ Completed basic domain implementation (router, worker, quality checker)
- ✅ Basic integration tests working
- ✅ Domain configuration properly set up

## 🏗️ Step-by-Step Integration

### **Step 1: Copy Validation Loop Templates**

```bash
# Copy all validation templates to your domain
cp -r use-cases/template/07-validation_loops/ use-cases/your-domain/07-validation_loops/

# Rename template files to your domain
cd use-cases/your-domain/07-validation_loops/
mv domain_golden_dataset_template.py your_domain_golden_dataset_manager.py
mv domain_client_tracker_template.py your_domain_client_acceptance_tracker.py
mv domain_model_tracker_template.py your_domain_model_performance_tracker.py
mv domain_threshold_learner_template.py your_domain_threshold_learner.py
```

### **Step 2: Customize for Your Domain**

#### **A. Golden Dataset Manager**
Edit `your_domain_golden_dataset_manager.py`:

```python
# Update class name and domain specifics
class YourDomainGoldenDatasetManager(BaseGoldenDatasetManager):
    def __init__(self):
        super().__init__(domain_name="your-domain")  # Replace with your domain

    def get_domain_specific_difficulty_categories(self) -> List[str]:
        # Define what makes tasks difficult in YOUR domain
        return ["simple", "moderate", "complex", "expert"]

        # Examples by domain:
        # Security video: ["single_person", "crowded_scene", "poor_lighting", "multiple_objects"]
        # Medical: ["routine_checkup", "complex_diagnosis", "rare_condition", "emergency"]
        # Finance: ["standard_trade", "complex_derivative", "high_risk", "regulatory_compliance"]

    def _calculate_domain_accuracy(self, worker_result: Dict, expected_output: Dict) -> float:
        # Implement accuracy calculation specific to your domain
        # For video: IoU of bounding boxes
        # For medical: diagnosis accuracy score
        # For finance: prediction accuracy
        pass
```

#### **B. Client Acceptance Tracker**
Edit `your_domain_client_acceptance_tracker.py`:

```python
class YourDomainClientAcceptanceTracker(BaseClientAcceptanceTracker):
    def determine_corrective_actions(self, rejection_data: Dict) -> List[str]:
        # Define what to do when clients reject work in YOUR domain
        actions = []

        # Example domain-specific actions:
        if "accuracy" in rejection_data.get("issues", []):
            if self.domain_name == "security-video":
                actions.append("Retrain object detection model with more diverse data")
            elif self.domain_name == "medical":
                actions.append("Review diagnostic criteria and update decision tree")
            elif self.domain_name == "finance":
                actions.append("Recalibrate risk assessment algorithms")

        return actions
```

#### **C. Model Performance Tracker**
Edit `your_domain_model_performance_tracker.py`:

```python
class YourDomainModelPerformanceTracker(BaseModelPerformanceTracker):
    def get_domain_performance_recommendations(self, model_id: str) -> List[str]:
        # Generate recommendations specific to your domain's models
        performance = self.get_domain_model_performance(model_id)
        recommendations = []

        if self.domain_name == "security-video":
            if performance["avg_accuracy"] < 0.85:
                recommendations.append("🎯 Increase training data diversity for edge cases")
                recommendations.append("📊 Review false positive patterns in crowded scenes")

        return recommendations
```

### **Step 3: Create Domain Orchestrator**

Create `your_domain_validation_orchestrator.py`:

```python
from backend_moe.validation_loops.validation_base_contracts import ValidationLoopOrchestrator
from .your_domain_golden_dataset_manager import YourDomainGoldenDatasetManager
from .your_domain_client_acceptance_tracker import YourDomainClientAcceptanceTracker
from .your_domain_model_performance_tracker import YourDomainModelPerformanceTracker
from .your_domain_threshold_learner import YourDomainThresholdLearner

class YourDomainValidationOrchestrator:
    """Coordinates all validation activities for your domain"""

    def __init__(self):
        self.orchestrator = ValidationLoopOrchestrator("your-domain")

        # Initialize domain-specific validation components
        self.golden_dataset_mgr = YourDomainGoldenDatasetManager()
        self.client_tracker = YourDomainClientAcceptanceTracker()
        self.model_tracker = YourDomainModelPerformanceTracker()
        self.threshold_learner = YourDomainThresholdLearner()

        # Register with orchestrator
        self.orchestrator.register_golden_dataset_manager(self.golden_dataset_mgr)
        self.orchestrator.register_client_acceptance_tracker(self.client_tracker)
        self.orchestrator.register_model_performance_tracker(self.model_tracker)
        self.orchestrator.register_threshold_learner(self.threshold_learner)

    def run_daily_validation_cycle(self):
        """Run daily validation activities"""
        # Test workers against golden dataset
        # Analyze client feedback
        # Check model performance
        # Adjust thresholds if needed
        return self.orchestrator.run_validation_cycle()

    def get_domain_health_report(self):
        """Get comprehensive health report for your domain"""
        return self.orchestrator.get_domain_health_summary()
```

### **Step 4: Integrate with Your Existing Components**

#### **A. Update Quality Checker**
In `04-check_quality/your_domain_work_quality_checker.py`:

```python
from ..07-validation_loops.your_domain_validation_orchestrator import YourDomainValidationOrchestrator
from backend_moe.validation_loops.system_performance_metrics import SystemPerformanceMetrics, SystemMetric

class YourDomainWorkQualityChecker(WorkQualityChecker):
    def __init__(self):
        super().__init__()
        self.validation_orchestrator = YourDomainValidationOrchestrator()
        self.system_metrics = SystemPerformanceMetrics()

    async def check_if_work_is_good_enough(self, work_result, original_request):
        start_time = datetime.now()

        # Your existing quality checks...
        quality_result = await super().check_if_work_is_good_enough(work_result, original_request)

        # Record performance metrics
        processing_time = (datetime.now() - start_time).total_seconds() * 1000
        self.system_metrics.record_metric(SystemMetric(
            domain="your-domain",
            metric_name="quality_check_time_ms",
            value=processing_time,
            unit="milliseconds",
            timestamp=datetime.now(),
            component="quality_checker"
        ))

        # Periodically test against golden dataset
        if self._should_run_golden_test():
            await self._run_golden_dataset_test()

        return quality_result

    def _should_run_golden_test(self) -> bool:
        # Run golden dataset test every 100 quality checks
        return random.randint(1, 100) == 1

    async def _run_golden_dataset_test(self):
        # Test current worker against golden dataset
        # This helps ensure quality standards are maintained
        pass
```

#### **B. Update Result Packager**
In `06-package_results/your_domain_result_packager.py`:

```python
class YourDomainResultPackager:
    def __init__(self):
        self.validation_orchestrator = YourDomainValidationOrchestrator()

    async def deliver_to_client(self, results, client_id):
        # Deliver results to client...

        # Set up feedback tracking
        work_id = results.get("work_id")
        if work_id:
            self.validation_orchestrator.client_tracker.setup_feedback_tracking(
                work_id=work_id,
                client_id=client_id,
                delivered_at=datetime.now(),
                result_data=results
            )

        return delivery_result
```

### **Step 5: Set Up Periodic Validation Jobs**

Create `validation_scheduler.py`:

```python
import asyncio
from datetime import datetime, timedelta
from .your_domain_validation_orchestrator import YourDomainValidationOrchestrator

class YourDomainValidationScheduler:
    """Runs validation activities on a schedule"""

    def __init__(self):
        self.orchestrator = YourDomainValidationOrchestrator()

    async def run_hourly_tasks(self):
        """Tasks that run every hour"""
        # Check for system performance issues
        # Update real-time metrics
        pass

    async def run_daily_tasks(self):
        """Tasks that run every day"""
        # Run full validation cycle
        results = self.orchestrator.run_daily_validation_cycle()

        # Learn and adjust thresholds
        adjustments = self.orchestrator.threshold_learner.learn_and_adjust_thresholds()

        # Generate daily health report
        health_report = self.orchestrator.get_domain_health_report()

        return {
            "validation_results": results,
            "threshold_adjustments": adjustments,
            "health_report": health_report
        }

    async def run_weekly_tasks(self):
        """Tasks that run every week"""
        # Deep analysis of client feedback patterns
        # Update golden datasets based on new examples
        # Generate comprehensive performance reports
        pass

# Set up scheduled tasks
async def main():
    scheduler = YourDomainValidationScheduler()

    while True:
        current_time = datetime.now()

        # Run hourly tasks
        if current_time.minute == 0:
            await scheduler.run_hourly_tasks()

        # Run daily tasks at midnight
        if current_time.hour == 0 and current_time.minute == 0:
            await scheduler.run_daily_tasks()

        # Run weekly tasks on Sunday at midnight
        if current_time.weekday() == 6 and current_time.hour == 0 and current_time.minute == 0:
            await scheduler.run_weekly_tasks()

        # Sleep for a minute
        await asyncio.sleep(60)
```

### **Step 6: Create Validation Tests**

Add to `tests/test_validation_integration.py`:

```python
import pytest
from ..07-validation_loops.your_domain_validation_orchestrator import YourDomainValidationOrchestrator

class TestYourDomainValidation:
    def test_validation_orchestrator_setup(self):
        """Test that validation orchestrator is properly configured"""
        orchestrator = YourDomainValidationOrchestrator()
        health = orchestrator.get_domain_health_report()

        # Should have all validation components
        assert health["readiness_score"] == 100
        assert health["status"] == "production_ready"

    def test_golden_dataset_creation(self):
        """Test domain-specific golden dataset creation"""
        orchestrator = YourDomainValidationOrchestrator()

        # Create test dataset
        sample_data = [
            # Add domain-specific test samples
        ]

        dataset_id = orchestrator.golden_dataset_mgr.create_domain_dataset("test", sample_data)
        assert dataset_id is not None

    def test_client_feedback_tracking(self):
        """Test client feedback tracking"""
        orchestrator = YourDomainValidationOrchestrator()

        # Test feedback recording
        feedback_id = orchestrator.client_tracker.record_domain_feedback({
            "work_id": "test_work",
            "feedback_type": "acceptance",
            "client_id": "test_client",
            "feedback_details": {"rating": 5}
        })

        assert feedback_id is not None
```

## ⚡ Quick Integration Checklist

During Day 3 of your implementation, ensure you complete:

- [ ] **Copy validation templates** to your domain folder
- [ ] **Customize golden dataset manager** for your domain's sample format
- [ ] **Customize client acceptance tracker** for your domain's feedback patterns
- [ ] **Customize model performance tracker** for your domain's models
- [ ] **Customize threshold learner** for your domain's quality thresholds
- [ ] **Create validation orchestrator** to coordinate all validation activities
- [ ] **Integrate with quality checker** to record metrics and run periodic tests
- [ ] **Integrate with result packager** to set up client feedback tracking
- [ ] **Set up validation scheduler** for periodic validation tasks
- [ ] **Add validation tests** to ensure everything works correctly

## 🚨 Common Integration Issues

### **Issue 1: Import Errors**
```
ModuleNotFoundError: No module named 'backend_moe.validation_loops'
```
**Solution**: Ensure you're importing from the correct path:
```python
from backend_moe.validation_loops.validation_base_contracts import BaseGoldenDatasetManager
```

### **Issue 2: Database Connection Issues**
```
sqlite3.OperationalError: database is locked
```
**Solution**: Ensure only one validation component accesses the database at a time, or use connection pooling.

### **Issue 3: Validation Components Not Registered**
```
ValidationError: Golden dataset manager not registered
```
**Solution**: Ensure you register all components with the orchestrator:
```python
orchestrator.register_golden_dataset_manager(your_golden_manager)
```

## 🎯 Success Metrics

You'll know your validation integration is successful when:

- ✅ **All validation tests pass** in your test suite
- ✅ **Validation orchestrator reports 100% readiness**
- ✅ **System metrics are being recorded** for your domain
- ✅ **Golden dataset tests can run successfully**
- ✅ **Client feedback tracking is working**
- ✅ **Threshold learning is adjusting quality settings**

## 🔄 Ongoing Maintenance

After integration, ensure you:

1. **Monitor validation dashboards** daily
2. **Review weekly validation reports**
3. **Update golden datasets** as your domain evolves
4. **Adjust thresholds** based on performance data
5. **Respond to client feedback** patterns promptly

---

**Remember**: Validation loops are what make your domain production-ready. They ensure quality stays high and the system continuously improves over time.
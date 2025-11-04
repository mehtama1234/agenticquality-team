"""
🤝 Validation Loop Base Contracts - Shared Infrastructure

These are the BASE CLASSES and INTERFACES that all domains must implement.
Teams should inherit from these to ensure consistency across all validation loops.

For teams: Import these base classes and implement the required methods in your domain.
"""

from abc import ABC, abstractmethod
from typing import Dict, List, Optional, Any
from datetime import datetime
from dataclasses import dataclass

@dataclass
class ValidationResult:
    """Standard result format for all validation operations"""
    success: bool
    score: float  # 0.0 to 1.0
    details: Dict[str, Any]
    timestamp: datetime
    validator_id: str
    requires_human_review: bool = False
    escalation_reason: Optional[str] = None

@dataclass
class FeedbackData:
    """Standard format for client/user feedback"""
    work_id: str
    feedback_type: str  # "acceptance", "rejection", "correction"
    feedback_score: Optional[float]  # 0.0 to 1.0 if applicable
    feedback_details: Dict[str, Any]
    client_id: str
    timestamp: datetime
    severity: str = "medium"  # "low", "medium", "high", "critical"

class BaseGoldenDatasetManager(ABC):
    """
    Base class for domain-specific golden dataset management

    Each domain should implement this to manage their test datasets
    """

    @abstractmethod
    def create_domain_dataset(self, dataset_name: str, samples: List[Dict]) -> str:
        """Create a new golden dataset for the domain"""
        pass

    @abstractmethod
    def test_worker_against_dataset(self, worker_id: str, dataset_id: str) -> ValidationResult:
        """Test a worker against the golden dataset"""
        pass

    @abstractmethod
    def get_domain_specific_difficulty_categories(self) -> List[str]:
        """Return difficulty categories specific to this domain"""
        pass

    @abstractmethod
    def validate_sample_quality(self, sample: Dict) -> bool:
        """Validate that a sample meets domain quality standards"""
        pass

class BaseClientAcceptanceTracker(ABC):
    """
    Base class for tracking client acceptance/rejection

    Each domain should implement this to track their specific feedback patterns
    """

    @abstractmethod
    def record_domain_feedback(self, feedback: FeedbackData) -> str:
        """Record client feedback specific to the domain"""
        pass

    @abstractmethod
    def analyze_domain_rejection_patterns(self, days_back: int = 30) -> Dict:
        """Analyze rejection patterns specific to the domain"""
        pass

    @abstractmethod
    def get_domain_acceptance_metrics(self, time_period: str = "week") -> Dict:
        """Get acceptance metrics for the domain"""
        pass

    @abstractmethod
    def determine_corrective_actions(self, rejection_data: Dict) -> List[str]:
        """Determine domain-specific corrective actions"""
        pass

class BaseModelPerformanceTracker(ABC):
    """
    Base class for tracking model performance

    Each domain should implement this for their specific models
    """

    @abstractmethod
    def record_domain_prediction(self, model_id: str, prediction_data: Dict) -> str:
        """Record a prediction from a domain-specific model"""
        pass

    @abstractmethod
    def update_prediction_ground_truth(self, prediction_id: str, ground_truth: Dict, accuracy: float):
        """Update prediction with actual results"""
        pass

    @abstractmethod
    def get_domain_model_performance(self, model_id: str, days_back: int = 7) -> Dict:
        """Get performance metrics for domain models"""
        pass

    @abstractmethod
    def get_domain_performance_recommendations(self, model_id: str) -> List[str]:
        """Get domain-specific recommendations for model improvement"""
        pass

class BaseThresholdLearner(ABC):
    """
    Base class for learning and adjusting thresholds

    Each domain should implement this for their specific threshold tuning
    """

    @abstractmethod
    def register_domain_threshold(self, threshold_name: str, current_value: float,
                                constraints: Dict) -> bool:
        """Register a threshold for learning in this domain"""
        pass

    @abstractmethod
    def learn_domain_thresholds(self, performance_data: Dict) -> List[Dict]:
        """Learn optimal thresholds based on domain performance"""
        pass

    @abstractmethod
    def apply_domain_threshold_adjustment(self, threshold_name: str, new_value: float,
                                        reason: str) -> bool:
        """Apply a threshold adjustment for the domain"""
        pass

    @abstractmethod
    def get_domain_threshold_recommendations(self) -> List[str]:
        """Get domain-specific threshold recommendations"""
        pass

class ValidationLoopOrchestrator:
    """
    Orchestrates all validation loops for a domain

    This is the main class domains should use to coordinate all validation activities
    """

    def __init__(self, domain_name: str):
        self.domain_name = domain_name
        self.golden_dataset_manager: Optional[BaseGoldenDatasetManager] = None
        self.client_tracker: Optional[BaseClientAcceptanceTracker] = None
        self.model_tracker: Optional[BaseModelPerformanceTracker] = None
        self.threshold_learner: Optional[BaseThresholdLearner] = None

    def register_golden_dataset_manager(self, manager: BaseGoldenDatasetManager):
        """Register the domain's golden dataset manager"""
        self.golden_dataset_manager = manager

    def register_client_acceptance_tracker(self, tracker: BaseClientAcceptanceTracker):
        """Register the domain's client acceptance tracker"""
        self.client_tracker = tracker

    def register_model_performance_tracker(self, tracker: BaseModelPerformanceTracker):
        """Register the domain's model performance tracker"""
        self.model_tracker = tracker

    def register_threshold_learner(self, learner: BaseThresholdLearner):
        """Register the domain's threshold learner"""
        self.threshold_learner = learner

    def run_validation_cycle(self) -> Dict:
        """
        Run a complete validation cycle for the domain

        This coordinates all validation loops and returns a summary
        """
        results = {
            "domain": self.domain_name,
            "timestamp": datetime.now().isoformat(),
            "validation_results": {}
        }

        # Golden dataset validation
        if self.golden_dataset_manager:
            # This would test workers against golden datasets
            # Implementation depends on domain-specific logic
            results["validation_results"]["golden_dataset"] = "configured"

        # Client feedback analysis
        if self.client_tracker:
            # This would analyze recent client feedback
            # Implementation depends on domain-specific logic
            results["validation_results"]["client_feedback"] = "configured"

        # Model performance analysis
        if self.model_tracker:
            # This would analyze model performance trends
            # Implementation depends on domain-specific logic
            results["validation_results"]["model_performance"] = "configured"

        # Threshold learning
        if self.threshold_learner:
            # This would learn and adjust thresholds
            # Implementation depends on domain-specific logic
            results["validation_results"]["threshold_learning"] = "configured"

        return results

    def get_domain_health_summary(self) -> Dict:
        """Get overall health summary for the domain"""
        summary = {
            "domain": self.domain_name,
            "validation_components": {
                "golden_dataset_manager": self.golden_dataset_manager is not None,
                "client_tracker": self.client_tracker is not None,
                "model_tracker": self.model_tracker is not None,
                "threshold_learner": self.threshold_learner is not None
            },
            "readiness_score": 0
        }

        # Calculate readiness score based on implemented components
        components = summary["validation_components"]
        implemented_count = sum(components.values())
        total_components = len(components)
        summary["readiness_score"] = (implemented_count / total_components) * 100

        if summary["readiness_score"] == 100:
            summary["status"] = "production_ready"
        elif summary["readiness_score"] >= 75:
            summary["status"] = "mostly_ready"
        elif summary["readiness_score"] >= 50:
            summary["status"] = "partially_ready"
        else:
            summary["status"] = "needs_implementation"

        return summary

# Utility functions for all domains
def create_validation_result(success: bool, score: float, details: Dict,
                           validator_id: str, **kwargs) -> ValidationResult:
    """Helper function to create standardized validation results"""
    return ValidationResult(
        success=success,
        score=score,
        details=details,
        timestamp=datetime.now(),
        validator_id=validator_id,
        **kwargs
    )

def create_feedback_data(work_id: str, feedback_type: str, client_id: str,
                        feedback_details: Dict, **kwargs) -> FeedbackData:
    """Helper function to create standardized feedback data"""
    return FeedbackData(
        work_id=work_id,
        feedback_type=feedback_type,
        feedback_details=feedback_details,
        client_id=client_id,
        timestamp=datetime.now(),
        **kwargs
    )

# Domain validation functions
def validate_domain_readiness(domain_name: str, orchestrator: ValidationLoopOrchestrator) -> Dict:
    """Validate that a domain has proper validation loop setup"""
    health = orchestrator.get_domain_health_summary()

    recommendations = []
    if not health["validation_components"]["golden_dataset_manager"]:
        recommendations.append("Implement golden dataset manager for quality testing")

    if not health["validation_components"]["client_tracker"]:
        recommendations.append("Implement client acceptance tracker for feedback analysis")

    if not health["validation_components"]["model_tracker"]:
        recommendations.append("Implement model performance tracker for ML monitoring")

    if not health["validation_components"]["threshold_learner"]:
        recommendations.append("Implement threshold learner for automatic optimization")

    return {
        "domain": domain_name,
        "readiness_score": health["readiness_score"],
        "status": health["status"],
        "recommendations": recommendations,
        "missing_components": [name for name, implemented in health["validation_components"].items() if not implemented]
    }

if __name__ == "__main__":
    # Example of how domains should use the orchestrator
    orchestrator = ValidationLoopOrchestrator("example-domain")
    health = orchestrator.get_domain_health_summary()
    print(f"Domain readiness: {health['readiness_score']}% - {health['status']}")

    validation_check = validate_domain_readiness("example-domain", orchestrator)
    print(f"Validation recommendations: {validation_check['recommendations']}")
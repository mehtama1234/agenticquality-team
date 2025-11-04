"""
DEPRECATED: This file is deprecated - use smart_person_finder instead
==================================================================

This file now redirects to the new crystal clear smart person finder.
All imports from this file will automatically get the crystal clear naming.

Please update your imports to:
from smart_person_finder import SmartPersonFinder, LearningStrategy, PerformancePattern, RouteDecision
"""

import warnings
import sys
import os

# Add path to the new crystal clear implementation
current_dir = os.path.dirname(__file__)
sys.path.append(current_dir)

# Import from the new crystal clear smart person finder
from smart_person_finder import SmartPersonFinder as SmartPersonFinder
from smart_person_finder import LearningStrategy as LearningStrategy
from smart_person_finder import PerformancePattern as PerformancePattern
from smart_person_finder import RouteDecision as RouteDecision

# Backward compatibility alias with deprecation warning
class MetaLearningRouter(SmartPersonFinder):
    def __init__(self, *args, **kwargs):
        warnings.warn(
            "MetaLearningRouter is deprecated. Use SmartPersonFinder instead for crystal clear everyday language.",
            DeprecationWarning,
            stacklevel=2
        )
        super().__init__(*args, **kwargs)

    # Override the abstract method to maintain compatibility
    def pick_the_right_people_for_domain(self, available_people, work_to_do):
        # This calls the implementation in SmartPersonFinder
        return super().pick_the_right_people_for_domain(available_people, work_to_do)

    # Legacy method names for backward compatibility
    def route_task(self, task, available_experts):
        warnings.warn("route_task is deprecated. Use find_people_for_work instead.", DeprecationWarning)
        return self.find_people_for_work(task)

    def provide_feedback(self, task_id, results):
        warnings.warn("provide_feedback is deprecated. Use learn_from_results instead.", DeprecationWarning)
        return self.learn_from_results(task_id, results)

    def get_learning_statistics(self):
        warnings.warn("get_learning_statistics is deprecated. Use get_finding_stats instead.", DeprecationWarning)
        return super().get_finding_stats()

# Mark this module as deprecated
warnings.warn(
    "The meta_learning_router module is deprecated. Please use smart_person_finder for crystal clear everyday language.",
    DeprecationWarning,
    stacklevel=2
)
"""
DEPRECATED: This file is deprecated - use safety_person_finder instead
======================================================================

This file now redirects to the new crystal clear safety person finder.
All imports from this file will automatically get the crystal clear naming.

Please update your imports to:
from safety_person_finder import SafetyPersonFinder, SafetyCriticalError
"""

import warnings
import sys
import os

# Add path to the new crystal clear implementation
current_dir = os.path.dirname(__file__)
sys.path.append(current_dir)

# Import from the new crystal clear safety person finder
from safety_person_finder import SafetyPersonFinder as SafetyPersonFinder
from safety_person_finder import SafetyCriticalError as SafetyCriticalError

# Backward compatibility alias with deprecation warning
class SafetyRouter(SafetyPersonFinder):
    def __init__(self, *args, **kwargs):
        warnings.warn(
            "SafetyRouter is deprecated. Use SafetyPersonFinder instead for crystal clear everyday language.",
            DeprecationWarning,
            stacklevel=2
        )
        super().__init__()

    # Override the abstract method to maintain compatibility
    def pick_the_right_people_for_domain(self, available_people, work_to_do):
        # This calls the implementation in SafetyPersonFinder
        return super().pick_the_right_people_for_domain(available_people, work_to_do)

    # Legacy method names for backward compatibility
    def validate_task(self, task):
        warnings.warn("validate_task is deprecated. Use check_if_work_request_makes_sense instead.", DeprecationWarning)
        return self.check_if_work_request_makes_sense(task)

    def apply_routing_strategy(self, agents, task):
        warnings.warn("apply_routing_strategy is deprecated. Use find_people_for_work instead.", DeprecationWarning)
        return self.find_people_for_work(task)

    def get_safety_stats(self):
        warnings.warn("get_safety_stats is deprecated. Use get_finding_stats instead.", DeprecationWarning)
        return super().get_safety_stats()

# Mark this module as deprecated
warnings.warn(
    "The safety_router module is deprecated. Please use safety_person_finder for crystal clear everyday language.",
    DeprecationWarning,
    stacklevel=2
)
"""
DEPRECATED: This file is deprecated - use video_person_finder instead
===================================================================

This file now redirects to the new crystal clear video person finder.
All imports from this file will automatically get the crystal clear naming.

Please update your imports to:
from video_person_finder import VideoPersonFinder
"""

import warnings
import sys
import os

# Add path to the new crystal clear implementation
current_dir = os.path.dirname(__file__)
sys.path.append(current_dir)

# Import from the new crystal clear video person finder
from video_person_finder import VideoPersonFinder as VideoPersonFinder

# Backward compatibility alias with deprecation warning
class VideoRouter(VideoPersonFinder):
    def __init__(self, *args, **kwargs):
        warnings.warn(
            "VideoRouter is deprecated. Use VideoPersonFinder instead for crystal clear everyday language.",
            DeprecationWarning,
            stacklevel=2
        )
        super().__init__()

    # Override the abstract method to maintain compatibility
    def pick_the_right_people_for_domain(self, available_people, work_to_do):
        # This calls the implementation in VideoPersonFinder
        return super().pick_the_right_people_for_domain(available_people, work_to_do)

    # Legacy method names for backward compatibility
    def validate_task(self, task):
        warnings.warn("validate_task is deprecated. Use check_if_work_request_makes_sense instead.", DeprecationWarning)
        return self.check_if_work_request_makes_sense(task)

    def apply_routing_strategy(self, agents, task):
        warnings.warn("apply_routing_strategy is deprecated. Use find_people_for_work instead.", DeprecationWarning)
        return self.find_people_for_work(task)

    def get_video_stats(self):
        warnings.warn("get_video_stats is deprecated. Use get_finding_stats instead.", DeprecationWarning)
        return super().get_video_stats()

# Mark this module as deprecated
warnings.warn(
    "The video_router module is deprecated. Please use video_person_finder for crystal clear everyday language.",
    DeprecationWarning,
    stacklevel=2
)
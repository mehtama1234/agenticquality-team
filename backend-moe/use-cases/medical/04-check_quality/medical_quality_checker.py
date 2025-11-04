"""
DEPRECATED: This file is deprecated - use medical_work_quality_checker instead
===========================================================================

This file now redirects to the new crystal clear medical work quality checker.
All imports from this file will automatically get the crystal clear naming.

Please update your imports to:
from medical_work_quality_checker import MedicalWorkQualityChecker, MedicalComplianceError
"""

import warnings
import sys
import os

# Add path to the new crystal clear implementation
current_dir = os.path.dirname(__file__)
sys.path.append(current_dir)

# Import from the new crystal clear medical work quality checker
from medical_work_quality_checker import MedicalWorkQualityChecker as MedicalWorkQualityChecker
from medical_work_quality_checker import MedicalComplianceError as MedicalComplianceError

# Backward compatibility alias with deprecation warning
class MedicalQualityChecker(MedicalWorkQualityChecker):
    def __init__(self, *args, **kwargs):
        warnings.warn(
            "MedicalQualityChecker is deprecated. Use MedicalWorkQualityChecker instead for crystal clear everyday language.",
            DeprecationWarning,
            stacklevel=2
        )
        super().__init__(*args, **kwargs)

    # Override the abstract method to maintain compatibility
    def check_how_good_domain_work_is(self, work_result, what_client_wants):
        # This calls the implementation in MedicalWorkQualityChecker
        return super().check_how_good_domain_work_is(work_result, what_client_wants)

    # Legacy method names for backward compatibility
    def validate_task(self, task):
        warnings.warn("validate_task is deprecated. Use check_if_work_request_makes_sense instead.", DeprecationWarning)
        return self.check_if_work_request_makes_sense(task)

    def check_quality(self, work_result, requirements):
        warnings.warn("check_quality is deprecated. Use check_how_good_the_work_is instead.", DeprecationWarning)
        return self.check_how_good_the_work_is(work_result, requirements)

# Mark this module as deprecated
warnings.warn(
    "The medical_quality_checker module is deprecated. Please use medical_work_quality_checker for crystal clear everyday language.",
    DeprecationWarning,
    stacklevel=2
)
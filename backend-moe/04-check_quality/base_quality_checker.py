"""
DEPRECATED: This file is deprecated - use crystal_clear_base_classes instead
==========================================================================

This file now redirects to the new crystal clear base classes.
All imports from this file will automatically get the crystal clear naming.

Please update your imports to:
from crystal_clear_base_classes import WorkQualityChecker, OneThingWeChecked, WhatWeFoundOut, HowGoodIsTheWork
"""

import warnings
import sys
import os

# Add path to crystal clear base classes
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'system-infrastructure'))

# Import from the new crystal clear base classes
from crystal_clear_base_classes import (
    WorkQualityChecker as WorkQualityChecker,
    OneThingWeChecked as OneThingWeChecked,
    WhatWeFoundOut as WhatWeFoundOut,
    HowGoodIsTheWork as HowGoodIsTheWork,
    SimpleWorkQualityChecker as SimpleWorkQualityChecker
)

# Backward compatibility aliases with deprecation warnings
class BaseQualityChecker(WorkQualityChecker):
    def __init__(self, *args, **kwargs):
        warnings.warn(
            "BaseQualityChecker is deprecated. Use WorkQualityChecker from crystal_clear_base_classes instead.",
            DeprecationWarning,
            stacklevel=2
        )
        super().__init__(*args, **kwargs)

class QualityMetric:
    def __init__(self, name="", score=0.0, weight=0.0, details="", passed=False):
        warnings.warn(
            "QualityMetric is deprecated. Use OneThingWeChecked from crystal_clear_base_classes instead.",
            DeprecationWarning,
            stacklevel=2
        )
        self.name = name
        self.score = score
        self.weight = weight
        self.details = details
        self.passed = passed

        # Convert to new format
        self.what_we_checked = name
        self.how_good_it_was = score
        self.how_important_this_is = weight
        self.did_it_pass = passed

class QualityResult:
    def __init__(self, overall_score=0.0, quality_level=None, individual_metrics=None,
                 passed_quality_gate=False, feedback="", recommendations=None):
        warnings.warn(
            "QualityResult is deprecated. Use WhatWeFoundOut from crystal_clear_base_classes instead.",
            DeprecationWarning,
            stacklevel=2
        )
        self.overall_score = overall_score
        self.quality_level = quality_level
        self.individual_metrics = individual_metrics or []
        self.passed_quality_gate = passed_quality_gate
        self.feedback = feedback
        self.recommendations = recommendations or []

        # Convert to new format
        self.how_good_overall = quality_level
        self.individual_things_we_checked = individual_metrics or []
        self.is_work_good_enough = passed_quality_gate
        self.what_we_think = feedback
        self.how_to_make_it_better = recommendations or []

# Old enum for backward compatibility
class QualityLevel:
    EXCELLENT = HowGoodIsTheWork.AMAZING
    GOOD = HowGoodIsTheWork.REALLY_GOOD
    ACCEPTABLE = HowGoodIsTheWork.GOOD_ENOUGH
    POOR = HowGoodIsTheWork.NOT_SO_GOOD
    UNACCEPTABLE = HowGoodIsTheWork.TERRIBLE

# For anyone still importing the old names
DefaultQualityChecker = SimpleWorkQualityChecker

# Mark this module as deprecated
warnings.warn(
    "The base_quality_checker module is deprecated. Please use crystal_clear_base_classes instead.",
    DeprecationWarning,
    stacklevel=2
)
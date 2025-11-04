"""
DEPRECATED: This file is deprecated - use crystal_clear_base_classes instead
==========================================================================

This file now redirects to the new crystal clear base classes.
All imports from this file will automatically get the crystal clear naming.

Please update your imports to:
from crystal_clear_base_classes import PersonFinder, WhoWePickedAndWhy
"""

import warnings
import sys
import os

# Add path to crystal clear base classes
sys.path.append(os.path.join(os.path.dirname(__file__), '..', 'system-infrastructure'))

# Import from the new crystal clear base classes
from crystal_clear_base_classes import (
    PersonFinder as PersonFinder,
    WhoWePickedAndWhy as WhoWePickedAndWhy,
    SimplePersonFinder as SimplePersonFinder
)

# Backward compatibility aliases with deprecation warnings
class BaseRouter(PersonFinder):
    def __init__(self, *args, **kwargs):
        warnings.warn(
            "BaseRouter is deprecated. Use PersonFinder from crystal_clear_base_classes instead.",
            DeprecationWarning,
            stacklevel=2
        )
        super().__init__(*args, **kwargs)

class RoutingResult:
    def __init__(self, selected_agents=None, routing_strategy="", confidence_score=0.0, reasoning=""):
        warnings.warn(
            "RoutingResult is deprecated. Use WhoWePickedAndWhy from crystal_clear_base_classes instead.",
            DeprecationWarning,
            stacklevel=2
        )
        self.selected_agents = selected_agents or []
        self.routing_strategy = routing_strategy
        self.confidence_score = confidence_score
        self.reasoning = reasoning

        # Convert to new format
        self.people_we_picked = selected_agents or []
        self.how_we_picked_them = routing_strategy
        self.how_confident_we_are = confidence_score
        self.why_we_picked_them = reasoning

# For anyone still importing the old names
SimplePersonFinder = SimplePersonFinder

# Mark this module as deprecated
warnings.warn(
    "The base_router module is deprecated. Please use crystal_clear_base_classes instead.",
    DeprecationWarning,
    stacklevel=2
)
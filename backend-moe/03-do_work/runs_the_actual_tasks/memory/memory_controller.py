"""
DEPRECATED: This file is deprecated - use remembering_things_helper instead
==========================================================================

This file now redirects to the new crystal clear remembering things helper.
All imports from this file will automatically get the crystal clear naming.

Please update your imports to:
from remembering_things_helper import RememberingThingsHelper, MockRemembering
"""

import warnings
import sys
import os

# Add path to the new crystal clear implementation
current_dir = os.path.dirname(__file__)
sys.path.append(current_dir)

# Import from the new crystal clear remembering things helper
from remembering_things_helper import RememberingThingsHelper as RememberingThingsHelper
from remembering_things_helper import MockRemembering as MockRemembering

# Backward compatibility aliases with deprecation warnings
class MockMemory(MockRemembering):
    def __init__(self):
        warnings.warn(
            "MockMemory is deprecated. Use MockRemembering instead for crystal clear everyday language.",
            DeprecationWarning,
            stacklevel=2
        )
        super().__init__()

    # Legacy method names for backward compatibility
    def add(self, messages, user_id, **kwargs):
        warnings.warn("add is deprecated. Use remember_something instead.", DeprecationWarning)
        return self.remember_something(messages, user_id, **kwargs)

    def search(self, query, user_id, limit=10, **kwargs):
        warnings.warn("search is deprecated. Use find_similar_things instead.", DeprecationWarning)
        return self.find_similar_things(query, user_id, limit, **kwargs)

class MemoryManager(RememberingThingsHelper):
    def __init__(self, config=None):
        warnings.warn(
            "MemoryManager is deprecated. Use RememberingThingsHelper instead for crystal clear everyday language.",
            DeprecationWarning,
            stacklevel=2
        )
        settings = config or {}
        super().__init__(settings)

    # Legacy method names for backward compatibility
    def store_decision(self, agent_id, decision_id, input_data, result, context=None):
        warnings.warn("store_decision is deprecated. Use remember_work_that_was_done instead.", DeprecationWarning)
        work_details = {
            "work_id": decision_id,
            "who_did_it": agent_id,
            "what_they_did": str(input_data),
            "how_well_it_went": getattr(result, 'confidence', 0.5),
            "how_long_it_took": 0,
            "work_type": "decision"
        }
        return self.remember_work_that_was_done(work_details)

    def store_feedback(self, agent_id, decision_id, feedback):
        warnings.warn("store_feedback is deprecated. Use remember_what_we_learned instead.", DeprecationWarning)
        learning_details = {
            "what_we_learned": feedback.get("what_was_wrong", "Unknown feedback"),
            "about_what": "feedback",
            "confidence_level": 0.8,
            "supporting_evidence": [str(feedback)]
        }
        return self.remember_what_we_learned(learning_details)

    def retrieve_agent_memories(self, agent_id, memory_type=None, limit=10):
        warnings.warn("retrieve_agent_memories is deprecated. Use get_person_history instead.", DeprecationWarning)
        return self.get_person_history(agent_id, limit)

    def find_similar_decisions(self, agent_id, input_data, limit=5):
        warnings.warn("find_similar_decisions is deprecated. Use find_similar_work_experiences instead.", DeprecationWarning)
        return self.find_similar_work_experiences("decision", agent_id, limit)

class LearningEngine:
    def __init__(self, memory_manager):
        warnings.warn(
            "LearningEngine is deprecated. Use RememberingThingsHelper methods directly instead.",
            DeprecationWarning,
            stacklevel=2
        )
        self.memory = memory_manager

    def process_feedback(self, agent_id, feedback):
        warnings.warn("process_feedback is deprecated. Use RememberingThingsHelper methods instead.", DeprecationWarning)
        return {"feedback_processed": True}

    def generate_learning(self, feedback):
        warnings.warn("generate_learning is deprecated. Use RememberingThingsHelper methods instead.", DeprecationWarning)
        return {"learning": "generated"}

    def detect_pattern(self, current, historical):
        warnings.warn("detect_pattern is deprecated. Use RememberingThingsHelper methods instead.", DeprecationWarning)
        return None

# Mark this module as deprecated
warnings.warn(
    "The memory_controller module is deprecated. Please use remembering_things_helper for crystal clear everyday language.",
    DeprecationWarning,
    stacklevel=2
)
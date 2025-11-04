#!/usr/bin/env python3
"""
Integration Bridge: Old System To New System
============================================

Bridge that connects the old technical names to the new clear names.
This allows existing code to work while we transition to the new architecture.

Old System (Technical) → Bridge → New System (Clear)
"""

import asyncio
import logging
from typing import Dict, List, Any, Optional

# Import the old system components
try:
    from core.system import UnifiedMoESystem
    from core.task import Task, TaskResult, TaskType
    from core.expert import Expert
    OLD_SYSTEM_AVAILABLE = True
except ImportError:
    OLD_SYSTEM_AVAILABLE = False
    logging.warning("Old system components not available - bridge will use mocks")

# Import the new clear system components
from what_work_needs_doing.the_person_who_figures_out_who_does_what import ThePersonWhoFiguresOutWhoDoesWhat
from what_work_needs_doing.someone_asked_me_to_do_this import SomeoneAskedMeToDoThis, HowGoodThisNeedsToBe
from what_work_needs_doing.how_the_work_went import HowTheWorkWent
from who_can_do_work.someone_that_can_do_work import SomeoneThatCanDoWork, OneAISpecialistWhoIsReallyGoodAtOneThing

logger = logging.getLogger(__name__)


class OldSystemToNewSystemBridge:
    """
    Bridge that allows old code to work with the new clear architecture.

    This handles translation between:
    - Old "UnifiedMoESystem" ↔ New "ThePersonWhoFiguresOutWhoDoesWhat"
    - Old "Task" ↔ New "SomeoneAskedMeToDoThis"
    - Old "TaskResult" ↔ New "HowTheWorkWent"
    - Old "Expert" ↔ New "SomeoneThatCanDoWork"
    """

    def __init__(self):
        # Create the new clear system
        self.new_clear_system = ThePersonWhoFiguresOutWhoDoesWhat()

        # Keep track of old experts that have been converted
        self.converted_experts: Dict[str, SomeoneThatCanDoWork] = {}

        # Statistics about the bridging
        self.bridge_stats = {
            "old_tasks_processed": 0,
            "new_work_requests_processed": 0,
            "experts_converted": 0,
            "translation_errors": 0
        }

        logger.info("🌉 Created bridge between old technical system and new clear system")

    # ==========================================
    # OLD SYSTEM INTERFACE (for compatibility)
    # ==========================================

    async def process_task(self, old_task) -> 'TaskResult':
        """
        Process an old-style Task using the new clear system.

        This method maintains the old interface while using new implementation.
        """
        logger.info(f"🔄 Bridging old task to new system: {getattr(old_task, 'task_id', 'unknown')}")

        try:
            # Convert old Task to new SomeoneAskedMeToDoThis
            work_request = self._convert_old_task_to_work_request(old_task)

            # Process using new clear system
            work_result = await self.new_clear_system.someone_needs_work_done(work_request)

            # Convert new result back to old TaskResult format
            old_result = self._convert_work_result_to_old_task_result(work_result, old_task)

            self.bridge_stats["old_tasks_processed"] += 1

            return old_result

        except Exception as e:
            logger.error(f"❌ Bridge failed to process old task: {e}")
            self.bridge_stats["translation_errors"] += 1

            # Return a failure result in old format
            return self._create_old_failure_result(old_task, str(e))

    def register_agent_contract(self, agent, expert_id: str = None) -> str:
        """
        Register an old-style agent/expert with the new clear system.

        This converts old Experts to new SomeoneThatCanDoWork.
        """
        logger.info(f"🔄 Bridging old expert to new system: {expert_id}")

        try:
            # Convert old expert to new worker
            new_worker = self._convert_old_expert_to_new_worker(agent, expert_id)

            # Add to new system
            work_types = self._guess_work_types_from_old_expert(agent)
            self.new_clear_system.add_new_person_who_can_work(new_worker, work_types)

            # Remember the conversion
            final_expert_id = expert_id or getattr(agent, 'expert_id', f"converted_{len(self.converted_experts)}")
            self.converted_experts[final_expert_id] = new_worker

            self.bridge_stats["experts_converted"] += 1

            return final_expert_id

        except Exception as e:
            logger.error(f"❌ Bridge failed to convert expert {expert_id}: {e}")
            self.bridge_stats["translation_errors"] += 1
            raise

    async def initialize(self):
        """Initialize the bridge (maintains old interface)"""
        logger.info("🌉 Bridge initialization complete")

    async def close(self):
        """Close the bridge (maintains old interface)"""
        logger.info("🌉 Bridge closed")

    # ==========================================
    # NEW SYSTEM INTERFACE (enhanced)
    # ==========================================

    async def someone_needs_work_done(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        """
        Process work using the new clear system directly.
        """
        self.bridge_stats["new_work_requests_processed"] += 1
        return await self.new_clear_system.someone_needs_work_done(work_request)

    def add_new_person_who_can_work(self, worker: SomeoneThatCanDoWork, what_they_are_good_at: List[str]):
        """
        Add a worker using the new clear system directly.
        """
        return self.new_clear_system.add_new_person_who_can_work(worker, what_they_are_good_at)

    # ==========================================
    # TRANSLATION METHODS
    # ==========================================

    def _convert_old_task_to_work_request(self, old_task) -> SomeoneAskedMeToDoThis:
        """Convert old Task format to new SomeoneAskedMeToDoThis format"""

        # Extract information from old task
        task_type = getattr(old_task, 'task_type', 'unknown')
        task_data = getattr(old_task, 'data', {})
        task_metadata = getattr(old_task, 'metadata', {})
        task_priority = getattr(old_task, 'priority', 'normal')

        # Map old task types to new work types
        work_type_mapping = {
            'DATA_ANNOTATION': 'look_at_any_video_and_tell_me_about_it',
            'QUALITY_ANALYSIS': 'double_check_someone_elses_work',
            'ACCURACY_ANALYSIS': 'verify_accuracy_of_completed_work'
        }

        # Convert task type
        if hasattr(task_type, 'value'):
            old_task_type_str = task_type.value
        else:
            old_task_type_str = str(task_type)

        new_work_type = work_type_mapping.get(old_task_type_str, 'look_at_any_video_and_tell_me_about_it')

        # Extract quality requirements from metadata
        quality_reqs = task_metadata.get('quality_requirements', {})

        quality_needed = HowGoodThisNeedsToBe(
            how_accurate=quality_reqs.get('accuracy_needed', 0.8),
            human_must_check=quality_reqs.get('human_review_required', False),
            mistakes_could_hurt_people=quality_reqs.get('safety_critical', False),
            must_finish_within_minutes=quality_reqs.get('time_limit_minutes', 30),
            keep_records_of_who_did_what=quality_reqs.get('audit_trail_required', False)
        )

        # Create new work request
        return SomeoneAskedMeToDoThis(
            what_work_to_do=new_work_type,
            the_files_to_work_with=task_data,
            how_good_it_needs_to_be=quality_needed,
            special_instructions=task_metadata.get('special_instructions'),
            who_requested_it="old_system_bridge",
            priority_level=str(task_priority).lower() if task_priority else "normal"
        )

    def _convert_work_result_to_old_task_result(self, work_result: HowTheWorkWent, original_task) -> 'TaskResult':
        """Convert new HowTheWorkWent back to old TaskResult format"""

        if not OLD_SYSTEM_AVAILABLE:
            # If old system isn't available, return a mock result
            return self._create_mock_old_task_result(work_result, original_task)

        # Create old-style TaskResult
        try:
            from core.task import TaskResult, TaskStatus

            return TaskResult(
                task_id=getattr(original_task, 'task_id', 'unknown'),
                success=work_result.did_it_get_done,
                output=work_result.the_actual_results,
                confidence=work_result.how_well_it_was_done,
                processing_time_ms=int(work_result.how_long_it_took * 60000),  # Convert minutes to ms
                experts_used=[work_result.who_did_it],
                routing_strategy="clear_system_bridge",
                aggregation_strategy="single_worker",
                requires_human_review=not work_result.met_quality_requirements,
                metadata={
                    "bridge_conversion": True,
                    "new_system_result": work_result.to_dict(),
                    "problems_encountered": work_result.any_problems
                }
            )
        except Exception as e:
            logger.error(f"Failed to create old TaskResult: {e}")
            return self._create_mock_old_task_result(work_result, original_task)

    def _convert_old_expert_to_new_worker(self, old_expert, expert_id: str) -> SomeoneThatCanDoWork:
        """Convert old Expert to new SomeoneThatCanDoWork"""

        # Determine specializations from old expert
        specializations = self._guess_work_types_from_old_expert(old_expert)

        # Create new worker wrapper
        return OneAISpecialistWhoIsReallyGoodAtOneThing(
            the_ai_specialist=old_expert,
            what_they_specialize_in=specializations
        )

    def _guess_work_types_from_old_expert(self, old_expert) -> List[str]:
        """Guess what work types an old expert can handle based on available information"""

        # Try to get capabilities from the expert
        work_types = []

        # Check if expert has capability information
        if hasattr(old_expert, 'capabilities'):
            capabilities = old_expert.capabilities
            if hasattr(capabilities, '__iter__'):
                for cap in capabilities:
                    cap_str = cap.value if hasattr(cap, 'value') else str(cap)
                    if 'video' in cap_str.lower():
                        work_types.append('look_at_any_video_and_tell_me_about_it')
                    elif 'accuracy' in cap_str.lower():
                        work_types.append('verify_accuracy_of_completed_work')
                    elif 'quality' in cap_str.lower():
                        work_types.append('double_check_someone_elses_work')

        # Check expert name/id for clues
        expert_name = getattr(old_expert, 'name', str(old_expert)).lower()
        if 'video' in expert_name:
            work_types.append('look_at_any_video_and_tell_me_about_it')
        if 'security' in expert_name:
            work_types.append('watch_security_cameras_for_trouble')
        if 'safety' in expert_name or 'driving' in expert_name:
            work_types.append('check_driving_videos_for_safety')

        # Default if we can't determine
        if not work_types:
            work_types = ['look_at_any_video_and_tell_me_about_it']

        return work_types

    def _create_old_failure_result(self, old_task, error_message: str):
        """Create a failure result in old TaskResult format"""

        if OLD_SYSTEM_AVAILABLE:
            try:
                from core.task import TaskResult
                return TaskResult(
                    task_id=getattr(old_task, 'task_id', 'unknown'),
                    success=False,
                    output={},
                    confidence=0.0,
                    processing_time_ms=0,
                    experts_used=[],
                    routing_strategy="bridge_failure",
                    aggregation_strategy="none",
                    requires_human_review=True,
                    metadata={"bridge_error": error_message}
                )
            except Exception:
                pass

        # Mock result if old system not available
        return self._create_mock_old_task_result_failure(old_task, error_message)

    def _create_mock_old_task_result(self, work_result: HowTheWorkWent, original_task):
        """Create a mock old TaskResult when old system isn't available"""

        class MockTaskResult:
            def __init__(self, work_result, original_task):
                self.task_id = getattr(original_task, 'task_id', 'unknown')
                self.success = work_result.did_it_get_done
                self.output = work_result.the_actual_results
                self.confidence = work_result.how_well_it_was_done
                self.processing_time_ms = int(work_result.how_long_it_took * 60000)
                self.experts_used = [work_result.who_did_it]
                self.routing_strategy = "mock_bridge"
                self.aggregation_strategy = "mock_single"
                self.requires_human_review = not work_result.met_quality_requirements
                self.metadata = {"mock_conversion": True}

        return MockTaskResult(work_result, original_task)

    def _create_mock_old_task_result_failure(self, old_task, error_message: str):
        """Create a mock failure result"""

        class MockTaskResultFailure:
            def __init__(self, old_task, error_message):
                self.task_id = getattr(old_task, 'task_id', 'unknown')
                self.success = False
                self.output = {}
                self.confidence = 0.0
                self.processing_time_ms = 0
                self.experts_used = []
                self.routing_strategy = "mock_bridge_failure"
                self.aggregation_strategy = "none"
                self.requires_human_review = True
                self.metadata = {"error": error_message}

        return MockTaskResultFailure(old_task, error_message)

    def get_bridge_statistics(self) -> Dict[str, Any]:
        """Get statistics about bridge usage and performance"""

        return {
            "bridge_stats": self.bridge_stats,
            "new_system_workers": len(self.new_clear_system.people_directory.all_workers),
            "converted_experts": len(self.converted_experts),
            "new_system_capabilities": self.new_clear_system.what_types_of_work_can_we_handle(),
            "old_system_available": OLD_SYSTEM_AVAILABLE
        }


# Convenience function to create a bridge instance
def create_old_to_new_bridge() -> OldSystemToNewSystemBridge:
    """
    Create a bridge between the old technical system and new clear system.

    This allows existing code to work while transitioning to the new architecture.
    """
    return OldSystemToNewSystemBridge()


# Global bridge instance for easy access
_global_bridge = None

def get_global_bridge() -> OldSystemToNewSystemBridge:
    """Get the global bridge instance (creates one if it doesn't exist)"""
    global _global_bridge
    if _global_bridge is None:
        _global_bridge = create_old_to_new_bridge()
    return _global_bridge
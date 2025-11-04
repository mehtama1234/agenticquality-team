#!/usr/bin/env python3
"""
Team That Follows A Process To Do Complex Work
===============================================

A team that knows how to do complex, multi-step work by following a specific process.

Like having a specialized team that knows exactly how to:
- Review self-driving car videos for safety (5-step safety process)
- Analyze security footage for threats (behavior detection process)
- Process medical videos according to regulations (compliance process)

More sophisticated than individual specialists, can handle complex workflows.
"""

import asyncio
import logging
from typing import Dict, List, Any, Optional

from .someone_that_can_do_work import SomeoneThatCanDoWork
from ..what_work_needs_doing.someone_asked_me_to_do_this import SomeoneAskedMeToDoThis, HowGoodThisNeedsToBe
from ..what_work_needs_doing.how_the_work_went import HowTheWorkWent, create_successful_work_result, create_failed_work_result

logger = logging.getLogger(__name__)


class TeamThatFollowsAProcessToDoComplexWork(SomeoneThatCanDoWork):
    """
    A team that follows a detailed process to complete complex, multi-step work.

    This is like having a specialized team that has a proven process for handling
    complex work that requires multiple steps, quality checks, and domain expertise.

    Examples:
    - Team that reviews self-driving car videos for safety issues
    - Team that analyzes security footage for suspicious behavior
    - Team that processes medical videos according to regulations
    - Team that handles legal document review with compliance checks
    """

    def __init__(self, team_process, team_name: str, what_they_specialize_in: List[str]):
        super().__init__(
            their_name=f"team_{team_name.lower().replace(' ', '_')}",
            what_they_specialize_in=what_they_specialize_in
        )

        self.team_process = team_process  # The actual workflow/use case implementation
        self.team_name = team_name
        self.process_steps = []  # Will be populated by subclasses

        logger.info(f"👥 Team '{team_name}' is ready to handle complex work")

    def do_you_know_how_to_do_this_work(self, work_type: str, quality_needed: HowGoodThisNeedsToBe) -> bool:
        """
        Can this team handle this type of work with the required quality?

        Checks both the team's specialization and their process capabilities.
        """

        # Check if this is one of our specialties
        if work_type not in self.what_they_specialize_in:
            return False

        # Check if our team process can handle this work type
        if hasattr(self.team_process, 'can_handle_work_type'):
            if not self.team_process.can_handle_work_type(work_type):
                return False
        elif hasattr(self.team_process, 'can_handle_task'):
            # Try to check with a sample task (for compatibility with old interface)
            try:
                sample_task = self._create_sample_task_for_compatibility_check(work_type)
                if not self.team_process.can_handle_task(sample_task):
                    return False
            except Exception:
                # If we can't check, assume we can handle it if it's our specialty
                pass

        # Check if we can meet the quality requirements
        if hasattr(self.team_process, 'what_quality_can_we_guarantee'):
            team_guarantees = self.team_process.what_quality_can_we_guarantee()
            if team_guarantees.get('min_accuracy', 0) < quality_needed.how_accurate:
                return False
        elif hasattr(self.team_process, 'get_quality_guarantees'):
            # Compatibility with old interface
            team_guarantees = self.team_process.get_quality_guarantees()
            if team_guarantees.get('min_accuracy', 0) < quality_needed.how_accurate:
                return False

        # Check time requirements
        estimated_time = self.get_average_time_for_work_type(work_type)
        if estimated_time > quality_needed.must_finish_within_minutes:
            return False

        return True

    async def do_this_work_and_tell_me_how_it_went(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        """
        Have the team follow their process to complete the work.

        This coordinates the entire team process from start to finish.
        """

        logger.info(f"👥 Team {self.team_name} starting complex work: {work_request.what_work_to_do}")

        try:
            # Convert work request into format the team process can understand
            team_task = self._translate_work_request_for_team_process(work_request)

            # Have the team follow their process to complete the work
            if hasattr(self.team_process, 'follow_our_process_and_do_the_work'):
                # New clear interface
                team_result = await self.team_process.follow_our_process_and_do_the_work(team_task)
            elif hasattr(self.team_process, 'process'):
                # Compatibility with old interface
                team_result = await self.team_process.process(team_task)
            else:
                raise AttributeError(f"Team process doesn't have a recognized work method")

            # Convert the team's result back into our standard work result format
            work_result = self._translate_team_result_to_standard_format(team_result, work_request)

            # Record this work completion
            self.record_work_completion(work_request, work_result)

            logger.info(f"✅ Team {self.team_name} completed work with quality {work_result.how_well_it_was_done:.2f}")

            return work_result

        except Exception as e:
            logger.error(f"❌ Team {self.team_name} failed to complete work: {e}")

            failure_result = create_failed_work_result(
                who_tried_to_do_it=self.their_name,
                why_it_failed=f"Team process failed: {str(e)}",
                time_spent_minutes=0,
                what_to_do_about_it="Check team process implementation and try again"
            )

            self.record_work_completion(work_request, failure_result)
            return failure_result

    def tell_me_how_well_you_usually_do(self) -> Dict[str, Any]:
        """
        Get performance information for this team across all their work types.
        """

        # Get team process performance if available
        team_stats = {}
        if hasattr(self.team_process, 'get_performance_overview'):
            team_stats = self.team_process.get_performance_overview()
        elif hasattr(self.team_process, 'get_performance_stats'):
            team_stats = self.team_process.get_performance_stats()

        # Get our tracking of performance by work type
        performance_by_work_type = {}
        for work_type in self.what_they_specialize_in:
            assessment = self.am_i_good_at_this_type_of_work(work_type)
            performance_by_work_type[work_type] = assessment

        return {
            "worker_type": "process_team",
            "team_name": self.team_name,
            "their_name": self.their_name,
            "specializes_in": self.what_they_specialize_in,
            "process_steps": len(self.process_steps),
            "team_process_stats": team_stats,
            "work_type_performance": performance_by_work_type,
            "total_jobs_completed": len(self.work_history),
            "currently_available": self.are_you_available_right_now(),
            "workload_status": self.how_busy_are_you_lately()
        }

    def what_process_steps_do_you_follow(self) -> List[str]:
        """
        Describe the process steps this team follows.

        Returns:
            List of process steps in order
        """
        return self.process_steps.copy()

    def how_long_does_your_process_usually_take(self, work_type: str) -> Dict[str, Any]:
        """
        How long does this team's process usually take for this type of work?

        Args:
            work_type: Type of work to estimate timing for

        Returns:
            Dictionary with timing breakdown
        """
        avg_total_time = self.get_average_time_for_work_type(work_type)

        if not self.process_steps:
            return {
                "total_time_minutes": avg_total_time,
                "step_breakdown": "Process steps not defined",
                "confidence": "low"
            }

        # Estimate time per step (rough approximation)
        time_per_step = avg_total_time / len(self.process_steps) if self.process_steps else avg_total_time

        step_breakdown = {}
        for i, step in enumerate(self.process_steps):
            step_breakdown[f"step_{i+1}_{step}"] = time_per_step

        return {
            "total_time_minutes": avg_total_time,
            "estimated_steps": len(self.process_steps),
            "time_per_step": time_per_step,
            "step_breakdown": step_breakdown,
            "confidence": "medium" if len(self.work_history) >= 3 else "low"
        }

    def _translate_work_request_for_team_process(self, work_request: SomeoneAskedMeToDoThis):
        """
        Convert our clear work request into whatever format the team process expects.

        This is a bridge between our clear interface and existing team implementations.
        """

        try:
            # Try to create a task in the old format for compatibility
            from ..core.task import Task, TaskType

            # Map our clear work types to old task types
            task_type_mapping = {
                "check_driving_videos_for_safety": TaskType.DATA_ANNOTATION,
                "watch_security_cameras_for_trouble": TaskType.DATA_ANNOTATION,
                "review_medical_videos_properly": TaskType.DATA_ANNOTATION,
                "look_at_any_video_and_tell_me_about_it": TaskType.DATA_ANNOTATION,
                "read_legal_documents_and_check_for_problems": TaskType.DATA_ANNOTATION,
                "review_medical_records_for_accuracy": TaskType.DATA_ANNOTATION
            }

            old_task_type = task_type_mapping.get(work_request.what_work_to_do, TaskType.DATA_ANNOTATION)

            return Task(
                task_id=work_request.request_id,
                task_type=old_task_type,
                data=work_request.the_files_to_work_with,
                metadata={
                    "work_type": work_request.what_work_to_do,
                    "quality_requirements": {
                        "accuracy_needed": work_request.how_good_it_needs_to_be.how_accurate,
                        "human_review_required": work_request.how_good_it_needs_to_be.human_must_check,
                        "safety_critical": work_request.how_good_it_needs_to_be.mistakes_could_hurt_people,
                        "time_limit_minutes": work_request.how_good_it_needs_to_be.must_finish_within_minutes,
                        "audit_trail_required": work_request.how_good_it_needs_to_be.keep_records_of_who_did_what
                    },
                    "special_instructions": work_request.special_instructions,
                    "priority": work_request.priority_level,
                    "requested_by": work_request.who_requested_it
                }
            )

        except ImportError:
            # If old Task format doesn't exist, create a simple dict
            return {
                "task_id": work_request.request_id,
                "work_type": work_request.what_work_to_do,
                "data": work_request.the_files_to_work_with,
                "quality_requirements": {
                    "accuracy_needed": work_request.how_good_it_needs_to_be.how_accurate,
                    "human_review_required": work_request.how_good_it_needs_to_be.human_must_check,
                    "safety_critical": work_request.how_good_it_needs_to_be.mistakes_could_hurt_people,
                    "time_limit_minutes": work_request.how_good_it_needs_to_be.must_finish_within_minutes,
                    "audit_trail_required": work_request.how_good_it_needs_to_be.keep_records_of_who_did_what
                },
                "special_instructions": work_request.special_instructions,
                "priority": work_request.priority_level
            }

    def _translate_team_result_to_standard_format(self, team_result, original_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        """
        Convert team process result into our standard work result format.
        """

        # Handle different result formats
        if hasattr(team_result, 'success'):
            # Old TaskResult format
            return HowTheWorkWent(
                did_it_get_done=team_result.success,
                how_well_it_was_done=getattr(team_result, 'confidence', 0.8),
                who_did_it=self.their_name,
                how_long_it_took=getattr(team_result, 'processing_time_ms', 0) / 60000,  # Convert to minutes
                any_problems=getattr(team_result, 'errors', []) if hasattr(team_result, 'errors') else [],
                the_actual_results=getattr(team_result, 'output', {}),
                human_reviewed=team_result.metadata.get('human_reviewed', False) if hasattr(team_result, 'metadata') else False,
                met_quality_requirements=team_result.success and getattr(team_result, 'confidence', 0) >= original_request.how_good_it_needs_to_be.how_accurate
            )
        elif isinstance(team_result, dict):
            # Dictionary result format
            return HowTheWorkWent(
                did_it_get_done=team_result.get('success', False),
                how_well_it_was_done=team_result.get('confidence', team_result.get('quality', 0.8)),
                who_did_it=self.their_name,
                how_long_it_took=team_result.get('processing_time_ms', team_result.get('time_taken', 0)) / 60000,
                any_problems=team_result.get('problems', team_result.get('errors', [])),
                the_actual_results=team_result.get('output', team_result.get('results', {})),
                human_reviewed=team_result.get('human_reviewed', False),
                met_quality_requirements=team_result.get('success', False) and team_result.get('confidence', 0) >= original_request.how_good_it_needs_to_be.how_accurate
            )
        else:
            # Unknown result format - create a basic success result
            return create_successful_work_result(
                who_did_it=self.their_name,
                quality_score=0.8,  # Default quality assumption
                time_taken_minutes=30,  # Default time assumption
                actual_results={"team_result": str(team_result)},
                human_reviewed=False
            )

    def _create_sample_task_for_compatibility_check(self, work_type: str):
        """
        Create a sample task for checking if team process can handle work type.
        Used for compatibility with old interfaces.
        """
        try:
            from ..core.task import Task, TaskType

            return Task(
                task_id="compatibility_check",
                task_type=TaskType.DATA_ANNOTATION,
                data={"sample": "data"},
                metadata={"work_type": work_type}
            )
        except ImportError:
            return {
                "task_id": "compatibility_check",
                "work_type": work_type,
                "data": {"sample": "data"}
            }
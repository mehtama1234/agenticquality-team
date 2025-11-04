#!/usr/bin/env python3
"""
Someone That Can Do Work
========================

Base class for anyone or anything that can complete work.

Could be:
- A single AI specialist (really good at one thing)
- A team that follows a process (complex multi-step work)
- A group of humans and AI working together
"""

from abc import ABC, abstractmethod
from typing import Dict, List, Any, Optional
import logging

# Import our clear data structures
try:
    from what_work_needs_doing.someone_asked_me_to_do_this import SomeoneAskedMeToDoThis, HowGoodThisNeedsToBe
    from what_work_needs_doing.how_the_work_went import HowTheWorkWent
except ImportError:
    # Fallback for testing
    import sys
    import os
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from what_work_needs_doing.someone_asked_me_to_do_this import SomeoneAskedMeToDoThis, HowGoodThisNeedsToBe
    from what_work_needs_doing.how_the_work_went import HowTheWorkWent

logger = logging.getLogger(__name__)


class SomeoneThatCanDoWork(ABC):
    """
    Base class for anyone or anything that can complete work.

    This could be:
    - A single AI specialist who is really good at one specific thing
    - A team that follows a detailed process to do complex work
    - A combination of humans and AI working together
    - Any other kind of worker that can complete tasks
    """

    def __init__(self, their_name: str, what_they_specialize_in: List[str]):
        self.their_name = their_name
        self.what_they_specialize_in = what_they_specialize_in
        self.work_history = []  # Keep track of work they've done

        logger.info(f"👤 {their_name} is now available to do work: {', '.join(what_they_specialize_in)}")

    @abstractmethod
    def do_you_know_how_to_do_this_work(self, work_type: str, quality_needed: HowGoodThisNeedsToBe) -> bool:
        """
        Can you do this type of work with the quality that's needed?

        Args:
            work_type: Type of work being requested
            quality_needed: How well the work needs to be done

        Returns:
            True if this worker can handle the work, False otherwise
        """
        pass

    @abstractmethod
    async def do_this_work_and_tell_me_how_it_went(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        """
        Actually do the work and report back on how it went.

        Args:
            work_request: Details about what work needs to be done

        Returns:
            HowTheWorkWent: Complete report on the work results
        """
        pass

    @abstractmethod
    def tell_me_how_well_you_usually_do(self) -> Dict[str, Any]:
        """
        How well do you usually perform at different types of work?

        Returns:
            Dictionary with performance statistics
        """
        pass

    def what_types_of_work_do_you_know_how_to_do(self) -> List[str]:
        """
        Tell me what types of work you can handle.

        Returns:
            List of work types this worker can complete
        """
        return self.what_they_specialize_in.copy()

    def are_you_available_right_now(self) -> bool:
        """
        Are you available to take on new work right now?

        Default implementation always returns True.
        Subclasses can override to check capacity, schedules, etc.

        Returns:
            True if available for new work, False if busy
        """
        return True

    def how_busy_are_you_lately(self) -> Dict[str, Any]:
        """
        Get information about how busy this worker has been.

        Returns:
            Dictionary with workload information
        """
        recent_work = [w for w in self.work_history[-10:]]  # Last 10 jobs

        if not recent_work:
            return {
                "status": "not_busy",
                "recent_jobs": 0,
                "average_time_per_job": 0,
                "message": "No recent work history"
            }

        total_time = sum(job.get('time_taken', 0) for job in recent_work)
        avg_time = total_time / len(recent_work)

        if len(recent_work) >= 8:
            status = "very_busy"
        elif len(recent_work) >= 5:
            status = "moderately_busy"
        else:
            status = "not_very_busy"

        return {
            "status": status,
            "recent_jobs": len(recent_work),
            "average_time_per_job": avg_time,
            "total_recent_time": total_time
        }

    def record_work_completion(self, work_request: SomeoneAskedMeToDoThis, work_result: HowTheWorkWent):
        """
        Record that this worker completed a piece of work.

        This helps track performance and workload over time.
        """
        work_record = {
            'work_type': work_request.what_work_to_do,
            'quality_achieved': work_result.how_well_it_was_done,
            'time_taken': work_result.how_long_it_took,
            'success': work_result.did_it_get_done,
            'problems': work_result.any_problems,
            'when_completed': work_result.when_work_finished
        }

        self.work_history.append(work_record)

        # Keep only last 50 records to avoid memory bloat
        if len(self.work_history) > 50:
            self.work_history = self.work_history[-50:]

    def get_success_rate_for_work_type(self, work_type: str) -> float:
        """
        What percentage of this type of work do you usually complete successfully?

        Args:
            work_type: Type of work to check success rate for

        Returns:
            Success rate as a float between 0 and 1
        """
        relevant_work = [w for w in self.work_history if w['work_type'] == work_type]

        if not relevant_work:
            return 0.5  # Default assumption if no history

        successful_work = [w for w in relevant_work if w['success']]
        return len(successful_work) / len(relevant_work)

    def get_average_quality_for_work_type(self, work_type: str) -> float:
        """
        What's the average quality of your work for this type of task?

        Args:
            work_type: Type of work to check quality for

        Returns:
            Average quality score as a float between 0 and 1
        """
        relevant_work = [w for w in self.work_history if w['work_type'] == work_type]

        if not relevant_work:
            return 0.5  # Default assumption if no history

        total_quality = sum(w['quality_achieved'] for w in relevant_work)
        return total_quality / len(relevant_work)

    def get_average_time_for_work_type(self, work_type: str) -> float:
        """
        How long do you usually take for this type of work?

        Args:
            work_type: Type of work to check timing for

        Returns:
            Average time in minutes
        """
        relevant_work = [w for w in self.work_history if w['work_type'] == work_type]

        if not relevant_work:
            return 30.0  # Default assumption: 30 minutes

        total_time = sum(w['time_taken'] for w in relevant_work)
        return total_time / len(relevant_work)

    def am_i_good_at_this_type_of_work(self, work_type: str) -> Dict[str, Any]:
        """
        Overall assessment: am I good at this type of work?

        Args:
            work_type: Type of work to assess

        Returns:
            Dictionary with assessment details
        """
        if work_type not in self.what_they_specialize_in:
            return {
                "good_at_it": False,
                "reason": "This is not one of my specialties",
                "confidence": 0.0
            }

        success_rate = self.get_success_rate_for_work_type(work_type)
        avg_quality = self.get_average_quality_for_work_type(work_type)

        overall_score = (success_rate + avg_quality) / 2

        if overall_score >= 0.85:
            assessment = "excellent"
        elif overall_score >= 0.75:
            assessment = "good"
        elif overall_score >= 0.65:
            assessment = "decent"
        else:
            assessment = "needs_improvement"

        return {
            "good_at_it": overall_score >= 0.65,
            "assessment": assessment,
            "success_rate": success_rate,
            "average_quality": avg_quality,
            "overall_score": overall_score,
            "confidence": overall_score
        }


class OneAISpecialistWhoIsReallyGoodAtOneThing(SomeoneThatCanDoWork):
    """
    A single AI that specializes in one type of work.

    Like having an expert who is really good at:
    - Analyzing medical images
    - Reviewing legal contracts
    - Checking video quality
    - Finding problems in documents

    Fast and efficient for their specialty, but can't do other types of work.
    """

    def __init__(self, the_ai_specialist, what_they_specialize_in: List[str]):
        super().__init__(
            their_name=f"ai_specialist_{the_ai_specialist.name if hasattr(the_ai_specialist, 'name') else 'unnamed'}",
            what_they_specialize_in=what_they_specialize_in
        )
        self.the_ai_specialist = the_ai_specialist

    def do_you_know_how_to_do_this_work(self, work_type: str, quality_needed: HowGoodThisNeedsToBe) -> bool:
        # Check if this AI knows how to do this type of work
        if work_type not in self.what_they_specialize_in:
            return False

        # Check if the AI can meet the quality requirements
        if hasattr(self.the_ai_specialist, 'get_performance_stats'):
            their_usual_performance = self.the_ai_specialist.get_performance_stats()
            if their_usual_performance.get('accuracy', 0) < quality_needed.how_accurate:
                return False

        # Check if they can meet time requirements
        avg_time = self.get_average_time_for_work_type(work_type)
        if avg_time > quality_needed.must_finish_within_minutes:
            return False

        return True

    async def do_this_work_and_tell_me_how_it_went(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        logger.info(f"🤖 {self.their_name} starting work: {work_request.what_work_to_do}")

        # Convert the work request into something the AI specialist can understand
        ai_task = self._translate_work_request_for_ai(work_request)

        try:
            # Have the specialist AI do the work
            ai_result = await self.the_ai_specialist.execute(ai_task)

            # Convert the AI's result back into a standard work result format
            work_result = HowTheWorkWent(
                did_it_get_done=ai_result.success,
                how_well_it_was_done=ai_result.confidence,
                who_did_it=self.their_name,
                how_long_it_took=getattr(ai_result, 'processing_time_ms', 0) / 60000,  # Convert to minutes
                any_problems=getattr(ai_result, 'errors', []) if hasattr(ai_result, 'errors') else [],
                the_actual_results=ai_result.output,
                human_reviewed=False  # AI specialists don't include human review
            )

            # Record this work completion
            self.record_work_completion(work_request, work_result)

            logger.info(f"✅ {self.their_name} completed work with quality {work_result.how_well_it_was_done:.2f}")

            return work_result

        except Exception as e:
            logger.error(f"❌ {self.their_name} failed to complete work: {e}")

            failure_result = HowTheWorkWent(
                did_it_get_done=False,
                how_well_it_was_done=0.0,
                who_did_it=self.their_name,
                how_long_it_took=0,
                any_problems=[f"AI specialist failed: {str(e)}"],
                the_actual_results={},
                why_it_failed=str(e)
            )

            self.record_work_completion(work_request, failure_result)
            return failure_result

    def tell_me_how_well_you_usually_do(self) -> Dict[str, Any]:
        if hasattr(self.the_ai_specialist, 'get_performance_stats'):
            ai_stats = self.the_ai_specialist.get_performance_stats()
        else:
            ai_stats = {}

        performance_by_work_type = {}
        for work_type in self.what_they_specialize_in:
            assessment = self.am_i_good_at_this_type_of_work(work_type)
            performance_by_work_type[work_type] = assessment

        return {
            "worker_type": "ai_specialist",
            "name": self.their_name,
            "specializes_in": self.what_they_specialize_in,
            "ai_performance_stats": ai_stats,
            "work_type_performance": performance_by_work_type,
            "total_jobs_completed": len(self.work_history),
            "currently_available": self.are_you_available_right_now(),
            "workload_status": self.how_busy_are_you_lately()
        }

    def _translate_work_request_for_ai(self, work_request: SomeoneAskedMeToDoThis):
        """
        Convert our clear work request into whatever format the AI specialist expects.

        This is a bridge between our clear interface and the existing AI implementation.
        """
        # Try to create a task in the format the AI expects
        # This will need to be customized based on the specific AI interface

        try:
            # Import the old Task format for compatibility
            from ..core.task import Task, TaskType

            # Try to map our clear work type to old task type
            task_type_mapping = {
                "check_driving_videos_for_safety": TaskType.DATA_ANNOTATION,
                "watch_security_cameras_for_trouble": TaskType.DATA_ANNOTATION,
                "review_medical_videos_properly": TaskType.DATA_ANNOTATION,
                "look_at_any_video_and_tell_me_about_it": TaskType.DATA_ANNOTATION
            }

            old_task_type = task_type_mapping.get(work_request.what_work_to_do, TaskType.DATA_ANNOTATION)

            return Task(
                task_id=work_request.request_id,
                task_type=old_task_type,
                data=work_request.the_files_to_work_with,
                metadata={
                    "quality_requirements": {
                        "accuracy_needed": work_request.how_good_it_needs_to_be.how_accurate,
                        "human_review_required": work_request.how_good_it_needs_to_be.human_must_check,
                        "safety_critical": work_request.how_good_it_needs_to_be.mistakes_could_hurt_people
                    },
                    "special_instructions": work_request.special_instructions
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
                    "safety_critical": work_request.how_good_it_needs_to_be.mistakes_could_hurt_people
                }
            }
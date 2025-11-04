#!/usr/bin/env python3
"""
List Of People Who Can Do Work
==============================

A list of everyone who can do work, and what they're good at.

Like a phone book that tells you:
- Who knows how to fix cars
- Who can review legal documents
- Who is good at checking videos for problems
"""

import logging
from typing import Dict, List, Any, Optional

try:
    from .someone_that_can_do_work import SomeoneThatCanDoWork
    from what_work_needs_doing.someone_asked_me_to_do_this import HowGoodThisNeedsToBe
except ImportError:
    # Fallback for testing
    import sys
    import os
    sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    from someone_that_can_do_work import SomeoneThatCanDoWork
    from what_work_needs_doing.someone_asked_me_to_do_this import HowGoodThisNeedsToBe

logger = logging.getLogger(__name__)


class ListOfPeopleWhoCanDoWork:
    """
    A directory of everyone who can do work, organized by what they're good at.

    This is like a smart phone book that helps you find:
    - Who knows how to do specific types of work
    - How good each person is at different types of work
    - Who is available right now to take on new work
    - What types of work we can handle as an organization
    """

    def __init__(self):
        # Dictionary mapping worker names to worker objects
        self.all_workers: Dict[str, SomeoneThatCanDoWork] = {}

        # Dictionary mapping work types to lists of workers who can do them
        self.work_type_to_workers: Dict[str, List[str]] = {}

        # Statistics about our workforce
        self.workforce_stats = {
            "total_workers": 0,
            "work_types_covered": 0,
            "workers_added_today": 0
        }

        logger.info("📋 Created new directory of people who can do work")

    def add_new_person_who_can_work(self, worker: SomeoneThatCanDoWork, what_they_are_good_at: List[str]):
        """
        Add a new person to our list of people who can do work.

        Args:
            worker: The person/team/AI that can do work
            what_they_are_good_at: List of work types they can handle
        """

        # Check if we already have this worker
        if worker.their_name in self.all_workers:
            logger.warning(f"⚠️ Worker {worker.their_name} is already in our directory - updating their capabilities")

        # Add the worker to our main directory
        self.all_workers[worker.their_name] = worker

        # Add them to the work type mappings
        for work_type in what_they_are_good_at:
            if work_type not in self.work_type_to_workers:
                self.work_type_to_workers[work_type] = []

            if worker.their_name not in self.work_type_to_workers[work_type]:
                self.work_type_to_workers[work_type].append(worker.their_name)

        # Update statistics
        self.workforce_stats["total_workers"] = len(self.all_workers)
        self.workforce_stats["work_types_covered"] = len(self.work_type_to_workers)
        self.workforce_stats["workers_added_today"] += 1

        logger.info(f"👥 Added {worker.their_name} who can do: {', '.join(what_they_are_good_at)}")
        logger.info(f"📊 Directory now has {self.workforce_stats['total_workers']} workers covering {self.workforce_stats['work_types_covered']} work types")

    def find_people_who_know_how_to_do(self, work_type: str) -> List[SomeoneThatCanDoWork]:
        """
        Find all the people who know how to do this specific type of work.

        Args:
            work_type: The type of work that needs to be done

        Returns:
            List of workers who can handle this type of work
        """

        logger.info(f"🔍 Looking for people who know how to do: {work_type}")

        # Check if we have anyone for this work type
        if work_type not in self.work_type_to_workers:
            logger.warning(f"❌ No one in our directory knows how to do: {work_type}")
            return []

        # Get the list of worker names who can do this work
        worker_names = self.work_type_to_workers[work_type]

        # Convert names to actual worker objects
        available_workers = []
        for worker_name in worker_names:
            if worker_name in self.all_workers:
                worker = self.all_workers[worker_name]

                # Check if they're available right now
                if worker.are_you_available_right_now():
                    available_workers.append(worker)
                else:
                    logger.info(f"⏳ {worker_name} knows how to do this work but is currently busy")

        logger.info(f"✅ Found {len(available_workers)} people available for {work_type}")

        return available_workers

    def find_best_person_for_specific_work(
        self,
        work_type: str,
        quality_needed: HowGoodThisNeedsToBe
    ) -> Optional[SomeoneThatCanDoWork]:
        """
        Find the best person for this specific work, considering quality requirements.

        Args:
            work_type: Type of work to be done
            quality_needed: How well the work needs to be done

        Returns:
            The best available worker, or None if no one can meet requirements
        """

        # Find everyone who can do this work
        potential_workers = self.find_people_who_know_how_to_do(work_type)

        if not potential_workers:
            return None

        # Filter to only those who can meet the quality requirements
        qualified_workers = []
        for worker in potential_workers:
            if worker.do_you_know_how_to_do_this_work(work_type, quality_needed):
                qualified_workers.append(worker)

        if not qualified_workers:
            logger.warning(f"⚠️ Found {len(potential_workers)} workers for {work_type}, but none can meet quality requirements")
            return None

        # For now, simple selection - pick the first qualified worker
        # TODO: Implement sophisticated scoring based on performance history
        best_worker = qualified_workers[0]

        logger.info(f"🎯 Selected {best_worker.their_name} as best for {work_type}")

        return best_worker

    def what_types_of_work_can_we_handle(self) -> List[str]:
        """
        Tell me what types of work we can currently handle.

        Returns:
            List of work types that someone in our directory knows how to do
        """
        return list(self.work_type_to_workers.keys())

    def how_many_people_know_how_to_do(self, work_type: str) -> int:
        """
        How many people know how to do this specific type of work?

        Args:
            work_type: Type of work to count workers for

        Returns:
            Number of workers who can handle this work type
        """
        if work_type not in self.work_type_to_workers:
            return 0

        return len(self.work_type_to_workers[work_type])

    def who_is_the_best_at(self, work_type: str) -> Optional[Dict[str, Any]]:
        """
        Who is usually the best person at this type of work?

        Args:
            work_type: Type of work to find the best person for

        Returns:
            Information about the best person for this work type
        """

        workers_for_this_type = self.find_people_who_know_how_to_do(work_type)

        if not workers_for_this_type:
            return None

        # Score each worker based on their historical performance
        worker_scores = []
        for worker in workers_for_this_type:
            assessment = worker.am_i_good_at_this_type_of_work(work_type)
            worker_scores.append({
                "worker": worker,
                "score": assessment.get("overall_score", 0.5),
                "assessment": assessment
            })

        # Sort by score (highest first)
        worker_scores.sort(key=lambda x: x["score"], reverse=True)

        best_worker_info = worker_scores[0]

        return {
            "best_worker_name": best_worker_info["worker"].their_name,
            "their_score": best_worker_info["score"],
            "why_they_are_best": best_worker_info["assessment"],
            "how_much_better": best_worker_info["score"] - (worker_scores[1]["score"] if len(worker_scores) > 1 else 0.5)
        }

    def get_workforce_overview(self) -> Dict[str, Any]:
        """
        Get an overview of our entire workforce and capabilities.

        Returns:
            Dictionary with comprehensive workforce information
        """

        # Count workers by type
        worker_types = {}
        for worker in self.all_workers.values():
            worker_performance = worker.tell_me_how_well_you_usually_do()
            worker_type = worker_performance.get("worker_type", "unknown")
            worker_types[worker_type] = worker_types.get(worker_type, 0) + 1

        # Count coverage by work type
        work_type_coverage = {}
        for work_type, worker_names in self.work_type_to_workers.items():
            available_now = len([
                name for name in worker_names
                if name in self.all_workers and self.all_workers[name].are_you_available_right_now()
            ])
            work_type_coverage[work_type] = {
                "total_workers": len(worker_names),
                "available_now": available_now,
                "coverage_level": "good" if available_now >= 2 else "limited" if available_now == 1 else "none"
            }

        return {
            "total_workers": self.workforce_stats["total_workers"],
            "work_types_covered": self.workforce_stats["work_types_covered"],
            "worker_types": worker_types,
            "work_type_coverage": work_type_coverage,
            "capacity_summary": self._assess_overall_capacity()
        }

    def find_workers_who_specialize_in(self, specialty_area: str) -> List[SomeoneThatCanDoWork]:
        """
        Find workers who specialize in a specific area (like "video", "medical", "safety").

        Args:
            specialty_area: Area of specialization to look for

        Returns:
            List of workers who specialize in this area
        """

        matching_workers = []
        specialty_lower = specialty_area.lower()

        for worker in self.all_workers.values():
            # Check if their specializations contain this area
            for specialization in worker.what_they_specialize_in:
                if specialty_lower in specialization.lower():
                    matching_workers.append(worker)
                    break  # Don't add the same worker multiple times

        logger.info(f"🎯 Found {len(matching_workers)} workers who specialize in '{specialty_area}'")

        return matching_workers

    def remove_worker_who_is_no_longer_available(self, worker_name: str):
        """
        Remove a worker from our directory (they're no longer available).

        Args:
            worker_name: Name of the worker to remove
        """

        if worker_name not in self.all_workers:
            logger.warning(f"⚠️ Tried to remove {worker_name} but they're not in our directory")
            return

        # Remove from main directory
        removed_worker = self.all_workers.pop(worker_name)

        # Remove from work type mappings
        for work_type, worker_list in self.work_type_to_workers.items():
            if worker_name in worker_list:
                worker_list.remove(worker_name)

        # Clean up empty work type mappings
        empty_work_types = [wt for wt, workers in self.work_type_to_workers.items() if not workers]
        for work_type in empty_work_types:
            del self.work_type_to_workers[work_type]

        # Update statistics
        self.workforce_stats["total_workers"] = len(self.all_workers)
        self.workforce_stats["work_types_covered"] = len(self.work_type_to_workers)

        logger.info(f"👋 Removed {worker_name} from directory")
        logger.info(f"📊 Directory now has {self.workforce_stats['total_workers']} workers")

    def _assess_overall_capacity(self) -> Dict[str, Any]:
        """
        Assess our overall capacity to handle different types of work.

        Returns:
            Dictionary with capacity assessment
        """

        # Count how many workers are available right now
        available_workers = [
            worker for worker in self.all_workers.values()
            if worker.are_you_available_right_now()
        ]

        # Assess capacity levels
        if len(available_workers) == 0:
            capacity_level = "no_capacity"
            capacity_message = "No workers currently available"
        elif len(available_workers) < 3:
            capacity_level = "limited_capacity"
            capacity_message = f"Only {len(available_workers)} workers available"
        elif len(available_workers) < 10:
            capacity_level = "moderate_capacity"
            capacity_message = f"{len(available_workers)} workers available"
        else:
            capacity_level = "high_capacity"
            capacity_message = f"{len(available_workers)} workers available"

        # Find work types with no coverage
        uncovered_work_types = []
        limited_coverage_work_types = []

        for work_type, coverage_info in self.work_type_coverage.items() if hasattr(self, 'work_type_coverage') else []:
            if coverage_info["available_now"] == 0:
                uncovered_work_types.append(work_type)
            elif coverage_info["available_now"] == 1:
                limited_coverage_work_types.append(work_type)

        return {
            "capacity_level": capacity_level,
            "capacity_message": capacity_message,
            "available_workers": len(available_workers),
            "total_workers": len(self.all_workers),
            "availability_percentage": len(available_workers) / max(len(self.all_workers), 1) * 100,
            "uncovered_work_types": uncovered_work_types,
            "limited_coverage_work_types": limited_coverage_work_types
        }
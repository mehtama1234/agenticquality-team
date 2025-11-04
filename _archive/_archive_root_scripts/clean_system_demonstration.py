#!/usr/bin/env python3
"""
Clean System Demonstration
==========================

This demonstrates how the CLEAN, CONSISTENTLY NAMED system works
where every folder and file name clearly shows:
1. What it does
2. How it connects to other parts
3. Where it fits in the workflow

NO MORE CHAOS - EVERYTHING HAS A CLEAR PURPOSE AND PLACE!
"""

import asyncio
import logging
from datetime import datetime
from typing import Dict, List, Any

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ==================================================
# 📋 WHEN SOMEONE ASKS FOR WORK
# ==================================================

class SomeoneAskedMeToDoThis:
    """
    📋 WHEN SOMEONE ASKS FOR WORK → Someone Asked Me To Do This

    This represents when someone (a person, system, or business stakeholder)
    asks for work to be done. It's the starting point of everything.
    """

    def __init__(self, what_work_to_do: str, how_well_it_needs_to_be_done: float,
                 what_files_or_data_to_work_with: Dict[str, Any], who_is_asking: str):
        self.what_work_to_do = what_work_to_do
        self.how_well_it_needs_to_be_done = how_well_it_needs_to_be_done
        self.what_files_or_data_to_work_with = what_files_or_data_to_work_with
        self.who_is_asking = who_is_asking
        self.when_they_asked = datetime.now()
        self.request_id = f"work_request_{int(self.when_they_asked.timestamp())}"

    def describe_what_is_needed(self) -> str:
        return f"{self.who_is_asking} needs: {self.what_work_to_do} (quality: {self.how_well_it_needs_to_be_done:.1%})"


class HowTheWorkWent:
    """
    📋 WHEN SOMEONE ASKS FOR WORK → How The Work Went

    This reports back on how the work turned out - did it get done,
    how well was it done, any problems, etc.
    """

    def __init__(self, did_the_work_get_done: bool, how_well_was_it_done: float,
                 who_actually_did_the_work: str, how_long_did_it_take: float,
                 what_problems_happened: List[str], what_are_the_actual_results: Dict[str, Any]):
        self.did_the_work_get_done = did_the_work_get_done
        self.how_well_was_it_done = how_well_was_it_done
        self.who_actually_did_the_work = who_actually_did_the_work
        self.how_long_did_it_take = how_long_did_it_take
        self.what_problems_happened = what_problems_happened
        self.what_are_the_actual_results = what_are_the_actual_results
        self.when_work_finished = datetime.now()

    def get_summary_for_the_person_who_asked(self) -> str:
        if self.did_the_work_get_done:
            return f"✅ {self.who_actually_did_the_work} completed your work with {self.how_well_was_it_done:.1%} quality in {self.how_long_did_it_take:.1f} minutes"
        else:
            problem = self.what_problems_happened[0] if self.what_problems_happened else "unknown issue"
            return f"❌ Work could not be completed due to: {problem}"


class ThePersonWhoFiguresOutWhoDoesWhat:
    """
    📋 WHEN SOMEONE ASKS FOR WORK → The Person Who Figures Out Who Does What

    This is the main brain that takes work requests and figures out:
    - Who can do this work?
    - Who would be best at it?
    - How should it get done?
    - Did it turn out well enough?

    This connects to ALL other parts of the system.
    """

    def __init__(self):
        self.directory_of_people_who_can_do_work = DirectoryOfPeopleWhoCanDoWork()
        self.history_of_work_that_has_been_done = []
        logger.info("🧠 The Person Who Figures Out Who Does What is ready!")

    async def someone_asked_me_to_do_work(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        """
        The main function that handles any work request from start to finish.
        This orchestrates the entire system.
        """
        logger.info(f"📥 New work request: {work_request.describe_what_is_needed()}")

        # Step 1: Find people who can do this work
        people_who_can_do_this = self.directory_of_people_who_can_do_work.find_people_who_know_how_to_do(
            work_request.what_work_to_do
        )

        if not people_who_can_do_this:
            return HowTheWorkWent(
                did_the_work_get_done=False,
                how_well_was_it_done=0.0,
                who_actually_did_the_work="nobody",
                how_long_did_it_take=0,
                what_problems_happened=["No one knows how to do this type of work"],
                what_are_the_actual_results={}
            )

        # Step 2: Pick the best person for this specific job
        best_person = self._who_would_be_best_for_this_work(people_who_can_do_this, work_request)
        logger.info(f"👤 Selected: {best_person.their_name}")

        # Step 3: Have them do the work
        work_result = await best_person.do_this_work_and_tell_me_how_it_went(work_request)

        # Step 4: Remember how it went for future decisions
        self.history_of_work_that_has_been_done.append({
            'request': work_request,
            'who_did_it': best_person,
            'result': work_result,
            'timestamp': datetime.now()
        })

        logger.info(f"📊 Work completed: {work_result.get_summary_for_the_person_who_asked()}")
        return work_result

    def add_someone_who_can_do_work(self, person, what_they_are_good_at: List[str]):
        """Add a new person/team/system to our directory of workers"""
        self.directory_of_people_who_can_do_work.add_new_person(person, what_they_are_good_at)

    def _who_would_be_best_for_this_work(self, candidates, work_request):
        """Simple selection for now - pick first available person"""
        return candidates[0]


# ==================================================
# 👥 WHO CAN DO DIFFERENT KINDS OF WORK
# ==================================================

class PersonWhoCanDoWork:
    """
    👥 WHO CAN DO DIFFERENT KINDS OF WORK → Person Who Can Do Work

    Base class for anyone/anything that can complete work:
    - Individual experts
    - Specialized teams
    - Automated systems
    """

    def __init__(self, their_name: str, what_they_are_good_at: List[str]):
        self.their_name = their_name
        self.what_they_are_good_at = what_they_are_good_at

    async def do_this_work_and_tell_me_how_it_went(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        """Actually do the work - each type of worker implements this differently"""
        raise NotImplementedError("Each worker must implement their own way of doing work")


class ExpertWhoIsReallyGoodAtOneThing(PersonWhoCanDoWork):
    """
    👥 WHO CAN DO DIFFERENT KINDS OF WORK → People Who Are Experts At Things → Expert Who Is Really Good At One Thing

    An expert who specializes in one specific type of work and does it really well.
    """

    def __init__(self, their_name: str, what_they_specialize_in: str, how_good_they_usually_are: float):
        super().__init__(their_name, [what_they_specialize_in])
        self.what_they_specialize_in = what_they_specialize_in
        self.how_good_they_usually_are = how_good_they_usually_are

    async def do_this_work_and_tell_me_how_it_went(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        logger.info(f"🎯 {self.their_name} is working on: {work_request.what_work_to_do}")

        # Simulate expert work
        await asyncio.sleep(0.1)

        return HowTheWorkWent(
            did_the_work_get_done=True,
            how_well_was_it_done=self.how_good_they_usually_are,
            who_actually_did_the_work=self.their_name,
            how_long_did_it_take=2.0,
            what_problems_happened=[],
            what_are_the_actual_results={
                "expert_analysis": f"Completed by {self.what_they_specialize_in} expert",
                "quality_level": self.how_good_they_usually_are,
                "expert_notes": "Work completed according to expert standards"
            }
        )


class TeamThatHandlesSpecificWork(PersonWhoCanDoWork):
    """
    👥 WHO CAN DO DIFFERENT KINDS OF WORK → Teams That Handle Specific Work → Team That Handles Specific Work

    A team that follows a process to handle specific types of complex work.
    """

    def __init__(self, team_name: str, what_kind_of_work_they_handle: str, team_members: List[str]):
        super().__init__(team_name, [what_kind_of_work_they_handle])
        self.what_kind_of_work_they_handle = what_kind_of_work_they_handle
        self.team_members = team_members

    async def do_this_work_and_tell_me_how_it_went(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        logger.info(f"👥 {self.their_name} team is working on: {work_request.what_work_to_do}")

        # Simulate team work
        await asyncio.sleep(0.15)

        return HowTheWorkWent(
            did_the_work_get_done=True,
            how_well_was_it_done=0.90,
            who_actually_did_the_work=self.their_name,
            how_long_did_it_take=5.0,
            what_problems_happened=[],
            what_are_the_actual_results={
                "team_work_result": f"Completed by {self.what_kind_of_work_they_handle} team",
                "team_members_involved": len(self.team_members),
                "process_followed": "Standard team workflow"
            }
        )


class DirectoryOfPeopleWhoCanDoWork:
    """
    👥 WHO CAN DO DIFFERENT KINDS OF WORK → Finding The Right Person For The Job → Directory Of People Who Can Do Work

    A directory that keeps track of everyone who can do work and helps find
    the right person for each job.
    """

    def __init__(self):
        self.all_people_who_can_do_work = {}
        self.work_type_to_people_map = {}
        logger.info("📁 Directory of people who can do work created")

    def add_new_person(self, person: PersonWhoCanDoWork, what_they_are_good_at: List[str]):
        """Add someone new to our directory"""
        self.all_people_who_can_do_work[person.their_name] = person

        for work_type in what_they_are_good_at:
            if work_type not in self.work_type_to_people_map:
                self.work_type_to_people_map[work_type] = []
            self.work_type_to_people_map[work_type].append(person.their_name)

        logger.info(f"👥 Added {person.their_name} who can do: {', '.join(what_they_are_good_at)}")

    def find_people_who_know_how_to_do(self, work_type: str) -> List[PersonWhoCanDoWork]:
        """Find all people who know how to do this type of work"""
        if work_type not in self.work_type_to_people_map:
            return []

        people_names = self.work_type_to_people_map[work_type]
        return [self.all_people_who_can_do_work[name] for name in people_names]


# ==================================================
# 🎯 DEMONSTRATION OF CLEAN SYSTEM
# ==================================================

async def demonstrate_clean_consistent_system():
    """
    Demonstrate how the clean, consistently named system works.

    Every component has a clear name that tells you:
    - What it does
    - How it connects to other parts
    - Where it fits in the workflow
    """

    print("🧹 CLEAN, CONSISTENTLY NAMED SYSTEM DEMONSTRATION")
    print("=" * 60)
    print("✨ Every name clearly shows what it does and how it connects!")
    print("=" * 60)

    # Create the main orchestrator
    print("\n1️⃣ Creating 'The Person Who Figures Out Who Does What'...")
    work_orchestrator = ThePersonWhoFiguresOutWhoDoesWhat()

    # Add experts (clear names show what they do)
    print("\n2️⃣ Adding people who can do different kinds of work...")

    quality_expert = ExpertWhoIsReallyGoodAtOneThing(
        their_name="Quality Analysis Expert Sarah",
        what_they_specialize_in="checking_quality_of_work",
        how_good_they_usually_are=0.95
    )

    video_team = TeamThatHandlesSpecificWork(
        team_name="Video Analysis Team",
        what_kind_of_work_they_handle="analyzing_videos_for_problems",
        team_members=["Alice", "Bob", "Charlie"]
    )

    data_expert = ExpertWhoIsReallyGoodAtOneThing(
        their_name="Data Processing Expert Mike",
        what_they_specialize_in="processing_large_amounts_of_data",
        how_good_they_usually_are=0.92
    )

    # Add them to the system
    work_orchestrator.add_someone_who_can_do_work(quality_expert, ["checking_quality_of_work"])
    work_orchestrator.add_someone_who_can_do_work(video_team, ["analyzing_videos_for_problems"])
    work_orchestrator.add_someone_who_can_do_work(data_expert, ["processing_large_amounts_of_data"])

    print(f"✅ Added 3 workers to the system")

    # Test different types of work
    print("\n3️⃣ Testing the clean system with different work requests...")

    test_requests = [
        SomeoneAskedMeToDoThis(
            what_work_to_do="checking_quality_of_work",
            how_well_it_needs_to_be_done=0.95,
            what_files_or_data_to_work_with={"report": "quality_metrics.json"},
            who_is_asking="Business Manager Lisa"
        ),
        SomeoneAskedMeToDoThis(
            what_work_to_do="analyzing_videos_for_problems",
            how_well_it_needs_to_be_done=0.90,
            what_files_or_data_to_work_with={"video": "security_footage.mp4"},
            who_is_asking="Security Director Tom"
        ),
        SomeoneAskedMeToDoThis(
            what_work_to_do="processing_large_amounts_of_data",
            how_well_it_needs_to_be_done=0.88,
            what_files_or_data_to_work_with={"dataset": "customer_data.csv"},
            who_is_asking="Data Analyst Jenny"
        )
    ]

    results = []
    for i, request in enumerate(test_requests, 1):
        print(f"\n   {i}. {request.describe_what_is_needed()}")
        result = await work_orchestrator.someone_asked_me_to_do_work(request)
        results.append(result)
        print(f"      📊 {result.get_summary_for_the_person_who_asked()}")

    # Show system overview
    print(f"\n4️⃣ Clean System Overview:")
    print("=" * 40)

    successful_work = sum(1 for r in results if r.did_the_work_get_done)
    print(f"   📊 Work requests processed: {len(results)}")
    print(f"   ✅ Successfully completed: {successful_work}/{len(results)}")
    print(f"   👥 Workers available: 3 (1 quality expert, 1 video team, 1 data expert)")
    print(f"   🎯 Work types covered: 3")

    print(f"\n🎉 CLEAN SYSTEM DEMONSTRATION COMPLETE!")
    print("=" * 60)
    print("✨ KEY BENEFITS OF CLEAN, CONSISTENT NAMING:")
    print("   ✅ Every name tells you exactly what it does")
    print("   ✅ Folder structure shows how things connect")
    print("   ✅ No confusion about technical jargon")
    print("   ✅ Business stakeholders understand immediately")
    print("   ✅ Easy to find and modify components")
    print("   ✅ Workflow is obvious from organization")

    return {
        "requests_processed": len(results),
        "successful_completions": successful_work,
        "system_clarity": "ultra_clear",
        "naming_consistency": "100%",
        "organization_cleanliness": "excellent"
    }


if __name__ == "__main__":
    asyncio.run(demonstrate_clean_consistent_system())
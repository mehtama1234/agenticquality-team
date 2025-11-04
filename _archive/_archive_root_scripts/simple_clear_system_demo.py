#!/usr/bin/env python3
"""
Simple Clear System Demo
========================

Demonstrates the new ultra-clear naming system with a working example.

This shows how the new system works without complex imports.
"""

import asyncio
import logging
from datetime import datetime
from typing import Dict, List, Any, Optional

# Set up logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


# ==========================================
# CLEAR DATA STRUCTURES
# ==========================================

class HowGoodThisNeedsToBe:
    """Requirements for how well work needs to be done"""

    def __init__(self, how_accurate: float, human_must_check: bool,
                 mistakes_could_hurt_people: bool, must_finish_within_minutes: int,
                 keep_records_of_who_did_what: bool):
        self.how_accurate = how_accurate
        self.human_must_check = human_must_check
        self.mistakes_could_hurt_people = mistakes_could_hurt_people
        self.must_finish_within_minutes = must_finish_within_minutes
        self.keep_records_of_who_did_what = keep_records_of_who_did_what


class SomeoneAskedMeToDoThis:
    """Information about work that someone wants done"""

    def __init__(self, what_work_to_do: str, the_files_to_work_with: Dict[str, Any],
                 how_good_it_needs_to_be: HowGoodThisNeedsToBe, who_requested_it: str = None):
        self.what_work_to_do = what_work_to_do
        self.the_files_to_work_with = the_files_to_work_with
        self.how_good_it_needs_to_be = how_good_it_needs_to_be
        self.who_requested_it = who_requested_it
        self.request_id = f"work_{datetime.now().timestamp()}"


class HowTheWorkWent:
    """Report on how a piece of work turned out"""

    def __init__(self, did_it_get_done: bool, how_well_it_was_done: float,
                 who_did_it: str, how_long_it_took: float, any_problems: List[str],
                 the_actual_results: Dict[str, Any]):
        self.did_it_get_done = did_it_get_done
        self.how_well_it_was_done = how_well_it_was_done
        self.who_did_it = who_did_it
        self.how_long_it_took = how_long_it_took
        self.any_problems = any_problems
        self.the_actual_results = the_actual_results

    def get_human_readable_summary(self) -> str:
        if self.did_it_get_done:
            return f"✅ Work completed by {self.who_did_it} with {self.how_well_it_was_done:.1%} quality in {self.how_long_it_took:.1f} minutes"
        else:
            return f"❌ Work failed - {self.any_problems[0] if self.any_problems else 'Unknown reason'}"


# ==========================================
# WORKERS
# ==========================================

class SomeoneThatCanDoWork:
    """Base class for anyone who can do work"""

    def __init__(self, their_name: str, what_they_specialize_in: List[str]):
        self.their_name = their_name
        self.what_they_specialize_in = what_they_specialize_in

    def do_you_know_how_to_do_this_work(self, work_type: str, quality_needed: HowGoodThisNeedsToBe) -> bool:
        return work_type in self.what_they_specialize_in

    async def do_this_work_and_tell_me_how_it_went(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        # Mock implementation - simulate doing work
        logger.info(f"🤖 {self.their_name} is working on: {work_request.what_work_to_do}")

        await asyncio.sleep(0.1)  # Simulate work time

        return HowTheWorkWent(
            did_it_get_done=True,
            how_well_it_was_done=0.95,
            who_did_it=self.their_name,
            how_long_it_took=2.5,
            any_problems=[],
            the_actual_results={
                "work_type": work_request.what_work_to_do,
                "completed_by": self.their_name,
                "quality_achieved": 0.95
            }
        )


class PeopleWhoCheckDrivingVideosForDangers(SomeoneThatCanDoWork):
    """Team that watches self-driving car videos and spots dangerous situations"""

    def __init__(self):
        super().__init__(
            their_name="Driving Video Safety Analysis Team",
            what_they_specialize_in=["check_driving_videos_for_safety"]
        )

    async def do_this_work_and_tell_me_how_it_went(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        logger.info(f"🚗 {self.their_name} analyzing driving video for safety...")

        await asyncio.sleep(0.2)  # Simulate analysis time

        return HowTheWorkWent(
            did_it_get_done=True,
            how_well_it_was_done=0.998,  # 99.8% for safety-critical
            who_did_it=self.their_name,
            how_long_it_took=12.3,
            any_problems=[],
            the_actual_results={
                "dangers_detected": [
                    {"type": "pedestrian_in_crosswalk", "timestamp": "00:02:15", "risk_level": "high"},
                    {"type": "vehicle_following_too_close", "timestamp": "00:04:42", "risk_level": "medium"}
                ],
                "safety_score": 0.998,
                "regulatory_compliant": True,
                "audit_trail_id": "safety_audit_12345"
            }
        )


class PeopleWhoWatchSecurityCamerasForTrouble(SomeoneThatCanDoWork):
    """Team that watches security camera footage and spots suspicious behavior"""

    def __init__(self):
        super().__init__(
            their_name="Security Camera Monitoring Team",
            what_they_specialize_in=["watch_security_cameras_for_trouble"]
        )

    async def do_this_work_and_tell_me_how_it_went(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        logger.info(f"🛡️ {self.their_name} analyzing security footage for problems...")

        await asyncio.sleep(0.15)  # Simulate analysis time

        return HowTheWorkWent(
            did_it_get_done=True,
            how_well_it_was_done=0.93,
            who_did_it=self.their_name,
            how_long_it_took=8.7,
            any_problems=[],
            the_actual_results={
                "suspicious_behaviors_detected": [
                    {"type": "loitering", "location": "near_cash_register", "confidence": 0.87},
                    {"type": "unusual_movement_pattern", "person_id": "person_3", "confidence": 0.72}
                ],
                "threat_level": "low",
                "recommended_action": "continue_monitoring"
            }
        )


# ==========================================
# WORKER DIRECTORY
# ==========================================

class ListOfPeopleWhoCanDoWork:
    """Directory of everyone who can do work"""

    def __init__(self):
        self.all_workers: Dict[str, SomeoneThatCanDoWork] = {}
        self.work_type_to_workers: Dict[str, List[str]] = {}

    def add_new_person_who_can_work(self, worker: SomeoneThatCanDoWork, what_they_are_good_at: List[str]):
        self.all_workers[worker.their_name] = worker

        for work_type in what_they_are_good_at:
            if work_type not in self.work_type_to_workers:
                self.work_type_to_workers[work_type] = []
            self.work_type_to_workers[work_type].append(worker.their_name)

    def find_people_who_know_how_to_do(self, work_type: str) -> List[SomeoneThatCanDoWork]:
        if work_type not in self.work_type_to_workers:
            return []

        worker_names = self.work_type_to_workers[work_type]
        return [self.all_workers[name] for name in worker_names if name in self.all_workers]

    def what_types_of_work_can_we_handle(self) -> List[str]:
        return list(self.work_type_to_workers.keys())


# ==========================================
# MAIN SYSTEM
# ==========================================

class ThePersonWhoFiguresOutWhoDoesWhat:
    """Main system that takes work requests and figures out who should do them"""

    def __init__(self):
        self.people_directory = ListOfPeopleWhoCanDoWork()
        self.work_history = []

    async def someone_needs_work_done(self, work_request: SomeoneAskedMeToDoThis) -> HowTheWorkWent:
        logger.info(f"🔍 Someone needs work done: {work_request.what_work_to_do}")

        # Find people who can do this work
        people_who_can_do_this = self.people_directory.find_people_who_know_how_to_do(
            work_request.what_work_to_do
        )

        if not people_who_can_do_this:
            return HowTheWorkWent(
                did_it_get_done=False,
                how_well_it_was_done=0.0,
                who_did_it="nobody",
                how_long_it_took=0,
                any_problems=["Nobody knows how to do this type of work"],
                the_actual_results={}
            )

        # Pick the first available person (simple selection)
        best_person = people_who_can_do_this[0]
        logger.info(f"👤 Selected {best_person.their_name} for this job")

        # Have them do the work
        work_result = await best_person.do_this_work_and_tell_me_how_it_went(work_request)

        # Record in history
        self.work_history.append({
            'request': work_request,
            'assigned_to': best_person.their_name,
            'result': work_result,
            'timestamp': datetime.now()
        })

        return work_result

    def add_new_person_who_can_work(self, worker: SomeoneThatCanDoWork, what_they_are_good_at: List[str]):
        self.people_directory.add_new_person_who_can_work(worker, what_they_are_good_at)
        logger.info(f"👥 Added {worker.their_name} who can do: {', '.join(what_they_are_good_at)}")

    def what_types_of_work_can_we_handle(self) -> List[str]:
        return self.people_directory.what_types_of_work_can_we_handle()


# ==========================================
# DEMO
# ==========================================

async def demonstrate_clear_system():
    """Demonstrate the new ultra-clear naming system"""

    print("🚀 ULTRA-CLEAR NAMING SYSTEM DEMONSTRATION")
    print("=" * 60)

    # Step 1: Create the main system
    print("\n1. Creating 'The Person Who Figures Out Who Does What'...")
    work_manager = ThePersonWhoFiguresOutWhoDoesWhat()

    # Step 2: Add workers
    print("\n2. Adding specialized teams...")

    driving_safety_team = PeopleWhoCheckDrivingVideosForDangers()
    work_manager.add_new_person_who_can_work(
        worker=driving_safety_team,
        what_they_are_good_at=["check_driving_videos_for_safety"]
    )

    security_team = PeopleWhoWatchSecurityCamerasForTrouble()
    work_manager.add_new_person_who_can_work(
        worker=security_team,
        what_they_are_good_at=["watch_security_cameras_for_trouble"]
    )

    # Step 3: Show capabilities
    work_types = work_manager.what_types_of_work_can_we_handle()
    print(f"\n3. Our system can handle {len(work_types)} types of work:")
    for work_type in work_types:
        print(f"   - {work_type}")

    # Step 4: Request driving video safety check
    print("\n4. 🚗 Requesting driving video safety analysis...")

    safety_work = SomeoneAskedMeToDoThis(
        what_work_to_do="check_driving_videos_for_safety",
        the_files_to_work_with={"video_file": "/test/autonomous_vehicle_footage.mp4"},
        how_good_it_needs_to_be=HowGoodThisNeedsToBe(
            how_accurate=0.998,    # 99.8% accuracy for safety-critical
            human_must_check=True,
            mistakes_could_hurt_people=True,
            must_finish_within_minutes=15,
            keep_records_of_who_did_what=True
        ),
        who_requested_it="demo_system"
    )

    safety_result = await work_manager.someone_needs_work_done(safety_work)
    print(f"   📊 {safety_result.get_human_readable_summary()}")

    if safety_result.the_actual_results:
        dangers = safety_result.the_actual_results.get("dangers_detected", [])
        print(f"   🚨 Found {len(dangers)} potential dangers")
        for danger in dangers:
            print(f"      - {danger['type']} at {danger['timestamp']} (risk: {danger['risk_level']})")

    # Step 5: Request security footage review
    print("\n5. 🛡️  Requesting security footage analysis...")

    security_work = SomeoneAskedMeToDoThis(
        what_work_to_do="watch_security_cameras_for_trouble",
        the_files_to_work_with={"video_file": "/test/store_security_footage.mp4"},
        how_good_it_needs_to_be=HowGoodThisNeedsToBe(
            how_accurate=0.95,
            human_must_check=False,
            mistakes_could_hurt_people=False,
            must_finish_within_minutes=10,
            keep_records_of_who_did_what=True
        ),
        who_requested_it="demo_system"
    )

    security_result = await work_manager.someone_needs_work_done(security_work)
    print(f"   📊 {security_result.get_human_readable_summary()}")

    if security_result.the_actual_results:
        behaviors = security_result.the_actual_results.get("suspicious_behaviors_detected", [])
        print(f"   👀 Found {len(behaviors)} suspicious behaviors")
        for behavior in behaviors:
            print(f"      - {behavior['type']} (confidence: {behavior['confidence']:.1%})")

    # Step 6: Try work nobody can do
    print("\n6. ❓ Requesting work that nobody can handle...")

    impossible_work = SomeoneAskedMeToDoThis(
        what_work_to_do="analyze_alien_technology",
        the_files_to_work_with={"data": "unknown_alien_artifacts.zip"},
        how_good_it_needs_to_be=HowGoodThisNeedsToBe(
            how_accurate=0.99,
            human_must_check=True,
            mistakes_could_hurt_people=True,
            must_finish_within_minutes=30,
            keep_records_of_who_did_what=True
        ),
        who_requested_it="demo_system"
    )

    impossible_result = await work_manager.someone_needs_work_done(impossible_work)
    print(f"   📊 {impossible_result.get_human_readable_summary()}")

    # Step 7: Summary
    print("\n7. 📈 System Performance Summary")
    print("=" * 40)

    total_requests = len(work_manager.work_history)
    successful_requests = len([h for h in work_manager.work_history if h['result'].did_it_get_done])

    print(f"Total work requests processed: {total_requests}")
    print(f"Successfully completed: {successful_requests}/{total_requests}")
    print(f"Teams available: {len(work_manager.people_directory.all_workers)}")
    print(f"Work types covered: {len(work_types)}")

    print("\n🎉 DEMONSTRATION COMPLETE!")
    print("\nKey Benefits of Ultra-Clear Naming:")
    print("✅ Instantly understandable - no technical jargon")
    print("✅ Self-documenting code - purpose is obvious")
    print("✅ Easy onboarding - new developers understand immediately")
    print("✅ Business-friendly - stakeholders can discuss using same terms")
    print("✅ Debugging-friendly - errors are self-explanatory")

    return {
        "total_requests": total_requests,
        "successful_requests": successful_requests,
        "system_working": True
    }


if __name__ == "__main__":
    asyncio.run(demonstrate_clear_system())
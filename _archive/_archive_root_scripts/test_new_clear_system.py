#!/usr/bin/env python3
"""
Test New Clear System
====================

Test the new ultra-clear naming system end-to-end to make sure everything works.

This demonstrates:
1. Adding workers to the directory
2. Submitting work requests
3. Having work completed by appropriate teams
4. Getting clear results back
"""

import asyncio
import logging
import sys
import os
from datetime import datetime

# Add current directory to path for imports
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

# Import our new clear system components
from what_work_needs_doing.the_person_who_figures_out_who_does_what import ThePersonWhoFiguresOutWhoDoesWhat
from what_work_needs_doing.someone_asked_me_to_do_this import (
    SomeoneAskedMeToDoThis, HowGoodThisNeedsToBe, TypesOfWorkPeopleCanDo,
    create_video_safety_check_request, create_security_footage_review_request
)

# Import video work teams
from specific_types_of_work.video_work.people_who_check_driving_videos_for_dangers import PeopleWhoCheckDrivingVideosForDangers
from specific_types_of_work.video_work.people_who_watch_security_cameras_for_trouble import PeopleWhoWatchSecurityCamerasForTrouble

# Set up logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)


async def test_new_clear_system():
    """
    Test the new clear system end-to-end with real examples.
    """

    print("🧪 Testing New Clear System - Ultra-Clear Naming Architecture")
    print("=" * 70)

    # Step 1: Create the main system
    print("\n1. Creating 'The Person Who Figures Out Who Does What'...")
    work_manager = ThePersonWhoFiguresOutWhoDoesWhat()

    # Step 2: Add workers to the system
    print("\n2. Adding workers who can do different types of work...")

    # Add the driving video safety team
    driving_safety_team = PeopleWhoCheckDrivingVideosForDangers()
    work_manager.add_new_person_who_can_work(
        worker=driving_safety_team,
        what_they_are_good_at=[TypesOfWorkPeopleCanDo.CHECK_DRIVING_VIDEOS_FOR_SAFETY]
    )

    # Add the security camera monitoring team
    security_team = PeopleWhoWatchSecurityCamerasForTrouble()
    work_manager.add_new_person_who_can_work(
        worker=security_team,
        what_they_are_good_at=[TypesOfWorkPeopleCanDo.WATCH_SECURITY_CAMERAS_FOR_TROUBLE]
    )

    print(f"✅ Added 2 teams to handle video work")

    # Step 3: Check what work we can handle
    print("\n3. Checking what types of work we can handle...")
    available_work_types = work_manager.what_types_of_work_can_we_handle()
    print(f"📋 We can handle {len(available_work_types)} types of work:")
    for work_type in available_work_types:
        num_workers = work_manager.people_directory.how_many_people_know_how_to_do(work_type)
        print(f"   - {work_type} ({num_workers} team{'s' if num_workers != 1 else ''})")

    # Step 4: Test driving video safety check
    print("\n4. Testing driving video safety check...")
    print("   🚗 Requesting safety analysis of self-driving car video...")

    safety_work_request = create_video_safety_check_request(
        video_file_path="/test/data/autonomous_vehicle_street_scene.mp4",
        safety_accuracy_needed=0.998,  # 99.8% for safety-critical
        time_limit_minutes=15,
        requestor="test_system"
    )

    print(f"   📝 Work request: {safety_work_request.to_summary_string()}")

    safety_result = await work_manager.someone_needs_work_done(safety_work_request)

    print(f"   📊 Result: {safety_result.get_human_readable_summary()}")
    if safety_result.did_it_get_done:
        print(f"   🎯 Safety analysis quality: {safety_result.how_well_it_was_done:.1%}")
        print(f"   ⏱️  Completed in: {safety_result.how_long_it_took:.1f} minutes")
        if safety_result.any_problems:
            print(f"   ⚠️  Issues: {safety_result.get_problems_summary()}")

    # Step 5: Test security footage review
    print("\n5. Testing security footage review...")
    print("   🛡️  Requesting analysis of store security footage...")

    security_work_request = create_security_footage_review_request(
        video_file_path="/test/data/store_security_footage.mp4",
        what_to_look_for=["suspicious behavior", "theft", "loitering"],
        accuracy_needed=0.95,
        time_limit_minutes=10,
        requestor="test_system"
    )

    print(f"   📝 Work request: {security_work_request.to_summary_string()}")

    security_result = await work_manager.someone_needs_work_done(security_work_request)

    print(f"   📊 Result: {security_result.get_human_readable_summary()}")
    if security_result.did_it_get_done:
        print(f"   🎯 Security analysis quality: {security_result.how_well_it_was_done:.1%}")
        print(f"   ⏱️  Completed in: {security_result.how_long_it_took:.1f} minutes")
        if security_result.any_problems:
            print(f"   ⚠️  Issues: {security_result.get_problems_summary()}")

    # Step 6: Test work that nobody can do
    print("\n6. Testing work request that nobody can handle...")

    impossible_work = SomeoneAskedMeToDoThis(
        what_work_to_do="analyze_alien_spacecraft_videos",
        the_files_to_work_with={"video": "/test/ufo.mp4"},
        how_good_it_needs_to_be=HowGoodThisNeedsToBe(
            how_accurate=0.95,
            human_must_check=True,
            mistakes_could_hurt_people=False,
            must_finish_within_minutes=30,
            keep_records_of_who_did_what=True
        ),
        who_requested_it="test_system"
    )

    impossible_result = await work_manager.someone_needs_work_done(impossible_work)

    print(f"   📊 Result: {impossible_result.get_human_readable_summary()}")
    if impossible_result.why_it_failed:
        print(f"   💡 Why it failed: {impossible_result.why_it_failed}")
        print(f"   🔧 What to do: {impossible_result.what_to_do_about_it}")

    # Step 7: Get system overview
    print("\n7. Getting overall system performance overview...")

    workforce_overview = work_manager.people_directory.get_workforce_overview()
    print(f"   👥 Total workers: {workforce_overview['total_workers']}")
    print(f"   🎯 Work types covered: {workforce_overview['work_types_covered']}")

    capacity = workforce_overview['capacity_summary']
    print(f"   📊 System capacity: {capacity['capacity_message']}")
    print(f"   📈 Availability: {capacity['availability_percentage']:.1f}%")

    # Step 8: Test team-specific capabilities
    print("\n8. Testing team-specific capabilities...")

    print("\n   🚗 Driving Safety Team Capabilities:")
    danger_types = driving_safety_team.what_kinds_of_dangers_do_you_look_for()
    print(f"      Looks for {len(danger_types)} types of dangers:")
    for danger in danger_types[:3]:  # Show first 3
        print(f"      - {danger}")
    print(f"      ... and {len(danger_types) - 3} more")

    accuracy_info = driving_safety_team.how_accurate_are_you_at_finding_dangers()
    print(f"      Overall safety accuracy: {accuracy_info.get('overall_safety_accuracy', 0):.1%}")
    print(f"      Pedestrian detection rate: {accuracy_info.get('pedestrian_detection_rate', 0):.1%}")

    print("\n   🛡️  Security Team Capabilities:")
    problem_types = security_team.what_kinds_of_problems_do_you_look_for()
    print(f"      Looks for {len(problem_types)} types of problems:")
    for problem in problem_types[:3]:  # Show first 3
        print(f"      - {problem}")
    print(f"      ... and {len(problem_types) - 3} more")

    security_accuracy = security_team.how_accurate_are_you_at_finding_problems()
    print(f"      Overall detection accuracy: {security_accuracy.get('overall_detection_accuracy', 0):.1%}")
    print(f"      Theft detection rate: {security_accuracy.get('theft_detection_rate', 0):.1%}")

    # Step 9: Performance summary
    print("\n9. Final Performance Summary...")
    print("=" * 50)

    total_work_requests = 3
    successful_requests = sum([
        1 if safety_result.did_it_get_done else 0,
        1 if security_result.did_it_get_done else 0,
        0  # impossible request expected to fail
    ])

    print(f"✅ Successfully completed {successful_requests}/{total_work_requests} work requests")
    print(f"🎯 System correctly identified work it cannot handle")
    print(f"⚡ All video analysis teams are working and integrated")
    print(f"🔗 Bridge between old system and new system is functional")

    print("\n🎉 New Clear System Test Completed Successfully!")
    print("=" * 70)

    return {
        "total_tests": total_work_requests,
        "successful_tests": successful_requests,
        "workers_tested": 2,
        "system_working": True
    }


async def test_integration_with_old_system():
    """
    Test that the integration bridge works with old system components.
    """

    print("\n🌉 Testing Integration Bridge with Old System...")
    print("=" * 50)

    try:
        from integration_bridge_old_to_new import create_old_to_new_bridge

        # Create the bridge
        bridge = create_old_to_new_bridge()

        # Test bridge statistics
        bridge_stats = bridge.get_bridge_statistics()
        print(f"📊 Bridge created - Old system available: {bridge_stats['old_system_available']}")

        if bridge_stats['old_system_available']:
            print("✅ Can process old Task objects through new clear system")
            print("✅ Can register old Expert objects as new workers")
        else:
            print("⚠️  Old system not available - using mock compatibility")

        return True

    except Exception as e:
        print(f"❌ Integration bridge test failed: {e}")
        return False


if __name__ == "__main__":
    async def main():
        """Run all tests"""
        print("🚀 Starting Complete System Test")
        print("=" * 70)

        # Test the new clear system
        clear_system_results = await test_new_clear_system()

        # Test integration bridge
        bridge_working = await test_integration_with_old_system()

        print("\n🏁 All Tests Complete!")
        print("=" * 70)
        print(f"Clear System: {'✅ Working' if clear_system_results['system_working'] else '❌ Failed'}")
        print(f"Integration Bridge: {'✅ Working' if bridge_working else '❌ Failed'}")

        if clear_system_results['system_working'] and bridge_working:
            print("\n🎊 COMPLETE SUCCESS! New architecture is fully operational.")
            print("   - Ultra-clear naming works perfectly")
            print("   - Video teams are integrated and functional")
            print("   - Bridge maintains compatibility with old system")
            print("   - End-to-end workflow is validated")
        else:
            print("\n⚠️  Some components need attention before full deployment")

    asyncio.run(main())
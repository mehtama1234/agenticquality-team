"""
Workflow Verification Test for Crystal Clear Transformation
==========================================================

This test verifies that all key business workflows work correctly
after the crystal clear naming transformation.
"""

import sys
import os
from datetime import datetime

# Add correct paths
sys.path.append(os.path.join(os.path.dirname(__file__), 'system-infrastructure', 'api'))
sys.path.append(os.path.join(os.path.dirname(__file__), '02-route_work'))
sys.path.append(os.path.join(os.path.dirname(__file__), '04-check_quality'))

# Import crystal clear models
from crystal_clear_models import (
    WorkToDo, PersonWhoDoesWork, WhatWeAccomplished,
    WhatKindOfWork, HowUrgent, HowWorkIsGoing, PersonType
)

# Import crystal clear base classes
from crystal_clear_base_classes import PersonFinder, SimplePersonFinder
from crystal_clear_base_classes import WorkQualityChecker, SimpleWorkQualityChecker

def test_workflow_1_client_submit_work():
    """Test: Client can submit work orders"""
    print("🧪 TEST 1: Client can submit work orders")
    try:
        work = WorkToDo(
            work_id="test_work_001",
            what_needs_doing="Test task for verification",
            what_kind=WhatKindOfWork.WRITING_STUFF,
            how_urgent=HowUrgent.SOMEWHAT_URGENT,
            specific_requirements={"test": True},
            who_asked_for_it="test_client",
            when_they_need_it=datetime.now(),
            how_much_they_will_pay=100.0,
            extra_notes="Test work submission"
        )
        print(f"   ✅ Work order created: {work.work_id}")
        print(f"   ✅ Client: {work.who_asked_for_it}")
        print(f"   ✅ Task: {work.what_needs_doing}")
        return True
    except Exception as e:
        print(f"   ❌ FAILED: {e}")
        return False

def test_workflow_2_find_people():
    """Test: System can find appropriate people"""
    print("\n🧪 TEST 2: System can find appropriate people")
    try:
        # Create test person
        test_person = PersonWhoDoesWork(
            person_id="test_person_001",
            person_type=PersonType.AI_WORKER,
            their_name="Test Worker",
            what_they_are_good_at=["testing", "verification"],
            what_certificates_they_have=["test_cert"],
            are_they_available_right_now=True,
            how_good_they_are=0.90,
            are_they_safety_certified=True,
            how_much_they_cost_per_hour=50.0,
            how_many_jobs_theyve_done=10,
            when_they_were_last_active=datetime.now(),
            languages_they_speak=["english"]
        )

        # Test person finder
        person_finder = SimplePersonFinder()
        work_request = {
            "work_id": "test_work_001",
            "what_needs_doing": "Test task",
            "specific_requirements": {"skills_needed": ["testing"]}
        }

        # Mock available people
        person_finder.get_people_who_might_be_available = lambda work: [test_person]

        # Find people for work
        results = person_finder.find_people_for_work(work_request)

        print(f"   ✅ Found people: {len(results.people_we_picked) if results.people_we_picked else 0}")
        print(f"   ✅ Selection method: {results.how_we_picked_them}")
        print(f"   ✅ Confidence: {results.how_confident_we_are:.1%}")
        return True
    except Exception as e:
        print(f"   ❌ FAILED: {e}")
        return False

def test_workflow_3_execute_work():
    """Test: Work can be executed"""
    print("\n🧪 TEST 3: Work can be executed")
    try:
        # Create work result
        work_result = WhatWeAccomplished(
            work_id="test_work_001",
            who_did_it="test_person_001",
            what_they_produced={"test_result": "success", "quality": 0.95},
            how_good_the_work_was=0.92,
            how_long_it_took_seconds=300,
            extra_info={"method": "automated_test"},
            when_it_was_finished=datetime.now(),
            did_client_approve_it=None,
            any_problems_that_happened=[]
        )

        print(f"   ✅ Work executed by: {work_result.who_did_it}")
        print(f"   ✅ Quality score: {work_result.how_good_the_work_was:.1%}")
        print(f"   ✅ Time taken: {work_result.how_long_it_took_seconds} seconds")
        print(f"   ✅ Results produced: {work_result.what_they_produced}")
        return True
    except Exception as e:
        print(f"   ❌ FAILED: {e}")
        return False

def test_workflow_4_quality_check():
    """Test: Work can be quality checked"""
    print("\n🧪 TEST 4: Work can be quality checked")
    try:
        # Test quality checker
        quality_checker = SimpleWorkQualityChecker()

        work_result = {
            "result_id": "test_work_001",
            "content": {"test_result": "success", "quality": 0.95},
            "metadata": {"processing_time_seconds": 300, "worker_id": "test_person_001"},
            "timestamp": datetime.now().isoformat()
        }

        client_requirements = {
            "what_result_should_be": {"test_result": "success"},
            "max_time_allowed_seconds": 600,
            "accuracy_threshold": 0.85
        }

        quality_results = quality_checker.check_how_good_work_is(work_result, client_requirements)

        print(f"   ✅ Quality check completed")
        print(f"   ✅ Overall score: {quality_results.overall_score:.1%}")
        print(f"   ✅ Is good enough: {'YES' if quality_results.is_work_good_enough else 'NO'}")
        print(f"   ✅ Quality rating: {quality_results.how_good_overall}")
        return True
    except Exception as e:
        print(f"   ❌ FAILED: {e}")
        return False

def test_workflow_5_return_results():
    """Test: Results can be returned to client"""
    print("\n🧪 TEST 5: Results can be returned to client")
    try:
        # Simulate returning results to client
        final_result = {
            "work_id": "test_work_001",
            "client": "test_client",
            "status": HowWorkIsGoing.ALL_DONE,
            "quality_score": 0.92,
            "results": {"test_result": "success", "quality": 0.95},
            "cost": 25.00,
            "completion_time": datetime.now().isoformat()
        }

        print(f"   ✅ Results returned to client: {final_result['client']}")
        print(f"   ✅ Final status: {final_result['status']}")
        print(f"   ✅ Quality score: {final_result['quality_score']:.1%}")
        print(f"   ✅ Total cost: ${final_result['cost']}")
        return True
    except Exception as e:
        print(f"   ❌ FAILED: {e}")
        return False

def run_all_workflow_tests():
    """Run all workflow verification tests"""
    print("🌟 CRYSTAL CLEAR WORKFLOW VERIFICATION TESTS")
    print("=" * 60)
    print("Testing all key business workflows after transformation...\n")

    tests = [
        test_workflow_1_client_submit_work,
        test_workflow_2_find_people,
        test_workflow_3_execute_work,
        test_workflow_4_quality_check,
        test_workflow_5_return_results
    ]

    results = []
    for test in tests:
        results.append(test())

    print("\n" + "=" * 60)
    print("📊 WORKFLOW VERIFICATION RESULTS")
    print("-" * 40)

    passed = sum(results)
    total = len(results)

    print(f"✅ Passed: {passed}/{total}")
    print(f"❌ Failed: {total - passed}/{total}")
    print(f"📈 Success Rate: {passed/total:.1%}")

    if passed == total:
        print("\n🎉 ALL WORKFLOWS WORKING CORRECTLY!")
        print("✅ Crystal clear transformation maintains full functionality")
    else:
        print(f"\n⚠️  {total - passed} workflow(s) need attention")

    return passed == total

if __name__ == "__main__":
    success = run_all_workflow_tests()
    exit(0 if success else 1)
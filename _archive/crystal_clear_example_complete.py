"""
Crystal Clear Backend MoE - Complete Integration Example
=======================================================

This example shows how the entire system works together using
crystal clear everyday language that anyone can understand.

No tech jargon, no vague words, just clear naming throughout.
"""

import sys
import os
from datetime import datetime
from typing import Dict, Any, List

# Add all paths so we can import our crystal clear modules
sys.path.append(os.path.join(os.path.dirname(__file__), 'system-infrastructure', 'api'))
sys.path.append(os.path.join(os.path.dirname(__file__), '02-route_work'))
sys.path.append(os.path.join(os.path.dirname(__file__), '04-check_quality'))

# Import our crystal clear models
from crystal_clear_models import (
    WorkToDo, PersonWhoDoesWork, WhatWeAccomplished,
    WhatKindOfWork, HowUrgent, HowWorkIsGoing, PersonType
)

# Import our everyday-named base classes
from crystal_clear_base_classes import PersonFinder, WhoWePickedAndWhy, SimplePersonFinder
from crystal_clear_base_classes import WorkQualityChecker, WhatWeFoundOut, OneThingWeChecked, HowGoodIsTheWork, SimpleWorkQualityChecker

print("🌟 Crystal Clear Backend MoE - Complete Example")
print("=" * 60)
print("This example shows how everything works together using everyday language!")
print()

# ===== STEP 1: CLIENT GIVES US WORK TO DO =====
print("📝 STEP 1: Client gives us work to do")
print("-" * 40)

# Create work using crystal clear naming
video_work = WorkToDo(
    work_id="analyze_security_footage_001",
    what_needs_doing="Analyze security camera footage to find suspicious people",
    what_kind=WhatKindOfWork.VIDEO_STUFF,
    how_urgent=HowUrgent.VERY_URGENT,
    specific_requirements={
        "video_format": "mp4",
        "what_to_look_for": ["people_acting_suspiciously", "unauthorized_access"],
        "how_accurate_it_needs_to_be": 0.95
    },
    who_asked_for_it="security_company_downtown",
    when_they_need_it=datetime.now(),
    how_much_they_will_pay=500.0,
    extra_notes="This is for the downtown office building security"
)

print(f"✅ Client '{video_work.who_asked_for_it}' gave us work:")
print(f"   📋 Work ID: {video_work.work_id}")
print(f"   🎯 What needs doing: {video_work.what_needs_doing}")
print(f"   🔥 How urgent: {video_work.how_urgent}")
print(f"   💰 How much they'll pay: ${video_work.how_much_they_will_pay}")
print()

# ===== STEP 2: FIND PEOPLE TO DO THE WORK =====
print("👥 STEP 2: Find people to do the work")
print("-" * 40)

# Create some people who can do work
sarah_video_expert = PersonWhoDoesWork(
    person_id="sarah_video_001",
    person_type=PersonType.AI_WORKER,
    their_name="Sarah Video Analyzer",
    what_they_are_good_at=["analyzing_videos", "finding_suspicious_behavior", "security_analysis"],
    what_certificates_they_have=["video_analysis_cert", "security_clearance"],
    are_they_available_right_now=True,
    how_good_they_are=0.95,
    are_they_safety_certified=False,
    how_much_they_cost_per_hour=50.0,
    how_many_jobs_theyve_done=150,
    when_they_were_last_active=datetime.now(),
    languages_they_speak=["english", "spanish"]
)

mike_security_specialist = PersonWhoDoesWork(
    person_id="mike_security_002",
    person_type=PersonType.HUMAN_WORKER,
    their_name="Mike Security Specialist",
    what_they_are_good_at=["security_analysis", "threat_detection", "video_review"],
    what_certificates_they_have=["security_professional_cert", "law_enforcement_background"],
    are_they_available_right_now=True,
    how_good_they_are=0.88,
    are_they_safety_certified=True,
    how_much_they_cost_per_hour=75.0,
    how_many_jobs_theyve_done=89,
    when_they_were_last_active=datetime.now(),
    languages_they_speak=["english"]
)

available_people = [sarah_video_expert, mike_security_specialist]

print(f"👥 Available people:")
for person in available_people:
    print(f"   • {person.their_name} ({person.person_type})")
    print(f"     - Good at: {', '.join(person.what_they_are_good_at)}")
    print(f"     - Quality rating: {person.how_good_they_are:.1%}")
    print(f"     - Cost: ${person.how_much_they_cost_per_hour}/hour")
print()

# Use our person finder to pick the right people
person_finder = SimplePersonFinder()

# Convert work to format the person finder expects
work_request = {
    "work_id": video_work.work_id,
    "what_needs_doing": video_work.what_needs_doing,
    "specific_requirements": {
        "skills_needed": ["analyzing_videos", "security_analysis"]
    }
}

# Mock the person finder to use our available people
person_finder.get_people_who_might_be_available = lambda work: available_people

# Find people for this work
who_we_picked = person_finder.find_people_for_work(work_request)

print(f"🎯 Person finder results:")
print(f"   ✅ How we picked them: {who_we_picked.how_we_picked_them}")
print(f"   🎯 How confident we are: {who_we_picked.how_confident_we_are:.1%}")
print(f"   📝 Why we picked them: {who_we_picked.why_we_picked_them}")
if who_we_picked.people_we_picked:
    print(f"   👤 People we picked: {[person.their_name for person in who_we_picked.people_we_picked]}")
print()

# ===== STEP 3: DO THE WORK =====
print("⚡ STEP 3: Do the work")
print("-" * 40)

# Simulate work being done
print("🔄 Sarah Video Analyzer is working on the video analysis...")
print("   📹 Loading security footage...")
print("   🔍 Analyzing frames for suspicious behavior...")
print("   🎯 Detecting people and their activities...")
print("   ✅ Analysis complete!")
print()

# Create work results
work_results = WhatWeAccomplished(
    work_id=video_work.work_id,
    who_did_it=sarah_video_expert.person_id,
    what_they_produced={
        "suspicious_people_found": 2,
        "locations_of_activity": ["parking_lot_entrance", "side_door_area"],
        "confidence_scores": [0.94, 0.87],
        "timestamps": ["14:23:45", "15:07:12"],
        "detailed_analysis": "Found 2 individuals exhibiting suspicious behavior near building entrances"
    },
    how_good_the_work_was=0.92,
    how_long_it_took_seconds=1200,  # 20 minutes
    extra_info={
        "processing_method": "deep_learning_video_analysis",
        "frames_analyzed": 14400,
        "detection_algorithm": "human_behavior_classifier_v2"
    },
    when_it_was_finished=datetime.now(),
    did_client_approve_it=None,  # Will be set after quality check
    any_problems_that_happened=[]
)

print(f"📊 Work Results:")
print(f"   👤 Who did it: {work_results.who_did_it}")
print(f"   ⏱️  How long it took: {work_results.how_long_it_took_seconds / 60:.1f} minutes")
print(f"   🎯 Suspicious people found: {work_results.what_they_produced['suspicious_people_found']}")
print(f"   📍 Locations: {', '.join(work_results.what_they_produced['locations_of_activity'])}")
print(f"   📈 Confidence scores: {work_results.what_they_produced['confidence_scores']}")
print()

# ===== STEP 4: CHECK HOW GOOD THE WORK IS =====
print("🔍 STEP 4: Check how good the work is")
print("-" * 40)

# Use our work quality checker
quality_checker = SimpleWorkQualityChecker()

# Prepare work result for quality checking
work_result_for_checking = {
    "result_id": work_results.work_id,
    "content": work_results.what_they_produced,
    "metadata": {
        "processing_time_seconds": work_results.how_long_it_took_seconds,
        "worker_id": work_results.who_did_it,
        "completion_time": work_results.when_it_was_finished.isoformat()
    },
    "timestamp": work_results.when_it_was_finished.isoformat()
}

# What the client wants for quality checking
what_client_wants = {
    "what_result_should_be": {
        "suspicious_people_found": 2,  # We'll pretend this matches what was expected
        "minimum_confidence": 0.85
    },
    "max_time_allowed_seconds": 1800,  # 30 minutes max
    "accuracy_threshold": 0.90
}

# Check how good the work is
quality_results = quality_checker.check_how_good_work_is(work_result_for_checking, what_client_wants)

print(f"📈 Quality Check Results:")
print(f"   🎯 Overall score: {quality_results.overall_score:.1%}")
print(f"   ⭐ How good overall: {quality_results.how_good_overall}")
print(f"   ✅ Is work good enough: {'YES' if quality_results.is_work_good_enough else 'NO'}")
print(f"   💬 What we think: {quality_results.what_we_think}")
print()

if quality_results.individual_things_we_checked:
    print("   📋 Individual checks:")
    for check in quality_results.individual_things_we_checked:
        status = "✅ PASSED" if check.did_it_pass else "❌ FAILED"
        print(f"      • {check.what_we_checked}: {check.how_good_it_was:.1%} {status}")
        print(f"        {check.details}")
print()

if quality_results.how_to_make_it_better:
    print("   💡 How to make it better:")
    for suggestion in quality_results.how_to_make_it_better:
        print(f"      • {suggestion}")
    print()

# ===== STEP 5: TELL CLIENT WHAT WE FOUND =====
print("📬 STEP 5: Tell client what we found")
print("-" * 40)

final_status = HowWorkIsGoing.ALL_DONE if quality_results.is_work_good_enough else HowWorkIsGoing.SOMETHING_WENT_WRONG

print(f"📧 Message to {video_work.who_asked_for_it}:")
print(f"   📋 Work ID: {video_work.work_id}")
print(f"   🏁 Final Status: {final_status}")
print(f"   📊 Quality Score: {quality_results.overall_score:.1%}")
print()
print(f"   🎯 Results Summary:")
print(f"   • Found {work_results.what_they_produced['suspicious_people_found']} suspicious people")
print(f"   • Located at: {', '.join(work_results.what_they_produced['locations_of_activity'])}")
print(f"   • Detection confidence: {work_results.what_they_produced['confidence_scores']}")
print(f"   • Analysis completed in {work_results.how_long_it_took_seconds / 60:.1f} minutes")
print()
print(f"   💰 Total Cost: ${work_results.how_long_it_took_seconds / 3600 * sarah_video_expert.how_much_they_cost_per_hour:.2f}")
print()

# ===== SYSTEM STATISTICS =====
print("📊 SYSTEM STATISTICS")
print("-" * 40)

# Get stats from our components
person_finder_stats = person_finder.get_finding_stats()
quality_checker_stats = quality_checker.get_our_checking_stats()

print(f"👥 Person Finder Stats:")
print(f"   • Work assignments made: {person_finder_stats['work_assignments_made']}")
print(f"   • Successful assignments: {person_finder_stats['successful_assignments']}")
print(f"   • Failed assignments: {person_finder_stats['failed_assignments']}")
print()

print(f"🔍 Quality Checker Stats:")
print(f"   • Times we checked work: {quality_checker_stats['how_many_times_we_checked_work']}")
print(f"   • Work that was good enough: {quality_checker_stats['how_many_times_work_was_good_enough']}")
print(f"   • Work that was not good enough: {quality_checker_stats['how_many_times_work_was_not_good_enough']}")
print(f"   • Average work quality: {quality_checker_stats['average_work_quality']:.1%}")
print()

print("🎉 EXAMPLE COMPLETE!")
print("=" * 60)
print("This example showed the complete workflow using crystal clear everyday language:")
print("1. 📝 Client gave us work to do")
print("2. 👥 We found the right people to do it")
print("3. ⚡ We did the work")
print("4. 🔍 We checked how good the work was")
print("5. 📬 We told the client what we found")
print()
print("🌟 Everything uses everyday words that anyone can understand!")
print("✅ No tech jargon, no vague words, just crystal clear naming throughout!")
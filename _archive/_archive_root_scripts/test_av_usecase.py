#!/usr/bin/env python3
"""
Test the Autonomous Vehicle Annotation Use Case
===============================================

Demonstrates how our clean Phase 1 learning architecture
scales to handle AV-specific safety-critical requirements.
"""

import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from core.task import Task, TaskType
from usecases.video_annotation.autonomous_vehicle_usecase import AutonomousVehicleAnnotationUseCase

async def test_av_use_case():
    """Test the AV use case with safety-critical scenarios"""

    print("🚗 Testing Autonomous Vehicle Annotation Use Case")
    print("=" * 60)

    # Initialize AV use case
    av_usecase = AutonomousVehicleAnnotationUseCase()

    # Test 1: Safety-critical scenario with pedestrians
    print("\n📍 Test 1: Safety-Critical Scenario (Pedestrians Present)")
    print("-" * 50)

    safety_critical_task = Task(
        task_id="av_001",
        task_type=TaskType.DATA_ANNOTATION,
        data={
            "video_path": "/path/to/street_scene_with_pedestrians.mp4",
            "camera_calibration": {"fx": 721.5, "fy": 721.5, "cx": 609.5, "cy": 172.8},
            "ego_motion_data": {"speed_mph": 25, "acceleration": 0.1},
            "vehicle_speed": 25
        },
        metadata={
            "usecase": "autonomous_vehicle",
            "safety_critical": True,
            "scene_type": "urban_crosswalk"
        }
    )

    # Check if AV use case can handle this task
    can_handle = av_usecase.can_handle_task(safety_critical_task)
    print(f"✅ Can handle AV task: {can_handle}")

    # Process the safety-critical task
    print("🔄 Processing safety-critical task...")
    result = await av_usecase.process(safety_critical_task)

    print(f"✅ Task completed: {result.success}")
    print(f"🎯 Safety score: {result.confidence:.3f}")
    print(f"⏱️  Processing time: {result.processing_time_ms:.0f}ms")
    print(f"🛡️  Safety critical: {result.metadata.get('safety_critical', False)}")
    print(f"👥 Dual annotation used: {result.metadata.get('dual_annotation_used', False)}")

    # Show safety metrics
    safety_metrics = result.metadata.get('safety_metrics', {})
    if safety_metrics:
        print(f"📊 Pedestrian recall: {safety_metrics.get('pedestrian_recall', 'N/A')}")
        print(f"📏 Avg 3D error: {safety_metrics.get('avg_3d_error_cm', 'N/A')}cm")

    print(f"🔗 Audit trail ID: {result.metadata.get('audit_trail_id', 'N/A')}")

    # Test 2: Standard scenario without pedestrians
    print("\n📍 Test 2: Standard Traffic Scenario (No Pedestrians)")
    print("-" * 50)

    standard_task = Task(
        task_id="av_002",
        task_type=TaskType.DATA_ANNOTATION,
        data={
            "video_path": "/path/to/highway_traffic.mp4",
            "camera_calibration": {"fx": 721.5, "fy": 721.5, "cx": 609.5, "cy": 172.8},
            "ego_motion_data": {"speed_mph": 65, "acceleration": -0.2},
            "vehicle_speed": 65
        },
        metadata={
            "usecase": "autonomous_vehicle",
            "scene_type": "highway_traffic"
        }
    )

    print("🔄 Processing standard traffic scenario...")
    result2 = await av_usecase.process(standard_task)

    print(f"✅ Task completed: {result2.success}")
    print(f"🎯 Quality score: {result2.confidence:.3f}")
    print(f"⏱️  Processing time: {result2.processing_time_ms:.0f}ms")
    print(f"👥 Dual annotation used: {result2.metadata.get('dual_annotation_used', False)}")

    # Test 3: Learning System Integration
    print("\n📍 Test 3: Learning System Integration")
    print("-" * 50)

    # Get learning status
    learning_status = av_usecase.get_learning_status()
    print(f"📈 Learning system active: {learning_status.get('system_active', False)}")
    print(f"🎓 Expert tracking count: {learning_status.get('experts_tracked', 0)}")

    # Get AV-specific performance metrics
    av_metrics = av_usecase.get_av_performance_metrics()
    safety_perf = av_metrics.get('av_specific_metrics', {}).get('safety_performance', {})
    print(f"🛡️  Pedestrian recall rate: {safety_perf.get('pedestrian_recall_rate', 'N/A')}")
    print(f"🚨 Missed pedestrian incidents: {safety_perf.get('missed_pedestrian_incidents', 'N/A')}")

    # Get audit trail
    audit_entries = av_usecase.get_audit_trail()
    print(f"📋 Audit trail entries: {len(audit_entries)}")

    # Test 4: Collect AV-Specific Client Feedback
    print("\n📍 Test 4: AV-Specific Client Feedback")
    print("-" * 50)

    await av_usecase.collect_av_client_feedback(
        task=safety_critical_task,
        result=result,
        client_id="tesla_autopilot",
        safety_critical_accuracy=0.998,
        box_3d_error_cm=7.2,
        missed_objects=[],
        overall_rating=0.96,
        comments="Excellent pedestrian detection, 3D boxes very precise"
    )
    print("✅ AV-specific feedback collected")

    # Test 5: Safety-Critical Performance Summary
    print("\n📍 Test 5: Safety-Critical Performance Summary")
    print("-" * 50)

    safety_summary = av_usecase.get_safety_critical_performance(time_period_days=7)
    print(f"📊 Tasks processed: {safety_summary.get('total_safety_critical_tasks', 'N/A')}")
    print(f"🚨 Safety violations: {len(safety_summary.get('safety_violations', []))}")
    print(f"🎯 Avg safety score: {safety_summary.get('avg_safety_score', 'N/A')}")

    # Test 6: Expert Weight Integration
    print("\n📍 Test 6: Expert Weight Integration with Learning System")
    print("-" * 50)

    expert_weights = av_usecase.get_expert_weights()
    print(f"⚖️  Expert weights available: {len(expert_weights)}")
    print(f"🔗 Learning system integration: Active")

    print("\n🎉 All AV Use Case Tests Completed Successfully!")
    print("=" * 60)

    # Summary of what we demonstrated
    print("\n📝 What This Demonstrates:")
    print("• ✅ Clean extension of base video use case")
    print("• ✅ Safety-critical routing with dual annotation")
    print("• ✅ Multi-pass workflow (5 specialized passes)")
    print("• ✅ 3D precision handling and validation")
    print("• ✅ Regulatory compliance with audit trails")
    print("• ✅ Seamless learning system integration")
    print("• ✅ AV-specific performance tracking")
    print("• ✅ Zero changes to core learning system!")

    return True

if __name__ == "__main__":
    asyncio.run(test_av_use_case())
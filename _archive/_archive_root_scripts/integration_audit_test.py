#!/usr/bin/env python3
"""
Integration Audit Test
======================

Test if our video use cases are properly integrated with the broader backend-moe system.
"""

import asyncio
import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from core.task import Task, TaskType
from core.system import UnifiedMoESystem

async def test_system_integration():
    """Test if the main system can route to our video use cases"""

    print("🔍 Testing Backend-MoE System Integration")
    print("=" * 50)

    # Test 1: Initialize main system
    print("\n1. Initializing UnifiedMoESystem...")
    try:
        moe_system = UnifiedMoESystem()
        await moe_system.initialize()
        print("   ✅ UnifiedMoESystem initialized")
    except Exception as e:
        print(f"   ❌ Failed to initialize UnifiedMoESystem: {e}")
        return False

    # Test 2: Create video annotation task
    print("\n2. Creating video annotation task...")
    task = Task(
        task_id="integration_test_001",
        task_type=TaskType.DATA_ANNOTATION,
        data={"video_path": "/test/video.mp4"},
        metadata={"usecase": "video_annotation"}
    )
    print("   ✅ Video annotation task created")

    # Test 3: Try to process through main system
    print("\n3. Processing task through main system...")
    try:
        result = await moe_system.process_task(task)
        print(f"   ✅ Task processed: success={result.success}, confidence={result.confidence:.3f}")
        return True
    except Exception as e:
        print(f"   ❌ Failed to process task through main system: {e}")
        return False

async def test_direct_integration():
    """Test our use cases directly"""

    print("\n" + "=" * 50)
    print("🎬 Testing Direct Video Use Case Access")
    print("=" * 50)

    # Test importing our use cases directly
    try:
        from usecases.video_annotation.video_annotation_usecase import VideoAnnotationUseCase
        from usecases.video_annotation.autonomous_vehicle_usecase import AutonomousVehicleAnnotationUseCase
        from usecases.video_annotation.security_video_usecase import SecurityVideoAnnotationUseCase

        print("   ✅ All video use cases import successfully")

        # Test direct processing
        av_usecase = AutonomousVehicleAnnotationUseCase()
        task = Task(
            task_id="direct_test_001",
            task_type=TaskType.DATA_ANNOTATION,
            data={"video_path": "/test/av_video.mp4", "camera_calibration": {}, "vehicle_speed": 35},
            metadata={"usecase": "autonomous_vehicle"}
        )

        result = await av_usecase.process(task)
        print(f"   ✅ AV use case works directly: success={result.success}")

        return True

    except Exception as e:
        print(f"   ❌ Direct use case access failed: {e}")
        return False

async def test_registry_integration():
    """Test use case registry"""

    print("\n" + "=" * 50)
    print("📋 Testing Use Case Registry")
    print("=" * 50)

    try:
        from registry.usecase_registry import UseCaseRegistry

        # Check what's registered
        registered_usecases = UseCaseRegistry.list_usecases()
        print(f"   📊 Registered use cases: {len(registered_usecases)}")

        for usecase in registered_usecases:
            print(f"      - {usecase.name} ({usecase.usecase_id})")

        # Test routing
        task = Task(
            task_id="registry_test_001",
            task_type=TaskType.DATA_ANNOTATION,
            data={"video_path": "/test/security.mp4"},
            metadata={"usecase": "security_video"}
        )

        routed_usecase = UseCaseRegistry.route_task_to_usecase(task)
        if routed_usecase:
            print(f"   ✅ Task routed to: {routed_usecase.name}")
        else:
            print("   ❌ No use case found for security video task")

        return routed_usecase is not None

    except Exception as e:
        print(f"   ❌ Registry test failed: {e}")
        return False

if __name__ == "__main__":
    async def main():
        print("🚨 INTEGRATION AUDIT: Backend-MoE System ↔ Video Use Cases")
        print("=" * 70)

        # Test different integration paths
        system_works = await test_system_integration()
        direct_works = await test_direct_integration()
        registry_works = await test_registry_integration()

        print("\n" + "=" * 70)
        print("📊 AUDIT RESULTS:")
        print(f"   Main System Integration:  {'✅ WORKING' if system_works else '❌ BROKEN'}")
        print(f"   Direct Use Case Access:   {'✅ WORKING' if direct_works else '❌ BROKEN'}")
        print(f"   Registry Integration:     {'✅ WORKING' if registry_works else '❌ BROKEN'}")

        if direct_works and not system_works:
            print("\n🚨 DIAGNOSIS: Use cases work standalone but not integrated with main system!")
        elif not direct_works:
            print("\n🚨 DIAGNOSIS: Fundamental use case issues!")
        elif system_works:
            print("\n🎉 DIAGNOSIS: Full integration working!")

        print("=" * 70)

    asyncio.run(main())
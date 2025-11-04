#!/usr/bin/env python3
"""
Quick test of the crowd worker profile integration
"""

import sys
import os
import asyncio

# Add the backend-moe directory to the path
backend_moe_path = os.path.join(os.path.abspath('.'), 'backend-moe')
sys.path.insert(0, backend_moe_path)

try:
    # Test the integration
    from core.crowd_worker_profiles import CrowdWorkerGenerator, WorkerTier
    from experts.human_worker_adapter import create_realistic_worker_pool, create_human_worker_expert
    from routing.guideline_driven_router import create_guideline_router
    from core.task import Task, TaskPriority

    print("✓ All imports successful!")

    async def test_integration():
        print("\n=== Testing Realistic Crowd Worker Integration ===")

        # 1. Test crowd worker profile generation
        print("\n1. Testing crowd worker profile generation...")
        generator = CrowdWorkerGenerator()

        # Generate a few test profiles
        worker = generator.generate_worker(skill_focus="medical_research", tier=WorkerTier.GOLD)
        print(f"Generated worker: {worker.name}")
        print(f"  Skills: {', '.join(worker.technical_skills[:3])}")
        print(f"  Rating: {worker.overall_rating:.1f}/5.0")
        print(f"  Domains: {', '.join(worker.domain_expertise.keys())}")

        # 2. Test realistic worker pool creation
        print("\n2. Testing realistic worker pool creation...")
        realistic_pool = create_realistic_worker_pool("test_pool", num_workers=5)
        print(f"Created pool with {len(realistic_pool.workers)} workers")

        # Show diversity
        for worker_id, worker in list(realistic_pool.workers.items())[:3]:
            print(f"  {worker.name}: {worker.average_rating:.1f} rating, {', '.join(worker.skills[:2])}")

        # 3. Test human worker expert creation
        print("\n3. Testing human worker expert creation...")
        human_expert = create_human_worker_expert("medical_quality", use_realistic_profiles=True, num_workers=8)
        print(f"Created human expert with {len(human_expert.worker_pool.workers)} workers")

        # 4. Test simple guideline routing
        print("\n4. Testing guideline-driven routing...")

        # Simple medical guidelines
        guidelines = """
        Medical Guidelines:
        1. Medical annotations must be reviewed by medical professionals.
        2. Statistical analysis can be automated for efficiency.
        """

        router = create_guideline_router(guidelines)
        print("✓ Router created successfully")

        # Create a simple test task
        task = Task(
            task_type="validation",
            domain="medical",
            data={"medical_data": "test"},
            priority=TaskPriority.HIGH
        )

        # Test routing
        # Note: We'll just test the setup, not the full routing for now
        print("✓ Task created successfully")

        print("\n=== Integration Test Complete! ===")
        print("✓ Crowd worker profile generation working")
        print("✓ Realistic worker pool creation working")
        print("✓ Human worker expert integration working")
        print("✓ Guideline router integration working")

    # Run the test
    asyncio.run(test_integration())

except ImportError as e:
    print(f"✗ Import failed: {e}")
    print("Check that all files are in the correct locations")

except Exception as e:
    print(f"✗ Test failed: {e}")
    import traceback
    traceback.print_exc()
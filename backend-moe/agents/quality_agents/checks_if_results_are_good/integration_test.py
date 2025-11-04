"""
Integration Test Runner
======================
Comprehensive integration test that validates the entire system works
with existing agent contracts and can be deployed successfully.
"""
import asyncio
import logging
import sys
import time
from pathlib import Path

# Add backend-moe to path
sys.path.insert(0, str(Path(__file__).parent.parent))

from backend_moe.core.system import MoESystem
from backend_moe.experts.base import BaseExpert
from validation.contract_validator import run_contract_validation

logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')
logger = logging.getLogger(__name__)


class SimulatedTradingExpert(BaseExpert):
    """Simulated trading expert for integration testing."""

    def __init__(self):
        super().__init__(
            expert_id="sim_trading",
            name="Simulated Trading Expert",
            description="Simulated trading expert for integration testing",
            specializations=["technical_analysis", "risk_assessment", "market_analysis"]
        )

    async def process(self, task):
        await asyncio.sleep(0.1)  # Simulate processing time
        return {
            "status": "completed",
            "expert_id": self.expert_id,
            "task_type": task.get("type"),
            "recommendation": "BUY" if "technical" in task.get("type", "") else "HOLD",
            "confidence": 0.85,
            "analysis": f"Processed {task.get('type')} for {task.get('symbol', 'unknown')}"
        }


class SimulatedAnnotationExpert(BaseExpert):
    """Simulated annotation expert for integration testing."""

    def __init__(self):
        super().__init__(
            expert_id="sim_annotation",
            name="Simulated Annotation Expert",
            description="Simulated annotation expert for integration testing",
            specializations=["sentiment_analysis", "topic_classification", "content_analysis"]
        )

    async def process(self, task):
        await asyncio.sleep(0.05)  # Simulate processing time
        content = task.get("content", "")

        return {
            "status": "completed",
            "expert_id": self.expert_id,
            "task_type": task.get("type"),
            "sentiment": "positive" if "good" in content.lower() else "neutral",
            "confidence": 0.78,
            "topics": ["technology", "business"] if "ai" in content.lower() else ["general"],
            "analysis": f"Analyzed {len(content)} characters"
        }


async def test_system_initialization():
    """Test that the system can be initialized properly."""
    logger.info("Testing system initialization...")

    try:
        moe_system = MoESystem()
        logger.info("✓ MoE system initialized successfully")
        return True, moe_system
    except Exception as e:
        logger.error(f"✗ System initialization failed: {e}")
        return False, None


async def test_expert_registration(moe_system):
    """Test expert registration functionality."""
    logger.info("Testing expert registration...")

    try:
        # Register simulated experts
        experts = [
            SimulatedTradingExpert(),
            SimulatedAnnotationExpert()
        ]

        for expert in experts:
            await moe_system.register_expert(expert)

        # Verify registration
        assert len(moe_system.experts) >= 2
        logger.info(f"✓ Successfully registered {len(experts)} experts")
        return True
    except Exception as e:
        logger.error(f"✗ Expert registration failed: {e}")
        return False


async def test_task_processing(moe_system):
    """Test basic task processing functionality."""
    logger.info("Testing task processing...")

    try:
        # Test trading task
        trading_task = {
            "type": "technical_analysis",
            "symbol": "BTC/USD",
            "data": {"price": 50000}
        }

        trading_result = await moe_system.process_task(trading_task)
        assert trading_result["status"] == "completed"
        assert "recommendation" in trading_result

        # Test annotation task
        annotation_task = {
            "type": "sentiment_analysis",
            "content": "This is a good product with excellent features!"
        }

        annotation_result = await moe_system.process_task(annotation_task)
        assert annotation_result["status"] == "completed"
        assert "sentiment" in annotation_result

        logger.info("✓ Task processing working correctly")
        return True
    except Exception as e:
        logger.error(f"✗ Task processing failed: {e}")
        return False


async def test_concurrent_processing(moe_system):
    """Test concurrent task processing."""
    logger.info("Testing concurrent processing...")

    try:
        # Create multiple tasks
        tasks = []
        for i in range(10):
            if i % 2 == 0:
                tasks.append({
                    "type": "technical_analysis",
                    "symbol": f"TEST{i}",
                    "data": {"price": 50000 + i}
                })
            else:
                tasks.append({
                    "type": "sentiment_analysis",
                    "content": f"Test content {i} with good features"
                })

        # Process concurrently
        start_time = time.time()
        results = await asyncio.gather(*[moe_system.process_task(task) for task in tasks])
        end_time = time.time()

        # Verify results
        assert len(results) == len(tasks)
        assert all(result["status"] == "completed" for result in results)

        processing_time = end_time - start_time
        throughput = len(tasks) / processing_time

        logger.info(f"✓ Processed {len(tasks)} tasks in {processing_time:.2f}s (throughput: {throughput:.1f} tasks/s)")
        return True
    except Exception as e:
        logger.error(f"✗ Concurrent processing failed: {e}")
        return False


async def test_error_handling(moe_system):
    """Test error handling capabilities."""
    logger.info("Testing error handling...")

    try:
        # Test invalid task type
        invalid_task = {"type": "nonexistent_task", "data": {}}
        result = await moe_system.process_task(invalid_task)

        # Should handle gracefully
        assert result is not None
        logger.info("✓ Invalid task handled gracefully")

        # Test malformed task
        malformed_task = {"invalid_field": "value"}
        result = await moe_system.process_task(malformed_task)

        # Should handle gracefully
        assert result is not None
        logger.info("✓ Malformed task handled gracefully")

        return True
    except Exception as e:
        logger.error(f"✗ Error handling test failed: {e}")
        return False


async def test_system_health(moe_system):
    """Test system health monitoring."""
    logger.info("Testing system health monitoring...")

    try:
        health_status = await moe_system.get_health_status()

        # Verify health status structure
        assert "status" in health_status
        assert "experts" in health_status

        logger.info(f"✓ System health check passed: {health_status['status']}")
        return True
    except Exception as e:
        logger.error(f"✗ Health monitoring test failed: {e}")
        return False


async def run_integration_tests():
    """Run complete integration test suite."""
    logger.info("Starting comprehensive integration tests...")

    test_results = {}
    overall_success = True

    # Test 1: System initialization
    success, moe_system = await test_system_initialization()
    test_results["system_initialization"] = success
    if not success:
        overall_success = False
        return test_results

    # Test 2: Expert registration
    success = await test_expert_registration(moe_system)
    test_results["expert_registration"] = success
    if not success:
        overall_success = False

    # Test 3: Basic task processing
    success = await test_task_processing(moe_system)
    test_results["task_processing"] = success
    if not success:
        overall_success = False

    # Test 4: Concurrent processing
    success = await test_concurrent_processing(moe_system)
    test_results["concurrent_processing"] = success
    if not success:
        overall_success = False

    # Test 5: Error handling
    success = await test_error_handling(moe_system)
    test_results["error_handling"] = success
    if not success:
        overall_success = False

    # Test 6: System health
    success = await test_system_health(moe_system)
    test_results["system_health"] = success
    if not success:
        overall_success = False

    # Test 7: Contract validation
    logger.info("Running contract validation...")
    try:
        contract_results = await run_contract_validation()
        test_results["contract_validation"] = contract_results["overall_status"] == "PASSED"
        if not test_results["contract_validation"]:
            overall_success = False
    except Exception as e:
        logger.error(f"✗ Contract validation failed: {e}")
        test_results["contract_validation"] = False
        overall_success = False

    # Print summary
    print("\n" + "="*60)
    print("INTEGRATION TEST RESULTS")
    print("="*60)

    for test_name, result in test_results.items():
        status = "✓ PASSED" if result else "✗ FAILED"
        print(f"{status} {test_name}")

    print("="*60)
    passed_tests = sum(test_results.values())
    total_tests = len(test_results)
    print(f"Overall Result: {'✓ PASSED' if overall_success else '✗ FAILED'}")
    print(f"Tests Passed: {passed_tests}/{total_tests}")
    print(f"Success Rate: {passed_tests/total_tests:.1%}")
    print("="*60)

    return test_results, overall_success


async def main():
    """Main integration test runner."""
    print("Unified MoE System - Integration Test Suite")
    print("="*60)

    start_time = time.time()
    test_results, success = await run_integration_tests()
    end_time = time.time()

    total_time = end_time - start_time
    print(f"\nTotal execution time: {total_time:.2f} seconds")

    if success:
        print("\n🎉 All integration tests PASSED! System is ready for deployment.")
        sys.exit(0)
    else:
        print("\n❌ Some integration tests FAILED. Please review and fix issues.")
        sys.exit(1)


if __name__ == "__main__":
    asyncio.run(main())
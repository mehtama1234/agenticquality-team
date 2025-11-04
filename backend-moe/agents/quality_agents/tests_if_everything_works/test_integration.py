"""
End-to-End Integration Tests
===========================
Tests for complete system integration across all components.
"""
import pytest
import asyncio
import tempfile
import os
from typing import Dict, Any

from backend_moe.core.system import MoESystem
from backend_moe.api.endpoints import create_moe_app
from backend_moe.monitoring.metrics import MetricsCollector
from backend_moe.storage.repositories import TaskRepository, ExpertRepository
from backend_moe.experts.base import BaseExpert


class IntegrationTestExpert(BaseExpert):
    """Expert specifically for integration testing."""

    def __init__(self, expert_id: str, processing_delay: float = 0.1):
        super().__init__(
            expert_id=expert_id,
            name=f"Integration Test Expert {expert_id}",
            description=f"Expert for integration testing - {expert_id}",
            specializations=[f"integration_test_{expert_id}", "test_task"]
        )
        self.processing_delay = processing_delay
        self.processed_count = 0

    async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """Process task with simulated delay."""
        await asyncio.sleep(self.processing_delay)
        self.processed_count += 1

        return {
            "status": "completed",
            "expert_id": self.expert_id,
            "task_type": task.get("type", "unknown"),
            "processed_count": self.processed_count,
            "processing_delay": self.processing_delay,
            "result": f"Processed by {self.expert_id}"
        }


@pytest.fixture
async def full_moe_system():
    """Create a complete MoE system with all components."""
    # Initialize core system
    moe_system = MoESystem()

    # Initialize storage (using temporary directory for testing)
    with tempfile.TemporaryDirectory() as temp_dir:
        task_repo = TaskRepository(storage_path=temp_dir)
        expert_repo = ExpertRepository(storage_path=temp_dir)

        # Initialize monitoring
        metrics_collector = MetricsCollector()
        await metrics_collector.start()

        # Register test experts
        experts = [
            IntegrationTestExpert("expert_1", 0.05),
            IntegrationTestExpert("expert_2", 0.1),
            IntegrationTestExpert("expert_3", 0.15),
        ]

        for expert in experts:
            await moe_system.register_expert(expert)

        # Create API app
        app = create_moe_app(moe_system)

        yield {
            "moe_system": moe_system,
            "task_repository": task_repo,
            "expert_repository": expert_repo,
            "metrics_collector": metrics_collector,
            "app": app,
            "experts": experts
        }

        # Cleanup
        await metrics_collector.stop()


@pytest.mark.asyncio
class TestCompleteWorkflow:
    """Test complete end-to-end workflows."""

    async def test_task_lifecycle(self, full_moe_system):
        """Test complete task lifecycle from submission to completion."""
        system = full_moe_system["moe_system"]
        task_repo = full_moe_system["task_repository"]

        # 1. Submit task
        task = {
            "type": "integration_test_expert_1",
            "data": {"input": "test data"},
            "priority": "normal",
            "metadata": {"test_run": "lifecycle_test"}
        }

        # 2. Process task through system
        result = await system.process_task(task)

        # 3. Verify result
        assert result["status"] == "completed"
        assert result["expert_id"] == "expert_1"
        assert "processing_delay" in result

        # 4. Verify task was stored (if storage is enabled)
        # This would check task_repo for stored task and result

    async def test_multi_expert_workflow(self, full_moe_system):
        """Test workflow involving multiple experts."""
        system = full_moe_system["moe_system"]

        # Create tasks for different experts
        tasks = [
            {"type": "integration_test_expert_1", "data": {"step": 1}},
            {"type": "integration_test_expert_2", "data": {"step": 2}},
            {"type": "integration_test_expert_3", "data": {"step": 3}},
        ]

        # Process all tasks
        results = await asyncio.gather(*[system.process_task(task) for task in tasks])

        # Verify all completed successfully
        assert len(results) == 3
        for i, result in enumerate(results):
            assert result["status"] == "completed"
            assert result["expert_id"] == f"expert_{i+1}"

        # Verify each expert processed exactly one task
        experts = full_moe_system["experts"]
        for i, expert in enumerate(experts):
            assert expert.processed_count == 1

    async def test_load_balancing_workflow(self, full_moe_system):
        """Test load balancing across multiple experts."""
        system = full_moe_system["moe_system"]

        # Create many tasks that can be handled by any expert
        num_tasks = 30
        tasks = [{"type": "test_task", "data": {"task_id": i}} for i in range(num_tasks)]

        # Process all tasks concurrently
        start_time = asyncio.get_event_loop().time()
        results = await asyncio.gather(*[system.process_task(task) for task in tasks])
        end_time = asyncio.get_event_loop().time()

        processing_time = end_time - start_time

        # All tasks should complete
        assert len(results) == num_tasks
        assert all(result["status"] == "completed" for result in results)

        # Processing should be reasonably fast due to load balancing
        assert processing_time < 10.0  # Should complete within 10 seconds

        # Tasks should be distributed across experts
        expert_counts = {}
        for result in results:
            expert_id = result["expert_id"]
            expert_counts[expert_id] = expert_counts.get(expert_id, 0) + 1

        # At least 2 experts should have processed tasks
        assert len(expert_counts) >= 2

    async def test_error_recovery_workflow(self, full_moe_system):
        """Test error recovery in end-to-end workflow."""

        class FailingExpert(BaseExpert):
            def __init__(self):
                super().__init__(
                    expert_id="failing_expert",
                    name="Failing Expert",
                    description="Expert that fails sometimes",
                    specializations=["failing_task"]
                )
                self.fail_count = 0

            async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
                self.fail_count += 1
                if self.fail_count <= 2:  # Fail first 2 attempts
                    raise Exception("Simulated failure")
                return {
                    "status": "completed",
                    "expert_id": self.expert_id,
                    "attempts": self.fail_count
                }

        system = full_moe_system["moe_system"]
        await system.register_expert(FailingExpert())

        # Submit task that will initially fail
        task = {"type": "failing_task", "data": {"test": "error_recovery"}}

        # Process task (should handle failure gracefully)
        result = await system.process_task(task)

        # Should either succeed after retry or return error result
        assert result is not None
        assert result.get("status") in ["completed", "error"]


@pytest.mark.asyncio
class TestScalabilityAndPerformance:
    """Test system scalability and performance."""

    async def test_high_throughput_processing(self, full_moe_system):
        """Test system performance under high load."""
        system = full_moe_system["moe_system"]
        metrics = full_moe_system["metrics_collector"]

        # Generate large number of tasks
        num_tasks = 200
        tasks = []
        for i in range(num_tasks):
            expert_id = (i % 3) + 1  # Distribute across experts
            tasks.append({
                "type": f"integration_test_expert_{expert_id}",
                "data": {"batch_task": i}
            })

        # Process all tasks
        start_time = asyncio.get_event_loop().time()
        results = await asyncio.gather(*[system.process_task(task) for task in tasks])
        end_time = asyncio.get_event_loop().time()

        total_time = end_time - start_time
        throughput = num_tasks / total_time

        # Verify results
        assert len(results) == num_tasks
        success_count = sum(1 for r in results if r["status"] == "completed")
        success_rate = success_count / num_tasks

        # Performance assertions
        assert success_rate > 0.95  # At least 95% success rate
        assert throughput > 20  # At least 20 tasks per second
        assert total_time < 60  # Complete within 60 seconds

        print(f"Processed {num_tasks} tasks in {total_time:.2f}s")
        print(f"Throughput: {throughput:.2f} tasks/second")
        print(f"Success rate: {success_rate:.2%}")

    async def test_memory_efficiency(self, full_moe_system):
        """Test memory usage during processing."""
        import psutil
        import gc

        process = psutil.Process()
        initial_memory = process.memory_info().rss

        system = full_moe_system["moe_system"]

        # Process many tasks with large data
        num_tasks = 50
        tasks = []
        for i in range(num_tasks):
            # Create tasks with larger payload
            large_data = "x" * 10000  # 10KB per task
            tasks.append({
                "type": "test_task",
                "data": {"large_field": large_data, "task_id": i}
            })

        # Process tasks
        results = await asyncio.gather(*[system.process_task(task) for task in tasks])

        # Force garbage collection
        gc.collect()

        final_memory = process.memory_info().rss
        memory_increase = final_memory - initial_memory

        # Memory usage should be reasonable
        max_expected_increase = 50 * 1024 * 1024  # 50MB
        assert memory_increase < max_expected_increase

        print(f"Memory increase: {memory_increase / 1024 / 1024:.2f} MB")

    async def test_concurrent_client_simulation(self, full_moe_system):
        """Simulate multiple concurrent clients."""
        system = full_moe_system["moe_system"]

        async def simulate_client(client_id: int, num_requests: int):
            """Simulate a client making multiple requests."""
            results = []
            for i in range(num_requests):
                task = {
                    "type": "test_task",
                    "data": {"client_id": client_id, "request_id": i}
                }
                result = await system.process_task(task)
                results.append(result)
                await asyncio.sleep(0.01)  # Small delay between requests
            return results

        # Simulate 10 concurrent clients, each making 20 requests
        num_clients = 10
        requests_per_client = 20

        client_tasks = [
            simulate_client(client_id, requests_per_client)
            for client_id in range(num_clients)
        ]

        # Run all clients concurrently
        start_time = asyncio.get_event_loop().time()
        client_results = await asyncio.gather(*client_tasks)
        end_time = asyncio.get_event_loop().time()

        total_time = end_time - start_time
        total_requests = num_clients * requests_per_client

        # Flatten results
        all_results = []
        for client_result in client_results:
            all_results.extend(client_result)

        # Verify results
        assert len(all_results) == total_requests
        success_count = sum(1 for r in all_results if r["status"] == "completed")
        success_rate = success_count / total_requests

        assert success_rate > 0.9  # At least 90% success rate
        assert total_time < 30  # Complete within 30 seconds

        print(f"Simulated {num_clients} clients with {requests_per_client} requests each")
        print(f"Total time: {total_time:.2f}s, Success rate: {success_rate:.2%}")


@pytest.mark.asyncio
class TestMonitoringIntegration:
    """Test monitoring and metrics integration."""

    async def test_metrics_collection(self, full_moe_system):
        """Test that metrics are properly collected."""
        system = full_moe_system["moe_system"]
        metrics = full_moe_system["metrics_collector"]

        # Process some tasks
        tasks = [
            {"type": "integration_test_expert_1", "data": {"metric_test": i}}
            for i in range(10)
        ]

        results = await asyncio.gather(*[system.process_task(task) for task in tasks])

        # Wait a bit for metrics to be collected
        await asyncio.sleep(0.5)

        # Get current metrics
        current_metrics = await metrics.get_current_metrics()

        # Verify metrics are being collected
        assert "total_tasks_processed" in current_metrics
        assert current_metrics["total_tasks_processed"] >= 10

    async def test_expert_performance_tracking(self, full_moe_system):
        """Test expert performance tracking."""
        system = full_moe_system["moe_system"]
        experts = full_moe_system["experts"]

        # Process tasks with different experts
        for i, expert in enumerate(experts):
            tasks = [
                {"type": f"integration_test_expert_{expert.expert_id.split('_')[-1]}", "data": {"perf_test": j}}
                for j in range(5)
            ]
            await asyncio.gather(*[system.process_task(task) for task in tasks])

        # Verify each expert processed their tasks
        for expert in experts:
            assert expert.processed_count >= 5

    async def test_health_monitoring(self, full_moe_system):
        """Test system health monitoring."""
        system = full_moe_system["moe_system"]

        # Get system health
        health_status = await system.get_health_status()

        # Verify health information
        assert "status" in health_status
        assert "experts" in health_status
        assert "total_experts" in health_status
        assert health_status["total_experts"] >= 3

        # All experts should be healthy
        expert_health = health_status["experts"]
        for expert_id, expert_info in expert_health.items():
            assert expert_info["status"] == "healthy"


@pytest.mark.asyncio
class TestDataConsistency:
    """Test data consistency across components."""

    async def test_task_result_consistency(self, full_moe_system):
        """Test consistency between task input and result."""
        system = full_moe_system["moe_system"]

        # Create task with specific data
        original_task = {
            "type": "integration_test_expert_1",
            "data": {
                "input_value": "test_consistency",
                "timestamp": "2024-01-01T00:00:00",
                "metadata": {"consistency_test": True}
            }
        }

        # Process task
        result = await system.process_task(original_task)

        # Verify result consistency
        assert result["status"] == "completed"
        assert result["expert_id"] == "expert_1"
        assert result["task_type"] == "integration_test_expert_1"

    async def test_concurrent_data_access(self, full_moe_system):
        """Test data consistency under concurrent access."""
        system = full_moe_system["moe_system"]

        # Create tasks that might access shared resources
        shared_data_tasks = [
            {
                "type": "test_task",
                "data": {"shared_resource": "resource_1", "operation": "read"}
            }
            for _ in range(20)
        ]

        # Process all tasks concurrently
        results = await asyncio.gather(*[system.process_task(task) for task in shared_data_tasks])

        # All should complete successfully without data corruption
        assert len(results) == 20
        assert all(result["status"] == "completed" for result in results)


if __name__ == "__main__":
    pytest.main([__file__, "-v", "-s"])
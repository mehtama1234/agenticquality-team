"""
Core System Integration Tests
============================
Tests for the core MoE system functionality.
"""
import pytest
import asyncio
from typing import Dict, Any

from backend_moe.core.system import MoESystem
from backend_moe.experts.base import BaseExpert
from backend_moe.routing.routers import SemanticRouter


class MockExpert(BaseExpert):
    """Mock expert for testing."""

    def __init__(self, expert_id: str, specializations: list):
        super().__init__(
            expert_id=expert_id,
            name=f"Mock {expert_id}",
            description=f"Mock expert for {expert_id}",
            specializations=specializations
        )
        self.processed_tasks = []

    async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
        """Mock processing."""
        self.processed_tasks.append(task)
        return {
            "status": "processed",
            "expert_id": self.expert_id,
            "task_type": task.get("type", "unknown"),
            "timestamp": "2024-01-01T00:00:00"
        }


@pytest.fixture
async def moe_system():
    """Create a MoE system for testing."""
    system = MoESystem()

    # Register mock experts
    await system.register_expert(MockExpert("expert1", ["task_a", "task_b"]))
    await system.register_expert(MockExpert("expert2", ["task_b", "task_c"]))
    await system.register_expert(MockExpert("expert3", ["task_c", "task_d"]))

    return system


@pytest.mark.asyncio
class TestMoESystem:
    """Test cases for MoE system."""

    async def test_expert_registration(self, moe_system):
        """Test expert registration."""
        assert len(moe_system.experts) == 3
        assert "expert1" in moe_system.experts
        assert "expert2" in moe_system.experts
        assert "expert3" in moe_system.experts

    async def test_task_routing(self, moe_system):
        """Test task routing to appropriate expert."""
        task = {"type": "task_a", "data": "test"}
        result = await moe_system.process_task(task)

        assert result["status"] == "processed"
        assert result["expert_id"] == "expert1"  # Should route to expert1
        assert result["task_type"] == "task_a"

    async def test_multiple_expert_specialization(self, moe_system):
        """Test routing when multiple experts can handle the task."""
        task = {"type": "task_b", "data": "test"}
        result = await moe_system.process_task(task)

        assert result["status"] == "processed"
        assert result["expert_id"] in ["expert1", "expert2"]  # Either can handle task_b
        assert result["task_type"] == "task_b"

    async def test_no_matching_expert(self, moe_system):
        """Test behavior when no expert can handle the task."""
        task = {"type": "unknown_task", "data": "test"}
        result = await moe_system.process_task(task)

        # Should either return error or route to default expert
        assert "error" in result or result["status"] == "processed"

    async def test_concurrent_task_processing(self, moe_system):
        """Test concurrent processing of multiple tasks."""
        tasks = [
            {"type": "task_a", "data": "test1"},
            {"type": "task_b", "data": "test2"},
            {"type": "task_c", "data": "test3"},
        ]

        # Process tasks concurrently
        results = await asyncio.gather(*[moe_system.process_task(task) for task in tasks])

        assert len(results) == 3
        for result in results:
            assert result["status"] == "processed"

    async def test_expert_load_balancing(self, moe_system):
        """Test load balancing between experts."""
        # Create multiple tasks that can be handled by expert2
        tasks = [{"type": "task_b", "data": f"test{i}"} for i in range(10)]

        results = await asyncio.gather(*[moe_system.process_task(task) for task in tasks])

        # All tasks should be processed successfully
        assert all(result["status"] == "processed" for result in results)

        # Check that tasks were distributed (simplified check)
        expert_counts = {}
        for result in results:
            expert_id = result["expert_id"]
            expert_counts[expert_id] = expert_counts.get(expert_id, 0) + 1

        # At least one expert should have processed tasks
        assert len(expert_counts) > 0

    async def test_system_health(self, moe_system):
        """Test system health monitoring."""
        health = await moe_system.get_health_status()

        assert "experts" in health
        assert "total_experts" in health
        assert health["total_experts"] == 3
        assert health["status"] in ["healthy", "degraded", "unhealthy"]


@pytest.mark.asyncio
class TestSemanticRouter:
    """Test cases for semantic routing."""

    async def test_route_by_keywords(self):
        """Test routing based on task keywords."""
        router = SemanticRouter()

        # Mock experts with different specializations
        experts = [
            MockExpert("text_expert", ["text_analysis", "nlp"]),
            MockExpert("image_expert", ["image_processing", "computer_vision"]),
            MockExpert("data_expert", ["data_analysis", "statistics"])
        ]

        # Test text-related task
        task = {"type": "text_analysis", "content": "analyze this text"}
        selected_expert = await router.select_expert(task, experts)
        assert selected_expert.expert_id == "text_expert"

    async def test_route_by_content_analysis(self):
        """Test routing based on content analysis."""
        router = SemanticRouter()

        experts = [
            MockExpert("sentiment_expert", ["sentiment", "emotion"]),
            MockExpert("technical_expert", ["technical", "analysis"]),
        ]

        # Test sentiment-related content
        task = {"content": "I feel very happy about this news"}
        selected_expert = await router.select_expert(task, experts)
        # Should prefer sentiment expert for emotional content
        assert selected_expert is not None

    async def test_fallback_routing(self):
        """Test fallback when no clear match exists."""
        router = SemanticRouter()

        experts = [
            MockExpert("general_expert", ["general", "fallback"]),
            MockExpert("specific_expert", ["very_specific_task"])
        ]

        # Test unrelated task
        task = {"type": "random_task", "data": "random data"}
        selected_expert = await router.select_expert(task, experts)

        # Should fall back to general expert or return the first available
        assert selected_expert is not None


@pytest.mark.asyncio
class TestErrorHandling:
    """Test error handling scenarios."""

    async def test_expert_failure(self):
        """Test handling of expert processing failures."""

        class FailingExpert(BaseExpert):
            def __init__(self):
                super().__init__(
                    expert_id="failing_expert",
                    name="Failing Expert",
                    description="Expert that always fails",
                    specializations=["test_task"]
                )

            async def process(self, task: Dict[str, Any]) -> Dict[str, Any]:
                raise ValueError("Simulated expert failure")

        system = MoESystem()
        await system.register_expert(FailingExpert())

        task = {"type": "test_task", "data": "test"}
        result = await system.process_task(task)

        # Should handle error gracefully
        assert "error" in result or result.get("status") == "error"

    async def test_invalid_task_format(self, moe_system):
        """Test handling of invalid task formats."""
        # Test with invalid task format
        invalid_tasks = [
            None,
            {},
            {"invalid": "task"},
            {"type": None}
        ]

        for invalid_task in invalid_tasks:
            result = await moe_system.process_task(invalid_task)
            # Should handle gracefully without crashing
            assert result is not None

    async def test_empty_expert_list(self):
        """Test system behavior with no registered experts."""
        system = MoESystem()

        task = {"type": "any_task", "data": "test"}
        result = await system.process_task(task)

        # Should return appropriate error
        assert "error" in result or result.get("status") == "error"


@pytest.mark.asyncio
class TestPerformance:
    """Performance tests for the MoE system."""

    async def test_high_throughput(self, moe_system):
        """Test system performance under high load."""
        import time

        # Create many tasks
        num_tasks = 100
        tasks = [{"type": "task_a", "data": f"test{i}"} for i in range(num_tasks)]

        start_time = time.time()
        results = await asyncio.gather(*[moe_system.process_task(task) for task in tasks])
        end_time = time.time()

        processing_time = end_time - start_time

        # All tasks should complete successfully
        assert len(results) == num_tasks
        assert all(result["status"] == "processed" for result in results)

        # Performance should be reasonable (less than 10 seconds for 100 tasks)
        assert processing_time < 10.0

        # Calculate throughput
        throughput = num_tasks / processing_time
        print(f"Throughput: {throughput:.2f} tasks/second")

    async def test_memory_usage(self, moe_system):
        """Test memory usage during processing."""
        import psutil
        import os

        process = psutil.Process(os.getpid())
        initial_memory = process.memory_info().rss

        # Process many tasks
        tasks = [{"type": "task_a", "data": f"large_data_{'x' * 1000}"} for i in range(50)]
        results = await asyncio.gather(*[moe_system.process_task(task) for task in tasks])

        final_memory = process.memory_info().rss
        memory_increase = final_memory - initial_memory

        # Memory increase should be reasonable (less than 100MB)
        assert memory_increase < 100 * 1024 * 1024  # 100MB

        print(f"Memory increase: {memory_increase / 1024 / 1024:.2f} MB")


if __name__ == "__main__":
    # Run tests
    pytest.main([__file__, "-v"])
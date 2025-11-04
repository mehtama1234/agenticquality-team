"""
API Endpoints Integration Tests
==============================
Tests for the FastAPI endpoints and HTTP interface.
"""
import pytest
import asyncio
from fastapi.testclient import TestClient
from httpx import AsyncClient

from backend_moe.api.endpoints import create_moe_app
from backend_moe.core.system import MoESystem
from backend_moe.experts.base import BaseExpert


class TestExpert(BaseExpert):
    """Test expert for API testing."""

    def __init__(self):
        super().__init__(
            expert_id="test_expert",
            name="Test Expert",
            description="Expert for API testing",
            specializations=["test_task", "api_test"]
        )

    async def process(self, task):
        return {
            "status": "processed",
            "expert_id": self.expert_id,
            "result": f"Processed {task.get('type', 'unknown')} task",
            "data": task.get("data", {})
        }


@pytest.fixture
async def moe_app():
    """Create FastAPI app for testing."""
    # Initialize MoE system
    moe_system = MoESystem()
    await moe_system.register_expert(TestExpert())

    # Create FastAPI app
    app = create_moe_app(moe_system)
    return app


@pytest.fixture
def client(moe_app):
    """Create test client."""
    return TestClient(moe_app)


@pytest.fixture
async def async_client(moe_app):
    """Create async test client."""
    async with AsyncClient(app=moe_app, base_url="http://test") as ac:
        yield ac


@pytest.mark.asyncio
class TestHealthEndpoints:
    """Test health and status endpoints."""

    def test_health_check(self, client):
        """Test basic health check endpoint."""
        response = client.get("/health")
        assert response.status_code == 200

        data = response.json()
        assert "status" in data
        assert "timestamp" in data

    def test_system_status(self, client):
        """Test detailed system status endpoint."""
        response = client.get("/status")
        assert response.status_code == 200

        data = response.json()
        assert "experts" in data
        assert "metrics" in data
        assert "system_info" in data

    def test_experts_list(self, client):
        """Test experts listing endpoint."""
        response = client.get("/experts")
        assert response.status_code == 200

        data = response.json()
        assert "experts" in data
        assert len(data["experts"]) > 0

        # Check expert structure
        expert = data["experts"][0]
        assert "expert_id" in expert
        assert "name" in expert
        assert "specializations" in expert


@pytest.mark.asyncio
class TestTaskProcessingEndpoints:
    """Test task processing endpoints."""

    def test_sync_task_processing(self, client):
        """Test synchronous task processing."""
        task_data = {
            "type": "test_task",
            "data": {"input": "test input"},
            "priority": "normal"
        }

        response = client.post("/tasks/process", json=task_data)
        assert response.status_code == 200

        data = response.json()
        assert "result" in data
        assert "task_id" in data
        assert "processing_time" in data
        assert data["status"] == "completed"

    async def test_async_task_processing(self, async_client):
        """Test asynchronous task processing."""
        task_data = {
            "type": "test_task",
            "data": {"input": "async test input"},
            "priority": "high"
        }

        response = await async_client.post("/tasks/process", json=task_data)
        assert response.status_code == 200

        data = response.json()
        assert "result" in data
        assert data["status"] == "completed"

    def test_batch_task_processing(self, client):
        """Test batch task processing."""
        tasks_data = {
            "tasks": [
                {"type": "test_task", "data": {"input": "task 1"}},
                {"type": "test_task", "data": {"input": "task 2"}},
                {"type": "api_test", "data": {"input": "task 3"}}
            ]
        }

        response = client.post("/tasks/batch", json=tasks_data)
        assert response.status_code == 200

        data = response.json()
        assert "results" in data
        assert len(data["results"]) == 3

        # All tasks should be processed
        for result in data["results"]:
            assert result["status"] == "completed"

    def test_task_status_check(self, client):
        """Test task status checking."""
        # First, submit a task
        task_data = {"type": "test_task", "data": {"input": "status check test"}}
        submit_response = client.post("/tasks/process", json=task_data)
        task_id = submit_response.json()["task_id"]

        # Check task status
        response = client.get(f"/tasks/{task_id}/status")
        assert response.status_code == 200

        data = response.json()
        assert "task_id" in data
        assert "status" in data


@pytest.mark.asyncio
class TestExpertManagementEndpoints:
    """Test expert management endpoints."""

    def test_expert_details(self, client):
        """Test getting expert details."""
        response = client.get("/experts/test_expert")
        assert response.status_code == 200

        data = response.json()
        assert data["expert_id"] == "test_expert"
        assert "name" in data
        assert "specializations" in data
        assert "status" in data

    def test_expert_not_found(self, client):
        """Test getting non-existent expert."""
        response = client.get("/experts/nonexistent_expert")
        assert response.status_code == 404

    def test_expert_capabilities(self, client):
        """Test getting expert capabilities."""
        response = client.get("/experts/test_expert/capabilities")
        assert response.status_code == 200

        data = response.json()
        assert "specializations" in data
        assert "supported_tasks" in data


@pytest.mark.asyncio
class TestMetricsEndpoints:
    """Test metrics and monitoring endpoints."""

    def test_system_metrics(self, client):
        """Test system metrics endpoint."""
        response = client.get("/metrics")
        assert response.status_code == 200

        data = response.json()
        assert "total_tasks_processed" in data
        assert "expert_utilization" in data
        assert "average_processing_time" in data

    def test_expert_metrics(self, client):
        """Test expert-specific metrics."""
        response = client.get("/metrics/experts/test_expert")
        assert response.status_code == 200

        data = response.json()
        assert "expert_id" in data
        assert "tasks_processed" in data
        assert "average_processing_time" in data


@pytest.mark.asyncio
class TestErrorHandling:
    """Test API error handling."""

    def test_invalid_task_format(self, client):
        """Test handling of invalid task format."""
        invalid_tasks = [
            {},  # Empty task
            {"type": None},  # Invalid type
            {"invalid": "task"},  # Missing required fields
        ]

        for invalid_task in invalid_tasks:
            response = client.post("/tasks/process", json=invalid_task)
            assert response.status_code in [400, 422]  # Bad request or validation error

    def test_unsupported_task_type(self, client):
        """Test handling of unsupported task types."""
        task_data = {
            "type": "unsupported_task_type",
            "data": {"input": "test"}
        }

        response = client.post("/tasks/process", json=task_data)
        # Should either return 400 or process with error result
        assert response.status_code in [200, 400]

        if response.status_code == 200:
            data = response.json()
            assert "error" in data or data.get("status") == "error"

    def test_malformed_json(self, client):
        """Test handling of malformed JSON."""
        response = client.post(
            "/tasks/process",
            data="invalid json",
            headers={"Content-Type": "application/json"}
        )
        assert response.status_code == 422

    def test_rate_limiting(self, client):
        """Test rate limiting behavior."""
        # Send many requests quickly
        responses = []
        for i in range(100):
            task_data = {"type": "test_task", "data": {"input": f"rate test {i}"}}
            response = client.post("/tasks/process", json=task_data)
            responses.append(response)

        # Most should succeed, some might be rate limited
        success_count = sum(1 for r in responses if r.status_code == 200)
        assert success_count > 0  # At least some should succeed


@pytest.mark.asyncio
class TestAuthentication:
    """Test authentication and authorization."""

    def test_public_endpoints(self, client):
        """Test that public endpoints don't require auth."""
        public_endpoints = [
            "/health",
            "/docs",
            "/openapi.json"
        ]

        for endpoint in public_endpoints:
            response = client.get(endpoint)
            assert response.status_code in [200, 404]  # Either accessible or not found

    def test_protected_endpoints_without_auth(self, client):
        """Test protected endpoints without authentication."""
        # For now, assuming most endpoints are public
        # In production, add authentication checks
        pass


@pytest.mark.asyncio
class TestConcurrency:
    """Test concurrent API requests."""

    async def test_concurrent_task_processing(self, async_client):
        """Test concurrent task processing through API."""
        async def submit_task(task_id):
            task_data = {
                "type": "test_task",
                "data": {"input": f"concurrent task {task_id}"}
            }
            response = await async_client.post("/tasks/process", json=task_data)
            return response.json()

        # Submit multiple tasks concurrently
        tasks = [submit_task(i) for i in range(20)]
        results = await asyncio.gather(*tasks)

        # All tasks should complete successfully
        assert len(results) == 20
        for result in results:
            assert result["status"] == "completed"

    async def test_concurrent_status_checks(self, async_client):
        """Test concurrent status checking."""
        # First submit a task
        task_data = {"type": "test_task", "data": {"input": "status test"}}
        submit_response = await async_client.post("/tasks/process", json=task_data)
        task_id = submit_response.json()["task_id"]

        # Make concurrent status requests
        async def check_status():
            response = await async_client.get(f"/tasks/{task_id}/status")
            return response.json()

        status_checks = [check_status() for _ in range(10)]
        results = await asyncio.gather(*status_checks)

        # All status checks should succeed
        assert len(results) == 10
        for result in results:
            assert "task_id" in result
            assert result["task_id"] == task_id


@pytest.mark.asyncio
class TestWebSocketEndpoints:
    """Test WebSocket endpoints (if implemented)."""

    async def test_websocket_task_streaming(self):
        """Test real-time task streaming via WebSocket."""
        # This would test WebSocket endpoints for real-time updates
        # Implementation depends on whether WebSocket support is added
        pass


if __name__ == "__main__":
    pytest.main([__file__, "-v"])
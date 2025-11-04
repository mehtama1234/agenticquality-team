"""Tests for agent contract compliance"""

import pytest
import asyncio
from typing import Dict, Any

from src.contracts import (
    AgentContract,
    ContractValidator,
    AgentRegistry,
    ProcessingContext
)
from src.agents.validation_accuracy_agent import ValidationAccuracyAgent


class TestAgentContract:
    """Test agent contract implementation"""

    @pytest.mark.asyncio
    async def test_validation_accuracy_agent_contract_compliance(self):
        """Test that ValidationAccuracyAgent implements the contract correctly"""

        # Create agent instance
        agent = ValidationAccuracyAgent()

        # Create validator
        validator = ContractValidator()

        # Test input
        test_input = {
            "text": "The system must achieve 95% accuracy. Zero tolerance for errors.",
            "domain": "medical"
        }

        # Validate contract compliance
        is_valid, issues, metrics = await validator.validate_agent_implementation(
            agent, test_input
        )

        # Should be valid
        assert is_valid, f"Contract validation failed: {issues}"
        assert metrics["contract_compliance"]
        assert metrics["metadata_valid"]
        assert metrics["schema_valid"]

    def test_agent_metadata(self):
        """Test agent metadata is properly defined"""

        agent = ValidationAccuracyAgent()
        metadata = agent.metadata

        assert metadata.id == "QE-VALIDATION-ACCURACY"
        assert metadata.team == "quality-engineering"
        assert metadata.version == "1.0.0"
        assert metadata.name == "Validation Accuracy Agent"
        assert metadata.purpose_statement.startswith("I help")
        assert len(metadata.problems_solved) > 0
        assert metadata.category == "validation"
        assert metadata.min_confidence_threshold == 0.7

    def test_agent_schemas(self):
        """Test input and output schemas are defined"""

        agent = ValidationAccuracyAgent()

        # Test input schema
        input_schema = agent.get_input_schema()
        assert isinstance(input_schema, dict)
        assert input_schema["type"] == "object"
        assert "text" in input_schema["properties"]
        assert "text" in input_schema["required"]

        # Test output schema
        output_schema = agent.get_output_schema()
        assert isinstance(output_schema, dict)
        assert output_schema["type"] == "object"
        assert "requirements" in output_schema["properties"]
        assert "summary" in output_schema["properties"]

    def test_agent_capabilities(self):
        """Test agent capabilities are defined"""

        agent = ValidationAccuracyAgent()
        capabilities = agent.get_capabilities()

        assert isinstance(capabilities, list)
        assert len(capabilities) > 0
        assert "accuracy_detection" in capabilities
        assert "validation_criteria" in capabilities

    def test_agent_input_validation(self):
        """Test agent input validation"""

        agent = ValidationAccuracyAgent()

        # Valid input
        valid_input = {"text": "Test text", "domain": "medical"}
        is_valid, errors = agent.validate_input(valid_input)
        assert is_valid
        assert len(errors) == 0

        # Invalid input - missing text
        invalid_input = {"domain": "medical"}
        is_valid, errors = agent.validate_input(invalid_input)
        assert not is_valid
        assert "Missing required field: text" in errors

        # Invalid input - wrong type
        invalid_input = {"text": 123}
        is_valid, errors = agent.validate_input(invalid_input)
        assert not is_valid
        assert any("must be a string" in e for e in errors)

    @pytest.mark.asyncio
    async def test_agent_lifecycle(self):
        """Test agent initialization and shutdown"""

        agent = ValidationAccuracyAgent()

        # Initialize
        success = await agent.initialize({})
        assert success

        # Health check
        health = await agent.health_check()
        assert health.healthy
        assert health.ready

        # Shutdown
        await agent.shutdown()

        # Health check after shutdown
        health = await agent.health_check()
        assert not health.ready

    @pytest.mark.asyncio
    async def test_agent_processing(self):
        """Test agent processing functionality"""

        agent = ValidationAccuracyAgent()

        # Initialize first
        await agent.initialize({})

        # Create context
        context = ProcessingContext(
            min_confidence=0.7
        )

        # Process valid input
        input_data = {
            "text": "The system must achieve 95% accuracy with zero tolerance for patient safety errors.",
            "domain": "medical"
        }

        result = await agent.process(input_data, context)

        # Check result structure
        assert result.success
        assert 0 <= result.confidence <= 1
        assert result.agent_id == "QE-VALIDATION-ACCURACY"
        assert result.agent_version == "1.0.0"
        assert result.processing_time_ms >= 0

        # Check output
        assert "requirements" in result.output
        assert "summary" in result.output
        assert len(result.output["requirements"]) > 0

        # Check specific requirements found
        requirements = result.output["requirements"]
        assert any(r["type"] == "accuracy_requirement" for r in requirements)
        assert any(r["type"] == "zero_tolerance" for r in requirements)

    def test_agent_estimation(self):
        """Test processing time estimation"""

        agent = ValidationAccuracyAgent()

        # Small input
        small_time = agent.estimate_processing_time(100)
        assert small_time > 0

        # Large input
        large_time = agent.estimate_processing_time(10000)
        assert large_time > small_time

    def test_confidence_threshold(self):
        """Test confidence threshold"""

        agent = ValidationAccuracyAgent()
        threshold = agent.get_confidence_threshold()

        assert 0 <= threshold <= 1
        assert threshold == 0.7  # Expected value


class TestAgentRegistry:
    """Test agent registry functionality"""

    def test_register_agent(self):
        """Test agent registration"""

        registry = AgentRegistry(storage_path="./test_registry")

        # Register agent
        agent_id = registry.register_agent(
            ValidationAccuracyAgent,
            team="quality-engineering"
        )

        assert agent_id == "QE-VALIDATION-ACCURACY"

        # Get agent
        metadata = registry.get_agent(agent_id)
        assert metadata is not None
        assert metadata.team == "quality-engineering"

    def test_search_agents(self):
        """Test agent search functionality"""

        registry = AgentRegistry(storage_path="./test_registry")

        # Register agent
        registry.register_agent(
            ValidationAccuracyAgent,
            team="quality-engineering"
        )

        # Search by team
        agents = registry.search_agents(team="quality-engineering")
        assert len(agents) > 0
        assert agents[0].id == "QE-VALIDATION-ACCURACY"

        # Search by category
        agents = registry.search_agents(category="validation")
        assert len(agents) > 0

        # Search by tags
        agents = registry.search_agents(tags=["validation"])
        assert len(agents) > 0

    def test_team_agents(self):
        """Test getting agents by team"""

        registry = AgentRegistry(storage_path="./test_registry")

        # Register agent
        registry.register_agent(
            ValidationAccuracyAgent,
            team="quality-engineering"
        )

        # Get team agents
        team_agents = registry.get_team_agents("quality-engineering")
        assert len(team_agents) > 0
        assert team_agents[0].team == "quality-engineering"

    def test_marketplace_stats(self):
        """Test marketplace statistics"""

        registry = AgentRegistry(storage_path="./test_registry")

        # Register agent
        registry.register_agent(
            ValidationAccuracyAgent,
            team="quality-engineering"
        )

        # Get stats
        stats = registry.get_marketplace_stats()

        assert stats["total_agents"] >= 1
        assert "quality-engineering" in stats["agents_by_team"]
        assert "validation" in stats["agents_by_category"]

    def test_contract_validation(self):
        """Test contract validation in registry"""

        registry = AgentRegistry(storage_path="./test_registry")

        # Validate agent contract
        is_valid, issues = registry.validate_agent_contract(ValidationAccuracyAgent)

        assert is_valid, f"Contract validation failed: {issues}"
        assert len(issues) == 0

    @pytest.fixture(autouse=True)
    def cleanup(self):
        """Clean up test registry after tests"""
        yield
        import shutil
        from pathlib import Path

        test_registry = Path("./test_registry")
        if test_registry.exists():
            shutil.rmtree(test_registry)
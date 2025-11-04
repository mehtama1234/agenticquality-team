"""
Expert Agent Template
====================

Template for generating expert agents in the MOE system.
Provides the standard structure and patterns for contract-compliant experts.
"""

EXPERT_AGENT_TEMPLATE = '''"""
{description}
{domain_context}

Enhanced with cross-project intelligence and learning capabilities.
"""

import asyncio
from typing import Dict, Any, List, Optional, Tuple
from datetime import datetime

from ...contracts.base_contract import AgentContract
from ..memory.memory_manager import MemoryManager
from ..learning.learning_engine import LearningEngine
from ..meta_reasoning.meta_reasoning_engine import MetaReasoningEngine


class {class_name}(AgentContract):
    """
    {agent_description}

    Capabilities:
{capabilities_list}

    Domain Expertise:
{domain_expertise}
    """

    def __init__(
        self,
        memory_manager: MemoryManager = None,
        learning_engine: LearningEngine = None,
        meta_reasoning_engine: MetaReasoningEngine = None
    ):
        super().__init__()
        self.memory_manager = memory_manager
        self.learning_engine = learning_engine
        self.meta_reasoning_engine = meta_reasoning_engine

        self.agent_type = "{agent_type}"
        self.domain = "{domain}"
        self.version = "1.0.0"
        self.team_owner = "{team_owner}"

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Core processing method for {purpose}.

        Args:
            input_data: {input_description}

        Returns:
            {output_description}
        """
        try:
            # Phase 1: Input validation and preprocessing
            if not self.validate_input(input_data):
                return self._create_error_response("Invalid input data")

            # Record decision start
            await self._record_decision("processing_start", {{
                "input_type": type(input_data).__name__,
                "input_size": len(str(input_data))
            }})

            # Phase 2: Core domain logic
            result = await self._execute_domain_logic(input_data)

            # Phase 3: Post-processing and validation
            validated_result = await self._validate_and_enhance_result(result, input_data)

            # Record successful completion
            await self._record_decision("processing_complete", {{
                "result_type": type(validated_result).__name__,
                "success": True
            }})

            return self._create_success_response(validated_result)

        except Exception as e:
            await self._record_decision("processing_error", {{
                "error": str(e),
                "error_type": type(e).__name__
            }})

            if self.meta_reasoning_engine:
                await self.meta_reasoning_engine.reflect_on_failure(
                    "processing",
                    str(e),
                    {{"input_data": input_data}}
                )

            return self._create_error_response(f"Processing failed: {{str(e)}}")

    def validate_input(self, input_data: Dict[str, Any]) -> bool:
        """
        Validates input according to agent requirements.

        Args:
            input_data: Input to validate

        Returns:
            True if valid, False otherwise
        """
        try:
            # Basic type validation
            if not isinstance(input_data, dict):
                return False

            # Required fields validation
            required_fields = {required_fields}
            for field in required_fields:
                if field not in input_data:
                    return False

{custom_validation}

            return True

        except Exception:
            return False

    async def _execute_domain_logic(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute the core domain-specific logic.

        Args:
            input_data: Validated input data

        Returns:
            Processing result
        """
{domain_logic}

    async def _validate_and_enhance_result(
        self,
        result: Dict[str, Any],
        original_input: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Validate and enhance the processing result.
        """
        # Basic result validation
        if not isinstance(result, dict):
            result = {{"data": result}}

        # Add metadata
        result.update({{
            "agent_id": self.get_contract_info()["agent_id"],
            "processing_timestamp": datetime.utcnow().isoformat(),
            "version": self.version
        }})

        # Domain-specific enhancements
{result_enhancement}

        return result

    def _create_success_response(self, result: Dict[str, Any]) -> Dict[str, Any]:
        """Create standardized success response."""
        return {{
            "success": True,
            "result": result,
            "agent_info": {{
                "agent_id": self.get_contract_info()["agent_id"],
                "version": self.version
            }}
        }}

    def _create_error_response(self, error_message: str) -> Dict[str, Any]:
        """Create standardized error response."""
        return {{
            "success": False,
            "error": error_message,
            "agent_info": {{
                "agent_id": self.get_contract_info()["agent_id"],
                "version": self.version
            }}
        }}

{additional_methods}

    def get_contract_info(self) -> Dict[str, Any]:
        """
        Returns comprehensive agent contract information.
        """
        return {{
            "agent_id": "{agent_id}",
            "name": "{class_name}",
            "version": self.version,
            "description": "{agent_description}",
            "agent_type": self.agent_type,
            "domain": self.domain,
            "team_owner": self.team_owner,
            "input_schema": {input_schema},
            "output_schema": {output_schema},
            "capabilities": {capabilities},
            "dependencies": {dependencies},
            "created_at": datetime.utcnow().isoformat(),
            "compliance_level": "contract_compliant"
        }}

    async def get_performance_metrics(self) -> Dict[str, Any]:
        """
        Get performance metrics for this agent.
        """
        if not self.memory_manager:
            return {{"message": "Memory manager not available"}}

        metrics = await self.memory_manager.get_agent_metrics(
            self.get_contract_info()["agent_id"]
        )

        return {{
            "total_processes": metrics.get("total_processes", 0),
            "success_rate": metrics.get("success_rate", 0.0),
            "average_processing_time": metrics.get("avg_processing_time", 0.0),
            "error_rate": metrics.get("error_rate", 0.0),
            "last_updated": datetime.utcnow().isoformat()
        }}


# Export for registration
__all__ = ['{class_name}']
'''

TEST_TEMPLATE = '''"""
Tests for {class_name}
{test_description}
"""

import pytest
import asyncio
from unittest.mock import Mock, AsyncMock
from typing import Dict, Any

from src.agents.generated.{module_name} import {class_name}
from src.memory.memory_manager import MemoryManager
from src.learning.learning_engine import LearningEngine
from src.meta_reasoning.meta_reasoning_engine import MetaReasoningEngine


class Test{class_name}:
    """
    Comprehensive test suite for {class_name}.

    Tests cover:
    - Contract compliance
    - Input validation
    - Core processing logic
    - Error handling
    - Performance characteristics
    """

    @pytest.fixture
    async def agent(self):
        """Create agent instance for testing."""
        memory_manager = Mock(spec=MemoryManager)
        learning_engine = Mock(spec=LearningEngine)
        meta_reasoning_engine = Mock(spec=MetaReasoningEngine)

        agent = {class_name}(
            memory_manager=memory_manager,
            learning_engine=learning_engine,
            meta_reasoning_engine=meta_reasoning_engine
        )

        return agent

    @pytest.fixture
    def valid_input(self):
        """Valid input data for testing."""
        return {valid_input_example}

    @pytest.fixture
    def invalid_input(self):
        """Invalid input data for testing."""
        return {invalid_input_example}

    async def test_contract_compliance(self, agent):
        """Test that agent follows contract requirements."""
        contract_info = agent.get_contract_info()

        # Verify required contract fields
        required_fields = [
            "agent_id", "name", "version", "description",
            "input_schema", "output_schema", "capabilities"
        ]

        for field in required_fields:
            assert field in contract_info
            assert contract_info[field] is not None

    async def test_input_validation_success(self, agent, valid_input):
        """Test successful input validation."""
        assert agent.validate_input(valid_input) is True

    async def test_input_validation_failure(self, agent, invalid_input):
        """Test input validation with invalid data."""
        assert agent.validate_input(invalid_input) is False

    async def test_processing_success(self, agent, valid_input):
        """Test successful processing with valid input."""
        result = await agent.process(valid_input)

        assert isinstance(result, dict)
        assert "success" in result
        assert result["success"] is True
        assert "result" in result

    async def test_processing_with_invalid_input(self, agent, invalid_input):
        """Test processing behavior with invalid input."""
        result = await agent.process(invalid_input)

        assert isinstance(result, dict)
        assert "success" in result
        assert result["success"] is False
        assert "error" in result

    async def test_error_handling(self, agent):
        """Test error handling in processing."""
        # Test with None input
        result = await agent.process(None)
        assert result["success"] is False

        # Test with completely invalid input
        result = await agent.process("invalid")
        assert result["success"] is False

    async def test_memory_integration(self, agent, valid_input):
        """Test memory manager integration."""
        # Mock memory operations
        agent.memory_manager.store_decision = AsyncMock()
        agent.memory_manager.get_agent_metrics = AsyncMock(return_value={{}})

        await agent.process(valid_input)

        # Verify memory interactions
        assert agent.memory_manager.store_decision.called

    async def test_performance_metrics(self, agent):
        """Test performance metrics retrieval."""
        agent.memory_manager.get_agent_metrics = AsyncMock(return_value={{
            "total_processes": 100,
            "success_rate": 0.95,
            "avg_processing_time": 1.5,
            "error_rate": 0.05
        }})

        metrics = await agent.get_performance_metrics()

        assert "total_processes" in metrics
        assert "success_rate" in metrics
        assert metrics["success_rate"] == 0.95

{custom_tests}

    async def test_concurrent_processing(self, agent, valid_input):
        """Test concurrent processing capabilities."""
        tasks = [agent.process(valid_input.copy()) for _ in range(5)]
        results = await asyncio.gather(*tasks)

        for result in results:
            assert result["success"] is True

    async def test_domain_specific_logic(self, agent, valid_input):
        """Test domain-specific processing logic."""
{domain_specific_tests}

    @pytest.mark.performance
    async def test_processing_performance(self, agent, valid_input):
        """Test processing performance characteristics."""
        import time

        start_time = time.time()
        result = await agent.process(valid_input)
        end_time = time.time()

        processing_time = end_time - start_time
        assert processing_time < 5.0  # Should complete within 5 seconds
        assert result["success"] is True
'''
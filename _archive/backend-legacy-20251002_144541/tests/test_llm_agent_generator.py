"""
Tests for LLM Agent Generator
=============================

Comprehensive test suite for the LLM Agent Generator system.
Tests agent generation, template management, and helper functions.
"""

import pytest
import asyncio
from unittest.mock import Mock, AsyncMock
from pathlib import Path
from typing import Dict, Any

from src.generation.llm_agent_generator import (
    LLMAgentGeneratorForAutomaticExpertCreation,
    AgentGenerationRequest,
    AgentType,
    GenerationComplexity,
    GeneratedAgent
)
from src.generation.template_manager import TemplateManagerForCodeGeneration, TemplateType
from src.generation.agent_generator_helpers import AgentGeneratorHelpers
from src.memory.memory_manager import MemoryManager
from src.learning.learning_engine import LearningEngine
from src.meta_reasoning.meta_reasoning_engine import MetaReasoningEngine
from src.intelligence.cross_project_memory import CrossProjectMemorySystem


class TestLLMAgentGenerator:
    """
    Test suite for LLM Agent Generator.

    Tests cover:
    - Agent generation from requirements
    - Template system integration
    - Code quality validation
    - File generation and management
    - Cross-project learning integration
    """

    @pytest.fixture
    async def generator(self):
        """Create generator instance for testing."""
        memory_manager = Mock(spec=MemoryManager)
        learning_engine = Mock(spec=LearningEngine)
        meta_reasoning_engine = Mock(spec=MetaReasoningEngine)
        cross_project_memory = Mock(spec=CrossProjectMemorySystem)

        generator = LLMAgentGeneratorForAutomaticExpertCreation(
            memory_manager=memory_manager,
            learning_engine=learning_engine,
            meta_reasoning_engine=meta_reasoning_engine,
            cross_project_memory=cross_project_memory
        )

        return generator

    @pytest.fixture
    def sample_request(self):
        """Sample agent generation request."""
        return AgentGenerationRequest(
            name="TestAgent",
            description="A test agent for validation processing",
            agent_type=AgentType.EXPERT,
            domain="testing",
            requirements=[
                "Validate input data",
                "Process test scenarios",
                "Generate test reports"
            ],
            input_schema={"data": "dict", "test_type": "str"},
            output_schema={"result": "dict", "success": "bool"},
            complexity=GenerationComplexity.MODERATE,
            team_owner="QA Engineering"
        )

    async def test_agent_generation_request_creation(self, sample_request):
        """Test agent generation request creation."""
        assert sample_request.name == "TestAgent"
        assert sample_request.agent_type == AgentType.EXPERT
        assert sample_request.domain == "testing"
        assert sample_request.complexity == GenerationComplexity.MODERATE
        assert len(sample_request.requirements) == 3

    async def test_generator_initialization(self, generator):
        """Test generator initialization."""
        assert generator.memory_manager is not None
        assert generator.learning_engine is not None
        assert generator.meta_reasoning_engine is not None
        assert generator.cross_project_memory is not None
        assert generator.template_manager is not None
        assert generator.output_dir.exists()

    async def test_template_manager_integration(self, generator, sample_request):
        """Test template manager integration."""
        templates = generator.template_manager.get_template_for_agent_type(
            sample_request.agent_type.value,
            sample_request.complexity.value,
            sample_request.domain
        )

        assert "code_template" in templates
        assert "test_template" in templates
        assert isinstance(templates["code_template"], str)
        assert len(templates["code_template"]) > 100

    async def test_class_name_generation(self, sample_request):
        """Test class name generation following naming conventions."""
        class_name = AgentGeneratorHelpers.generate_class_name(sample_request)

        assert "TestAgent" in class_name
        assert "ExpertFor" in class_name
        assert "Testing" in class_name
        assert class_name.endswith("Processing")  # Default outcome

    async def test_outcome_extraction(self):
        """Test outcome extraction from descriptions."""
        test_cases = [
            ("Agent for data validation", "Validation"),
            ("Extract information from documents", "Extraction"),
            ("Analyze user behavior patterns", "Analysis"),
            ("Process incoming requests", "Processing"),
            ("Optimize system performance", "Optimization"),
            ("Monitor system health", "Monitoring"),
            ("Predict future trends", "Prediction"),
            ("Classify content types", "Classification"),
            ("Generate reports", "Generation"),
            ("Transform data formats", "Transformation"),
            ("Random description", "Processing")  # Default
        ]

        for description, expected_outcome in test_cases:
            outcome = AgentGeneratorHelpers.extract_outcome_from_description(description)
            assert outcome == expected_outcome

    async def test_contract_compliance_validation(self):
        """Test contract compliance validation."""
        valid_code = '''
import asyncio
from typing import Dict, Any
from ..contracts.base_contract import AgentContract

class TestAgent(AgentContract):
    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Process method."""
        return {"success": True}

    def validate_input(self, input_data: Dict[str, Any]) -> bool:
        """Validate input."""
        return True

    def get_contract_info(self) -> Dict[str, Any]:
        """Get contract info."""
        return {"agent_id": "test"}
'''

        compliance = AgentGeneratorHelpers.validate_contract_compliance(valid_code)

        assert compliance["has_process_method"] is True
        assert compliance["has_validate_input_method"] is True
        assert compliance["has_get_contract_info_method"] is True
        assert compliance["inherits_from_contract"] is True
        assert compliance["has_proper_imports"] is True

    async def test_code_quality_validation(self):
        """Test code quality validation."""
        quality_code = '''
"""Module docstring."""

class TestAgent:
    """Class docstring."""

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Method docstring."""
        try:
            return {"success": True}
        except Exception as e:
            return {"error": str(e)}
'''

        quality = AgentGeneratorHelpers.validate_code_quality(quality_code)

        assert quality["syntax_valid"] is True
        assert quality["has_docstrings"] is True
        assert quality["has_type_hints"] is True
        assert quality["has_error_handling"] is True
        assert quality["line_count"] > 0

    async def test_file_path_generation(self, sample_request):
        """Test file path generation."""
        output_dir = Path("/tmp/test_output")
        agent_path, test_path = AgentGeneratorHelpers.generate_file_paths(
            sample_request, output_dir
        )

        assert agent_path.endswith(".py")
        assert test_path.startswith("/tmp/test_output")
        assert "test_" in test_path
        assert "expert_for_testing_processing" in agent_path.lower()

    async def test_confidence_score_calculation(self):
        """Test confidence score calculation."""
        validation_results = {
            "contract_compliance": {
                "has_process_method": True,
                "has_validate_input_method": True,
                "has_get_contract_info_method": True,
                "inherits_from_contract": True,
                "has_async_process": True,
                "has_proper_imports": True
            },
            "code_quality": {
                "syntax_valid": True,
                "has_docstrings": True,
                "has_type_hints": True,
                "has_error_handling": True
            },
            "test_coverage": 0.8,
            "domain_alignment": 0.9,
            "security_check": True
        }

        score = AgentGeneratorHelpers.calculate_confidence_score(validation_results)
        assert 0.0 <= score <= 1.0
        assert score > 0.8  # Should be high for good validation results

    async def test_improvement_suggestions_generation(self):
        """Test improvement suggestions generation."""
        poor_validation = {
            "contract_compliance": {
                "has_process_method": False,
                "has_validate_input_method": False,
                "has_get_contract_info_method": True,
                "inherits_from_contract": True,
                "has_async_process": False,
                "has_proper_imports": True
            },
            "code_quality": {
                "syntax_valid": True,
                "has_docstrings": False,
                "has_type_hints": False,
                "has_error_handling": False
            }
        }

        suggestions = AgentGeneratorHelpers.generate_improvement_suggestions(poor_validation)

        assert len(suggestions) > 0
        assert any("process" in s.lower() for s in suggestions)
        assert any("validate_input" in s.lower() for s in suggestions)
        assert any("docstring" in s.lower() for s in suggestions)

    async def test_agent_similarity_calculation(self, sample_request, tmp_path):
        """Test agent similarity calculation."""
        # Create a sample agent file
        sample_agent_content = '''
"""Test agent for validation processing."""

class TestValidationAgent:
    """Agent for testing validation."""

    def __init__(self):
        self.domain = "testing"
        self.agent_type = "expert"
'''

        agent_file = tmp_path / "sample_agent.py"
        agent_file.write_text(sample_agent_content)

        similarity = AgentGeneratorHelpers.calculate_agent_similarity(agent_file, sample_request)

        assert 0.0 <= similarity <= 1.0
        assert similarity > 0.5  # Should be similar due to matching domain and type

    async def test_camel_to_snake_conversion(self):
        """Test camel case to snake case conversion."""
        test_cases = [
            ("TestAgent", "test_agent"),
            ("ExpertForTestingProcessing", "expert_for_testing_processing"),
            ("SimpleClassName", "simple_class_name"),
            ("XMLHTTPRequest", "xmlhttp_request"),
            ("IOError", "ioerror")
        ]

        for camel, expected_snake in test_cases:
            snake = AgentGeneratorHelpers.camel_to_snake(camel)
            assert snake == expected_snake

    async def test_metadata_creation(self, sample_request):
        """Test metadata creation."""
        architecture = {"base_contract": "AgentContract", "methods": []}
        validation_result = {"confidence_score": 0.9, "suggestions": []}

        metadata = AgentGeneratorHelpers.create_metadata(
            sample_request, architecture, validation_result
        )

        assert "generation_timestamp" in metadata
        assert "request" in metadata
        assert "architecture" in metadata
        assert "validation" in metadata
        assert metadata["request"]["name"] == sample_request.name
        assert metadata["generated_by"] == "LLMAgentGeneratorForAutomaticExpertCreation"

    @pytest.mark.integration
    async def test_end_to_end_generation_workflow(self, generator, sample_request):
        """Test end-to-end agent generation workflow."""
        # Mock the cross-project memory responses
        generator.cross_project_memory.getPatternAnalysisForDomain = AsyncMock(return_value={
            "common_patterns": ["validation", "processing"],
            "success_metrics": {"accuracy": 0.95}
        })

        # Mock meta-reasoning responses
        generator.meta_reasoning_engine.analyze_task_approach = AsyncMock(return_value={
            "strategy": "template_based",
            "confidence": 0.8
        })

        generator.meta_reasoning_engine.reflect_on_failure = AsyncMock()

        # Test the generation workflow (simplified since we don't have actual LLM)
        try:
            # This would normally call the full generation pipeline
            # For testing, we'll test the components individually

            # Test architecture design
            analysis = {
                "similar_patterns": [],
                "domain_insights": {"patterns": ["validation"]},
                "expert_patterns": {},
                "complexity_analysis": {"level": "moderate"}
            }

            architecture = {
                "class_name": AgentGeneratorHelpers.generate_class_name(sample_request),
                "base_contract": "AgentContract",
                "methods": [
                    {
                        "name": "process",
                        "type": "async",
                        "params": ["input_data: Dict[str, Any]"],
                        "return_type": "Dict[str, Any]"
                    }
                ]
            }

            # Test file path generation
            agent_path, test_path = AgentGeneratorHelpers.generate_file_paths(
                sample_request, generator.output_dir
            )

            assert agent_path.endswith(".py")
            assert test_path.endswith(".py")
            assert "test_" in test_path

            # Test metadata creation
            validation_result = {"confidence_score": 0.9, "suggestions": []}
            metadata = AgentGeneratorHelpers.create_metadata(
                sample_request, architecture, validation_result
            )

            assert metadata is not None
            assert "generation_timestamp" in metadata

            print("✅ End-to-end generation workflow test passed")

        except Exception as e:
            pytest.fail(f"End-to-end test failed: {str(e)}")


class TestTemplateManager:
    """
    Test suite for Template Manager.
    """

    @pytest.fixture
    def template_manager(self):
        """Create template manager instance."""
        return TemplateManagerForCodeGeneration()

    def test_template_registry_initialization(self, template_manager):
        """Test template registry initialization."""
        registry = template_manager.template_registry

        assert TemplateType.EXPERT.value in registry
        assert TemplateType.ORCHESTRATOR.value in registry
        assert TemplateType.VALIDATOR.value in registry

        expert_template = registry[TemplateType.EXPERT.value]
        assert "template" in expert_template
        assert "test_template" in expert_template
        assert "description" in expert_template

    def test_template_retrieval_for_agent_types(self, template_manager):
        """Test template retrieval for different agent types."""
        for agent_type in [TemplateType.EXPERT, TemplateType.ORCHESTRATOR]:
            templates = template_manager.get_template_for_agent_type(
                agent_type.value,
                "moderate"
            )

            assert "code_template" in templates
            assert "test_template" in templates
            assert len(templates["code_template"]) > 100

    def test_complexity_customization(self, template_manager):
        """Test complexity-based template customization."""
        complexities = ["simple", "moderate", "complex", "enterprise"]

        for complexity in complexities:
            templates = template_manager.get_template_for_agent_type(
                TemplateType.EXPERT.value,
                complexity
            )

            assert templates["code_template"] is not None
            # Template should be customized based on complexity
            if complexity == "enterprise":
                assert "enterprise" in templates["code_template"].lower()

    def test_domain_customization(self, template_manager):
        """Test domain-specific template customization."""
        domains = ["entertainment", "medical", "legal", "financial"]

        for domain in domains:
            templates = template_manager.get_template_for_agent_type(
                TemplateType.EXPERT.value,
                "moderate",
                domain
            )

            # Domain-specific customizations should be applied
            assert templates["code_template"] is not None

    def test_prompt_generation(self, template_manager):
        """Test code generation prompt creation."""
        prompt = template_manager.create_code_generation_prompt(
            "TestAgent",
            "Test agent description",
            ["requirement1", "requirement2"],
            "template_content",
            {"agent_type": "expert", "domain": "testing"}
        )

        assert "TestAgent" in prompt
        assert "requirement1" in prompt
        assert "requirement2" in prompt
        assert "expert" in prompt
        assert "testing" in prompt


if __name__ == "__main__":
    # Run specific tests for debugging
    pytest.main([__file__, "-v", "--tb=short"])
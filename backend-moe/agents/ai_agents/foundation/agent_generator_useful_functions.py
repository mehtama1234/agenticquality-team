"""
Helper methods for LLM Agent Generator
=====================================

Contains the implementation of missing methods from the LLM Agent Generator.
Separated for better code organization and maintainability.
"""

import ast
import re
from typing import Dict, Any, List, Optional
from pathlib import Path
from datetime import datetime


class AgentGeneratorHelpers:
    """
    Helper methods for the LLM Agent Generator implementation.
    """

    @staticmethod
    def create_code_generation_prompt(
        request: 'AgentGenerationRequest',
        architecture: Dict[str, Any],
        template: str
    ) -> str:
        """
        Create comprehensive generation prompt for LLM.
        """
        class_name = AgentGeneratorHelpers.generate_class_name(request)

        prompt = f"""
Generate a complete, production-ready agent implementation following the MOE (Mixture of Experts) architecture.

## Agent Specification:
- **Name**: {request.name}
- **Class Name**: {class_name}
- **Description**: {request.description}
- **Type**: {request.agent_type.value}
- **Domain**: {request.domain}
- **Complexity**: {request.complexity.value}
- **Team Owner**: {request.team_owner}

## Requirements:
{AgentGeneratorHelpers.format_requirements_list(request.requirements)}

## Input Schema:
{request.input_schema}

## Output Schema:
{request.output_schema}

## Architecture Details:
- Base Contract: {architecture.get('base_contract', 'AgentContract')}
- Required Methods: {[m['name'] for m in architecture.get('methods', [])]}
- Dependencies: {architecture.get('dependencies', [])}
- Memory Integration: {architecture.get('memory_integration', True)}
- Meta-Reasoning: {architecture.get('meta_reasoning', True)}

## Technical Constraints:
- Must follow AgentContract interface
- Must be fully async/await compatible
- Must include comprehensive error handling
- Must integrate with memory, learning, and meta-reasoning systems
- Must follow ultra-specific naming conventions
- Must be production-ready with proper logging and monitoring

## Code Template Variables:
- {{class_name}}: {class_name}
- {{agent_id}}: {class_name.lower()}
- {{description}}: {request.description}
- {{agent_type}}: {request.agent_type.value}
- {{domain}}: {request.domain}
- {{team_owner}}: {request.team_owner}
- {{required_fields}}: {list(request.input_schema.keys()) if isinstance(request.input_schema, dict) else []}
- {{input_schema}}: {request.input_schema}
- {{output_schema}}: {request.output_schema}
- {{capabilities}}: {request.requirements}
- {{dependencies}}: {request.dependencies}

## Expected Features:
- Input validation with detailed error messages
- Comprehensive processing logic
- Result validation and enhancement
- Performance monitoring integration
- Memory and learning integration
- Meta-reasoning for self-improvement
- Proper error handling and recovery

## Code Quality Requirements:
- Type hints for all parameters and returns
- Comprehensive docstrings following Google style
- Error handling for all potential failure points
- Async/await best practices
- Memory-efficient data processing
- Security-conscious implementation

Generate the complete agent code that is ready for production use following the provided template structure.

Template to follow:
{template}
"""
        return prompt

    @staticmethod
    def generate_class_name(request: 'AgentGenerationRequest') -> str:
        """
        Generate a descriptive class name following the ultra-specific naming convention.
        """
        # Convert name to PascalCase
        base_name = "".join(word.capitalize() for word in request.name.split())

        # Add context and purpose
        if request.agent_type.value == "expert":
            suffix = "ExpertFor"
        elif request.agent_type.value == "orchestrator":
            suffix = "OrchestratorFor"
        elif request.agent_type.value == "validator":
            suffix = "ValidatorFor"
        elif request.agent_type.value == "processor":
            suffix = "ProcessorFor"
        else:
            suffix = "AgentFor"

        # Add domain and outcome context
        domain_context = "".join(word.capitalize() for word in request.domain.split())
        outcome_context = AgentGeneratorHelpers.extract_outcome_from_description(request.description)

        return f"{base_name}{suffix}{domain_context}{outcome_context}"

    @staticmethod
    def extract_outcome_from_description(description: str) -> str:
        """
        Extract the intended outcome from the description for naming.
        """
        # Common outcome patterns
        outcome_patterns = {
            "validation": "Validation",
            "extraction": "Extraction",
            "analysis": "Analysis",
            "processing": "Processing",
            "optimization": "Optimization",
            "monitoring": "Monitoring",
            "prediction": "Prediction",
            "classification": "Classification",
            "generation": "Generation",
            "transformation": "Transformation"
        }

        description_lower = description.lower()
        for pattern, outcome in outcome_patterns.items():
            if pattern in description_lower:
                return outcome

        return "Processing"  # Default outcome

    @staticmethod
    def format_requirements_list(requirements: List[str]) -> str:
        """Format requirements list for prompt."""
        return "\n".join(f"- {req}" for req in requirements)

    @staticmethod
    def validate_contract_compliance(agent_code: str) -> Dict[str, bool]:
        """
        Validate that generated code follows contract compliance.
        """
        try:
            tree = ast.parse(agent_code)

            compliance_checks = {
                "has_process_method": False,
                "has_validate_input_method": False,
                "has_get_contract_info_method": False,
                "inherits_from_contract": False,
                "has_async_process": False,
                "has_proper_imports": False
            }

            # Check for class definition and inheritance
            for node in ast.walk(tree):
                if isinstance(node, ast.ClassDef):
                    for base in node.bases:
                        if isinstance(base, ast.Name) and base.id == "AgentContract":
                            compliance_checks["inherits_from_contract"] = True

                    # Check for required methods
                    for item in node.body:
                        if isinstance(item, ast.FunctionDef):
                            if item.name == "process":
                                compliance_checks["has_process_method"] = True
                                # Check if it's async
                                if isinstance(item, ast.AsyncFunctionDef):
                                    compliance_checks["has_async_process"] = True
                            elif item.name == "validate_input":
                                compliance_checks["has_validate_input_method"] = True
                            elif item.name == "get_contract_info":
                                compliance_checks["has_get_contract_info_method"] = True

                # Check for proper imports
                if isinstance(node, ast.ImportFrom):
                    if node.module and "contracts.base_contract" in node.module:
                        compliance_checks["has_proper_imports"] = True

            return compliance_checks

        except SyntaxError:
            return {key: False for key in compliance_checks.keys()}

    @staticmethod
    def validate_code_quality(agent_code: str) -> Dict[str, Any]:
        """
        Validate code quality metrics.
        """
        quality_metrics = {
            "syntax_valid": True,
            "has_docstrings": False,
            "has_type_hints": False,
            "has_error_handling": False,
            "complexity_score": 0.0,
            "line_count": 0
        }

        try:
            tree = ast.parse(agent_code)
            quality_metrics["line_count"] = len(agent_code.split("\n"))

            # Check for docstrings
            for node in ast.walk(tree):
                if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):
                    if (ast.get_docstring(node)):
                        quality_metrics["has_docstrings"] = True
                        break

            # Check for type hints
            if ":" in agent_code and "->" in agent_code:
                quality_metrics["has_type_hints"] = True

            # Check for error handling
            for node in ast.walk(tree):
                if isinstance(node, ast.Try):
                    quality_metrics["has_error_handling"] = True
                    break

            # Simple complexity calculation based on nested structures
            complexity = 0
            for node in ast.walk(tree):
                if isinstance(node, (ast.If, ast.For, ast.While, ast.Try, ast.With)):
                    complexity += 1

            quality_metrics["complexity_score"] = min(complexity / 10.0, 1.0)

        except SyntaxError:
            quality_metrics["syntax_valid"] = False

        return quality_metrics

    @staticmethod
    def calculate_agent_similarity(
        agent_file: Path,
        request: 'AgentGenerationRequest'
    ) -> float:
        """
        Calculate similarity between existing agent and request.
        """
        try:
            with open(agent_file, 'r') as f:
                content = f.read()

            similarity_score = 0.0

            # Domain similarity
            if request.domain.lower() in content.lower():
                similarity_score += 0.3

            # Type similarity
            if request.agent_type.value in content.lower():
                similarity_score += 0.2

            # Requirement similarity
            for req in request.requirements:
                if any(word in content.lower() for word in req.lower().split()):
                    similarity_score += 0.1

            # Description similarity
            desc_words = request.description.lower().split()
            matching_words = sum(1 for word in desc_words if word in content.lower())
            if desc_words:
                similarity_score += (matching_words / len(desc_words)) * 0.4

            return min(similarity_score, 1.0)

        except Exception:
            return 0.0

    @staticmethod
    def camel_to_snake(name: str) -> str:
        """Convert CamelCase to snake_case."""
        s1 = re.sub('(.)([A-Z][a-z]+)', r'\1_\2', name)
        return re.sub('([a-z0-9])([A-Z])', r'\1_\2', s1).lower()

    @staticmethod
    def generate_file_paths(
        request: 'AgentGenerationRequest',
        output_dir: Path
    ) -> tuple[str, str]:
        """
        Generate appropriate file paths for the agent and its tests.
        """
        class_name = AgentGeneratorHelpers.generate_class_name(request)
        snake_case_name = AgentGeneratorHelpers.camel_to_snake(class_name)

        agent_path = str(output_dir / f"{snake_case_name}.py")
        test_path = str(output_dir.parent.parent / "tests" / "generated" / f"test_{snake_case_name}.py")

        return agent_path, test_path

    @staticmethod
    def create_metadata(
        request: 'AgentGenerationRequest',
        architecture: Dict[str, Any],
        validation_result: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Create metadata for the generated agent.
        """
        return {
            "generation_timestamp": datetime.utcnow().isoformat(),
            "request": {
                "name": request.name,
                "description": request.description,
                "agent_type": request.agent_type.value,
                "domain": request.domain,
                "complexity": request.complexity.value,
                "team_owner": request.team_owner
            },
            "architecture": architecture,
            "validation": validation_result,
            "generated_by": "LLMAgentGeneratorForAutomaticExpertCreation",
            "version": "1.0.0"
        }

    @staticmethod
    def calculate_confidence_score(validation_results: Dict[str, Any]) -> float:
        """
        Calculate overall confidence score based on validation results.
        """
        scores = []

        # Contract compliance score
        contract_compliance = validation_results.get("contract_compliance", {})
        compliance_score = sum(contract_compliance.values()) / len(contract_compliance) if contract_compliance else 0.0
        scores.append(compliance_score * 0.3)

        # Code quality score
        code_quality = validation_results.get("code_quality", {})
        quality_metrics = ["syntax_valid", "has_docstrings", "has_type_hints", "has_error_handling"]
        quality_score = sum(code_quality.get(metric, False) for metric in quality_metrics) / len(quality_metrics)
        scores.append(quality_score * 0.3)

        # Test coverage score
        test_coverage = validation_results.get("test_coverage", 0.0)
        scores.append(test_coverage * 0.2)

        # Domain alignment score
        domain_alignment = validation_results.get("domain_alignment", 0.0)
        scores.append(domain_alignment * 0.1)

        # Security check score
        security_check = validation_results.get("security_check", True)
        scores.append(float(security_check) * 0.1)

        return sum(scores)

    @staticmethod
    def generate_improvement_suggestions(validation_results: Dict[str, Any]) -> List[str]:
        """
        Generate improvement suggestions based on validation results.
        """
        suggestions = []

        # Contract compliance suggestions
        contract_compliance = validation_results.get("contract_compliance", {})
        for check, passed in contract_compliance.items():
            if not passed:
                if check == "has_process_method":
                    suggestions.append("Add required 'process' method to agent")
                elif check == "has_validate_input_method":
                    suggestions.append("Add required 'validate_input' method")
                elif check == "has_get_contract_info_method":
                    suggestions.append("Add required 'get_contract_info' method")
                elif check == "inherits_from_contract":
                    suggestions.append("Ensure class inherits from AgentContract")
                elif check == "has_async_process":
                    suggestions.append("Make process method async")
                elif check == "has_proper_imports":
                    suggestions.append("Add proper imports for AgentContract")

        # Code quality suggestions
        code_quality = validation_results.get("code_quality", {})
        if not code_quality.get("has_docstrings", False):
            suggestions.append("Add comprehensive docstrings to all methods")
        if not code_quality.get("has_type_hints", False):
            suggestions.append("Add type hints to all method parameters and returns")
        if not code_quality.get("has_error_handling", False):
            suggestions.append("Add proper error handling with try-catch blocks")

        # Performance suggestions
        if code_quality.get("complexity_score", 0.0) > 0.8:
            suggestions.append("Consider refactoring to reduce code complexity")

        return suggestions
"""Contract Validation - Ensures agents comply with the contract"""

import inspect
import ast
import asyncio
from typing import Dict, Any, List, Tuple, Optional
from pathlib import Path
import importlib.util

from .base_contract import AgentContract, ProcessingContext, AgentMetadata


class ContractValidator:
    """
    Validates that agent implementations comply with the AgentContract.
    Used during development and before marketplace submission.
    """

    def __init__(self):
        self.validation_results = []

    async def validate_agent_implementation(
        self,
        agent_instance: AgentContract,
        test_input: Dict[str, Any] = None
    ) -> Tuple[bool, List[str], Dict[str, Any]]:
        """
        Comprehensive validation of an agent implementation.

        Args:
            agent_instance: Instance of the agent to validate
            test_input: Optional test input for runtime validation

        Returns:
            Tuple of (is_valid, issues, metrics)
        """

        issues = []
        metrics = {}

        # 1. Contract compliance
        contract_valid, contract_issues = self._validate_contract_compliance(agent_instance)
        issues.extend(contract_issues)
        metrics["contract_compliance"] = contract_valid

        # 2. Metadata validation
        metadata_valid, metadata_issues = self._validate_metadata(agent_instance)
        issues.extend(metadata_issues)
        metrics["metadata_valid"] = metadata_valid

        # 3. Schema validation
        schema_valid, schema_issues = self._validate_schemas(agent_instance)
        issues.extend(schema_issues)
        metrics["schema_valid"] = schema_valid

        # 4. Runtime validation (if test input provided)
        if test_input:
            runtime_valid, runtime_issues = await self._validate_runtime(
                agent_instance, test_input
            )
            issues.extend(runtime_issues)
            metrics["runtime_valid"] = runtime_valid
        else:
            metrics["runtime_valid"] = None

        # 5. Performance validation
        perf_valid, perf_issues, perf_metrics = await self._validate_performance(
            agent_instance
        )
        issues.extend(perf_issues)
        metrics.update(perf_metrics)

        is_valid = len(issues) == 0

        return is_valid, issues, metrics

    def _validate_contract_compliance(self, agent: AgentContract) -> Tuple[bool, List[str]]:
        """Validate that all required methods are implemented"""
        issues = []

        # Check inheritance
        if not isinstance(agent, AgentContract):
            issues.append("Agent does not inherit from AgentContract")
            return False, issues

        # Check required methods exist and are callable
        required_methods = {
            'metadata': (False, property),  # (is_async, expected_type)
            'validate_input': (False, 'method'),
            'get_input_schema': (False, 'method'),
            'get_output_schema': (False, 'method'),
            'get_capabilities': (False, 'method'),
            'estimate_processing_time': (False, 'method'),
            'get_confidence_threshold': (False, 'method'),
            'initialize': (True, 'method'),
            'shutdown': (True, 'method'),
            'health_check': (True, 'method'),
            'process': (True, 'method')
        }

        for method_name, (is_async, method_type) in required_methods.items():
            if not hasattr(agent, method_name):
                issues.append(f"Missing required method/property: {method_name}")
                continue

            attr = getattr(agent, method_name)

            if method_type == property and not isinstance(attr, AgentMetadata):
                # For metadata property
                try:
                    if not isinstance(agent.metadata, AgentMetadata):
                        issues.append(f"metadata property does not return AgentMetadata")
                except:
                    issues.append(f"Error accessing metadata property")

            elif method_type == 'method':
                if not callable(attr):
                    issues.append(f"{method_name} is not callable")
                elif is_async and not inspect.iscoroutinefunction(attr):
                    issues.append(f"{method_name} must be async")
                elif not is_async and inspect.iscoroutinefunction(attr):
                    issues.append(f"{method_name} should not be async")

        return len(issues) == 0, issues

    def _validate_metadata(self, agent: AgentContract) -> Tuple[bool, List[str]]:
        """Validate agent metadata"""
        issues = []

        try:
            metadata = agent.metadata
        except Exception as e:
            issues.append(f"Cannot access metadata: {e}")
            return False, issues

        # Validate metadata fields
        if not metadata.id:
            issues.append("Metadata missing agent ID")

        # Validate ID format (TEAM-CATEGORY-NAME)
        id_parts = metadata.id.split('-')
        if len(id_parts) < 3:
            issues.append(f"Agent ID '{metadata.id}' does not follow TEAM-CATEGORY-NAME format")

        if not metadata.name:
            issues.append("Metadata missing agent name")

        if not metadata.team:
            issues.append("Metadata missing team")

        if not metadata.maintainers:
            issues.append("Metadata missing maintainers")

        if len(metadata.description) > 200:
            issues.append("Description exceeds 200 characters")

        if not metadata.purpose_statement.startswith("I help"):
            issues.append("Purpose statement should start with 'I help'")

        if not metadata.problems_solved:
            issues.append("No problems solved listed")

        if metadata.min_confidence_threshold < 0 or metadata.min_confidence_threshold > 1:
            issues.append("Invalid confidence threshold (must be 0-1)")

        return len(issues) == 0, issues

    def _validate_schemas(self, agent: AgentContract) -> Tuple[bool, List[str]]:
        """Validate input and output schemas"""
        issues = []

        # Validate input schema
        try:
            input_schema = agent.get_input_schema()
            if not isinstance(input_schema, dict):
                issues.append("Input schema is not a dictionary")
            elif "type" not in input_schema:
                issues.append("Input schema missing 'type' field")
        except Exception as e:
            issues.append(f"Error getting input schema: {e}")

        # Validate output schema
        try:
            output_schema = agent.get_output_schema()
            if not isinstance(output_schema, dict):
                issues.append("Output schema is not a dictionary")
            elif "type" not in output_schema:
                issues.append("Output schema missing 'type' field")
        except Exception as e:
            issues.append(f"Error getting output schema: {e}")

        return len(issues) == 0, issues

    async def _validate_runtime(
        self,
        agent: AgentContract,
        test_input: Dict[str, Any]
    ) -> Tuple[bool, List[str]]:
        """Validate agent runtime behavior"""
        issues = []

        # Test initialization
        try:
            success = await agent.initialize({})
            if not success:
                issues.append("Agent initialization failed")
        except Exception as e:
            issues.append(f"Error during initialization: {e}")
            return False, issues

        # Test health check
        try:
            health = await agent.health_check()
            if not health.healthy:
                issues.append(f"Agent not healthy: {health.status_message}")
        except Exception as e:
            issues.append(f"Error during health check: {e}")

        # Test input validation
        try:
            is_valid, validation_errors = agent.validate_input(test_input)
            if not is_valid and test_input:
                # This might be expected for bad input
                pass
        except Exception as e:
            issues.append(f"Error during input validation: {e}")

        # Test processing
        try:
            context = ProcessingContext()
            result = await agent.process(test_input, context)

            # Validate result structure
            if not result.success and test_input:
                issues.append("Processing failed with valid input")

            if result.confidence < 0 or result.confidence > 1:
                issues.append(f"Invalid confidence: {result.confidence}")

            if not result.agent_id:
                issues.append("Result missing agent_id")

            if not result.agent_version:
                issues.append("Result missing agent_version")

        except Exception as e:
            issues.append(f"Error during processing: {e}")

        # Test shutdown
        try:
            await agent.shutdown()
        except Exception as e:
            issues.append(f"Error during shutdown: {e}")

        return len(issues) == 0, issues

    async def _validate_performance(
        self,
        agent: AgentContract
    ) -> Tuple[bool, List[str], Dict[str, Any]]:
        """Validate agent performance characteristics"""
        issues = []
        metrics = {}

        # Test estimation accuracy
        try:
            small_estimate = agent.estimate_processing_time(100)  # 100 chars
            large_estimate = agent.estimate_processing_time(10000)  # 10k chars

            if small_estimate <= 0:
                issues.append("Invalid processing time estimate for small input")

            if large_estimate <= small_estimate:
                issues.append("Processing time should increase with input size")

            metrics["small_input_estimate_ms"] = small_estimate * 1000
            metrics["large_input_estimate_ms"] = large_estimate * 1000

        except Exception as e:
            issues.append(f"Error estimating processing time: {e}")

        # Test capabilities
        try:
            capabilities = agent.get_capabilities()
            if not capabilities:
                issues.append("No capabilities defined")
            elif not isinstance(capabilities, list):
                issues.append("Capabilities must be a list")

            metrics["capability_count"] = len(capabilities) if capabilities else 0

        except Exception as e:
            issues.append(f"Error getting capabilities: {e}")

        # Test confidence threshold
        try:
            threshold = agent.get_confidence_threshold()
            if threshold < 0 or threshold > 1:
                issues.append(f"Invalid confidence threshold: {threshold}")

            metrics["confidence_threshold"] = threshold

        except Exception as e:
            issues.append(f"Error getting confidence threshold: {e}")

        return len(issues) == 0, issues, metrics


class ContractLinter:
    """
    Static analysis tool for agent code to ensure contract compliance.
    Can be used in CI/CD pipelines.
    """

    def lint_agent_file(self, file_path: Path) -> Tuple[bool, List[str]]:
        """
        Lint an agent Python file for contract compliance.

        Args:
            file_path: Path to the Python file

        Returns:
            Tuple of (is_valid, issues)
        """

        issues = []

        with open(file_path, 'r') as f:
            source = f.read()

        try:
            tree = ast.parse(source)
        except SyntaxError as e:
            issues.append(f"Syntax error: {e}")
            return False, issues

        # Find agent classes
        agent_classes = []
        for node in ast.walk(tree):
            if isinstance(node, ast.ClassDef):
                # Check if it inherits from AgentContract
                for base in node.bases:
                    if isinstance(base, ast.Name) and base.id == 'AgentContract':
                        agent_classes.append(node)

        if not agent_classes:
            issues.append("No classes inheriting from AgentContract found")
            return False, issues

        for class_node in agent_classes:
            class_issues = self._lint_agent_class(class_node)
            issues.extend(class_issues)

        return len(issues) == 0, issues

    def _lint_agent_class(self, class_node: ast.ClassDef) -> List[str]:
        """Lint a single agent class"""
        issues = []

        # Check for required methods
        required_methods = [
            'metadata', 'validate_input', 'get_input_schema',
            'get_output_schema', 'get_capabilities',
            'estimate_processing_time', 'get_confidence_threshold',
            'initialize', 'shutdown', 'health_check', 'process'
        ]

        defined_methods = {
            node.name for node in class_node.body
            if isinstance(node, (ast.FunctionDef, ast.AsyncFunctionDef))
        }

        # Check for property decorator for metadata
        has_metadata_property = False
        for node in class_node.body:
            if isinstance(node, ast.FunctionDef) and node.name == 'metadata':
                for decorator in node.decorator_list:
                    if isinstance(decorator, ast.Name) and decorator.id == 'property':
                        has_metadata_property = True
                        break

        if not has_metadata_property:
            issues.append(f"{class_node.name}: metadata must be a @property")

        for method in required_methods:
            if method != 'metadata' and method not in defined_methods:
                issues.append(f"{class_node.name}: Missing required method '{method}'")

        # Check for async methods
        async_methods = ['initialize', 'shutdown', 'health_check', 'process']
        for node in class_node.body:
            if isinstance(node, ast.FunctionDef) and node.name in async_methods:
                issues.append(f"{class_node.name}: '{node.name}' must be async")

        return issues
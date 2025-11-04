"""
LLM Agent Generator
==================

Automatically generates new contract-compliant agents using Code LLMs.
Enables rapid creation of specialized experts for the MOE system.

Features:
- Contract-compliant code generation
- Domain-specific agent templates
- Automated testing generation
- Integration with existing MOE architecture
- Learning from existing agent patterns

Enhanced with cross-project intelligence for better agent design.
"""

import os
import ast
import json
import asyncio
from typing import Dict, Any, List, Optional, Tuple, Union
from pathlib import Path
from dataclasses import dataclass
from enum import Enum

from ...contracts.base_contract import AgentContract
from ..memory.memory_manager import MemoryManager
from ..learning.learning_engine import LearningEngine
from ..meta_reasoning.meta_reasoning_engine import MetaReasoningEngine
from ..intelligence.cross_project_memory import CrossProjectMemorySystem
from .template_manager import TemplateManagerForCodeGeneration, TemplateType
from .agent_generator_helpers import AgentGeneratorHelpers


class AgentType(Enum):
    EXPERT = "expert"
    ORCHESTRATOR = "orchestrator"
    VALIDATOR = "validator"
    PROCESSOR = "processor"
    ANALYZER = "analyzer"


class GenerationComplexity(Enum):
    SIMPLE = "simple"
    MODERATE = "moderate"
    COMPLEX = "complex"
    ENTERPRISE = "enterprise"


@dataclass
class AgentGenerationRequest:
    name: str
    description: str
    agent_type: AgentType
    domain: str
    requirements: List[str]
    input_schema: Dict[str, Any]
    output_schema: Dict[str, Any]
    complexity: GenerationComplexity = GenerationComplexity.MODERATE
    team_owner: str = "AI Engineering"
    dependencies: List[str] = None
    examples: List[Dict[str, Any]] = None

    def __post_init__(self):
        if self.dependencies is None:
            self.dependencies = []
        if self.examples is None:
            self.examples = []


@dataclass
class GeneratedAgent:
    code: str
    test_code: str
    documentation: str
    file_path: str
    test_path: str
    metadata: Dict[str, Any]
    confidence_score: float
    suggested_improvements: List[str]


class LLMAgentGeneratorForAutomaticExpertCreation:
    """
    Generates complete, contract-compliant agents using LLM-powered code generation.

    Capabilities:
    - Analyzes existing agent patterns for template generation
    - Creates domain-specific agents with proper contracts
    - Generates comprehensive test suites
    - Provides quality validation and improvement suggestions
    - Integrates with cross-project learning for better designs
    """

    def __init__(
        self,
        memory_manager: MemoryManager,
        learning_engine: LearningEngine,
        meta_reasoning_engine: MetaReasoningEngine,
        cross_project_memory: CrossProjectMemorySystem
    ):
        self.memory_manager = memory_manager
        self.learning_engine = learning_engine
        self.meta_reasoning_engine = meta_reasoning_engine
        self.cross_project_memory = cross_project_memory

        self.templates_dir = Path(__file__).parent / "templates"
        self.output_dir = Path(__file__).parent.parent / "agents" / "generated"
        self.patterns_cache: Dict[str, Any] = {}
        self.template_manager = TemplateManagerForCodeGeneration()

        # Initialize directories
        self.templates_dir.mkdir(exist_ok=True)
        self.output_dir.mkdir(exist_ok=True)

    async def generateAgentFromRequirements(
        self,
        request: AgentGenerationRequest
    ) -> GeneratedAgent:
        """
        Main entry point for agent generation.
        Orchestrates the entire generation process from requirements to deployable code.
        """
        try:
            # Phase 1: Analyze requirements and existing patterns
            analysis = await self._analyzeRequirementsAndPatterns(request)

            # Phase 2: Generate agent architecture
            architecture = await self._designAgentArchitecture(request, analysis)

            # Phase 3: Generate core agent code
            agent_code = await self._generateAgentCode(request, architecture)

            # Phase 4: Generate comprehensive tests
            test_code = await self._generateTestCode(request, agent_code)

            # Phase 5: Generate documentation
            documentation = await self._generateDocumentation(request, agent_code)

            # Phase 6: Quality validation and improvement suggestions
            validation_result = await self._validateAndImproveGeneration(
                request, agent_code, test_code
            )

            # Phase 7: Create file paths and metadata
            file_path, test_path = self._generateFilePaths(request)
            metadata = self._createMetadata(request, architecture, validation_result)

            generated_agent = GeneratedAgent(
                code=validation_result["improved_code"],
                test_code=validation_result["improved_tests"],
                documentation=documentation,
                file_path=file_path,
                test_path=test_path,
                metadata=metadata,
                confidence_score=validation_result["confidence_score"],
                suggested_improvements=validation_result["suggestions"]
            )

            # Phase 8: Learn from generation for future improvements
            await self._learnFromGeneration(request, generated_agent)

            return generated_agent

        except Exception as e:
            await self.meta_reasoning_engine.reflect_on_failure(
                "agent_generation",
                str(e),
                {"request": request.__dict__}
            )
            raise

    async def _analyzeRequirementsAndPatterns(
        self,
        request: AgentGenerationRequest
    ) -> Dict[str, Any]:
        """
        Analyze requirements and existing agent patterns to inform generation.
        """
        # Get existing patterns for similar agents
        similar_patterns = await self._findSimilarAgentPatterns(request)

        # Analyze cross-project intelligence for domain insights
        domain_insights = await self.cross_project_memory.getPatternAnalysisForDomain(
            request.domain
        )

        # Extract common patterns from existing expert agents
        expert_patterns = await self._extractExpertPatterns(request.agent_type)

        # Analyze complexity requirements
        complexity_analysis = self._analyzeComplexityRequirements(request)

        return {
            "similar_patterns": similar_patterns,
            "domain_insights": domain_insights,
            "expert_patterns": expert_patterns,
            "complexity_analysis": complexity_analysis,
            "generation_strategy": self._determineGenerationStrategy(request)
        }

    async def _designAgentArchitecture(
        self,
        request: AgentGenerationRequest,
        analysis: Dict[str, Any]
    ) -> Dict[str, Any]:
        """
        Design the agent architecture based on requirements and pattern analysis.
        """
        base_architecture = {
            "class_name": self._generateClassName(request),
            "base_contract": "AgentContract",
            "methods": [],
            "dependencies": request.dependencies.copy(),
            "error_handling": [],
            "memory_integration": True,
            "meta_reasoning": True
        }

        # Add core contract methods
        base_architecture["methods"].extend([
            {
                "name": "process",
                "type": "async",
                "params": ["input_data: Dict[str, Any]"],
                "return_type": f"Dict[str, Any]",
                "description": f"Core processing method for {request.description}"
            },
            {
                "name": "validate_input",
                "type": "sync",
                "params": ["input_data: Dict[str, Any]"],
                "return_type": "bool",
                "description": "Validates input according to agent requirements"
            }
        ])

        # Add domain-specific methods based on analysis
        if analysis["domain_insights"]:
            domain_methods = self._generateDomainSpecificMethods(
                request, analysis["domain_insights"]
            )
            base_architecture["methods"].extend(domain_methods)

        # Add complexity-specific architecture elements
        complexity_additions = self._addComplexitySpecificElements(
            request.complexity, analysis["complexity_analysis"]
        )
        base_architecture.update(complexity_additions)

        return base_architecture

    async def _generateAgentCode(
        self,
        request: AgentGenerationRequest,
        architecture: Dict[str, Any]
    ) -> str:
        """
        Generate the complete agent code using LLM-powered generation.
        """
        # Load appropriate template
        template = await self._loadOrCreateTemplate(request.agent_type, request.complexity)

        # Create generation prompt
        prompt = self._createCodeGenerationPrompt(request, architecture, template)

        # Use meta-reasoning to optimize generation approach
        generation_strategy = await self.meta_reasoning_engine.analyze_task_approach(
            "code_generation",
            {
                "request": request.__dict__,
                "architecture": architecture,
                "complexity": request.complexity.value
            }
        )

        # Generate code using the optimized approach
        generated_code = await self._executeCodeGeneration(prompt, generation_strategy)

        # Post-process and validate generated code
        processed_code = await self._postProcessGeneratedCode(
            generated_code, request, architecture
        )

        return processed_code

    async def _generateTestCode(
        self,
        request: AgentGenerationRequest,
        agent_code: str
    ) -> str:
        """
        Generate comprehensive test suite for the generated agent.
        """
        # Analyze agent code to understand testing requirements
        code_analysis = self._analyzeGeneratedCodeForTesting(agent_code)

        # Create test generation prompt
        test_prompt = self._createTestGenerationPrompt(request, agent_code, code_analysis)

        # Generate test code
        test_code = await self._executeTestGeneration(test_prompt)

        # Add cross-project testing patterns
        enhanced_tests = await self._enhanceTestsWithCrossProjectPatterns(
            test_code, request.domain
        )

        return enhanced_tests

    async def _validateAndImproveGeneration(
        self,
        request: AgentGenerationRequest,
        agent_code: str,
        test_code: str
    ) -> Dict[str, Any]:
        """
        Validate generated code and provide improvement suggestions.
        """
        validation_results = {
            "contract_compliance": self._validateContractCompliance(agent_code),
            "code_quality": self._validateCodeQuality(agent_code),
            "test_coverage": self._validateTestCoverage(agent_code, test_code),
            "domain_alignment": await self._validateDomainAlignment(request, agent_code),
            "security_check": self._validateSecurityCompliance(agent_code)
        }

        # Calculate overall confidence score
        confidence_score = self._calculateConfidenceScore(validation_results)

        # Generate improvement suggestions
        suggestions = self._generateImprovementSuggestions(validation_results)

        # Apply automatic improvements where possible
        improved_code, improved_tests = await self._applyAutomaticImprovements(
            agent_code, test_code, suggestions
        )

        return {
            "validation_results": validation_results,
            "confidence_score": confidence_score,
            "suggestions": suggestions,
            "improved_code": improved_code,
            "improved_tests": improved_tests
        }

    async def _findSimilarAgentPatterns(
        self,
        request: AgentGenerationRequest
    ) -> List[Dict[str, Any]]:
        """
        Find existing agents with similar patterns for reference.
        """
        # Search existing agents directory
        agents_dir = Path(__file__).parent.parent / "agents" / "moe_experts"
        similar_patterns = []

        if agents_dir.exists():
            for agent_file in agents_dir.glob("*.py"):
                if agent_file.name == "__init__.py":
                    continue

                similarity_score = await self._calculateAgentSimilarity(
                    agent_file, request
                )

                if similarity_score > 0.3:  # Threshold for similarity
                    pattern_analysis = await self._extractPatternFromAgent(agent_file)
                    similar_patterns.append({
                        "file": str(agent_file),
                        "similarity_score": similarity_score,
                        "patterns": pattern_analysis
                    })

        # Sort by similarity score
        similar_patterns.sort(key=lambda x: x["similarity_score"], reverse=True)
        return similar_patterns[:5]  # Top 5 most similar

    def _generateClassName(self, request: AgentGenerationRequest) -> str:
        """
        Generate a descriptive class name following the ultra-specific naming convention.
        """
        # Convert name to PascalCase
        base_name = "".join(word.capitalize() for word in request.name.split())

        # Add context and purpose
        if request.agent_type == AgentType.EXPERT:
            suffix = "ExpertFor"
        elif request.agent_type == AgentType.ORCHESTRATOR:
            suffix = "OrchestratorFor"
        elif request.agent_type == AgentType.VALIDATOR:
            suffix = "ValidatorFor"
        elif request.agent_type == AgentType.PROCESSOR:
            suffix = "ProcessorFor"
        else:
            suffix = "AgentFor"

        # Add domain and outcome context
        domain_context = "".join(word.capitalize() for word in request.domain.split())
        outcome_context = self._extractOutcomeFromDescription(request.description)

        return f"{base_name}{suffix}{domain_context}{outcome_context}"

    def _extractOutcomeFromDescription(self, description: str) -> str:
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

    async def _executeCodeGeneration(
        self,
        prompt: str,
        strategy: Dict[str, Any]
    ) -> str:
        """
        Execute the actual code generation using LLM.
        Note: This is a placeholder for actual LLM integration.
        """
        # In a real implementation, this would call an LLM API
        # For now, we'll return a template-based generation

        return self._generateCodeFromTemplate(prompt, strategy)

    def _generateCodeFromTemplate(
        self,
        prompt: str,
        strategy: Dict[str, Any]
    ) -> str:
        """
        Generate code using template-based approach.
        This is a fallback when LLM is not available.
        """
        # Extract key information from prompt
        class_name = self._extractFromPrompt(prompt, "class_name")
        methods = self._extractFromPrompt(prompt, "methods")

        template = f'''"""
{self._extractFromPrompt(prompt, "description")}
"""

import asyncio
from typing import Dict, Any, List, Optional
from ...contracts.base_contract import AgentContract
from ..memory.memory_manager import MemoryManager


class {class_name}(AgentContract):
    """
    Generated agent following contract-compliant architecture.

    Capabilities:
    {self._extractFromPrompt(prompt, "capabilities")}
    """

    def __init__(self, memory_manager: MemoryManager = None):
        super().__init__()
        self.memory_manager = memory_manager
        self.agent_type = "{self._extractFromPrompt(prompt, "agent_type")}"
        self.domain = "{self._extractFromPrompt(prompt, "domain")}"

    async def process(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Core processing method for {self._extractFromPrompt(prompt, "description")}.
        """
        try:
            # Validate input
            if not self.validate_input(input_data):
                return {{"error": "Invalid input data", "success": False}}

            # Record decision
            await self._record_decision("process_start", input_data)

            # Core processing logic
            result = await self._execute_core_logic(input_data)

            # Record success
            await self._record_decision("process_complete", result)

            return {{"result": result, "success": True}}

        except Exception as e:
            await self._record_decision("process_error", {{"error": str(e)}})
            return {{"error": str(e), "success": False}}

    def validate_input(self, input_data: Dict[str, Any]) -> bool:
        """
        Validates input according to agent requirements.
        """
        required_fields = {self._extractFromPrompt(prompt, "required_fields")}

        if not isinstance(input_data, dict):
            return False

        for field in required_fields:
            if field not in input_data:
                return False

        return True

    async def _execute_core_logic(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Execute the core agent logic.
        """
        # Placeholder for generated logic
        return {{"processed": True, "input_received": input_data}}

    def get_contract_info(self) -> Dict[str, Any]:
        """
        Returns agent contract information.
        """
        return {{
            "agent_id": "{class_name.lower()}",
            "name": "{class_name}",
            "version": "1.0.0",
            "description": "{self._extractFromPrompt(prompt, "description")}",
            "input_schema": {self._extractFromPrompt(prompt, "input_schema")},
            "output_schema": {self._extractFromPrompt(prompt, "output_schema")},
            "capabilities": [
                {self._extractFromPrompt(prompt, "capabilities")}
            ],
            "team_owner": "{self._extractFromPrompt(prompt, "team_owner")}",
            "domain": "{self._extractFromPrompt(prompt, "domain")}"
        }}
'''
        return template

    def _extractFromPrompt(self, prompt: str, key: str) -> str:
        """
        Extract specific information from the generation prompt.
        """
        # Simple extraction logic - in real implementation would be more sophisticated
        extraction_map = {
            "class_name": "GeneratedAgent",
            "description": "Generated agent for specialized processing",
            "capabilities": "Process input data according to specifications",
            "agent_type": "expert",
            "domain": "general",
            "required_fields": "[]",
            "input_schema": "{}",
            "output_schema": "{}",
            "team_owner": "AI Engineering"
        }

        return extraction_map.get(key, "Unknown")

    async def writeGeneratedAgentToFile(
        self,
        generated_agent: GeneratedAgent
    ) -> bool:
        """
        Write the generated agent to the filesystem.
        """
        try:
            # Write agent code
            agent_path = Path(generated_agent.file_path)
            agent_path.parent.mkdir(parents=True, exist_ok=True)

            with open(agent_path, 'w') as f:
                f.write(generated_agent.code)

            # Write test code
            test_path = Path(generated_agent.test_path)
            test_path.parent.mkdir(parents=True, exist_ok=True)

            with open(test_path, 'w') as f:
                f.write(generated_agent.test_code)

            # Write documentation
            doc_path = agent_path.parent / f"{agent_path.stem}_docs.md"
            with open(doc_path, 'w') as f:
                f.write(generated_agent.documentation)

            # Update agent registry
            await self._updateAgentRegistry(generated_agent)

            return True

        except Exception as e:
            await self.meta_reasoning_engine.reflect_on_failure(
                "file_writing",
                str(e),
                {"file_path": generated_agent.file_path}
            )
            return False

    def _generateFilePaths(self, request: AgentGenerationRequest) -> Tuple[str, str]:
        """
        Generate appropriate file paths for the agent and its tests.
        """
        class_name = self._generateClassName(request)
        snake_case_name = self._camel_to_snake(class_name)

        agent_path = str(self.output_dir / f"{snake_case_name}.py")
        test_path = str(self.output_dir.parent.parent / "tests" / "generated" / f"test_{snake_case_name}.py")

        return agent_path, test_path

    def _camel_to_snake(self, name: str) -> str:
        """Convert CamelCase to snake_case."""
        import re
        s1 = re.sub('(.)([A-Z][a-z]+)', r'\1_\2', name)
        return re.sub('([a-z0-9])([A-Z])', r'\1_\2', s1).lower()

    async def generateAgentFromDomainRequirements(
        self,
        domain: str,
        requirements: List[str],
        examples: List[Dict[str, Any]] = None
    ) -> GeneratedAgent:
        """
        Convenience method to generate agent from domain requirements.
        """
        request = AgentGenerationRequest(
            name=f"{domain.title()}Agent",
            description=f"Specialized agent for {domain} domain processing",
            agent_type=AgentType.EXPERT,
            domain=domain,
            requirements=requirements,
            input_schema={"data": "Any"},
            output_schema={"result": "Any", "success": "bool"},
            examples=examples or []
        )

        return await self.generateAgentFromRequirements(request)


# Export for use in other modules
__all__ = ['LLMAgentGeneratorForAutomaticExpertCreation', 'AgentGenerationRequest', 'GeneratedAgent']
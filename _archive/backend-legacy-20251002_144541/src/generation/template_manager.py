"""
Template Manager for LLM Agent Generator
========================================

Manages templates for different agent types and provides template customization.
Supports expert agents, orchestrators, validators, and other specialized types.
"""

import json
from typing import Dict, Any, List, Optional
from pathlib import Path
from enum import Enum

from .templates.expert_agent_template import EXPERT_AGENT_TEMPLATE, TEST_TEMPLATE
from .templates.orchestrator_agent_template import ORCHESTRATOR_AGENT_TEMPLATE


class TemplateType(Enum):
    EXPERT = "expert"
    ORCHESTRATOR = "orchestrator"
    VALIDATOR = "validator"
    PROCESSOR = "processor"
    ANALYZER = "analyzer"


class TemplateManagerForCodeGeneration:
    """
    Manages code generation templates for different agent types.

    Capabilities:
    - Template selection based on agent type and complexity
    - Template customization with domain-specific enhancements
    - Code generation prompt creation
    - Template validation and quality assurance
    """

    def __init__(self):
        self.templates_dir = Path(__file__).parent / "templates"
        self.custom_templates_dir = self.templates_dir / "custom"
        self.custom_templates_dir.mkdir(exist_ok=True)

        self.template_registry = self._initialize_template_registry()

    def _initialize_template_registry(self) -> Dict[str, Dict[str, Any]]:
        """
        Initialize the template registry with available templates.
        """
        return {
            TemplateType.EXPERT.value: {
                "template": EXPERT_AGENT_TEMPLATE,
                "test_template": TEST_TEMPLATE,
                "description": "Template for specialized expert agents",
                "complexity_variants": ["simple", "moderate", "complex", "enterprise"]
            },
            TemplateType.ORCHESTRATOR.value: {
                "template": ORCHESTRATOR_AGENT_TEMPLATE,
                "test_template": self._get_orchestrator_test_template(),
                "description": "Template for orchestrator agents",
                "complexity_variants": ["moderate", "complex", "enterprise"]
            },
            TemplateType.VALIDATOR.value: {
                "template": self._get_validator_template(),
                "test_template": TEST_TEMPLATE,
                "description": "Template for validation agents",
                "complexity_variants": ["simple", "moderate", "complex"]
            },
            TemplateType.PROCESSOR.value: {
                "template": self._get_processor_template(),
                "test_template": TEST_TEMPLATE,
                "description": "Template for data processing agents",
                "complexity_variants": ["simple", "moderate", "complex", "enterprise"]
            },
            TemplateType.ANALYZER.value: {
                "template": self._get_analyzer_template(),
                "test_template": TEST_TEMPLATE,
                "description": "Template for analysis agents",
                "complexity_variants": ["moderate", "complex", "enterprise"]
            }
        }

    def get_template_for_agent_type(
        self,
        agent_type: str,
        complexity: str = "moderate",
        domain: Optional[str] = None
    ) -> Dict[str, str]:
        """
        Get the appropriate template for the specified agent type.

        Args:
            agent_type: Type of agent (expert, orchestrator, etc.)
            complexity: Complexity level (simple, moderate, complex, enterprise)
            domain: Optional domain for domain-specific customizations

        Returns:
            Dictionary containing code template and test template
        """
        if agent_type not in self.template_registry:
            raise ValueError(f"Unknown agent type: {agent_type}")

        template_info = self.template_registry[agent_type]

        # Check if complexity is supported
        if complexity not in template_info["complexity_variants"]:
            complexity = "moderate"  # Default fallback

        base_template = template_info["template"]
        test_template = template_info["test_template"]

        # Apply complexity-specific modifications
        customized_template = self._customize_template_for_complexity(
            base_template, complexity
        )

        # Apply domain-specific modifications if provided
        if domain:
            customized_template = self._customize_template_for_domain(
                customized_template, domain
            )

        return {
            "code_template": customized_template,
            "test_template": test_template
        }

    def _customize_template_for_complexity(
        self,
        template: str,
        complexity: str
    ) -> str:
        """
        Customize template based on complexity level.
        """
        complexity_customizations = {
            "simple": {
                "additional_methods": "",
                "custom_validation": "            # Basic validation only",
                "domain_logic": "        # Simple processing logic\n        return {\"processed\": True, \"data\": input_data}",
                "result_enhancement": "        # Basic result enhancement"
            },
            "moderate": {
                "additional_methods": self._get_moderate_additional_methods(),
                "custom_validation": self._get_moderate_validation(),
                "domain_logic": self._get_moderate_domain_logic(),
                "result_enhancement": self._get_moderate_result_enhancement()
            },
            "complex": {
                "additional_methods": self._get_complex_additional_methods(),
                "custom_validation": self._get_complex_validation(),
                "domain_logic": self._get_complex_domain_logic(),
                "result_enhancement": self._get_complex_result_enhancement()
            },
            "enterprise": {
                "additional_methods": self._get_enterprise_additional_methods(),
                "custom_validation": self._get_enterprise_validation(),
                "domain_logic": self._get_enterprise_domain_logic(),
                "result_enhancement": self._get_enterprise_result_enhancement()
            }
        }

        customizations = complexity_customizations.get(complexity, complexity_customizations["moderate"])

        # Apply customizations to template
        for key, value in customizations.items():
            placeholder = "{" + key + "}"
            if placeholder in template:
                template = template.replace(placeholder, value)

        return template

    def _customize_template_for_domain(
        self,
        template: str,
        domain: str
    ) -> str:
        """
        Apply domain-specific customizations to template.
        """
        domain_customizations = {
            "entertainment": {
                "domain_expertise": "        - Character and actor recognition\n        - Content categorization\n        - Quality assessment for entertainment content",
                "domain_context": "Specialized for entertainment industry requirements including character mapping, content analysis, and quality validation.",
                "domain_specific_imports": "from ..utils.entertainment_utils import CharacterMapper, ContentAnalyzer"
            },
            "medical": {
                "domain_expertise": "        - Medical terminology processing\n        - Regulatory compliance checking\n        - Clinical data validation",
                "domain_context": "Specialized for medical domain with HIPAA compliance and clinical data processing capabilities.",
                "domain_specific_imports": "from ..utils.medical_utils import TerminologyProcessor, ComplianceChecker"
            },
            "legal": {
                "domain_expertise": "        - Legal document analysis\n        - Regulatory compliance\n        - Risk assessment",
                "domain_context": "Specialized for legal domain with document analysis and compliance checking capabilities.",
                "domain_specific_imports": "from ..utils.legal_utils import DocumentAnalyzer, RiskAssessor"
            },
            "financial": {
                "domain_expertise": "        - Financial data processing\n        - Risk calculation\n        - Regulatory compliance",
                "domain_context": "Specialized for financial domain with risk management and compliance capabilities.",
                "domain_specific_imports": "from ..utils.financial_utils import RiskCalculator, ComplianceValidator"
            }
        }

        domain_config = domain_customizations.get(domain.lower(), {})

        for key, value in domain_config.items():
            placeholder = "{" + key + "}"
            if placeholder in template:
                template = template.replace(placeholder, value)

        return template

    def create_code_generation_prompt(
        self,
        agent_name: str,
        description: str,
        requirements: List[str],
        template: str,
        metadata: Dict[str, Any]
    ) -> str:
        """
        Create a comprehensive prompt for LLM code generation.
        """
        prompt = f"""
Generate a complete, production-ready agent implementation following the MOE (Mixture of Experts) architecture.

## Agent Specification:
- **Name**: {agent_name}
- **Description**: {description}
- **Type**: {metadata.get('agent_type', 'expert')}
- **Domain**: {metadata.get('domain', 'general')}
- **Complexity**: {metadata.get('complexity', 'moderate')}

## Requirements:
{self._format_requirements_list(requirements)}

## Technical Constraints:
- Must follow AgentContract interface
- Must be fully async/await compatible
- Must include comprehensive error handling
- Must integrate with memory, learning, and meta-reasoning systems
- Must follow ultra-specific naming conventions
- Must be production-ready with proper logging and monitoring

## Code Template to Follow:
{template}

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

Generate the complete agent code that is ready for production use.
"""
        return prompt

    def _format_requirements_list(self, requirements: List[str]) -> str:
        """Format requirements list for prompt."""
        return "\n".join(f"- {req}" for req in requirements)

    def _get_moderate_additional_methods(self) -> str:
        """Get additional methods for moderate complexity."""
        return '''
    async def _preprocess_input(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Preprocess input data before core processing."""
        # Add preprocessing logic
        return input_data

    async def _postprocess_output(self, output_data: Dict[str, Any]) -> Dict[str, Any]:
        """Postprocess output data after core processing."""
        # Add postprocessing logic
        return output_data
'''

    def _get_moderate_validation(self) -> str:
        """Get validation logic for moderate complexity."""
        return '''            # Detailed field validation
            for field, value in input_data.items():
                if isinstance(value, str) and len(value.strip()) == 0:
                    return False

            # Type-specific validation
            if "data" in input_data and not isinstance(input_data["data"], (dict, list, str)):
                return False'''

    def _get_moderate_domain_logic(self) -> str:
        """Get domain logic for moderate complexity."""
        return '''        # Preprocessing
        preprocessed_data = await self._preprocess_input(input_data)

        # Core processing logic
        processed_result = await self._execute_core_processing(preprocessed_data)

        # Postprocessing
        final_result = await self._postprocess_output(processed_result)

        return final_result

    async def _execute_core_processing(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute core processing logic."""
        # Implement domain-specific processing
        return {"processed": True, "data": data, "timestamp": datetime.utcnow().isoformat()}'''

    def _get_moderate_result_enhancement(self) -> str:
        """Get result enhancement for moderate complexity."""
        return '''        # Quality metrics
        result["quality_score"] = self._calculate_quality_score(result, original_input)

        # Performance metrics
        result["performance_metrics"] = {
            "processing_time": 0.0,  # Calculate actual time
            "memory_usage": 0.0      # Calculate actual usage
        }'''

    # Additional template methods for other complexity levels...
    def _get_complex_additional_methods(self) -> str:
        return self._get_moderate_additional_methods() + '''
    async def _analyze_input_patterns(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Analyze input patterns for optimization."""
        return {"patterns": [], "optimization_suggestions": []}

    async def _optimize_processing_strategy(self, patterns: Dict[str, Any]) -> str:
        """Optimize processing strategy based on input patterns."""
        return "default_strategy"
'''

    def _get_complex_validation(self) -> str:
        return self._get_moderate_validation() + '''

            # Advanced schema validation
            if "schema" in input_data:
                if not self._validate_schema_compliance(input_data["schema"]):
                    return False

            # Business rule validation
            if not self._validate_business_rules(input_data):
                return False'''

    def _get_complex_domain_logic(self) -> str:
        return '''        # Pattern analysis
        patterns = await self._analyze_input_patterns(input_data)

        # Strategy optimization
        strategy = await self._optimize_processing_strategy(patterns)

        # Adaptive processing
        if strategy == "parallel":
            result = await self._parallel_processing(input_data)
        elif strategy == "streaming":
            result = await self._streaming_processing(input_data)
        else:
            result = await self._default_processing(input_data)

        return result

    async def _parallel_processing(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute parallel processing strategy."""
        return {"processed": True, "strategy": "parallel", "data": data}

    async def _streaming_processing(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute streaming processing strategy."""
        return {"processed": True, "strategy": "streaming", "data": data}

    async def _default_processing(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute default processing strategy."""
        return {"processed": True, "strategy": "default", "data": data}'''

    def _get_complex_result_enhancement(self) -> str:
        return self._get_moderate_result_enhancement() + '''

        # Advanced analytics
        result["analytics"] = await self._generate_advanced_analytics(result, original_input)

        # Predictive insights
        result["predictions"] = await self._generate_predictions(result)'''

    # Enterprise-level template methods
    def _get_enterprise_additional_methods(self) -> str:
        return self._get_complex_additional_methods() + '''
    async def _enterprise_security_validation(self, data: Dict[str, Any]) -> bool:
        """Enterprise-level security validation."""
        return True

    async def _audit_trail_logging(self, action: str, data: Dict[str, Any]) -> None:
        """Enterprise audit trail logging."""
        pass

    async def _compliance_checking(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Enterprise compliance checking."""
        return {"compliant": True, "regulations": []}
'''

    def _get_enterprise_validation(self) -> str:
        return self._get_complex_validation() + '''

            # Enterprise security validation
            if not await self._enterprise_security_validation(input_data):
                return False

            # Compliance validation
            compliance_result = await self._compliance_checking(input_data)
            if not compliance_result.get("compliant", False):
                return False'''

    def _get_enterprise_domain_logic(self) -> str:
        return '''        # Enterprise audit logging
        await self._audit_trail_logging("processing_start", input_data)

        # Compliance checking
        compliance_result = await self._compliance_checking(input_data)
        if not compliance_result.get("compliant", False):
            raise ValueError("Compliance validation failed")

        # Enterprise-grade processing with full monitoring
        result = await self._enterprise_processing_pipeline(input_data)

        # Final audit logging
        await self._audit_trail_logging("processing_complete", result)

        return result

    async def _enterprise_processing_pipeline(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Enterprise-grade processing pipeline."""
        return {
            "processed": True,
            "enterprise_features": True,
            "compliance_verified": True,
            "audit_logged": True,
            "data": data
        }'''

    def _get_enterprise_result_enhancement(self) -> str:
        return self._get_complex_result_enhancement() + '''

        # Enterprise reporting
        result["enterprise_report"] = await self._generate_enterprise_report(result)

        # Compliance certification
        result["compliance_certification"] = await self._certify_compliance(result)

        # Risk assessment
        result["risk_assessment"] = await self._assess_enterprise_risks(result)'''

    # Placeholder methods for other agent types
    def _get_validator_template(self) -> str:
        """Get template for validator agents."""
        return EXPERT_AGENT_TEMPLATE  # Use expert template as base for now

    def _get_processor_template(self) -> str:
        """Get template for processor agents."""
        return EXPERT_AGENT_TEMPLATE  # Use expert template as base for now

    def _get_analyzer_template(self) -> str:
        """Get template for analyzer agents."""
        return EXPERT_AGENT_TEMPLATE  # Use expert template as base for now

    def _get_orchestrator_test_template(self) -> str:
        """Get test template for orchestrator agents."""
        return TEST_TEMPLATE  # Use base test template for now


# Export for use in generator
__all__ = ['TemplateManagerForCodeGeneration', 'TemplateType']
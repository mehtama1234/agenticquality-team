"""
Domain Specialist Worker Template
=================================

This template shows how to implement domain-specific workers.
Replace 'domain' with your actual domain name throughout this file.
"""

from typing import Dict, Any, Optional
from ..config import get_domain_config
from agents.contracts.base_contract import AgentContract, ProcessingContext, ProcessingResult

class DomainSpecialist(AgentContract):
    """
    Domain-specific worker that processes domain tasks.

    This class implements the AgentContract interface to work seamlessly
    with the MoE system while providing domain-specific processing.
    """

    def __init__(self):
        super().__init__()
        self.domain_config = get_domain_config()
        self.domain_name = self.domain_config["domain"]["name"]

    @property
    def metadata(self):
        """Agent metadata for registration and discovery."""
        return {
            "id": f"{self.domain_name}_specialist",
            "name": f"{self.domain_name.title()} Specialist",
            "version": "1.0.0",
            "description": f"Specialized worker for {self.domain_name} domain tasks",
            "capabilities": ["domain_processing", "quality_analysis"],
            "domains": [self.domain_name, "general"]
        }

    async def process_request(
        self,
        data: Dict[str, Any],
        context: ProcessingContext
    ) -> ProcessingResult:
        """
        Process domain-specific work request.

        Args:
            data: Input data to process
            context: Processing context with requirements

        Returns:
            ProcessingResult with domain-specific output
        """

        # Step 1: Validate input
        is_valid, validation_errors = self.validate_input(data)
        if not is_valid:
            return ProcessingResult(
                success=False,
                output={"errors": validation_errors},
                confidence=0.0,
                reasoning="Input validation failed",
                requires_human_review=True
            )

        # Step 2: Process using domain-specific logic
        try:
            output = await self._process_domain_task(data, context)
            confidence = await self._calculate_confidence(data, output, context)
            reasoning = await self._generate_reasoning(data, output, context)

            return ProcessingResult(
                success=True,
                output=output,
                confidence=confidence,
                reasoning=reasoning,
                requires_human_review=confidence < context.min_confidence,
                metadata={
                    "domain": self.domain_name,
                    "worker_type": "specialist",
                    "processing_details": await self._get_processing_details(data, output)
                }
            )

        except Exception as e:
            return ProcessingResult(
                success=False,
                output={"error": str(e)},
                confidence=0.0,
                reasoning=f"Processing failed: {e}",
                requires_human_review=True
            )

    async def _process_domain_task(
        self,
        data: Dict[str, Any],
        context: ProcessingContext
    ) -> Dict[str, Any]:
        """
        Core domain-specific processing logic.

        Override this method with your domain's specific processing.
        """
        # TODO: Implement domain-specific processing
        # Examples:
        # - Medical: Analyze medical data, apply clinical protocols
        # - Financial: Perform financial analysis, apply regulatory rules
        # - Content: Analyze content, apply content policies

        # Template implementation
        task_type = data.get("task_type", "general")
        input_content = data.get("content", "")

        # Simulate domain processing
        processed_content = await self._apply_domain_processing(input_content, task_type)

        return {
            "processed_content": processed_content,
            "task_type": task_type,
            "domain_insights": await self._generate_domain_insights(data),
            "recommendations": await self._generate_recommendations(data)
        }

    async def _apply_domain_processing(self, content: str, task_type: str) -> str:
        """Apply domain-specific processing to content."""
        # TODO: Implement your domain's processing logic
        return f"[{self.domain_name.upper()}] Processed: {content}"

    async def _generate_domain_insights(self, data: Dict[str, Any]) -> Dict[str, Any]:
        """Generate domain-specific insights."""
        # TODO: Implement domain insight generation
        return {
            "complexity": "moderate",
            "domain_factors": [],
            "risk_assessment": "low"
        }

    async def _generate_recommendations(self, data: Dict[str, Any]) -> List[str]:
        """Generate domain-specific recommendations."""
        # TODO: Implement recommendation logic
        return [
            "Apply domain best practices",
            "Follow quality standards",
            "Consider domain-specific factors"
        ]

    def validate_input(self, data: Dict[str, Any]) -> tuple[bool, List[str]]:
        """Validate input data for domain processing."""
        errors = []

        # Basic validation
        if not isinstance(data, dict):
            errors.append("Input must be a dictionary")
            return False, errors

        # Domain-specific validation
        domain_errors = self._validate_domain_input(data)
        errors.extend(domain_errors)

        return len(errors) == 0, errors

    def _validate_domain_input(self, data: Dict[str, Any]) -> List[str]:
        """Validate domain-specific input requirements."""
        # TODO: Implement domain-specific input validation
        errors = []

        # Example validations:
        # if "required_field" not in data:
        #     errors.append("Missing required field: required_field")

        return errors

    async def _calculate_confidence(
        self,
        data: Dict[str, Any],
        output: Dict[str, Any],
        context: ProcessingContext
    ) -> float:
        """Calculate confidence in the processing result."""
        # Start with base confidence
        confidence = 0.8

        # Adjust based on domain factors
        domain_confidence = await self._assess_domain_confidence(data, output)
        confidence = (confidence + domain_confidence) / 2

        # Adjust based on complexity
        complexity_factor = self._assess_complexity_factor(data)
        confidence *= complexity_factor

        return min(0.99, max(0.01, confidence))

    async def _assess_domain_confidence(
        self,
        data: Dict[str, Any],
        output: Dict[str, Any]
    ) -> float:
        """Assess confidence using domain-specific criteria."""
        # TODO: Implement domain-specific confidence assessment
        return 0.85

    def _assess_complexity_factor(self, data: Dict[str, Any]) -> float:
        """Assess complexity and adjust confidence accordingly."""
        # TODO: Implement complexity assessment
        return 1.0  # No adjustment for template

    async def _generate_reasoning(
        self,
        data: Dict[str, Any],
        output: Dict[str, Any],
        context: ProcessingContext
    ) -> str:
        """Generate human-readable reasoning for the result."""
        task_type = data.get("task_type", "general")
        confidence = await self._calculate_confidence(data, output, context)

        reasoning = (
            f"Processed {task_type} task using {self.domain_name} specialist. "
            f"Applied domain-specific processing with {confidence:.2f} confidence. "
        )

        # Add domain-specific reasoning
        domain_reasoning = await self._generate_domain_reasoning(data, output)
        reasoning += domain_reasoning

        return reasoning

    async def _generate_domain_reasoning(
        self,
        data: Dict[str, Any],
        output: Dict[str, Any]
    ) -> str:
        """Generate domain-specific reasoning."""
        # TODO: Implement domain-specific reasoning
        return "Applied standard domain processing protocols."

    async def _get_processing_details(
        self,
        data: Dict[str, Any],
        output: Dict[str, Any]
    ) -> Dict[str, Any]:
        """Get detailed processing information for metadata."""
        return {
            "input_size": len(str(data)),
            "output_size": len(str(output)),
            "domain_processing_applied": True,
            "processing_timestamp": "2024-01-01T00:00:00Z"
        }

    def get_capabilities(self) -> List[str]:
        """Get list of worker capabilities."""
        return [
            "domain_processing",
            "quality_analysis",
            "content_analysis",
            "validation"
        ]

    def estimate_processing_time(self, input_size: int) -> float:
        """Estimate processing time in seconds."""
        # Base time + time per input unit
        base_time = 2.0  # seconds
        time_per_unit = 0.001  # seconds per character
        return base_time + (input_size * time_per_unit)

# Example usage
if __name__ == "__main__":
    import asyncio

    async def test_domain_specialist():
        """Test the domain specialist with sample data."""
        specialist = DomainSpecialist()

        # Sample data
        data = {
            "task_type": "analysis",
            "content": "Sample content for domain processing",
            "priority": "normal"
        }

        # Sample context
        context = ProcessingContext(
            request_id="test_001",
            workflow_id="test_workflow",
            min_confidence=0.8,
            timeout_seconds=300
        )

        # Test processing
        try:
            result = await specialist.process_request(data, context)
            print("✅ Processing successful!")
            print(f"   Success: {result.success}")
            print(f"   Confidence: {result.confidence:.2f}")
            print(f"   Output keys: {list(result.output.keys())}")

        except Exception as e:
            print(f"❌ Processing failed: {e}")

    # Run test
    asyncio.run(test_domain_specialist())
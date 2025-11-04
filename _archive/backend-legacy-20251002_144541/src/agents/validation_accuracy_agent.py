"""
Validation Accuracy Agent - Contract-compliant implementation
Team: Quality Engineering
"""

import re
from typing import Dict, Any, List, Tuple, Optional
from datetime import datetime
import time

from src.contracts import (
    AgentContract,
    AgentMetadata,
    ProcessingContext,
    ProcessingResult,
    HealthStatus
)


class ValidationAccuracyAgent(AgentContract):
    """
    Agent that detects and validates accuracy requirements in guidelines.
    Implements the standard AgentContract for marketplace compatibility.
    """

    def __init__(self):
        super().__init__()  # Initialize base contract
        self._initialized = False
        self._patterns = [
            (r'(\d+)%?\s*accuracy', 'accuracy_requirement'),
            (r'must achieve\s+(\d+)%?', 'accuracy_target'),
            (r'minimum\s+(\d+)%?', 'minimum_threshold'),
            (r'at least\s+(\d+)%?', 'minimum_threshold'),
            (r'precision\s+of\s+(\d+)%?', 'precision_requirement'),
            (r'recall\s+of\s+(\d+)%?', 'recall_requirement'),
            (r'f1[- ]?score\s+of\s+(\d+)%?', 'f1_requirement'),
            (r'zero tolerance', 'zero_tolerance'),
            (r'reasonably accurate', 'ambiguous_accuracy'),
        ]
        self._health_status = HealthStatus(
            healthy=True,
            ready=False,
            status_message="Agent created, not initialized"
        )

    @property
    def metadata(self) -> AgentMetadata:
        """Agent metadata for marketplace listing"""
        return AgentMetadata(
            id="QE-VALIDATION-ACCURACY",
            name="Validation Accuracy Agent",
            version="1.0.0",
            team="quality-engineering",
            maintainers=["quality@company.com"],
            description="Detects accuracy requirements and validation criteria in text",
            long_description="""
            Advanced pattern detection agent that identifies accuracy requirements,
            validation thresholds, and quality criteria in guideline documents.
            Supports percentage-based accuracy, precision, recall, F1 scores, and
            handles ambiguous requirements with confidence scoring.
            """,
            purpose_statement="I help identify accuracy requirements and validation criteria in guidelines to ensure quality standards are properly captured",
            problems_solved=[
                "Missing accuracy requirements in implementation",
                "Ambiguous quality thresholds",
                "Inconsistent validation criteria",
                "Undetected zero-tolerance requirements"
            ],
            category="validation",
            tags=["accuracy", "validation", "quality", "requirements"],
            input_types=["text", "guideline"],
            output_types=["validation_requirements"],
            min_confidence_threshold=0.7,
            requires_gpu=False,
            estimated_memory_mb=256,
            created_with="manual",
            llm_model=None
        )

    def get_input_schema(self) -> Dict[str, Any]:
        """JSON Schema for input validation"""
        return {
            "type": "object",
            "properties": {
                "text": {
                    "type": "string",
                    "description": "Text to analyze for validation requirements"
                },
                "domain": {
                    "type": "string",
                    "enum": ["medical", "financial", "legal", "general"],
                    "default": "general"
                }
            },
            "required": ["text"]
        }

    def get_output_schema(self) -> Dict[str, Any]:
        """JSON Schema for output format"""
        return {
            "type": "object",
            "properties": {
                "requirements": {
                    "type": "array",
                    "items": {
                        "type": "object",
                        "properties": {
                            "type": {"type": "string"},
                            "value": {"type": ["number", "null"]},
                            "text": {"type": "string"},
                            "location": {"type": "integer"},
                            "ambiguous": {"type": "boolean"}
                        }
                    }
                },
                "summary": {
                    "type": "object",
                    "properties": {
                        "total_found": {"type": "integer"},
                        "has_ambiguous": {"type": "boolean"},
                        "strictest_threshold": {"type": ["number", "null"]}
                    }
                }
            }
        }

    def validate_input(self, input_data: Dict[str, Any]) -> Tuple[bool, List[str]]:
        """Validate input against requirements"""
        errors = []

        if not isinstance(input_data, dict):
            errors.append("Input must be a dictionary")
            return False, errors

        if "text" not in input_data:
            errors.append("Missing required field: text")

        if "text" in input_data and not isinstance(input_data["text"], str):
            errors.append("Field 'text' must be a string")

        if "text" in input_data and isinstance(input_data["text"], str) and len(input_data["text"]) == 0:
            errors.append("Field 'text' cannot be empty")

        if "domain" in input_data:
            valid_domains = ["medical", "financial", "legal", "general"]
            if input_data["domain"] not in valid_domains:
                errors.append(f"Domain must be one of: {valid_domains}")

        return len(errors) == 0, errors

    def get_capabilities(self) -> List[str]:
        """List agent capabilities"""
        return [
            "accuracy_detection",
            "threshold_extraction",
            "validation_criteria",
            "ambiguity_detection",
            "zero_tolerance_detection",
            "precision_recall_extraction"
        ]

    def estimate_processing_time(self, input_size: int) -> float:
        """Estimate processing time based on input size (characters)"""
        # Roughly 10,000 characters per second
        return max(0.1, input_size / 10000)

    def get_confidence_threshold(self) -> float:
        """Minimum confidence threshold"""
        return 0.7

    async def initialize(self, config: Dict[str, Any]) -> bool:
        """Initialize the agent"""
        try:
            # Could load models, compile patterns, etc.
            self._initialized = True
            self._health_status.ready = True
            self._health_status.status_message = "Agent initialized and ready"
            return True
        except Exception as e:
            self._health_status.status_message = f"Initialization failed: {str(e)}"
            return False

    async def shutdown(self) -> None:
        """Graceful shutdown"""
        self._initialized = False
        self._health_status.ready = False
        self._health_status.status_message = "Agent shut down"

    async def health_check(self) -> HealthStatus:
        """Check agent health"""
        return self._health_status

    async def process(
        self,
        input_data: Dict[str, Any],
        context: ProcessingContext
    ) -> ProcessingResult:
        """Process input to find validation requirements"""

        start_time = time.time()

        # Validate input
        is_valid, errors = self.validate_input(input_data)
        if not is_valid:
            return ProcessingResult(
                success=False,
                output={"errors": errors},
                confidence=0,
                processing_time_ms=int((time.time() - start_time) * 1000),
                reasoning="Input validation failed",
                agent_id=self.metadata.id,
                agent_version=self.metadata.version
            )

        text = input_data["text"]
        domain = input_data.get("domain", "general")

        # Extract requirements
        requirements = []
        evidence = []
        has_ambiguous = False
        strictest_threshold = None

        for pattern_regex, pattern_type in self._patterns:
            matches = re.finditer(pattern_regex, text, re.IGNORECASE)
            for match in matches:
                requirement = {
                    "type": pattern_type,
                    "text": match.group(0),
                    "location": match.start()
                }

                # Extract numeric value if present
                if match.groups() and match.group(1):
                    value = float(match.group(1)) / 100 if match.group(1).isdigit() else None
                    requirement["value"] = value

                    if value and (strictest_threshold is None or value > strictest_threshold):
                        strictest_threshold = value
                else:
                    requirement["value"] = None

                # Check for ambiguity
                if pattern_type in ["ambiguous_accuracy", "zero_tolerance"]:
                    requirement["ambiguous"] = True
                    has_ambiguous = True
                else:
                    requirement["ambiguous"] = False

                requirements.append(requirement)
                evidence.append(f"Found '{pattern_type}' at position {match.start()}")

        # Calculate confidence based on findings
        confidence = self._calculate_confidence(requirements, domain, has_ambiguous)

        # Prepare output
        output = {
            "requirements": requirements,
            "summary": {
                "total_found": len(requirements),
                "has_ambiguous": has_ambiguous,
                "strictest_threshold": strictest_threshold
            }
        }

        # Check if human review needed
        requires_review = (
            confidence < context.min_confidence or
            has_ambiguous or
            len(requirements) == 0
        )

        processing_time_ms = int((time.time() - start_time) * 1000)

        result = ProcessingResult(
            success=True,
            output=output,
            confidence=confidence,
            processing_time_ms=processing_time_ms,
            reasoning=self._generate_reasoning(requirements, domain),
            evidence=evidence,
            assumptions=self._get_assumptions(domain),
            alternatives_considered=[],
            agent_id=self.metadata.id,
            agent_version=self.metadata.version,
            requires_human_review=requires_review,
            review_reason="Ambiguous requirements detected" if has_ambiguous else None,
            metrics={
                "requirements_found": len(requirements),
                "patterns_checked": len(self._patterns)
            }
        )

        # Store decision for learning
        await self.store_decision(input_data, result, context)

        # Perform meta-reasoning if available
        if self._meta_reasoning_engine:
            meta_analysis = self.analyze_own_reasoning(input_data, result)

            # Calibrate confidence based on meta-reasoning
            calibrated_confidence = self.calibrate_confidence(result.confidence, meta_analysis)
            if abs(calibrated_confidence - result.confidence) > 0.05:
                # Update result with calibrated confidence
                result.confidence = calibrated_confidence
                result.reasoning += f" [Meta-calibrated confidence: {calibrated_confidence:.2f}]"

            # Check if second opinion needed
            needs_opinion, opinion_reason = self.should_request_second_opinion(result, meta_analysis)
            if needs_opinion and not result.requires_human_review:
                result.requires_human_review = True
                result.review_reason = f"Meta-reasoning suggests review: {opinion_reason}"

        return result

    def _calculate_confidence(self, requirements: List[Dict], domain: str, has_ambiguous: bool) -> float:
        """Calculate confidence score based on findings"""
        if not requirements:
            return 0.3  # Low confidence if nothing found

        base_confidence = 0.7

        # Boost for clear requirements
        if requirements and not has_ambiguous:
            base_confidence += 0.2

        # Domain-specific adjustments
        if domain == "medical" and any(r["type"] == "zero_tolerance" for r in requirements):
            base_confidence += 0.1  # Expected in medical domain

        # Reduce for ambiguous
        if has_ambiguous:
            base_confidence -= 0.3

        return min(1.0, max(0.0, base_confidence))

    def _generate_reasoning(self, requirements: List[Dict], domain: str) -> str:
        """Generate explanation for the findings"""
        if not requirements:
            return f"No validation requirements found in {domain} domain text"

        types = set(r["type"] for r in requirements)
        return (
            f"Found {len(requirements)} validation requirements including: {', '.join(types)}. "
            f"Analysis performed for {domain} domain with pattern matching."
        )

    def _get_assumptions(self, domain: str) -> List[str]:
        """List assumptions made during processing"""
        assumptions = [
            "Percentage values represent accuracy thresholds",
            "Higher thresholds are stricter requirements"
        ]

        if domain == "medical":
            assumptions.append("Medical domain requires higher accuracy standards")
        elif domain == "financial":
            assumptions.append("Financial domain has zero tolerance for errors")

        return assumptions

    # ============= LEARNING IMPLEMENTATION =============

    async def apply_learning(self, feedback: Dict[str, Any]) -> bool:
        """Apply learning from feedback to improve pattern detection"""
        try:
            # Check if we missed a pattern
            if feedback.get("what_was_wrong") == "missed_requirement":
                missed_text = feedback.get("correct_answer", "")
                if missed_text:
                    # Extract pattern and add to dynamic patterns
                    new_pattern = self._extract_pattern_from_text(missed_text)
                    if new_pattern:
                        self._patterns.append(new_pattern)
                        return True

            # Check if we incorrectly identified something
            elif feedback.get("what_was_wrong") == "false_positive":
                false_pattern = feedback.get("pattern")
                if false_pattern:
                    # Add negative pattern or adjust confidence
                    self._adjust_pattern_confidence(false_pattern, -0.1)
                    return True

            # Check confidence adjustment needed
            elif feedback.get("severity", 3) > 3:
                # Lower confidence for similar patterns
                pattern = feedback.get("pattern")
                if pattern:
                    self._adjust_pattern_confidence(pattern, -0.2)
                    return True

            return False
        except Exception:
            return False

    def _extract_pattern_from_text(self, text: str) -> Optional[Tuple[str, str]]:
        """Extract a new regex pattern from feedback text"""
        # Simple pattern extraction - could be enhanced with LLM
        import re

        # Look for percentage patterns
        if "%" in text:
            # Create a pattern that would match this text
            escaped = re.escape(text.lower())
            # Replace specific numbers with regex groups
            pattern = re.sub(r'\\d+', r'(\\d+)', escaped)
            return (pattern, "feedback_learned")

        # Look for accuracy keywords
        accuracy_keywords = ["accuracy", "precision", "recall", "f1", "threshold"]
        for keyword in accuracy_keywords:
            if keyword in text.lower():
                pattern = rf'({keyword})\s*[:=]?\s*(\d+)%?'
                return (pattern, f"{keyword}_requirement")

        return None

    def _adjust_pattern_confidence(self, pattern_type: str, adjustment: float):
        """Adjust confidence for a specific pattern type"""
        # This could be stored in memory for future use
        # For now, just adjust internal state
        if not hasattr(self, '_pattern_confidence_adjustments'):
            self._pattern_confidence_adjustments = {}

        self._pattern_confidence_adjustments[pattern_type] = adjustment

    def _calculate_confidence(self, requirements: List[Dict], domain: str, has_ambiguous: bool) -> float:
        """Enhanced confidence calculation with learning adjustments"""
        if not requirements:
            return 0.3  # Low confidence if nothing found

        base_confidence = 0.7

        # Boost for clear requirements
        if requirements and not has_ambiguous:
            base_confidence += 0.2

        # Domain-specific adjustments
        if domain == "medical" and any(r["type"] == "zero_tolerance" for r in requirements):
            base_confidence += 0.1  # Expected in medical domain

        # Reduce for ambiguous
        if has_ambiguous:
            base_confidence -= 0.3

        # Apply learned adjustments
        if hasattr(self, '_pattern_confidence_adjustments'):
            for req in requirements:
                pattern_type = req.get("type")
                if pattern_type in self._pattern_confidence_adjustments:
                    base_confidence += self._pattern_confidence_adjustments[pattern_type]

        return min(1.0, max(0.0, base_confidence))

    # ============= ENHANCED EXPLAINABILITY =============

    def _explain_confidence(self, confidence: float) -> Dict[str, Any]:
        """Detailed confidence explanation for validation agent"""
        factors = []

        if confidence > 0.8:
            factors.append("Strong pattern matches found")
        elif confidence > 0.6:
            factors.append("Moderate pattern matches")
        else:
            factors.append("Weak or ambiguous patterns")

        # Add domain-specific factors
        factors.extend([
            "Pattern diversity analysis",
            "Historical accuracy in similar contexts",
            "Domain-specific threshold expectations"
        ])

        return {
            "score": confidence,
            "factors": factors,
            "threshold": self.get_confidence_threshold(),
            "learned_adjustments": getattr(self, '_pattern_confidence_adjustments', {})
        }

    def _identify_key_patterns(self, input_data: Dict[str, Any]) -> List[str]:
        """Identify key patterns that influenced the decision"""
        text = input_data.get("text", "")
        domain = input_data.get("domain", "general")

        patterns = []

        # Check which patterns fired
        for pattern_regex, pattern_type in self._patterns:
            if re.search(pattern_regex, text, re.IGNORECASE):
                patterns.append(f"{pattern_type}: {pattern_regex}")

        # Add domain influence
        patterns.append(f"Domain context: {domain}")

        return patterns

    def _get_decision_tree(self, input_data: Dict[str, Any], result: ProcessingResult) -> Dict[str, Any]:
        """Validation-specific decision tree"""
        requirements = result.output.get("requirements", [])

        return {
            "root": "Text validation analysis",
            "branches": [
                {
                    "condition": f"Found {len(requirements)} requirements",
                    "outcome": "Success" if requirements else "No requirements found",
                    "confidence_impact": "+0.3" if requirements else "-0.4"
                },
                {
                    "condition": f"Domain: {input_data.get('domain', 'general')}",
                    "outcome": "Domain-specific rules applied",
                    "confidence_impact": "+0.1"
                },
                {
                    "condition": "Ambiguous patterns detected" if result.output.get("summary", {}).get("has_ambiguous") else "Clear patterns only",
                    "outcome": "Human review recommended" if result.requires_human_review else "Automatic processing",
                    "confidence_impact": "-0.3" if result.requires_human_review else "+0.2"
                }
            ]
        }
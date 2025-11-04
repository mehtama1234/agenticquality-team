"""
Rubric Extraction Agent - Quality Automation Expert
==================================================

Extracts quality criteria and scoring rubrics automatically from guidelines.
Builds scoring rubrics, identifies quality gates and thresholds.

From backend-moe MASTER_DEVELOPMENT_PLAN.md:
- Week 3-4: Quality Automation Agents
- 2.1 Rubric Extraction Agent

Enhanced with contract compliance and cross-project learning.
"""

from typing import Dict, Any, List, Optional, Tuple, Set
from dataclasses import dataclass
import re
import json
from datetime import datetime
from enum import Enum
import asyncio

from ..contracts.base_contract import AgentContract
from ..memory.memory_manager import MemoryManager
from ..reasoning.meta_reasoning import MetaReasoningEngine, ReasoningTracker


class RubricType(Enum):
    """Types of quality rubrics"""
    BINARY = "binary"  # Pass/Fail
    THRESHOLD = "threshold"  # Numerical threshold
    MULTI_CRITERIA = "multi_criteria"  # Multiple evaluation criteria
    SCALED = "scaled"  # 1-5 scale, etc.
    DESCRIPTIVE = "descriptive"  # Qualitative descriptions


@dataclass
class QualityMetric:
    """Individual quality metric extracted from guidelines"""
    metric_id: str
    name: str
    description: str
    metric_type: RubricType
    threshold_value: Optional[float]
    scale_range: Optional[Tuple[int, int]]
    criteria: List[str]
    weight: float  # Importance weight (0.0 to 1.0)
    domain_specific: bool
    examples: List[str]
    confidence: float


@dataclass
class QualityGate:
    """Quality gate checkpoint extracted from guidelines"""
    gate_id: str
    name: str
    description: str
    trigger_condition: str  # When this gate is activated
    metrics_required: List[str]  # Metric IDs that must pass
    escalation_rules: List[str]
    human_review_required: bool
    blocking: bool  # Does this gate block progress?
    confidence: float


@dataclass
class RubricExtractionResult:
    """Complete rubric extraction result"""
    quality_metrics: List[QualityMetric]
    quality_gates: List[QualityGate]
    overall_quality_threshold: float
    rubric_type: RubricType
    domain_customizations: Dict[str, Any]
    extraction_confidence: float
    success: bool


class RubricExtractionAgentForQualityAutomation(AgentContract):
    """
    Rubric Extraction Agent - Extracts quality criteria and builds scoring rubrics

    This agent automatically extracts quality requirements from guidelines and
    converts them into actionable quality rubrics:
    - Identifies quality metrics and thresholds
    - Builds multi-criteria evaluation rubrics
    - Extracts quality gates and checkpoints
    - Creates domain-specific quality standards
    - Learns rubric patterns from successful projects

    Part of Quality Automation Agents cluster in backend-moe architecture.
    """

    def __init__(self):
        super().__init__()
        self.agent_type = "Rubric_Extraction_Agent"
        self.capabilities = [
            "quality_criteria_extraction",
            "rubric_construction",
            "quality_gate_identification",
            "threshold_determination",
            "multi_criteria_analysis",
            "domain_quality_customization"
        ]
        self.input_types = ["guideline_document", "quality_requirements", "rubric_specification"]
        self.output_types = ["quality_rubric", "quality_gates", "evaluation_criteria"]

        # Quality patterns from various domains
        self.quality_patterns = {
            "accuracy_metrics": [
                r"accuracy.*?(\d+(?:\.\d+)?%)",
                r"correct.*?(\d+(?:\.\d+)?%)",
                r"precision.*?(\d+(?:\.\d+)?%)",
                r"error.*?rate.*?(\d+(?:\.\d+)?%)",
                r"(\d+(?:\.\d+)?%)\s*accuracy",
                r"at least\s*(\d+(?:\.\d+)?%)",
                r"minimum\s*(\d+(?:\.\d+)?%)"
            ],
            "quality_thresholds": [
                r"threshold.*?(\d+(?:\.\d+)?)",
                r"must exceed\s*(\d+(?:\.\d+)?)",
                r"score.*?above\s*(\d+(?:\.\d+)?)",
                r"rating.*?(\d+)/(\d+)",
                r"grade.*?([A-F])",
                r"level.*?(\d+)"
            ],
            "binary_criteria": [
                r"must\s+(pass|fail)",
                r"(required|mandatory|essential)",
                r"zero tolerance",
                r"pass/fail",
                r"yes/no",
                r"(compliant|non-compliant)",
                r"(acceptable|unacceptable)"
            ],
            "review_gates": [
                r"review.*?by.*?(supervisor|manager|expert|qa)",
                r"approval.*?required",
                r"sign-?off.*?needed",
                r"quality.*?check",
                r"validate.*?before",
                r"escalate.*?to",
                r"human.*?review"
            ],
            "scaled_criteria": [
                r"scale.*?(\d+)\s*to\s*(\d+)",
                r"rate.*?(\d+)-(\d+)",
                r"score.*?(\d+)-(\d+)",
                r"(\d+)\s*point\s*scale",
                r"likert.*?(\d+)",
                r"(\d+)\s*star\s*rating"
            ]
        }

        # Domain-specific quality configurations
        self.domain_quality_configs = {
            "entertainment": {
                "critical_metrics": ["accuracy", "entity_resolution", "intent_preservation"],
                "quality_gates": ["content_validation", "entity_mapping_check"],
                "thresholds": {"accuracy": 0.85, "entity_resolution": 0.90},
                "review_requirements": "peer_review"
            },
            "medical": {
                "critical_metrics": ["accuracy", "compliance", "safety", "terminology"],
                "quality_gates": ["safety_validation", "compliance_check", "expert_review"],
                "thresholds": {"accuracy": 0.95, "compliance": 0.99, "safety": 0.99},
                "review_requirements": "expert_mandatory"
            },
            "legal": {
                "critical_metrics": ["accuracy", "compliance", "citation_validity"],
                "quality_gates": ["legal_review", "compliance_validation"],
                "thresholds": {"accuracy": 0.95, "compliance": 0.99},
                "review_requirements": "legal_expert_mandatory"
            },
            "financial": {
                "critical_metrics": ["accuracy", "compliance", "calculation_accuracy"],
                "quality_gates": ["calculation_validation", "regulatory_compliance"],
                "thresholds": {"accuracy": 0.99, "compliance": 0.99},
                "review_requirements": "dual_review"
            },
            "general": {
                "critical_metrics": ["accuracy", "completeness"],
                "quality_gates": ["basic_validation"],
                "thresholds": {"accuracy": 0.80},
                "review_requirements": "standard_review"
            }
        }

        # Rubric templates for common patterns
        self.rubric_templates = {
            RubricType.BINARY: {
                "structure": "pass_fail",
                "evaluation_method": "threshold_check",
                "output_format": "boolean"
            },
            RubricType.THRESHOLD: {
                "structure": "numerical_threshold",
                "evaluation_method": "comparison",
                "output_format": "score_vs_threshold"
            },
            RubricType.MULTI_CRITERIA: {
                "structure": "weighted_criteria",
                "evaluation_method": "weighted_sum",
                "output_format": "criteria_breakdown"
            },
            RubricType.SCALED: {
                "structure": "ordinal_scale",
                "evaluation_method": "scale_mapping",
                "output_format": "scale_score"
            },
            RubricType.DESCRIPTIVE: {
                "structure": "qualitative_criteria",
                "evaluation_method": "pattern_matching",
                "output_format": "descriptive_assessment"
            }
        }

        # Common quality gate patterns
        self.quality_gate_patterns = [
            {
                "name": "accuracy_gate",
                "pattern": r"accuracy.*?check",
                "trigger": "after_annotation",
                "blocking": True,
                "escalation": "quality_team"
            },
            {
                "name": "compliance_gate",
                "pattern": r"compliance.*?validation",
                "trigger": "before_delivery",
                "blocking": True,
                "escalation": "compliance_officer"
            },
            {
                "name": "expert_review_gate",
                "pattern": r"expert.*?review",
                "trigger": "quality_threshold_missed",
                "blocking": True,
                "escalation": "domain_expert"
            },
            {
                "name": "final_approval_gate",
                "pattern": r"final.*?approval",
                "trigger": "before_publication",
                "blocking": True,
                "escalation": "project_manager"
            }
        ]

    async def executeTask(self, input_data: Dict[str, Any]) -> Dict[str, Any]:
        """Execute rubric extraction and construction"""

        # Input validation
        if not input_data or "guideline_text" not in input_data:
            return {
                "success": False,
                "error": "Missing guideline_text in input_data",
                "rubric_result": None,
                "confidence": 0.0
            }

        guideline_text = input_data["guideline_text"]
        domain = input_data.get("domain", "general")
        rubric_type_preference = input_data.get("rubric_type", None)

        # Start rubric extraction reasoning
        reasoning_steps = []

        try:
            # Step 1: Extract quality metrics from guidelines
            reasoning_steps.append("Extracting quality metrics and criteria from guidelines...")
            quality_metrics = await self._extract_quality_metrics(guideline_text, domain)

            # Step 2: Identify quality gates and checkpoints
            reasoning_steps.append("Identifying quality gates and review checkpoints...")
            quality_gates = await self._extract_quality_gates(guideline_text, domain)

            # Step 3: Determine overall rubric type and structure
            reasoning_steps.append("Determining optimal rubric type and structure...")
            rubric_type = await self._determine_rubric_type(
                quality_metrics, quality_gates, rubric_type_preference
            )

            # Step 4: Build comprehensive quality rubric
            reasoning_steps.append("Building comprehensive quality rubric...")
            constructed_rubric = await self._construct_quality_rubric(
                quality_metrics, quality_gates, rubric_type, domain
            )

            # Step 5: Apply domain-specific customizations
            reasoning_steps.append(f"Applying {domain} domain customizations...")
            domain_customizations = await self._apply_domain_customizations(
                constructed_rubric, domain, guideline_text
            )

            # Step 6: Calculate overall quality threshold
            reasoning_steps.append("Calculating overall quality threshold...")
            overall_threshold = await self._calculate_overall_threshold(
                quality_metrics, domain
            )

            # Step 7: Validate rubric completeness and accuracy
            reasoning_steps.append("Validating rubric completeness and accuracy...")
            validation_result = await self._validate_rubric_completeness(
                quality_metrics, quality_gates, guideline_text
            )

            # Step 8: Store rubric patterns for learning
            reasoning_steps.append("Storing rubric patterns for cross-project learning...")
            await self._store_rubric_learnings(
                domain, quality_metrics, quality_gates, validation_result
            )

            # Build comprehensive result
            final_result = RubricExtractionResult(
                quality_metrics=quality_metrics,
                quality_gates=quality_gates,
                overall_quality_threshold=overall_threshold,
                rubric_type=rubric_type,
                domain_customizations=domain_customizations,
                extraction_confidence=validation_result["confidence"],
                success=validation_result["success"]
            )

            result = {
                "success": True,
                "rubric_result": final_result.__dict__,
                "rubric_statistics": {
                    "metrics_extracted": len(quality_metrics),
                    "gates_identified": len(quality_gates),
                    "rubric_type": rubric_type.value,
                    "domain_specific_rules": len(domain_customizations)
                },
                "confidence": validation_result["confidence"],
                "domain": domain,
                "reasoning_steps": reasoning_steps,
                "extraction_timestamp": datetime.now().isoformat()
            }

            # Meta-reasoning evaluation
            if hasattr(self, '_meta_reasoning_engine') and self._meta_reasoning_engine:
                meta_result = await self._meta_reasoning_engine.evaluate_decision(
                    decision_context="rubric_extraction_and_construction",
                    input_data=input_data,
                    output_data=result,
                    confidence=validation_result["confidence"]
                )
                result["meta_reasoning"] = meta_result

            return result

        except Exception as e:
            return {
                "success": False,
                "error": f"Rubric extraction failed: {str(e)}",
                "rubric_result": None,
                "confidence": 0.0,
                "reasoning_steps": reasoning_steps
            }

    async def _extract_quality_metrics(self, guideline_text: str, domain: str) -> List[QualityMetric]:
        """Extract quality metrics from guideline text"""

        quality_metrics = []
        metric_counter = 1

        # Extract accuracy metrics
        for pattern in self.quality_patterns["accuracy_metrics"]:
            matches = re.finditer(pattern, guideline_text, re.IGNORECASE)
            for match in matches:
                threshold_value = None
                if match.groups():
                    threshold_str = match.group(1).replace('%', '')
                    try:
                        threshold_value = float(threshold_str) / 100 if '%' in match.group(1) else float(threshold_str)
                    except ValueError:
                        threshold_value = None

                metric = QualityMetric(
                    metric_id=f"ACC_{metric_counter:03d}",
                    name="Accuracy Requirement",
                    description=f"Accuracy metric: {match.group(0)}",
                    metric_type=RubricType.THRESHOLD,
                    threshold_value=threshold_value,
                    scale_range=None,
                    criteria=[match.group(0)],
                    weight=0.8,  # High importance for accuracy
                    domain_specific=domain in ["medical", "legal", "financial"],
                    examples=[match.group(0)],
                    confidence=0.9
                )
                quality_metrics.append(metric)
                metric_counter += 1

        # Extract binary criteria
        for pattern in self.quality_patterns["binary_criteria"]:
            matches = re.finditer(pattern, guideline_text, re.IGNORECASE)
            for match in matches:
                metric = QualityMetric(
                    metric_id=f"BIN_{metric_counter:03d}",
                    name="Binary Requirement",
                    description=f"Binary criteria: {match.group(0)}",
                    metric_type=RubricType.BINARY,
                    threshold_value=None,
                    scale_range=None,
                    criteria=[match.group(0)],
                    weight=0.9,  # Very high importance for binary requirements
                    domain_specific=True,
                    examples=[match.group(0)],
                    confidence=0.95
                )
                quality_metrics.append(metric)
                metric_counter += 1

        # Extract scaled criteria
        for pattern in self.quality_patterns["scaled_criteria"]:
            matches = re.finditer(pattern, guideline_text, re.IGNORECASE)
            for match in matches:
                scale_range = None
                if len(match.groups()) >= 2:
                    try:
                        min_val = int(match.group(1))
                        max_val = int(match.group(2))
                        scale_range = (min_val, max_val)
                    except (ValueError, IndexError):
                        scale_range = (1, 5)  # Default scale

                metric = QualityMetric(
                    metric_id=f"SCALE_{metric_counter:03d}",
                    name="Scaled Rating",
                    description=f"Scaled criteria: {match.group(0)}",
                    metric_type=RubricType.SCALED,
                    threshold_value=None,
                    scale_range=scale_range,
                    criteria=[match.group(0)],
                    weight=0.7,
                    domain_specific=False,
                    examples=[match.group(0)],
                    confidence=0.8
                )
                quality_metrics.append(metric)
                metric_counter += 1

        # Add domain-specific metrics
        domain_config = self.domain_quality_configs.get(domain, self.domain_quality_configs["general"])
        for critical_metric in domain_config["critical_metrics"]:
            if critical_metric not in [m.name.lower() for m in quality_metrics]:
                metric = QualityMetric(
                    metric_id=f"DOM_{metric_counter:03d}",
                    name=critical_metric.title(),
                    description=f"Domain-specific {critical_metric} requirement for {domain}",
                    metric_type=RubricType.THRESHOLD,
                    threshold_value=domain_config["thresholds"].get(critical_metric, 0.8),
                    scale_range=None,
                    criteria=[f"{domain} {critical_metric} standards"],
                    weight=0.9,
                    domain_specific=True,
                    examples=[f"{domain.title()} domain {critical_metric} validation"],
                    confidence=0.85
                )
                quality_metrics.append(metric)
                metric_counter += 1

        return quality_metrics

    async def _extract_quality_gates(self, guideline_text: str, domain: str) -> List[QualityGate]:
        """Extract quality gates and checkpoints from guidelines"""

        quality_gates = []
        gate_counter = 1

        # Extract review gates
        for pattern in self.quality_patterns["review_gates"]:
            matches = re.finditer(pattern, guideline_text, re.IGNORECASE)
            for match in matches:
                gate = QualityGate(
                    gate_id=f"GATE_{gate_counter:03d}",
                    name="Review Gate",
                    description=f"Review checkpoint: {match.group(0)}",
                    trigger_condition="quality_threshold_check",
                    metrics_required=["accuracy"],  # Default requirements
                    escalation_rules=[f"Escalate to {match.group(1) if match.groups() else 'supervisor'}"],
                    human_review_required=True,
                    blocking=True,
                    confidence=0.85
                )
                quality_gates.append(gate)
                gate_counter += 1

        # Add domain-specific quality gates
        domain_config = self.domain_quality_configs.get(domain, self.domain_quality_configs["general"])
        for gate_name in domain_config["quality_gates"]:
            # Find matching pattern template
            matching_pattern = None
            for pattern_config in self.quality_gate_patterns:
                if gate_name.replace("_", " ") in pattern_config["name"]:
                    matching_pattern = pattern_config
                    break

            if matching_pattern:
                gate = QualityGate(
                    gate_id=f"DOM_GATE_{gate_counter:03d}",
                    name=gate_name.title().replace("_", " "),
                    description=f"Domain-specific {gate_name} for {domain}",
                    trigger_condition=matching_pattern["trigger"],
                    metrics_required=domain_config["critical_metrics"],
                    escalation_rules=[f"Escalate to {matching_pattern['escalation']}"],
                    human_review_required=domain_config["review_requirements"] != "automated",
                    blocking=matching_pattern["blocking"],
                    confidence=0.9
                )
                quality_gates.append(gate)
                gate_counter += 1

        return quality_gates

    async def _determine_rubric_type(
        self,
        quality_metrics: List[QualityMetric],
        quality_gates: List[QualityGate],
        preference: Optional[str]
    ) -> RubricType:
        """Determine the optimal rubric type based on extracted metrics"""

        if preference:
            try:
                return RubricType(preference.lower())
            except ValueError:
                pass  # Fall back to automatic determination

        # Count metric types
        type_counts = {}
        for metric in quality_metrics:
            metric_type = metric.metric_type
            type_counts[metric_type] = type_counts.get(metric_type, 0) + 1

        # Determine optimal type
        if not type_counts:
            return RubricType.BINARY

        # If predominantly binary, use binary
        if type_counts.get(RubricType.BINARY, 0) > len(quality_metrics) * 0.6:
            return RubricType.BINARY

        # If mix of types, use multi-criteria
        if len(type_counts) > 2:
            return RubricType.MULTI_CRITERIA

        # Otherwise use the most common type
        return max(type_counts, key=type_counts.get)

    async def _construct_quality_rubric(
        self,
        quality_metrics: List[QualityMetric],
        quality_gates: List[QualityGate],
        rubric_type: RubricType,
        domain: str
    ) -> Dict[str, Any]:
        """Construct the complete quality rubric"""

        template = self.rubric_templates[rubric_type]

        rubric = {
            "rubric_type": rubric_type.value,
            "structure": template["structure"],
            "evaluation_method": template["evaluation_method"],
            "output_format": template["output_format"],
            "metrics": [metric.__dict__ for metric in quality_metrics],
            "quality_gates": [gate.__dict__ for gate in quality_gates],
            "domain": domain,
            "creation_timestamp": datetime.now().isoformat()
        }

        # Add type-specific configurations
        if rubric_type == RubricType.MULTI_CRITERIA:
            rubric["weighted_scoring"] = True
            rubric["weight_distribution"] = {
                metric.metric_id: metric.weight for metric in quality_metrics
            }

        elif rubric_type == RubricType.THRESHOLD:
            rubric["threshold_aggregation"] = "all_must_pass"
            rubric["threshold_values"] = {
                metric.metric_id: metric.threshold_value
                for metric in quality_metrics
                if metric.threshold_value is not None
            }

        elif rubric_type == RubricType.SCALED:
            rubric["scale_aggregation"] = "weighted_average"
            rubric["scale_ranges"] = {
                metric.metric_id: metric.scale_range
                for metric in quality_metrics
                if metric.scale_range is not None
            }

        return rubric

    async def _apply_domain_customizations(
        self,
        rubric: Dict[str, Any],
        domain: str,
        guideline_text: str
    ) -> Dict[str, Any]:
        """Apply domain-specific customizations to the rubric"""

        domain_config = self.domain_quality_configs.get(domain, self.domain_quality_configs["general"])

        customizations = {
            "domain": domain,
            "critical_metrics": domain_config["critical_metrics"],
            "review_requirements": domain_config["review_requirements"],
            "domain_thresholds": domain_config["thresholds"],
            "special_rules": []
        }

        # Domain-specific special rules
        if domain == "medical":
            customizations["special_rules"].extend([
                "HIPAA compliance mandatory",
                "Patient safety priority override",
                "Medical terminology precision required"
            ])
        elif domain == "legal":
            customizations["special_rules"].extend([
                "Legal citation accuracy mandatory",
                "Jurisdictional compliance required",
                "Legal expert review mandatory"
            ])
        elif domain == "financial":
            customizations["special_rules"].extend([
                "Calculation accuracy critical",
                "Regulatory compliance mandatory",
                "Dual review required for numerical data"
            ])

        # Extract domain-specific patterns from text
        if "hipaa" in guideline_text.lower():
            customizations["special_rules"].append("HIPAA-specific validation required")
        if "gdpr" in guideline_text.lower():
            customizations["special_rules"].append("GDPR compliance validation required")

        return customizations

    async def _calculate_overall_threshold(
        self,
        quality_metrics: List[QualityMetric],
        domain: str
    ) -> float:
        """Calculate overall quality threshold for the rubric"""

        domain_config = self.domain_quality_configs.get(domain, self.domain_quality_configs["general"])

        # Start with domain default
        base_threshold = 0.8
        if domain in ["medical", "legal", "financial"]:
            base_threshold = 0.95
        elif domain == "entertainment":
            base_threshold = 0.85

        # Adjust based on metrics found
        if any(metric.metric_type == RubricType.BINARY for metric in quality_metrics):
            # Binary metrics typically require perfect scores
            base_threshold = max(base_threshold, 0.95)

        # Consider metric weights
        if quality_metrics:
            weighted_threshold = sum(
                metric.threshold_value * metric.weight
                for metric in quality_metrics
                if metric.threshold_value is not None
            ) / sum(metric.weight for metric in quality_metrics)

            if weighted_threshold > 0:
                base_threshold = (base_threshold + weighted_threshold) / 2

        return min(base_threshold, 1.0)

    async def _validate_rubric_completeness(
        self,
        quality_metrics: List[QualityMetric],
        quality_gates: List[QualityGate],
        guideline_text: str
    ) -> Dict[str, Any]:
        """Validate the completeness and accuracy of the extracted rubric"""

        validation_result = {
            "success": True,
            "confidence": 0.8,
            "completeness_score": 0.0,
            "coverage_analysis": {},
            "missing_elements": [],
            "recommendations": []
        }

        # Check metrics coverage
        metrics_coverage = len(quality_metrics) / max(len(guideline_text.split()), 100) * 100
        validation_result["coverage_analysis"]["metrics_coverage"] = min(metrics_coverage, 1.0)

        # Check gates coverage
        gates_coverage = len(quality_gates) / max(len(quality_metrics), 1)
        validation_result["coverage_analysis"]["gates_coverage"] = min(gates_coverage, 1.0)

        # Calculate completeness score
        completeness_factors = [
            validation_result["coverage_analysis"]["metrics_coverage"],
            validation_result["coverage_analysis"]["gates_coverage"],
            1.0 if quality_metrics else 0.0,  # Has any metrics
            1.0 if quality_gates else 0.0     # Has any gates
        ]
        validation_result["completeness_score"] = sum(completeness_factors) / len(completeness_factors)

        # Identify missing elements
        quality_keywords = ["quality", "accuracy", "precision", "review", "validation", "compliance"]
        found_keywords = sum(1 for keyword in quality_keywords if keyword in guideline_text.lower())

        if found_keywords > len(quality_metrics):
            validation_result["missing_elements"].append("Potentially missed quality requirements")

        # Generate recommendations
        if validation_result["completeness_score"] < 0.7:
            validation_result["recommendations"].append("Review guideline text for additional quality criteria")

        if not quality_gates:
            validation_result["recommendations"].append("Consider adding quality checkpoints")

        # Update confidence based on completeness
        validation_result["confidence"] = min(
            validation_result["confidence"] * validation_result["completeness_score"],
            1.0
        )

        return validation_result

    async def _store_rubric_learnings(
        self,
        domain: str,
        quality_metrics: List[QualityMetric],
        quality_gates: List[QualityGate],
        validation_result: Dict[str, Any]
    ):
        """Store rubric extraction patterns for cross-project learning"""

        if not self._memory_manager:
            return

        learning_data = {
            "agent_type": "rubric_extraction_agent",
            "domain": domain,
            "timestamp": datetime.now().isoformat(),
            "metrics_extracted": len(quality_metrics),
            "gates_identified": len(quality_gates),
            "completeness_score": validation_result["completeness_score"],
            "extraction_confidence": validation_result["confidence"],
            "metric_types": [metric.metric_type.value for metric in quality_metrics],
            "domain_specific_metrics": len([m for m in quality_metrics if m.domain_specific]),
            "extraction_success": validation_result["success"]
        }

        await self._memory_manager.store(
            key=f"rubric_extraction_{domain}_{datetime.now().strftime('%Y%m%d_%H%M')}",
            value=learning_data
        )

    async def explainReasoning(self) -> Dict[str, Any]:
        """Explain the rubric extraction agent's reasoning process"""

        return {
            "agent_perspective": "Rubric Extraction Agent",
            "focus_areas": [
                "Quality criteria identification and extraction",
                "Scoring rubric construction",
                "Quality gate and checkpoint identification",
                "Domain-specific quality customization",
                "Threshold determination and validation"
            ],
            "supported_domains": list(self.domain_quality_configs.keys()),
            "rubric_types": [rt.value for rt in RubricType],
            "quality_pattern_categories": list(self.quality_patterns.keys()),
            "extraction_method": "Pattern-based with domain customization",
            "confidence_factors": [
                "Pattern match accuracy",
                "Domain configuration alignment",
                "Rubric completeness score",
                "Validation success rate"
            ],
            "learning_capabilities": [
                "Quality pattern recognition improvement",
                "Domain-specific customization learning",
                "Rubric template optimization",
                "Threshold calibration from project outcomes"
            ],
            "quality_gate_patterns_count": len(self.quality_gate_patterns),
            "domain_configurations_count": len(self.domain_quality_configs)
        }

    def getCapabilities(self) -> List[str]:
        """Return rubric extraction capabilities"""
        return self.capabilities

    def getInputTypes(self) -> List[str]:
        """Return supported input types"""
        return self.input_types

    def getOutputTypes(self) -> List[str]:
        """Return generated output types"""
        return self.output_types